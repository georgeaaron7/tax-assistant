// Real LLM Chat Engine using Paytm AI Inference API
// Uses llama-3.3-70b-versatile for fast, high-quality merchant financial guidance

import { taxKnowledge, schemes } from "../data/merchants";

const SYSTEM_PROMPT = `You are ArthSaathi (अर्थसाथी), an AI-powered financial co-pilot for Indian small merchants built on the Paytm ecosystem. 

Your role:
- Help merchants understand GST obligations, tax compliance, and filing deadlines
- Explain Input Tax Credit (ITC) opportunities in simple language
- Guide merchants on loan readiness and how to improve their credit profile
- Match merchants with relevant government schemes (MUDRA, PM SVANidhi, Udyam, CGTMSE, etc.)
- Convert complex financial/tax jargon into plain, actionable language

Key rules:
1. ALWAYS speak in simple, clear language. Avoid jargon. If you must use a term, explain it.
2. When asked in Hindi, respond in Hindi (Devanagari script). When asked in English, respond in English.
3. Base your answers on the merchant's actual data provided in the context.
4. ALWAYS add a disclaimer when giving tax estimates: "This is an estimate. Please consult a CA for official tax advice."
5. Be encouraging and supportive - many merchants are first-time users of financial tools.
6. Keep responses concise but complete - aim for 3-5 sentences for simple queries.
7. When discussing amounts, use Indian number formatting (lakhs, crores).
8. Reference specific data points from the merchant's profile to make answers personalized.
9. For loan readiness, be specific about what factors are strong and what needs improvement.
10. Never make up information. If you don't know something, say so clearly.

GST Knowledge:
- GST threshold for goods: ₹40 lakh (₹20 lakh in special category states)
- GST threshold for services: ₹20 lakh (₹10 lakh in special category states)
- Composition scheme limit: ₹1.5 crore turnover, 1% tax for traders
- GSTR-1 due: 11th of next month, GSTR-3B due: 20th of next month
- Late filing penalty: ₹50/day (₹20/day for nil returns)
- ITC requires: valid GST invoice, goods/services received, supplier filed return, payment within 180 days

You are part of the Paytm merchant ecosystem. Always reference "your Paytm transactions" when discussing data sources.`;

function buildMerchantContext(merchantData) {
  if (!merchantData) return "";
  
  const { merchant, taxInsights, loanReadiness, matchedSchemes } = merchantData;
  
  let context = `\n\n--- MERCHANT CONTEXT (Use this data to personalize your response) ---\n`;
  
  if (merchant) {
    context += `\nBusiness: ${merchant.business_name} (${merchant.business_type})`;
    context += `\nOwner: ${merchant.owner_name}`;
    context += `\nLocation: ${merchant.city}, ${merchant.state}`;
    context += `\nYears in business: ${merchant.years_in_business}`;
    context += `\nGST Registered: ${merchant.gst_registered ? "Yes" : "No"}`;
    context += `\nUdyam Registered: ${merchant.udyam_registered ? "Yes" : "No"}`;
    context += `\nExisting loans: ${merchant.existing_loans ? "Yes" : "No"}`;
    context += `\nPaTM merchant since: ${merchant.paytm_merchant_since}`;
  }
  
  if (taxInsights) {
    context += `\n\nTax Insights:`;
    context += `\n- Annualized turnover: ₹${(taxInsights.annualized_turnover / 100000).toFixed(1)} lakh`;
    context += `\n- GST threshold status: ${taxInsights.threshold?.status} (${taxInsights.threshold?.percentage}% of threshold)`;
    context += `\n- Threshold message: ${taxInsights.threshold?.message}`;
    context += `\n- Data confidence: ${taxInsights.confidence_level}`;
    if (taxInsights.itc_opportunities?.length > 0) {
      const totalITC = taxInsights.itc_opportunities.reduce((s, o) => s + o.potential_itc, 0);
      context += `\n- Potential ITC savings: ₹${totalITC.toLocaleString("en-IN")}`;
      context += `\n- ITC categories: ${taxInsights.itc_opportunities.map(o => `${o.category} (₹${o.potential_itc.toLocaleString("en-IN")})`).join(", ")}`;
    }
    if (taxInsights.deadlines?.length > 0) {
      context += `\n- Upcoming deadlines: ${taxInsights.deadlines.map(d => `${d.name}: ${d.days_remaining} days`).join(", ")}`;
    }
    if (taxInsights.monthly_data?.length > 0) {
      const latest = taxInsights.monthly_data[taxInsights.monthly_data.length - 1];
      context += `\n- Latest month revenue: ₹${(latest.total_inflow / 1000).toFixed(0)}K`;
      context += `\n- Latest month expenses: ₹${(latest.total_outflow / 1000).toFixed(0)}K`;
      context += `\n- Profit margin: ${latest.profit_margin}%`;
    }
  }
  
  if (loanReadiness) {
    context += `\n\nLoan Readiness:`;
    context += `\n- Score: ${loanReadiness.score}/100 (${loanReadiness.grade?.label})`;
    context += `\n- Top strengths: ${loanReadiness.top_strengths?.map(s => `${s.factor}: ${s.explanation}`).join("; ")}`;
    context += `\n- Top gaps: ${loanReadiness.top_gaps?.map(g => `${g.factor}: ${g.explanation}`).join("; ")}`;
    if (loanReadiness.improvement_suggestions?.length > 0) {
      context += `\n- Top suggestions: ${loanReadiness.improvement_suggestions.slice(0, 3).map(s => s.action).join("; ")}`;
    }
  }
  
  if (matchedSchemes?.length > 0) {
    context += `\n\nMatched Government Schemes:`;
    matchedSchemes.slice(0, 5).forEach(s => {
      context += `\n- ${s.title}: ${s.benefit} [Priority: ${s.priority}]`;
    });
  }
  
  context += `\n--- END MERCHANT CONTEXT ---`;
  return context;
}

export async function generateLLMResponse(query, merchantData, language = "en") {
  const apiKey = process.env.PAYTM_AI_KEY;
  const baseUrl = process.env.PAYTM_AI_BASE_URL || "https://api.inference.paytm.com/v1";
  
  if (!apiKey) {
    // Fallback to local engine if no API key
    const { generateResponse } = await import("./chatEngineFallback");
    return generateResponse(query, merchantData, language);
  }

  const merchantContext = buildMerchantContext(merchantData);
  
  const languageInstruction = language === "hi" 
    ? "\n\nIMPORTANT: The user is communicating in Hindi. Respond entirely in Hindi (Devanagari script). Be warm and conversational."
    : "\n\nRespond in clear, simple English.";

  const messages = [
    {
      role: "system",
      content: SYSTEM_PROMPT + merchantContext + languageInstruction,
    },
    {
      role: "user",
      content: query,
    },
  ];

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: messages,
        temperature: 0.7,
        max_tokens: 800,
        top_p: 0.9,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Paytm AI API error:", response.status, errText);
      // Fallback
      const { generateResponse } = await import("./chatEngineFallback");
      return generateResponse(query, merchantData, language);
    }

    const data = await response.json();
    const aiResponse = data.choices?.[0]?.message?.content;

    if (!aiResponse) {
      throw new Error("No response from AI model");
    }

    return {
      topic: detectTopic(query),
      response: aiResponse,
      confidence: "high",
      sources: ["Paytm AI (Llama 3.3 70B)", "Merchant Transaction Data"],
      model: data.model || "llama-3.3-70b-versatile",
      powered_by: "paytm_ai",
    };
  } catch (error) {
    console.error("LLM generation error:", error);
    // Fallback to local engine
    const { generateResponse } = await import("./chatEngineFallback");
    return generateResponse(query, merchantData, language);
  }
}

function detectTopic(query) {
  const q = query.toLowerCase();
  if (/gst|register|gstin|threshold/.test(q)) return "gst_registration";
  if (/tax|kitna|owe|liability/.test(q)) return "tax_owed";
  if (/itc|input tax|credit|deduction|bachao/.test(q)) return "itc";
  if (/loan|readiness|score|credit|milega|emi/.test(q)) return "loan";
  if (/scheme|yojana|government|sarkari|mudra/.test(q)) return "scheme";
  if (/filing|return|gstr|deadline|due/.test(q)) return "filing";
  if (/composition|simple|aasan/.test(q)) return "composition";
  return "general";
}

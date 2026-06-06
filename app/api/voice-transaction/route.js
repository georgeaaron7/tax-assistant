// API: Voice Transaction Parsing - uses Paytm AI to extract transaction details from speech
import { NextResponse } from "next/server";

const TRANSACTION_PARSE_PROMPT = `You are a transaction parser for Indian merchants. Given a natural language statement (in Hindi or English), extract the transaction details.

RULES:
1. Extract: amount (number), direction ("outgoing" for expenses/payments/purchases, "incoming" for sales/received/deposits), category, and description
2. Indian currency: "hazaar" = thousand, "lakh" = 100,000, "crore" = 10,000,000
3. Common Hindi keywords for outgoing: "diya", "paid", "kharcha", "kharida", "bheja", "dena", "purchase", "buy", "bought", "expense", "spent"
4. Common Hindi keywords for incoming: "mila", "aaya", "received", "becha", "sold", "sale", "income", "deposit", "payment aaya"
5. Categories for outgoing: "Raw Materials", "Rent", "Salary", "Electricity", "Transport", "Supplier Payment", "Office Supplies", "Maintenance", "Miscellaneous"
6. Categories for incoming: "Sales Revenue", "UPI Payment", "Cash Payment", "Online Order", "Service Income", "Refund"
7. If you cannot determine direction, default to "outgoing" for payment words and "incoming" for receipt words
8. Amount should be a plain number (no commas, no currency symbol)

RESPOND IN EXACTLY THIS JSON FORMAT, nothing else:
{"amount": <number>, "direction": "<incoming|outgoing>", "category": "<category>", "description": "<brief description>", "confidence": "<high|medium|low>"}

If you cannot parse a valid transaction, respond:
{"error": "Could not parse transaction from the given text", "confidence": "none"}`;

export async function POST(request) {
  try {
    const { transcript, language = "hi" } = await request.json();

    if (!transcript || transcript.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "Transcript is required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.PAYTM_AI_KEY;
    const baseUrl = process.env.PAYTM_AI_BASE_URL || "https://api.inference.paytm.com/v1";

    if (!apiKey) {
      // Fallback: simple regex-based parsing
      const parsed = fallbackParse(transcript);
      return NextResponse.json({ success: true, data: parsed });
    }

    try {
      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            { role: "system", content: TRANSACTION_PARSE_PROMPT },
            { role: "user", content: transcript },
          ],
          temperature: 0.1,
          max_tokens: 200,
          top_p: 0.9,
        }),
      });

      if (!response.ok) {
        console.error("Paytm AI error for transaction parse:", response.status);
        const parsed = fallbackParse(transcript);
        return NextResponse.json({ success: true, data: parsed });
      }

      const data = await response.json();
      const aiResponse = data.choices?.[0]?.message?.content;

      if (!aiResponse) {
        const parsed = fallbackParse(transcript);
        return NextResponse.json({ success: true, data: parsed });
      }

      // Parse JSON from AI response
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed.error) {
          return NextResponse.json({ success: false, error: parsed.error });
        }
        return NextResponse.json({
          success: true,
          data: {
            amount: Number(parsed.amount),
            direction: parsed.direction,
            category: parsed.category,
            description: parsed.description,
            confidence: parsed.confidence || "medium",
            source: "voice",
            parsed_by: "paytm_ai",
            original_transcript: transcript,
          },
        });
      }

      const parsed = fallbackParse(transcript);
      return NextResponse.json({ success: true, data: parsed });
    } catch (llmError) {
      console.error("LLM parse error:", llmError);
      const parsed = fallbackParse(transcript);
      return NextResponse.json({ success: true, data: parsed });
    }
  } catch (error) {
    console.error("Voice transaction API error:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// Fallback regex-based transaction parser
function fallbackParse(transcript) {
  const text = transcript.toLowerCase();

  // Extract amount
  let amount = 0;
  // Match patterns like "2000", "₹2000", "2000 rs", "2 hazaar", "2 lakh"
  const amountPatterns = [
    /(?:₹|rs\.?|rupees?|rupaye?)\s*([\d,]+(?:\.\d+)?)/i,
    /([\d,]+(?:\.\d+)?)\s*(?:₹|rs\.?|rupees?|rupaye?)/i,
    /([\d,]+(?:\.\d+)?)\s*(?:hazaar|hazar|thousand)/i,
    /([\d,]+(?:\.\d+)?)\s*(?:lakh|lac)/i,
    /([\d,]+(?:\.\d+)?)\s*(?:crore|karod)/i,
    /(\d[\d,]*(?:\.\d+)?)/,
  ];

  for (const pattern of amountPatterns) {
    const match = text.match(pattern);
    if (match) {
      amount = parseFloat(match[1].replace(/,/g, ""));
      if (text.includes("hazaar") || text.includes("hazar") || text.includes("thousand")) {
        amount *= 1000;
      } else if (text.includes("lakh") || text.includes("lac")) {
        amount *= 100000;
      } else if (text.includes("crore") || text.includes("karod")) {
        amount *= 10000000;
      }
      break;
    }
  }

  // Determine direction
  const outgoingWords = ["paid", "spent", "buy", "bought", "purchase", "kharida", "diya", "kharcha", "bheja", "expense", "rent", "salary", "bill", "payment kiya", "de diya"];
  const incomingWords = ["received", "got", "sold", "sale", "mila", "aaya", "becha", "income", "deposit", "payment aaya", "payment mila", "kamai"];

  let direction = "outgoing"; // Default
  for (const word of incomingWords) {
    if (text.includes(word)) { direction = "incoming"; break; }
  }
  for (const word of outgoingWords) {
    if (text.includes(word)) { direction = "outgoing"; break; }
  }

  // Determine category
  const categoryMap = {
    outgoing: {
      "raw material": "Raw Materials",
      "material": "Raw Materials",
      "saman": "Raw Materials",
      "rent": "Rent",
      "kiraya": "Rent",
      "salary": "Salary",
      "talab": "Salary",
      "naukri": "Salary",
      "bijli": "Electricity",
      "electricity": "Electricity",
      "light bill": "Electricity",
      "transport": "Transport",
      "delivery": "Transport",
      "wholesale": "Supplier Payment",
      "supplier": "Supplier Payment",
      "office": "Office Supplies",
      "repair": "Maintenance",
      "maintenance": "Maintenance",
    },
    incoming: {
      "sale": "Sales Revenue",
      "becha": "Sales Revenue",
      "upi": "UPI Payment",
      "cash": "Cash Payment",
      "online": "Online Order",
      "service": "Service Income",
    },
  };

  let category = direction === "outgoing" ? "Miscellaneous" : "Sales Revenue";
  const catMap = categoryMap[direction];
  for (const [keyword, cat] of Object.entries(catMap)) {
    if (text.includes(keyword)) {
      category = cat;
      break;
    }
  }

  return {
    amount: amount || 0,
    direction,
    category,
    description: transcript.substring(0, 100),
    confidence: amount > 0 ? "medium" : "low",
    source: "voice",
    parsed_by: "fallback",
    original_transcript: transcript,
  };
}

// Conversational AI Engine - Knowledge-backed responses for merchant queries

import { taxKnowledge, schemes } from "../data/merchants";

const knowledgeBase = {
  gst_registration: {
    keywords: ["gst", "register", "registration", "gst number", "gstin", "gst lagta", "gst zaruri"],
    response_en: "GST registration is required when your annual turnover exceeds ₹40 lakh for goods (₹20 lakh for services, or ₹20 lakh / ₹10 lakh in special category states). Based on your Paytm transactions, {threshold_info}. Even below the threshold, voluntary registration lets you claim Input Tax Credit on purchases.",
    response_hi: "GST पंजीकरण तब ज़रूरी होता है जब आपका सालाना टर्नओवर सामान के लिए ₹40 लाख (सेवाओं के लिए ₹20 लाख) से अधिक हो। आपके पेटीएम लेनदेन के आधार पर, {threshold_info_hi}। थ्रेशोल्ड से कम होने पर भी, स्वैच्छिक पंजीकरण से आप खरीदारी पर इनपुट टैक्स क्रेडिट ले सकते हैं।",
  },
  tax_owed: {
    keywords: ["tax", "kitna tax", "how much tax", "tax amount", "gst amount", "tax dena", "pay tax"],
    response_en: "Based on your transaction history: {tax_summary}. Remember, this is an estimate based on your Paytm data. For accurate filing, consult a CA with your complete business records.",
    response_hi: "आपके लेनदेन इतिहास के आधार पर: {tax_summary_hi}। याद रखें, यह आपके पेटीएम डेटा पर आधारित अनुमान है। सटीक फाइलिंग के लिए, अपने पूर्ण व्यापार रिकॉर्ड के साथ CA से परामर्श लें।",
  },
  itc: {
    keywords: ["itc", "input tax credit", "credit", "tax bachao", "tax saving", "deduction"],
    response_en: "Input Tax Credit (ITC) lets you reduce GST on your sales by the GST you've paid on business purchases. {itc_info}. To claim ITC, you need: valid GST invoices from suppliers, actual receipt of goods/services, supplier must have filed their return, and payment within 180 days.",
    response_hi: "इनपुट टैक्स क्रेडिट (ITC) से आप अपनी बिक्री पर GST को कम कर सकते हैं, जो आपने व्यापार की खरीदारी पर GST दिया है। {itc_info_hi}। ITC क्लेम करने के लिए: आपूर्तिकर्ताओं से वैध GST इनवॉइस, सामान/सेवाओं की वास्तविक प्राप्ति, आपूर्तिकर्ता ने अपना रिटर्न दाखिल किया हो, और 180 दिनों के भीतर भुगतान।",
  },
  loan: {
    keywords: ["loan", "credit", "readiness", "loan milega", "loan kaise", "emi", "financing", "paisa chahiye"],
    response_en: "Your current Loan Readiness Score is {loan_score}/100 ({loan_grade}). {loan_explanation}. Top suggestions to improve: {loan_suggestions}.",
    response_hi: "आपका वर्तमान लोन तैयारी स्कोर {loan_score}/100 ({loan_grade}) है। {loan_explanation_hi}। सुधार के लिए सुझाव: {loan_suggestions_hi}।",
  },
  scheme: {
    keywords: ["scheme", "yojana", "government", "sarkari", "subsidy", "benefit", "mudra", "svanidhi"],
    response_en: "Based on your business profile, you may be eligible for these schemes: {scheme_list}. Each scheme has different benefits and requirements. I can explain any specific scheme in detail.",
    response_hi: "आपके व्यापार प्रोफ़ाइल के आधार पर, आप इन योजनाओं के लिए पात्र हो सकते हैं: {scheme_list_hi}। प्रत्येक योजना के अलग-अलग लाभ और आवश्यकताएं हैं। मैं किसी भी विशेष योजना की विस्तार से व्याख्या कर सकता हूं।",
  },
  filing: {
    keywords: ["filing", "return", "file", "gstr", "due date", "deadline", "kab tak"],
    response_en: "Key GST filing deadlines: GSTR-1 (outward supplies) is due by 11th of next month. GSTR-3B (summary return + tax payment) is due by 20th of next month. {deadline_info}. Late filing attracts penalties of ₹50/day (₹20/day for nil returns).",
    response_hi: "GST फाइलिंग की महत्वपूर्ण तारीखें: GSTR-1 (बाहरी आपूर्ति) अगले महीने की 11 तारीख तक। GSTR-3B (सारांश रिटर्न + टैक्स भुगतान) अगले महीने की 20 तारीख तक। {deadline_info_hi}। देर से फाइलिंग पर ₹50/दिन (शून्य रिटर्न के लिए ₹20/दिन) जुर्माना लगता है।",
  },
  composition: {
    keywords: ["composition", "composition scheme", "simple gst", "easy gst", "aasan"],
    response_en: "The GST Composition Scheme is for businesses with turnover up to ₹1.5 crore. Benefits: pay only 1% tax (traders), quarterly filing instead of monthly, simpler compliance. Limitations: cannot collect GST from customers, no ITC claims, no interstate sales. {composition_fit}.",
    response_hi: "GST कंपोज़िशन स्कीम ₹1.5 करोड़ तक के टर्नओवर वाले व्यापार के लिए है। लाभ: केवल 1% टैक्स (व्यापारियों के लिए), मासिक के बजाय त्रैमासिक फाइलिंग, सरल अनुपालन। सीमाएं: ग्राहकों से GST नहीं ले सकते, ITC क्लेम नहीं, अंतरराज्यीय बिक्री नहीं।",
  },
  help: {
    keywords: ["help", "kya kar sakte", "what can you do", "features", "madad"],
    response_en: "I'm ArthSaathi, your financial co-pilot! I can help you with:\n• 📊 Understanding your tax obligations and GST status\n• 💰 Finding missed tax credits and savings\n• 🏛️ Discovering government schemes you're eligible for\n• 📈 Checking your loan readiness score\n• 📋 Generating a financial health report for lenders\n• 📅 Tracking compliance deadlines\n\nJust ask me anything about your business finances!",
    response_hi: "मैं अर्थसाथी हूं, आपका वित्तीय सहायक! मैं आपकी मदद कर सकता हूं:\n• 📊 आपके कर दायित्वों और GST स्थिति को समझने में\n• 💰 छूटे हुए टैक्स क्रेडिट और बचत खोजने में\n• 🏛️ पात्र सरकारी योजनाएं खोजने में\n• 📈 आपका लोन तैयारी स्कोर जांचने में\n• 📋 ऋणदाताओं के लिए वित्तीय स्वास्थ्य रिपोर्ट बनाने में\n• 📅 अनुपालन समय सीमा ट्रैक करने में\n\nअपने व्यापार वित्त के बारे में कुछ भी पूछें!",
  },
};

export function generateResponse(query, merchantData, lang = "en") {
  const queryLower = query.toLowerCase();
  
  // Find best matching topic
  let bestMatch = null;
  let bestScore = 0;

  for (const [topic, data] of Object.entries(knowledgeBase)) {
    const matchCount = data.keywords.filter((kw) => queryLower.includes(kw)).length;
    if (matchCount > bestScore) {
      bestScore = matchCount;
      bestMatch = topic;
    }
  }

  if (!bestMatch || bestScore === 0) {
    // Default response
    return {
      topic: "general",
      response: lang === "hi"
        ? "मैं आपका वित्तीय सहायक अर्थसाथी हूं। आप मुझसे GST, टैक्स, लोन तैयारी, या सरकारी योजनाओं के बारे में पूछ सकते हैं। कुछ उदाहरण:\n• \"क्या मुझे GST रजिस्ट्रेशन करना चाहिए?\"\n• \"मेरा लोन स्कोर कैसा है?\"\n• \"कौन सी सरकारी योजना मेरे लिए है?\""
        : "I'm ArthSaathi, your financial co-pilot. You can ask me about GST, taxes, loan readiness, or government schemes. Try asking:\n• \"Do I need GST registration?\"\n• \"How much tax might I owe?\"\n• \"What's my loan readiness score?\"\n• \"Which schemes can help me?\"",
      confidence: "low",
      sources: [],
    };
  }

  const topicData = knowledgeBase[bestMatch];
  let response = lang === "hi" ? topicData.response_hi : topicData.response_en;

  // Fill in dynamic data
  if (merchantData) {
    const { taxInsights, loanReadiness, matchedSchemes, merchant } = merchantData;

    // Tax/threshold info
    if (taxInsights?.threshold) {
      const t = taxInsights.threshold;
      response = response.replace("{threshold_info}", t.message);
      response = response.replace("{threshold_info_hi}",
        `आपका अनुमानित वार्षिक टर्नओवर ₹${(t.annualized_turnover / 100000).toFixed(1)} लाख है, जो GST सीमा का ${t.percentage}% है`
      );
    }

    // Tax summary
    if (taxInsights) {
      const turnover = taxInsights.annualized_turnover;
      response = response.replace("{tax_summary}",
        `Your estimated annual turnover is ₹${(turnover / 100000).toFixed(1)} lakh. ${taxInsights.threshold?.message || ""}`
      );
      response = response.replace("{tax_summary_hi}",
        `आपका अनुमानित वार्षिक टर्नओवर ₹${(turnover / 100000).toFixed(1)} लाख है। ${taxInsights.threshold?.action || ""}`
      );
    }

    // ITC info
    if (taxInsights?.itc_opportunities) {
      const totalITC = taxInsights.itc_opportunities.reduce((s, o) => s + o.potential_itc, 0);
      response = response.replace("{itc_info}",
        totalITC > 0
          ? `We found potential ITC of ₹${totalITC.toLocaleString("en-IN")} across ${taxInsights.itc_opportunities.length} expense categories`
          : "We couldn't detect significant ITC opportunities from your current data"
      );
      response = response.replace("{itc_info_hi}",
        totalITC > 0
          ? `हमने ${taxInsights.itc_opportunities.length} खर्च श्रेणियों में ₹${totalITC.toLocaleString("en-IN")} की संभावित ITC पाई`
          : "हम आपके वर्तमान डेटा से महत्वपूर्ण ITC अवसर नहीं खोज सके"
      );
    }

    // Loan info
    if (loanReadiness) {
      response = response.replace("{loan_score}", String(loanReadiness.score));
      response = response.replace("{loan_grade}", loanReadiness.grade.label);
      response = response.replace("{loan_explanation}",
        `Top strengths: ${loanReadiness.top_strengths.map(s => s.factor).join(", ")}. Areas to improve: ${loanReadiness.top_gaps.map(g => g.factor).join(", ")}`
      );
      response = response.replace("{loan_explanation_hi}",
        `मुख्य ताकतें: ${loanReadiness.top_strengths.map(s => s.factor).join(", ")}. सुधार के क्षेत्र: ${loanReadiness.top_gaps.map(g => g.factor).join(", ")}`
      );
      const suggestions = loanReadiness.improvement_suggestions.slice(0, 2).map(s => s.action).join("; ");
      response = response.replace("{loan_suggestions}", suggestions);
      response = response.replace("{loan_suggestions_hi}", suggestions);
    }

    // Scheme info
    if (matchedSchemes) {
      const schemeNames = matchedSchemes.slice(0, 3).map(s => `${s.title}`).join("; ");
      response = response.replace("{scheme_list}", schemeNames);
      response = response.replace("{scheme_list_hi}", schemeNames);
    }

    // Deadline info
    if (taxInsights?.deadlines) {
      const deadlineStr = taxInsights.deadlines.map(d => `${d.name}: ${d.days_remaining} days remaining`).join(". ");
      response = response.replace("{deadline_info}", deadlineStr || "No upcoming deadlines");
      response = response.replace("{deadline_info_hi}", deadlineStr || "कोई आगामी समय सीमा नहीं");
    }

    // Composition fit
    if (taxInsights?.annualized_turnover) {
      const fit = taxInsights.annualized_turnover < 15000000
        ? "Your turnover is within the composition scheme limit. This could simplify your compliance significantly."
        : "Your turnover exceeds the composition scheme limit. Regular GST filing is required.";
      response = response.replace("{composition_fit}", fit);
    }
  }

  // Clean up any remaining placeholders
  response = response.replace(/\{[^}]+\}/g, "information not available for this query");

  return {
    topic: bestMatch,
    response,
    confidence: bestScore >= 2 ? "high" : "medium",
    sources: getSourcesForTopic(bestMatch),
  };
}

function getSourcesForTopic(topic) {
  const sources = {
    gst_registration: ["GST Act, Section 22", "CBIC guidelines"],
    tax_owed: ["Based on Paytm transaction analysis", "GST rate schedules"],
    itc: ["GST Act, Section 16", "ITC rules"],
    loan: ["ArthSaathi Loan Readiness Model", "Transaction analysis"],
    scheme: ["Government scheme databases", "MSME ministry"],
    filing: ["GST filing calendar", "CBIC notifications"],
    composition: ["GST Act, Section 10", "Composition scheme rules"],
    help: ["ArthSaathi features"],
  };
  return sources[topic] || [];
}

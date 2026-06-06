// API: Chat endpoint - powered by Paytm AI LLM
import { NextResponse } from "next/server";
import { sampleMerchant, generateTransactions } from "../../data/merchants";
import { computeTaxInsights } from "../../lib/taxEngine";
import { computeLoanReadiness } from "../../lib/loanEngine";
import { matchSchemes } from "../../lib/schemeEngine";
import { generateLLMResponse } from "../../lib/llmEngine";

let cachedMerchantData = null;

function getMerchantData() {
  if (cachedMerchantData) return cachedMerchantData;
  
  const merchant = sampleMerchant;
  const transactions = generateTransactions(merchant.merchant_id);
  const taxInsights = computeTaxInsights(merchant, transactions);
  const loanReadiness = computeLoanReadiness(merchant, transactions, taxInsights);
  const matchedSchemes = matchSchemes(merchant, taxInsights, loanReadiness);

  cachedMerchantData = { merchant, taxInsights, loanReadiness, matchedSchemes };
  return cachedMerchantData;
}

export async function POST(request) {
  try {
    const { message, language = "en" } = await request.json();

    if (!message || message.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "Message is required" },
        { status: 400 }
      );
    }

    const merchantData = getMerchantData();
    const result = await generateLLMResponse(message, merchantData, language);

    return NextResponse.json({
      success: true,
      data: {
        response: result.response,
        topic: result.topic,
        confidence: result.confidence,
        sources: result.sources,
        language: language,
        powered_by: result.powered_by || "local",
        model: result.model || "local-engine",
      },
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

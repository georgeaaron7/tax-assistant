// API: Dashboard - accepts custom merchant profiles
import { NextResponse } from "next/server";
import { sampleMerchant, generateTransactions } from "../../data/merchants";
import { computeTaxInsights } from "../../lib/taxEngine";
import { computeLoanReadiness } from "../../lib/loanEngine";
import { matchSchemes } from "../../lib/schemeEngine";

function parseCSVTransactions(csvRows, merchantId) {
  if (!csvRows || csvRows.length === 0) return null;
  return csvRows.map((row, i) => {
    const amount = parseFloat(row.amount) || 0;
    const dir = (row.direction || row.type || "").toLowerCase();
    return {
      txn_id: `CSV_${String(i + 1).padStart(6, "0")}`,
      merchant_id: merchantId,
      date: row.date ? new Date(row.date).toISOString() : new Date().toISOString(),
      amount: Math.abs(amount),
      direction: dir.includes("debit") || dir.includes("out") || amount < 0 ? "debit" : "credit",
      counterparty_name: row.counterparty || row.description || row.name || "Unknown",
      category: row.category || (dir.includes("debit") ? "Business Expense" : "Payment Received"),
      payment_method: row.method || row.payment_method || "UPI Payment",
      source: "csv_upload",
    };
  }).filter(t => t.amount > 0);
}

function buildMerchantFromProfile(profile) {
  // Parse monthly revenue from range string
  const revMap = {
    "Less than ₹50,000": 35000,
    "₹50,000 - ₹1,00,000": 75000,
    "₹1,00,000 - ₹2,00,000": 150000,
    "₹2,00,000 - ₹5,00,000": 350000,
    "₹5,00,000 - ₹10,00,000": 750000,
    "₹10,00,000 - ₹20,00,000": 1500000,
    "₹20,00,000+": 2500000,
  };
  const baseRevenue = revMap[profile.monthly_revenue_range] || 150000;

  return {
    merchant_id: profile.merchant_id || "PTM_MRC_CUSTOM",
    business_name: profile.business_name,
    owner_name: profile.owner_name,
    business_type: profile.business_type,
    category: profile.business_type,
    state: profile.state,
    city: profile.city,
    gst_registered: profile.gst_registered || false,
    gstin: profile.gstin || null,
    udyam_registered: profile.udyam_registered || false,
    pan: profile.pan || null,
    preferred_language: profile.preferred_language || "en",
    years_in_business: profile.years_in_business || 1,
    num_employees: profile.num_employees || 1,
    existing_loans: profile.existing_loans || false,
    bank_account_linked: profile.bank_account_linked || true,
    paytm_merchant_since: profile.paytm_merchant_since || "2023-01-01",
    avatar_initials: profile.avatar_initials || "M",
    monthly_revenue_range: profile.monthly_revenue_range,
    _base_revenue: baseRevenue,
  };
}

function computeAll(merchant, transactions) {
  const taxInsights = computeTaxInsights(merchant, transactions);
  const loanReadiness = computeLoanReadiness(merchant, transactions, taxInsights);
  const matchedSchemes = matchSchemes(merchant, taxInsights, loanReadiness);
  return { merchant, transactions, taxInsights, loanReadiness, matchedSchemes };
}

// GET: Use sample data
export async function GET() {
  try {
    const merchant = sampleMerchant;
    const transactions = generateTransactions(merchant.merchant_id);
    const result = computeAll(merchant, transactions);
    return NextResponse.json({ success: true, data: formatResponse(result) });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// POST: Accept custom merchant profile + optional CSV
export async function POST(request) {
  try {
    const body = await request.json();
    const { merchant: profileInput, csv_transactions } = body;

    const merchant = buildMerchantFromProfile(profileInput);
    
    // Use CSV data if provided, otherwise generate based on profile
    let transactions;
    const csvParsed = parseCSVTransactions(csv_transactions, merchant.merchant_id);
    if (csvParsed && csvParsed.length > 10) {
      transactions = csvParsed;
    } else {
      transactions = generateTransactions(merchant.merchant_id, merchant._base_revenue);
    }

    const result = computeAll(merchant, transactions);
    return NextResponse.json({ success: true, data: formatResponse(result) });
  } catch (error) {
    console.error("Dashboard POST error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

function formatResponse(result) {
  const { merchant, transactions, taxInsights, loanReadiness, matchedSchemes } = result;
  return {
    merchant,
    summary: {
      total_transactions: transactions.length,
      months_of_data: taxInsights.monthly_data.length,
      annualized_turnover: taxInsights.annualized_turnover,
      loan_readiness_score: loanReadiness.score,
      loan_grade: loanReadiness.grade,
      gst_threshold_status: taxInsights.threshold.status,
      schemes_matched: matchedSchemes.length,
      confidence: taxInsights.confidence_level,
    },
    tax_insights: taxInsights,
    loan_readiness: loanReadiness,
    schemes: matchedSchemes,
    recent_transactions: transactions.slice(-20).reverse(),
  };
}

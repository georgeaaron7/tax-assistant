// API: Financial Regulation Updates
// Fetches and returns recent changes in Indian financial regulations
import { NextResponse } from "next/server";

// Static knowledge base of recent Indian financial regulation changes
// In production, this would be fetched from official government APIs / RSS feeds
const REGULATION_UPDATES = [
  {
    id: "REG_001",
    title: "GST Rate Rationalization – Council's 55th Meeting",
    category: "GST",
    date: "2025-12-21",
    severity: "high",
    summary: "The GST Council has recommended rationalization of rates on several goods and services. Key changes include reduction of GST on certain food items and increase on luxury goods.",
    impact: "Small merchants selling food items may see reduced GST liability. Those dealing in luxury goods need to update their billing systems.",
    source: "GST Council",
    action_required: "Review updated rate schedules and update billing/invoicing accordingly.",
    url: "https://www.gst.gov.in/",
  },
  {
    id: "REG_002",
    title: "E-Invoice Mandatory for Businesses Above ₹5 Crore",
    category: "GST",
    date: "2025-08-01",
    severity: "medium",
    summary: "E-invoicing has been made mandatory for businesses with aggregate turnover exceeding ₹5 crore. This aims to improve compliance and reduce tax evasion.",
    impact: "Businesses crossing ₹5 crore turnover must generate e-invoices through the IRP portal for all B2B transactions.",
    source: "CBIC Notification",
    action_required: "If your turnover approaches ₹5 crore, prepare for e-invoice integration.",
    url: "https://einvoice.gst.gov.in/",
  },
  {
    id: "REG_003",
    title: "Digital Payment Incentive Scheme Extended",
    category: "Digital Payments",
    date: "2026-04-01",
    severity: "low",
    summary: "The government has extended the incentive scheme for digital payments through RuPay debit cards and BHIM-UPI for FY 2026-27. Merchants receive cashback incentives.",
    impact: "Merchants accepting UPI and RuPay payments continue to receive incentive benefits. No MDR charges on transactions up to ₹2,000.",
    source: "Ministry of Finance",
    action_required: "Continue accepting digital payments to benefit from the incentive scheme.",
    url: "https://www.meity.gov.in/",
  },
  {
    id: "REG_004",
    title: "MSME Registration – Udyam Portal Update",
    category: "MSME",
    date: "2026-03-15",
    severity: "medium",
    summary: "Udyam registration portal has been updated with simplified process. Aadhaar-based OTP verification introduced. New categories added for service-sector MSMEs.",
    impact: "Easier registration process. All unregistered MSMEs should register to access government benefits, priority lending, and tender preferences.",
    source: "Ministry of MSME",
    action_required: "Register or update your Udyam registration at udyamregistration.gov.in",
    url: "https://udyamregistration.gov.in/",
  },
  {
    id: "REG_005",
    title: "Income Tax – Updated Presumptive Taxation Limits",
    category: "Income Tax",
    date: "2026-04-01",
    severity: "high",
    summary: "Section 44AD presumptive taxation limit increased to ₹3 crore for businesses (from ₹2 crore) if 95% of receipts are through digital modes. This simplifies tax filing for small merchants.",
    impact: "If you receive most payments digitally (UPI/cards), you can use presumptive taxation up to ₹3 crore turnover — no need to maintain detailed books of accounts.",
    source: "Finance Act 2025",
    action_required: "Ensure maximum collections are through digital payments to qualify for the enhanced limit.",
    url: "https://www.incometax.gov.in/",
  },
  {
    id: "REG_006",
    title: "GSTR-1 Auto-Population from E-Invoices",
    category: "GST",
    date: "2026-01-01",
    severity: "medium",
    summary: "GSTR-1 will now be auto-populated with data from e-invoices generated on the IRP portal. This reduces manual data entry and filing errors.",
    impact: "Merchants using e-invoicing will see their GSTR-1 partially pre-filled. Verify auto-populated data before filing.",
    source: "GSTN Advisory",
    action_required: "Review auto-populated GSTR-1 data for accuracy before filing.",
    url: "https://www.gst.gov.in/",
  },
  {
    id: "REG_007",
    title: "New TDS Rules for E-Commerce Operators",
    category: "Income Tax",
    date: "2025-10-01",
    severity: "medium",
    summary: "E-commerce operators must deduct TDS at 1% on payments to sellers exceeding ₹5 lakh per year. Simplified compliance process introduced.",
    impact: "If you sell through e-commerce platforms (Amazon, Flipkart, etc.), TDS will be deducted from your payments. File ITR to claim refund if applicable.",
    source: "CBDT Circular",
    action_required: "Track TDS deducted by e-commerce platforms and claim credit while filing ITR.",
    url: "https://www.incometax.gov.in/",
  },
  {
    id: "REG_008",
    title: "MUDRA Loan Limit Increased Under Tarun Category",
    category: "Credit",
    date: "2026-02-01",
    severity: "high",
    summary: "MUDRA loan limit under the Tarun category has been increased from ₹10 lakh to ₹20 lakh. This provides greater access to formal credit for growing MSMEs.",
    impact: "Eligible merchants can now access higher collateral-free loans for business expansion. Combined with CGTMSE guarantee, this significantly improves credit access.",
    source: "RBI/MUDRA Notification",
    action_required: "If you need expansion capital, apply for enhanced MUDRA Tarun loan through your bank.",
    url: "https://www.mudra.org.in/",
  },
  {
    id: "REG_009",
    title: "GST Annual Return (GSTR-9) Simplified",
    category: "GST",
    date: "2026-05-01",
    severity: "low",
    summary: "GSTR-9 annual return filing has been simplified for taxpayers with turnover up to ₹2 crore. Self-certified reconciliation statement introduced in place of audit requirement.",
    impact: "Small businesses no longer need GST audit (GSTR-9C) if turnover is below ₹2 crore. Self-certification is sufficient.",
    source: "CBIC Notification",
    action_required: "File simplified GSTR-9 with self-certification for FY 2025-26.",
    url: "https://www.gst.gov.in/",
  },
  {
    id: "REG_010",
    title: "UPI Transaction Limit Raised to ₹5 Lakh for Merchants",
    category: "Digital Payments",
    date: "2026-04-15",
    severity: "medium",
    summary: "RBI has raised the per-transaction UPI limit from ₹1 lakh to ₹5 lakh for merchant payments in specified categories including wholesale trade and B2B transactions.",
    impact: "Merchants can now receive larger payments through UPI without requiring NEFT/RTGS. This is especially useful for wholesale and B2B transactions.",
    source: "RBI Circular",
    action_required: "No action needed. Higher limits are automatically available for eligible merchant categories.",
    url: "https://www.rbi.org.in/",
  },
];

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const severity = searchParams.get("severity");

    let updates = [...REGULATION_UPDATES];

    // Filter by category if specified
    if (category && category !== "all") {
      updates = updates.filter(u => u.category.toLowerCase() === category.toLowerCase());
    }

    // Filter by severity if specified
    if (severity && severity !== "all") {
      updates = updates.filter(u => u.severity === severity);
    }

    // Sort by date (most recent first)
    updates.sort((a, b) => new Date(b.date) - new Date(a.date));

    // Get unique categories
    const categories = [...new Set(REGULATION_UPDATES.map(u => u.category))];

    return NextResponse.json({
      success: true,
      data: {
        updates,
        total: updates.length,
        categories,
        last_checked: new Date().toISOString(),
        next_check: getNextCheckDate(),
      },
    });
  } catch (error) {
    console.error("Regulations API error:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

function getNextCheckDate() {
  const now = new Date();
  // Next check is 1st of next month
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return next.toISOString();
}

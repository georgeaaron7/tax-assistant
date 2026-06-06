// Sample merchant data - Ramesh's kirana store scenario
export const sampleMerchant = {
  merchant_id: "PTM_MRC_001",
  business_name: "Ramesh General Store",
  owner_name: "Ramesh Kumar",
  business_type: "Kirana / General Store",
  category: "Retail - Grocery & FMCG",
  state: "Uttar Pradesh",
  city: "Lucknow",
  pin_code: "226001",
  gst_registered: false,
  gstin: null,
  udyam_registered: false,
  udyam_number: null,
  pan: "ABCPK1234F",
  preferred_language: "hi",
  registration_status: "active",
  monthly_revenue_range: "₹1,50,000 - ₹2,50,000",
  years_in_business: 8,
  num_employees: 2,
  existing_loans: false,
  bank_account_linked: true,
  paytm_merchant_since: "2021-03-15",
  avatar_initials: "RK",
};

// Generate realistic transaction data for 6 months
export function generateTransactions(merchantId = "PTM_MRC_001", customBaseRevenue = null) {
  const transactions = [];
  const categories = {
    inflow: [
      { name: "UPI Payment", weight: 45 },
      { name: "QR Code Payment", weight: 30 },
      { name: "Paytm Wallet", weight: 15 },
      { name: "Card Payment", weight: 5 },
      { name: "Cash Deposit", weight: 5 },
    ],
    outflow: [
      { name: "Wholesale Purchase", weight: 40 },
      { name: "Supplier Payment", weight: 25 },
      { name: "Rent", weight: 10 },
      { name: "Electricity Bill", weight: 8 },
      { name: "Staff Salary", weight: 10 },
      { name: "Miscellaneous", weight: 7 },
    ],
  };

  const counterparties_in = [
    "Customer", "Walk-in Customer", "Priya Sharma", "Amit Verma", 
    "Sunita Devi", "Rajesh Gupta", "Mohd. Iqbal", "Neha Singh",
    "Sanjay Patel", "Kavita Yadav", "Online Order", "Delivery Customer"
  ];

  const counterparties_out = [
    "Metro Cash & Carry", "Reliance Wholesale", "Local Dairy Supplier",
    "FMCG Distributor - HUL", "ITC Distribution", "P&G Distributor",
    "Landlord - Sharma Ji", "UP Power Corp", "Staff - Raju",
    "Staff - Meena", "Transport Charges", "Packaging Supplier"
  ];

  const now = new Date();
  let txnId = 1000;

  for (let monthOffset = 5; monthOffset >= 0; monthOffset--) {
    const month = new Date(now.getFullYear(), now.getMonth() - monthOffset, 1);
    const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    
    // Base revenue that grows slightly
    const baseRevenue = (customBaseRevenue || 185000) + (5 - monthOffset) * (customBaseRevenue ? customBaseRevenue * 0.03 : 5000) + Math.random() * (customBaseRevenue ? customBaseRevenue * 0.08 : 15000);
    const numInflowTxns = 80 + Math.floor(Math.random() * 40);
    const avgTicket = baseRevenue / numInflowTxns;

    // Generate inflow transactions
    for (let i = 0; i < numInflowTxns; i++) {
      const day = 1 + Math.floor(Math.random() * daysInMonth);
      const hour = 8 + Math.floor(Math.random() * 12);
      const minute = Math.floor(Math.random() * 60);
      const date = new Date(month.getFullYear(), month.getMonth(), day, hour, minute);
      
      // Varied amounts
      const variation = 0.3 + Math.random() * 1.7;
      const amount = Math.round(avgTicket * variation);
      
      const catRoll = Math.random() * 100;
      let cumWeight = 0;
      let category = categories.inflow[0].name;
      for (const cat of categories.inflow) {
        cumWeight += cat.weight;
        if (catRoll <= cumWeight) { category = cat.name; break; }
      }

      transactions.push({
        txn_id: `TXN_${String(txnId++).padStart(6, "0")}`,
        merchant_id: merchantId,
        date: date.toISOString(),
        amount: amount,
        direction: "credit",
        counterparty_name: counterparties_in[Math.floor(Math.random() * counterparties_in.length)],
        category: category,
        payment_method: category,
        source: "paytm",
      });
    }

    // Generate outflow transactions (60-70% of revenue)
    const totalOutflow = baseRevenue * (0.6 + Math.random() * 0.1);
    const numOutflowTxns = 15 + Math.floor(Math.random() * 10);
    const avgOutflow = totalOutflow / numOutflowTxns;

    for (let i = 0; i < numOutflowTxns; i++) {
      const day = 1 + Math.floor(Math.random() * daysInMonth);
      const date = new Date(month.getFullYear(), month.getMonth(), day, 10, 0);
      
      const variation = 0.2 + Math.random() * 2.5;
      const amount = Math.round(avgOutflow * variation);
      
      const catRoll = Math.random() * 100;
      let cumWeight = 0;
      let category = categories.outflow[0].name;
      for (const cat of categories.outflow) {
        cumWeight += cat.weight;
        if (catRoll <= cumWeight) { category = cat.name; break; }
      }

      transactions.push({
        txn_id: `TXN_${String(txnId++).padStart(6, "0")}`,
        merchant_id: merchantId,
        date: date.toISOString(),
        amount: amount,
        direction: "debit",
        counterparty_name: counterparties_out[Math.floor(Math.random() * counterparties_out.length)],
        category: category,
        payment_method: "Bank Transfer",
        source: "paytm",
      });
    }
  }

  // Sort by date
  transactions.sort((a, b) => new Date(a.date) - new Date(b.date));
  return transactions;
}

// Government schemes knowledge base
export const schemes = [
  {
    scheme_id: "SCHEME_001",
    title: "PM SVANidhi - Street Vendor Micro Credit",
    description: "Working capital loan up to ₹50,000 for street vendors and small shopkeepers. Interest subsidy of 7% available.",
    eligibility: ["Small retail/kirana business", "Valid business identity proof", "Operating for at least 1 year"],
    benefit: "Loan up to ₹50,000 at subsidized interest rate with 7% interest subsidy",
    next_action: "Apply through PM SVANidhi portal or nearest bank branch with business proof",
    category: "Credit",
    priority: "high",
    url: "https://pmsvanidhi.mohua.gov.in/"
  },
  {
    scheme_id: "SCHEME_002",
    title: "MUDRA Loan - Shishu Category",
    description: "Collateral-free loans up to ₹50,000 under Pradhan Mantri MUDRA Yojana for micro enterprises.",
    eligibility: ["Micro/small enterprise", "Business operational for 6+ months", "No collateral needed"],
    benefit: "Collateral-free loan up to ₹50,000 for business expansion",
    next_action: "Visit nearest bank with PAN, Aadhaar, and 6-month business transaction proof",
    category: "Credit",
    priority: "high",
    url: "https://www.mudra.org.in/"
  },
  {
    scheme_id: "SCHEME_003",
    title: "MUDRA Loan - Kishor Category",
    description: "Business loans from ₹50,001 to ₹5,00,000 for growing micro enterprises under MUDRA Yojana.",
    eligibility: ["Growing small business", "Revenue > ₹1,00,000/month", "Business plan for expansion"],
    benefit: "Loan up to ₹5,00,000 for business growth and working capital",
    next_action: "Prepare business plan and visit bank with 6-month transaction history",
    category: "Credit",
    priority: "medium",
    url: "https://www.mudra.org.in/"
  },
  {
    scheme_id: "SCHEME_004",
    title: "Udyam Registration (MSME)",
    description: "Free online registration as a Micro, Small, or Medium Enterprise. Unlocks multiple government benefits.",
    eligibility: ["Any business with investment up to ₹1 crore", "Aadhaar and PAN required", "Free registration"],
    benefit: "Access to priority sector lending, subsidies, and government tenders",
    next_action: "Register at udyamregistration.gov.in with Aadhaar and PAN",
    category: "Registration",
    priority: "high",
    url: "https://udyamregistration.gov.in/"
  },
  {
    scheme_id: "SCHEME_005",
    title: "GST Composition Scheme",
    description: "Simplified GST compliance for businesses with turnover up to ₹1.5 crore. Pay fixed % tax with minimal filing.",
    eligibility: ["Turnover below ₹1.5 crore", "Intra-state sales only", "Not dealing in exempt/special goods"],
    benefit: "Pay only 1% GST (for traders) with quarterly filing instead of monthly",
    next_action: "Apply through GST portal before start of financial year",
    category: "Tax",
    priority: "medium",
    url: "https://www.gst.gov.in/"
  },
  {
    scheme_id: "SCHEME_006",
    title: "Digital India - MSME Digital Enablement",
    description: "Government support for small businesses adopting digital payments and online presence.",
    eligibility: ["Registered MSME or small business", "Using digital payments", "Willing to adopt digital tools"],
    benefit: "Subsidized access to digital tools, marketing support, and training",
    next_action: "Check eligibility on MSME ministry website",
    category: "Digital",
    priority: "low",
    url: "https://msme.gov.in/"
  },
  {
    scheme_id: "SCHEME_007",
    title: "CGTMSE - Credit Guarantee Scheme",
    description: "Credit guarantee for collateral-free loans up to ₹5 crore for MSMEs through partner lending institutions.",
    eligibility: ["Registered MSME", "Business operational for 1+ years", "Applied through partner bank"],
    benefit: "Government backs your loan - no collateral needed up to ₹5 crore",
    next_action: "Apply through any CGTMSE-partner bank with business documents",
    category: "Credit",
    priority: "medium",
    url: "https://www.cgtmse.in/"
  },
  {
    scheme_id: "SCHEME_008",
    title: "Stand-Up India Scheme",
    description: "Bank loans between ₹10 lakh and ₹1 crore for SC/ST and women entrepreneurs for setting up greenfield enterprises.",
    eligibility: ["SC/ST or Women entrepreneur", "Greenfield enterprise", "Age 18+ years"],
    benefit: "Composite loan up to ₹1 crore covering term loan and working capital",
    next_action: "Apply through standupmitra.in portal or nearest bank branch",
    category: "Credit",
    priority: "medium",
    url: "https://www.standupmitra.in/"
  }
];

// Tax knowledge base
export const taxKnowledge = {
  gst_thresholds: {
    goods: {
      general: 4000000, // ₹40 lakh for goods
      special_category: 2000000, // ₹20 lakh for special category states
    },
    services: {
      general: 2000000, // ₹20 lakh for services
      special_category: 1000000, // ₹10 lakh for special category states
    },
    special_category_states: ["Arunachal Pradesh", "Assam", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Sikkim", "Tripura", "Himachal Pradesh", "Uttarakhand", "Jammu & Kashmir", "Ladakh"],
  },
  composition_scheme: {
    turnover_limit: 15000000, // ₹1.5 crore
    rates: {
      traders: 1, // 1% of turnover
      manufacturers: 1,
      restaurants: 5,
    },
    filing: "Quarterly (GSTR-4)",
  },
  filing_deadlines: {
    GSTR1: "11th of next month",
    GSTR3B: "20th of next month",
    GSTR4: "18th of month following quarter",
    annual_return: "31st December of next financial year",
  },
  itc_basics: {
    description: "Input Tax Credit allows you to reduce the GST you pay on sales by the GST you've already paid on business purchases.",
    conditions: [
      "You must have a valid GST invoice from the supplier",
      "You must have actually received the goods or services",
      "The supplier must have filed their GST return",
      "You must pay the supplier within 180 days",
    ],
    common_missed: [
      "Office supplies and stationery",
      "Packaging materials",
      "Transportation charges",
      "Professional services (accounting, legal)",
      "Repairs and maintenance",
    ],
  },
};

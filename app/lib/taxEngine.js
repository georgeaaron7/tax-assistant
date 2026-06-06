// Tax Estimation Engine
import { taxKnowledge } from "../data/merchants";

export function computeTaxInsights(merchant, transactions) {
  const monthlyData = aggregateMonthly(transactions);
  const annualizedTurnover = computeAnnualizedTurnover(monthlyData);
  const thresholdStatus = checkGSTThreshold(merchant, annualizedTurnover);
  const liability = estimateGSTLiability(merchant, monthlyData);
  const itcOpportunities = detectITCOpportunities(transactions);
  const deadlines = getUpcomingDeadlines(merchant);

  return {
    monthly_data: monthlyData,
    annualized_turnover: annualizedTurnover,
    threshold: thresholdStatus,
    estimated_liability: liability,
    itc_opportunities: itcOpportunities,
    deadlines: deadlines,
    confidence_level: transactions.length > 300 ? "high" : transactions.length > 100 ? "medium" : "low",
    disclaimer: "These are estimates based on your Paytm transaction history. Consult a CA for official tax advice.",
  };
}

function aggregateMonthly(transactions) {
  const monthly = {};

  transactions.forEach((txn) => {
    const date = new Date(txn.date);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

    if (!monthly[key]) {
      monthly[key] = {
        month: key,
        label: date.toLocaleDateString("en-IN", { month: "short", year: "numeric" }),
        total_inflow: 0,
        total_outflow: 0,
        txn_count_in: 0,
        txn_count_out: 0,
        categories_in: {},
        categories_out: {},
        active_days: new Set(),
      };
    }

    const m = monthly[key];
    m.active_days.add(date.getDate());

    if (txn.direction === "credit") {
      m.total_inflow += txn.amount;
      m.txn_count_in++;
      m.categories_in[txn.category] = (m.categories_in[txn.category] || 0) + txn.amount;
    } else {
      m.total_outflow += txn.amount;
      m.txn_count_out++;
      m.categories_out[txn.category] = (m.categories_out[txn.category] || 0) + txn.amount;
    }
  });

  // Convert Sets to counts and sort
  return Object.values(monthly)
    .map((m) => ({
      ...m,
      active_days: m.active_days.size,
      net_income: m.total_inflow - m.total_outflow,
      profit_margin: ((m.total_inflow - m.total_outflow) / m.total_inflow * 100).toFixed(1),
    }))
    .sort((a, b) => a.month.localeCompare(b.month));
}

function computeAnnualizedTurnover(monthlyData) {
  if (monthlyData.length === 0) return 0;
  const avgMonthly = monthlyData.reduce((sum, m) => sum + m.total_inflow, 0) / monthlyData.length;
  return Math.round(avgMonthly * 12);
}

function checkGSTThreshold(merchant, annualizedTurnover) {
  const isSpecialState = taxKnowledge.gst_thresholds.special_category_states.includes(merchant.state);
  const threshold = isSpecialState
    ? taxKnowledge.gst_thresholds.goods.special_category
    : taxKnowledge.gst_thresholds.goods.general;

  const percentage = (annualizedTurnover / threshold) * 100;
  let status, message, action;

  if (percentage >= 100) {
    status = "exceeded";
    message = `Your estimated annual turnover (₹${(annualizedTurnover / 100000).toFixed(1)}L) exceeds the GST registration threshold of ₹${(threshold / 100000).toFixed(0)}L for ${merchant.state}.`;
    action = "GST registration is mandatory. Please register on gst.gov.in or consult a CA immediately.";
  } else if (percentage >= 80) {
    status = "approaching";
    message = `Your estimated annual turnover (₹${(annualizedTurnover / 100000).toFixed(1)}L) is at ${percentage.toFixed(0)}% of the GST threshold. You may need to register soon.`;
    action = "Start preparing GST registration documents. Consider registering proactively to claim Input Tax Credit.";
  } else if (percentage >= 60) {
    status = "monitor";
    message = `Your estimated turnover is at ${percentage.toFixed(0)}% of the GST threshold. Keep monitoring.`;
    action = "Track your monthly revenue. If growth continues, you may cross the threshold this year.";
  } else {
    status = "safe";
    message = `Your estimated turnover is well below the GST threshold at ${percentage.toFixed(0)}%.`;
    action = "No GST registration required currently. You may still voluntarily register to claim ITC.";
  }

  return {
    status,
    threshold,
    annualized_turnover: annualizedTurnover,
    percentage: Math.round(percentage),
    message,
    action,
    is_special_state: isSpecialState,
  };
}

function estimateGSTLiability(merchant, monthlyData) {
  if (!merchant.gst_registered) {
    return {
      applicable: false,
      message: "GST liability estimation requires GST registration.",
      estimated_monthly: 0,
    };
  }

  // For registered merchants, estimate liability
  const latestMonth = monthlyData[monthlyData.length - 1];
  if (!latestMonth) return { applicable: false, message: "No data available", estimated_monthly: 0 };

  const outputTax = latestMonth.total_inflow * 0.05; // Assuming 5% GST rate for goods
  const inputTax = latestMonth.total_outflow * 0.04; // Lower rate on inputs assumed
  const netLiability = Math.max(0, outputTax - inputTax);

  return {
    applicable: true,
    output_tax: Math.round(outputTax),
    input_tax: Math.round(inputTax),
    net_liability: Math.round(netLiability),
    estimated_monthly: Math.round(netLiability),
    gst_rate_assumed: "5%",
    message: `Estimated monthly GST liability: ₹${Math.round(netLiability).toLocaleString("en-IN")}`,
  };
}

function detectITCOpportunities(transactions) {
  const outflowByCategory = {};
  transactions
    .filter((t) => t.direction === "debit")
    .forEach((t) => {
      outflowByCategory[t.category] = (outflowByCategory[t.category] || 0) + t.amount;
    });

  const opportunities = [];
  const itcCategories = {
    "Wholesale Purchase": { rate: 5, desc: "GST paid on wholesale goods purchases" },
    "Supplier Payment": { rate: 5, desc: "GST on supplier invoices" },
    "Rent": { rate: 18, desc: "GST paid on commercial rent (if landlord is registered)" },
    "Electricity Bill": { rate: 18, desc: "GST on electricity charges" },
    "Miscellaneous": { rate: 12, desc: "GST on various business expenses" },
  };

  for (const [cat, amount] of Object.entries(outflowByCategory)) {
    if (itcCategories[cat]) {
      const potentialITC = Math.round(amount * (itcCategories[cat].rate / 100));
      if (potentialITC > 500) {
        opportunities.push({
          category: cat,
          total_spend: amount,
          potential_itc: potentialITC,
          gst_rate: itcCategories[cat].rate + "%",
          description: itcCategories[cat].desc,
          action: `Collect GST invoices for ${cat.toLowerCase()} to claim ITC of ~₹${potentialITC.toLocaleString("en-IN")}`,
        });
      }
    }
  }

  return opportunities.sort((a, b) => b.potential_itc - a.potential_itc);
}

function getUpcomingDeadlines(merchant) {
  const now = new Date();
  const deadlines = [];

  if (merchant.gst_registered) {
    // GSTR-1 deadline
    const gstr1Date = new Date(now.getFullYear(), now.getMonth() + 1, 11);
    deadlines.push({
      name: "GSTR-1 Filing",
      date: gstr1Date.toISOString(),
      description: "Monthly return for outward supplies",
      days_remaining: Math.ceil((gstr1Date - now) / (1000 * 60 * 60 * 24)),
      urgency: Math.ceil((gstr1Date - now) / (1000 * 60 * 60 * 24)) <= 5 ? "high" : "normal",
    });

    // GSTR-3B deadline
    const gstr3bDate = new Date(now.getFullYear(), now.getMonth() + 1, 20);
    deadlines.push({
      name: "GSTR-3B Filing",
      date: gstr3bDate.toISOString(),
      description: "Monthly summary return and tax payment",
      days_remaining: Math.ceil((gstr3bDate - now) / (1000 * 60 * 60 * 24)),
      urgency: Math.ceil((gstr3bDate - now) / (1000 * 60 * 60 * 24)) <= 5 ? "high" : "normal",
    });
  }

  // ITR deadline (July 31)
  const itrDate = new Date(now.getFullYear(), 6, 31);
  if (itrDate > now) {
    deadlines.push({
      name: "Income Tax Return",
      date: itrDate.toISOString(),
      description: "Annual income tax return filing deadline",
      days_remaining: Math.ceil((itrDate - now) / (1000 * 60 * 60 * 24)),
      urgency: Math.ceil((itrDate - now) / (1000 * 60 * 60 * 24)) <= 30 ? "high" : "normal",
    });
  }

  return deadlines;
}

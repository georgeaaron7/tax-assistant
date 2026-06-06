// Loan Readiness Scoring Engine

export function computeLoanReadiness(merchant, transactions, taxInsights) {
  const monthlyData = taxInsights.monthly_data;
  
  const features = {
    revenue_consistency: computeRevenueConsistency(monthlyData),
    monthly_growth: computeGrowthTrend(monthlyData),
    transaction_frequency: computeTransactionFrequency(monthlyData),
    active_days_ratio: computeActiveDaysRatio(monthlyData),
    avg_ticket_size: computeAvgTicketSize(transactions),
    digital_payment_share: computeDigitalShare(transactions),
    compliance_indicator: computeComplianceScore(merchant, taxInsights),
    documentation_status: computeDocumentationScore(merchant),
    profit_margin: computeProfitMargin(monthlyData),
    business_vintage: computeBusinessVintage(merchant),
  };

  // Weighted scoring
  const weights = {
    revenue_consistency: 0.20,
    monthly_growth: 0.12,
    transaction_frequency: 0.10,
    active_days_ratio: 0.08,
    avg_ticket_size: 0.05,
    digital_payment_share: 0.10,
    compliance_indicator: 0.15,
    documentation_status: 0.10,
    profit_margin: 0.05,
    business_vintage: 0.05,
  };

  let totalScore = 0;
  const featureScores = {};
  const strengths = [];
  const gaps = [];

  for (const [key, value] of Object.entries(features)) {
    const score = Math.min(100, Math.max(0, value.score));
    const weighted = score * (weights[key] || 0);
    totalScore += weighted;
    featureScores[key] = {
      raw_score: score,
      weighted_score: Math.round(weighted * 10) / 10,
      weight: weights[key],
      label: value.label,
      explanation: value.explanation,
    };

    if (score >= 70) {
      strengths.push({ factor: value.label, score, explanation: value.explanation });
    } else {
      gaps.push({ factor: value.label, score, explanation: value.explanation, suggestion: value.suggestion });
    }
  }

  const finalScore = Math.round(totalScore);
  
  // Sort strengths and gaps
  strengths.sort((a, b) => b.score - a.score);
  gaps.sort((a, b) => a.score - b.score);

  return {
    score: finalScore,
    grade: getGrade(finalScore),
    features: featureScores,
    top_strengths: strengths.slice(0, 3),
    top_gaps: gaps.slice(0, 3),
    improvement_suggestions: generateSuggestions(gaps, merchant),
    lender_summary: generateLenderSummary(merchant, finalScore, monthlyData, strengths, gaps),
    confidence: taxInsights.confidence_level,
  };
}

function computeRevenueConsistency(monthlyData) {
  if (monthlyData.length < 2) return { score: 50, label: "Revenue Consistency", explanation: "Insufficient data", suggestion: "Maintain 6+ months of transaction history" };
  
  const revenues = monthlyData.map((m) => m.total_inflow);
  const avg = revenues.reduce((s, r) => s + r, 0) / revenues.length;
  const variance = revenues.reduce((s, r) => s + Math.pow(r - avg, 2), 0) / revenues.length;
  const cv = Math.sqrt(variance) / avg; // Coefficient of variation
  
  const score = Math.max(0, Math.min(100, 100 - cv * 200));
  const stableMonths = revenues.filter((r) => Math.abs(r - avg) / avg < 0.25).length;

  return {
    score: Math.round(score),
    label: "Revenue Consistency",
    explanation: `${stableMonths} of ${monthlyData.length} months show stable revenue (within 25% of average ₹${Math.round(avg).toLocaleString("en-IN")}/month)`,
    suggestion: "Maintain consistent monthly sales to show revenue stability to lenders",
  };
}

function computeGrowthTrend(monthlyData) {
  if (monthlyData.length < 3) return { score: 50, label: "Revenue Growth", explanation: "Insufficient data", suggestion: "More history needed" };
  
  const revenues = monthlyData.map((m) => m.total_inflow);
  const firstHalf = revenues.slice(0, Math.floor(revenues.length / 2));
  const secondHalf = revenues.slice(Math.floor(revenues.length / 2));
  
  const avgFirst = firstHalf.reduce((s, r) => s + r, 0) / firstHalf.length;
  const avgSecond = secondHalf.reduce((s, r) => s + r, 0) / secondHalf.length;
  const growthRate = ((avgSecond - avgFirst) / avgFirst) * 100;
  
  let score;
  if (growthRate > 15) score = 90;
  else if (growthRate > 5) score = 75;
  else if (growthRate > 0) score = 60;
  else if (growthRate > -5) score = 45;
  else score = 25;

  return {
    score,
    label: "Revenue Growth",
    explanation: `${growthRate > 0 ? "+" : ""}${growthRate.toFixed(1)}% revenue growth comparing recent months to earlier months`,
    suggestion: growthRate < 5 ? "Focus on increasing sales or adding new revenue channels" : "Maintain current growth trajectory",
  };
}

function computeTransactionFrequency(monthlyData) {
  if (monthlyData.length === 0) return { score: 0, label: "Transaction Frequency", explanation: "No data", suggestion: "Process more digital transactions" };
  
  const avgTxns = monthlyData.reduce((s, m) => s + m.txn_count_in, 0) / monthlyData.length;
  let score;
  if (avgTxns > 100) score = 95;
  else if (avgTxns > 70) score = 80;
  else if (avgTxns > 40) score = 65;
  else if (avgTxns > 20) score = 50;
  else score = 30;

  return {
    score,
    label: "Transaction Frequency",
    explanation: `Average ${Math.round(avgTxns)} incoming transactions per month`,
    suggestion: avgTxns < 70 ? "Encourage more customers to pay digitally via Paytm QR" : "Strong digital transaction volume",
  };
}

function computeActiveDaysRatio(monthlyData) {
  if (monthlyData.length === 0) return { score: 0, label: "Business Activity", explanation: "No data", suggestion: "More data needed" };
  
  const avgActiveDays = monthlyData.reduce((s, m) => s + m.active_days, 0) / monthlyData.length;
  const score = Math.min(100, (avgActiveDays / 26) * 100);

  return {
    score: Math.round(score),
    label: "Business Activity",
    explanation: `Active on average ${Math.round(avgActiveDays)} days per month`,
    suggestion: avgActiveDays < 22 ? "Ensure consistent daily business activity" : "Healthy daily activity level",
  };
}

function computeAvgTicketSize(transactions) {
  const inflows = transactions.filter((t) => t.direction === "credit");
  if (inflows.length === 0) return { score: 0, label: "Average Transaction Size", explanation: "No data", suggestion: "More data needed" };
  
  const avgTicket = inflows.reduce((s, t) => s + t.amount, 0) / inflows.length;
  let score;
  if (avgTicket > 2000) score = 85;
  else if (avgTicket > 1000) score = 70;
  else if (avgTicket > 500) score = 55;
  else score = 40;

  return {
    score,
    label: "Average Transaction Size",
    explanation: `Average transaction of ₹${Math.round(avgTicket).toLocaleString("en-IN")}`,
    suggestion: avgTicket < 1000 ? "Larger transaction sizes indicate stronger business" : "Healthy transaction sizes",
  };
}

function computeDigitalShare(transactions) {
  const digital = transactions.filter((t) =>
    ["UPI Payment", "QR Code Payment", "Paytm Wallet", "Card Payment"].includes(t.category)
  ).length;
  const total = transactions.length;
  const ratio = total > 0 ? digital / total : 0;
  const score = Math.min(100, ratio * 120);

  return {
    score: Math.round(score),
    label: "Digital Payment Share",
    explanation: `${Math.round(ratio * 100)}% of transactions are digital payments`,
    suggestion: ratio < 0.7 ? "Increase digital payment acceptance" : "Strong digital payment adoption",
  };
}

function computeComplianceScore(merchant, taxInsights) {
  let score = 40; // Base
  
  if (merchant.gst_registered) score += 25;
  if (merchant.udyam_registered) score += 15;
  if (merchant.pan) score += 10;
  if (merchant.bank_account_linked) score += 10;
  
  if (taxInsights.threshold?.status === "exceeded" && !merchant.gst_registered) {
    score -= 20;
  }

  return {
    score: Math.min(100, Math.max(0, score)),
    label: "Tax Compliance",
    explanation: merchant.gst_registered
      ? "GST registered with linked business records"
      : "Not yet GST registered. Registration improves credibility with lenders.",
    suggestion: !merchant.gst_registered
      ? "Register for GST to improve compliance score and unlock ITC benefits"
      : "Maintain timely filing to keep compliance score high",
  };
}

function computeDocumentationScore(merchant) {
  let score = 0;
  const checks = [];
  
  if (merchant.pan) { score += 20; checks.push("PAN ✓"); }
  if (merchant.gst_registered) { score += 20; checks.push("GSTIN ✓"); }
  if (merchant.udyam_registered) { score += 15; checks.push("Udyam ✓"); }
  if (merchant.bank_account_linked) { score += 20; checks.push("Bank Account ✓"); }
  if (merchant.business_name) { score += 10; checks.push("Business Name ✓"); }
  if (merchant.years_in_business > 2) { score += 15; checks.push("Business Vintage ✓"); }

  const missing = [];
  if (!merchant.gst_registered) missing.push("GST Registration");
  if (!merchant.udyam_registered) missing.push("Udyam Registration");

  return {
    score: Math.min(100, score),
    label: "Documentation",
    explanation: `Documents verified: ${checks.join(", ")}${missing.length > 0 ? `. Missing: ${missing.join(", ")}` : ""}`,
    suggestion: missing.length > 0 ? `Complete: ${missing.join(", ")} to strengthen your profile` : "Good documentation coverage",
  };
}

function computeProfitMargin(monthlyData) {
  if (monthlyData.length === 0) return { score: 0, label: "Profit Margin", explanation: "No data", suggestion: "More data needed" };
  
  const avgMargin = monthlyData.reduce((s, m) => s + parseFloat(m.profit_margin), 0) / monthlyData.length;
  let score;
  if (avgMargin > 30) score = 90;
  else if (avgMargin > 20) score = 75;
  else if (avgMargin > 10) score = 55;
  else score = 35;

  return {
    score,
    label: "Profit Margin",
    explanation: `Average profit margin of ${avgMargin.toFixed(1)}% over ${monthlyData.length} months`,
    suggestion: avgMargin < 20 ? "Look for ways to improve margins through better supplier terms" : "Healthy profit margins",
  };
}

function computeBusinessVintage(merchant) {
  const years = merchant.years_in_business || 0;
  let score;
  if (years >= 5) score = 90;
  else if (years >= 3) score = 70;
  else if (years >= 1) score = 50;
  else score = 25;

  return {
    score,
    label: "Business Vintage",
    explanation: `${years} years in business`,
    suggestion: years < 3 ? "Longer business track record improves loan eligibility" : "Strong business vintage",
  };
}

function getGrade(score) {
  if (score >= 80) return { letter: "A", label: "Excellent", color: "#10b981" };
  if (score >= 65) return { letter: "B", label: "Good", color: "#3b82f6" };
  if (score >= 50) return { letter: "C", label: "Fair", color: "#f59e0b" };
  if (score >= 35) return { letter: "D", label: "Needs Work", color: "#f97316" };
  return { letter: "E", label: "Poor", color: "#ef4444" };
}

function generateSuggestions(gaps, merchant) {
  const suggestions = [];
  
  gaps.forEach((gap) => {
    if (gap.suggestion) {
      suggestions.push({
        priority: gap.score < 40 ? "high" : "medium",
        action: gap.suggestion,
        impact: `Could improve your score by ~${Math.round((70 - gap.score) * 0.15)} points`,
        factor: gap.factor,
      });
    }
  });

  if (!merchant.gst_registered) {
    suggestions.push({
      priority: "high",
      action: "Register for GST at gst.gov.in",
      impact: "Significantly improves compliance and documentation scores",
      factor: "Tax Compliance",
    });
  }

  if (!merchant.udyam_registered) {
    suggestions.push({
      priority: "medium",
      action: "Complete Udyam Registration at udyamregistration.gov.in (free)",
      impact: "Unlocks MSME benefits and improves documentation score",
      factor: "Documentation",
    });
  }

  return suggestions.sort((a, b) => (a.priority === "high" ? -1 : 1));
}

function generateLenderSummary(merchant, score, monthlyData, strengths, gaps) {
  const avgRevenue = monthlyData.length > 0
    ? monthlyData.reduce((s, m) => s + m.total_inflow, 0) / monthlyData.length
    : 0;
  
  const avgExpense = monthlyData.length > 0
    ? monthlyData.reduce((s, m) => s + m.total_outflow, 0) / monthlyData.length
    : 0;

  return {
    business_name: merchant.business_name,
    business_type: merchant.business_type,
    location: `${merchant.city}, ${merchant.state}`,
    years_in_business: merchant.years_in_business,
    readiness_score: score,
    grade: getGrade(score),
    avg_monthly_revenue: Math.round(avgRevenue),
    avg_monthly_expense: Math.round(avgExpense),
    avg_monthly_net: Math.round(avgRevenue - avgExpense),
    data_months: monthlyData.length,
    gst_status: merchant.gst_registered ? "Registered" : "Not Registered",
    key_strengths: strengths.map((s) => s.explanation),
    areas_for_improvement: gaps.map((g) => g.explanation),
    data_source: "Paytm Merchant Transaction History",
    generated_date: new Date().toISOString(),
    disclaimer: "This profile is generated from digital payment data and does not constitute a credit decision.",
  };
}

// Scheme Matching Engine

import { schemes } from "../data/merchants";

export function matchSchemes(merchant, taxInsights, loanReadiness) {
  const matched = [];

  for (const scheme of schemes) {
    const eligibility = checkEligibility(scheme, merchant, taxInsights, loanReadiness);
    if (eligibility.eligible) {
      matched.push({
        ...scheme,
        match_score: eligibility.score,
        eligibility_reason: eligibility.reason,
        relevance: eligibility.relevance,
      });
    }
  }

  // Sort by priority and match score
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  matched.sort((a, b) => {
    const pDiff = (priorityOrder[a.priority] || 2) - (priorityOrder[b.priority] || 2);
    if (pDiff !== 0) return pDiff;
    return b.match_score - a.match_score;
  });

  return matched;
}

function checkEligibility(scheme, merchant, taxInsights, loanReadiness) {
  let score = 50; // Base score
  let reasons = [];
  let relevance = "medium";

  switch (scheme.scheme_id) {
    case "SCHEME_001": // PM SVANidhi
      if (["Kirana / General Store", "Tea Stall", "Street Food"].includes(merchant.business_type)) {
        score += 30;
        reasons.push("Your business type qualifies for street vendor micro credit");
      }
      if (merchant.years_in_business >= 1) {
        score += 20;
        reasons.push(`${merchant.years_in_business} years in business meets minimum requirement`);
      }
      if (!merchant.existing_loans) {
        relevance = "high";
        reasons.push("You don't have existing loans - good candidate for first business credit");
      }
      break;

    case "SCHEME_002": // MUDRA Shishu
      score += 20;
      reasons.push("Micro enterprises qualify for collateral-free loans up to ₹50,000");
      if (taxInsights.annualized_turnover < 5000000) {
        score += 20;
        reasons.push("Your turnover fits micro enterprise category");
      }
      if (merchant.bank_account_linked) {
        score += 10;
        reasons.push("Linked bank account simplifies application");
      }
      relevance = "high";
      break;

    case "SCHEME_003": // MUDRA Kishor
      if (taxInsights.annualized_turnover > 1200000) {
        score += 30;
        reasons.push("Your annual revenue qualifies for Kishor category loans");
        relevance = "high";
      }
      if (loanReadiness?.score > 60) {
        score += 20;
        reasons.push(`Loan readiness score of ${loanReadiness.score}/100 shows business strength`);
      }
      break;

    case "SCHEME_004": // Udyam Registration
      if (!merchant.udyam_registered) {
        score += 40;
        reasons.push("You're not yet registered - Udyam registration is free and highly recommended");
        relevance = "high";
      } else {
        return { eligible: false, score: 0, reason: "Already registered" };
      }
      if (merchant.pan) {
        score += 10;
        reasons.push("PAN available for registration");
      }
      break;

    case "SCHEME_005": // GST Composition
      if (!merchant.gst_registered && taxInsights.threshold?.status === "approaching") {
        score += 30;
        reasons.push("As you approach GST threshold, composition scheme offers simplified compliance");
        relevance = "high";
      }
      if (taxInsights.annualized_turnover < 15000000) {
        score += 20;
        reasons.push("Your turnover is within composition scheme limit");
      }
      break;

    case "SCHEME_006": // Digital India
      score += 15;
      reasons.push("Your digital payment usage qualifies for digital enablement benefits");
      if (merchant.bank_account_linked) {
        score += 10;
        reasons.push("Already digitally enabled with linked accounts");
      }
      relevance = "low";
      break;

    case "SCHEME_007": // CGTMSE
      if (merchant.udyam_registered || merchant.years_in_business >= 1) {
        score += 25;
        reasons.push("Business vintage qualifies for credit guarantee scheme");
      }
      if (loanReadiness?.score > 50) {
        score += 15;
        reasons.push("Decent loan readiness improves chances");
        relevance = "medium";
      }
      break;

    case "SCHEME_008": // Stand-Up India
      score += 10;
      reasons.push("Available for SC/ST and women entrepreneurs");
      relevance = "low";
      break;

    default:
      score += 10;
      reasons.push("General eligibility");
  }

  return {
    eligible: score >= 40,
    score: Math.min(100, score),
    reason: reasons.join(". ") + ".",
    relevance,
  };
}

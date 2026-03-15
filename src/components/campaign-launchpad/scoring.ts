import { CampaignDraft, SimulatorPlatform } from "./types";

export interface FieldScore {
  field: string;
  label: string;
  score: number; // 0-100
  maxPoints: number;
  grade: "A" | "B" | "C" | "D" | "F";
  feedback: string;
  category: string;
}

export interface CampaignScore {
  overall: number;
  grade: "A" | "B" | "C" | "D" | "F";
  categoryScores: Record<string, { score: number; max: number; grade: string }>;
  fields: FieldScore[];
  warnings: string[];
  strengths: string[];
  recommendations: string[];
  launchReady: boolean;
}

function getGrade(pct: number): "A" | "B" | "C" | "D" | "F" {
  if (pct >= 90) return "A";
  if (pct >= 75) return "B";
  if (pct >= 60) return "C";
  if (pct >= 40) return "D";
  return "F";
}

function scoreField(value: string | boolean, label: string, category: string, maxPoints: number, feedback: { empty: string; partial: string; good: string }, minLength = 3): FieldScore {
  let score = 0;
  let fb = feedback.empty;
  
  if (typeof value === "boolean") {
    score = value ? maxPoints : 0;
    fb = value ? feedback.good : feedback.empty;
  } else if (value && value.trim().length >= minLength) {
    const len = value.trim().length;
    if (len >= 20) {
      score = maxPoints;
      fb = feedback.good;
    } else {
      score = Math.round(maxPoints * 0.6);
      fb = feedback.partial;
    }
  }

  return {
    field: label.toLowerCase().replace(/\s/g, "_"),
    label,
    score,
    maxPoints,
    grade: getGrade((score / maxPoints) * 100),
    feedback: fb,
    category,
  };
}

export function scoreCampaign(draft: CampaignDraft): CampaignScore {
  const fields: FieldScore[] = [];
  const warnings: string[] = [];
  const strengths: string[] = [];
  const recommendations: string[] = [];

  // Strategy scoring
  fields.push(scoreField(draft.strategy.objective, "Campaign Objective", "Strategy", 10, {
    empty: "No objective set — Meta/Google can't optimize without knowing your goal",
    partial: "Objective is vague. Be specific: leads, sales, or awareness",
    good: "Clear objective set ✓",
  }));
  fields.push(scoreField(draft.strategy.campaignName, "Campaign Name", "Strategy", 5, {
    empty: "Name your campaign using: [Offer]-[Platform]-[Objective]-[Date]",
    partial: "Add more detail to your campaign name for organization",
    good: "Well-structured campaign name ✓",
  }));
  fields.push(scoreField(draft.strategy.platformChoice, "Platform Selection", "Strategy", 8, {
    empty: "No platform chosen — this determines your entire ad setup",
    partial: "Platform selected",
    good: "Platform aligned with strategy ✓",
  }));

  // Audience scoring
  fields.push(scoreField(draft.audience.primaryAudience, "Primary Audience", "Audience", 12, {
    empty: "⚠️ Critical: No audience defined. You'll waste budget on wrong people",
    partial: "Audience needs more detail — describe demographics + psychographics",
    good: "Well-defined primary audience ✓",
  }));
  fields.push(scoreField(draft.audience.painPoints, "Pain Points", "Audience", 8, {
    empty: "Without pain points, your ad copy won't resonate emotionally",
    partial: "Add more specific pain points your audience experiences",
    good: "Strong pain point identification ✓",
  }));
  fields.push(scoreField(draft.audience.geography, "Geographic Targeting", "Audience", 6, {
    empty: "Set your target location — it affects reach estimates and costs",
    partial: "Location set",
    good: "Geographic targeting defined ✓",
  }));

  // Messaging scoring
  fields.push(scoreField(draft.messaging.cta, "Call to Action", "Messaging", 10, {
    empty: "⚠️ No CTA — people need to be told exactly what to do next",
    partial: "CTA exists but could be stronger. Use action verbs",
    good: "Clear, compelling CTA ✓",
  }));
  fields.push(scoreField(draft.messaging.corePromise, "Core Promise", "Messaging", 8, {
    empty: "What transformation are you promising? This drives conversions",
    partial: "Promise needs to be more specific and compelling",
    good: "Strong value proposition ✓",
  }));
  fields.push(scoreField(draft.messaging.socialProof, "Social Proof", "Messaging", 6, {
    empty: "Adding testimonials or results increases conversion 15-30%",
    partial: "Add specific numbers or outcomes to strengthen proof",
    good: "Solid social proof included ✓",
  }));

  // Budget scoring
  const budgetVal = draft.budget.dailyBudget || draft.budget.totalBudget;
  fields.push(scoreField(budgetVal, "Budget", "Budget", 10, {
    empty: "⚠️ No budget set — can't estimate results or viability",
    partial: "Budget set but may need adjustment based on platform",
    good: "Budget defined and within recommended range ✓",
  }));

  // Platform simulator scoring
  const sim = draft.simulator;
  if (sim.platform === "meta") {
    fields.push(scoreField(sim.meta.primaryText, "Ad Primary Text", "Ad Creative", 10, {
      empty: "⚠️ No ad copy — this is what people read before clicking",
      partial: "Ad copy needs more detail. Lead with pain/question, end with CTA",
      good: "Solid ad copy with clear hook ✓",
    }));
    fields.push(scoreField(sim.meta.headline, "Ad Headline", "Ad Creative", 8, {
      empty: "Missing headline — this is the most visible text in your ad",
      partial: "Headline could be punchier. Keep under 40 chars",
      good: "Compelling headline ✓",
    }));
    fields.push(scoreField(sim.meta.destinationUrl, "Destination URL", "Funnel", 8, {
      empty: "⚠️ No landing page URL — your ad leads nowhere",
      partial: "URL set",
      good: "Landing page connected ✓",
    }));
  } else if (sim.platform === "google") {
    fields.push(scoreField(sim.google.keywords, "Keywords", "Ad Creative", 12, {
      empty: "⚠️ No keywords — Google Search won't show your ads without them",
      partial: "Add more keywords. Aim for 10-15 per ad group",
      good: "Good keyword list with relevant terms ✓",
    }));
    fields.push(scoreField(sim.google.headlines, "Ad Headlines", "Ad Creative", 10, {
      empty: "Missing headlines — Google needs at least 3, ideally 15",
      partial: "Add more headline variations for better performance",
      good: "Multiple headline variations ✓",
    }));
    fields.push(scoreField(sim.google.landingPage, "Landing Page", "Funnel", 8, {
      empty: "⚠️ No landing page — your clicks go nowhere",
      partial: "URL set",
      good: "Landing page connected ✓",
    }));
  } else if (sim.platform === "linkedin") {
    fields.push(scoreField(sim.linkedin.introText, "Introductory Text", "Ad Creative", 10, {
      empty: "⚠️ No intro text — this is the main copy professionals see",
      partial: "Lead with authority: data point, industry insight, or question",
      good: "Strong professional copy ✓",
    }));
    fields.push(scoreField(sim.linkedin.headline, "Ad Headline", "Ad Creative", 8, {
      empty: "Missing headline — state the value clearly",
      partial: "Headline could be stronger for B2B audience",
      good: "Compelling B2B headline ✓",
    }));
    fields.push(scoreField(sim.linkedin.jobTitleTargeting, "Job Title Targeting", "Audience", 10, {
      empty: "LinkedIn's power is job-title targeting — don't skip this",
      partial: "Be more specific with job titles to reduce wasted spend",
      good: "Precise job title targeting ✓",
    }));
  }

  // Tracking scoring
  fields.push(scoreField(
    draft.tracking.metaPixelInstalled || draft.tracking.googleTagInstalled,
    "Conversion Tracking", "Tracking", 10, {
      empty: "⚠️ CRITICAL: No tracking = no optimization. Install your pixel/tag first",
      partial: "Tracking partially set up",
      good: "Conversion tracking active ✓",
    }
  ));

  // Funnel scoring
  fields.push(scoreField(draft.funnel.funnelUrl, "Funnel URL", "Funnel", 8, {
    empty: "No funnel connected — where do clicks go?",
    partial: "Funnel URL set",
    good: "Funnel connected and ready ✓",
  }));

  // Calculate category scores
  const categories: Record<string, { score: number; max: number }> = {};
  for (const f of fields) {
    if (!categories[f.category]) categories[f.category] = { score: 0, max: 0 };
    categories[f.category].score += f.score;
    categories[f.category].max += f.maxPoints;
  }
  const categoryScores: Record<string, { score: number; max: number; grade: string }> = {};
  for (const [cat, vals] of Object.entries(categories)) {
    const pct = vals.max > 0 ? (vals.score / vals.max) * 100 : 0;
    categoryScores[cat] = { ...vals, grade: getGrade(pct) };
  }

  // Calculate overall
  const totalScore = fields.reduce((s, f) => s + f.score, 0);
  const totalMax = fields.reduce((s, f) => s + f.maxPoints, 0);
  const overallPct = totalMax > 0 ? Math.round((totalScore / totalMax) * 100) : 0;

  // Generate warnings
  const criticalFields = fields.filter(f => f.grade === "F" && f.maxPoints >= 8);
  for (const f of criticalFields) {
    warnings.push(f.feedback);
  }

  // Budget-specific warnings
  if (budgetVal) {
    const numericBudget = parseFloat(budgetVal.replace(/[$,]/g, ""));
    if (!isNaN(numericBudget)) {
      if (sim.platform === "meta" && numericBudget < 10) {
        warnings.push("Meta budget under $10/day won't generate enough data for the algorithm to learn");
      }
      if (sim.platform === "google" && numericBudget < 15) {
        warnings.push("Google Search budget under $15/day may not get enough clicks for meaningful results");
      }
      if (sim.platform === "linkedin" && numericBudget < 30) {
        warnings.push("LinkedIn CPCs are $5-15+. Under $30/day means very few clicks");
      }
    }
  }

  // Generate strengths
  const strongFields = fields.filter(f => f.grade === "A");
  for (const f of strongFields.slice(0, 4)) {
    strengths.push(f.feedback);
  }

  // Generate recommendations
  const weakCategories = Object.entries(categoryScores)
    .filter(([_, v]) => v.grade === "D" || v.grade === "F")
    .map(([cat]) => cat);
  
  if (weakCategories.includes("Ad Creative")) {
    recommendations.push("Focus on your ad creative — it's the #1 driver of campaign performance");
  }
  if (weakCategories.includes("Audience")) {
    recommendations.push("Define your audience more precisely to avoid wasting budget on unqualified clicks");
  }
  if (weakCategories.includes("Tracking")) {
    recommendations.push("Set up conversion tracking BEFORE launching — without it, you're flying blind");
  }
  if (weakCategories.includes("Funnel")) {
    recommendations.push("Connect your funnel and landing page to complete the customer journey");
  }
  if (!sim.platform) {
    recommendations.push("Select a platform to unlock platform-specific scoring and recommendations");
  }

  return {
    overall: overallPct,
    grade: getGrade(overallPct),
    categoryScores,
    fields,
    warnings,
    strengths,
    recommendations,
    launchReady: overallPct >= 80 && warnings.length === 0,
  };
}

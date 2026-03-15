import { SimulatorPlatform } from "./types";

export interface ScenarioTemplate {
  id: string;
  name: string;
  description: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  platform: SimulatorPlatform;
  industry: string;
  objective: string;
  dailyBudget: string;
  estimatedCPL: string;
  estimatedReach: string;
  timeToComplete: string;
  tags: string[];
  prefill: Record<string, string>;
}

export const SCENARIO_TEMPLATES: ScenarioTemplate[] = [
  // META SCENARIOS
  {
    id: "meta-webinar-funnel",
    name: "Launch a Webinar Funnel",
    description: "Drive registrations for a free webinar using Meta lead ads. Perfect for entrepreneurs, coaches, and service providers building their audience.",
    difficulty: "beginner",
    platform: "meta",
    industry: "Coaching / Entrepreneurship",
    objective: "Lead Generation",
    dailyBudget: "$30/day",
    estimatedCPL: "$8–$15",
    estimatedReach: "2,000–5,000/day",
    timeToComplete: "15 min",
    tags: ["webinar", "lead gen", "entrepreneurs"],
    prefill: {
      "meta.objective": "Leads",
      "meta.performanceGoal": "Maximize number of leads",
      "meta.budget": "$30",
      "meta.adFormat": "single_image",
      "meta.cta": "Sign Up",
      "meta.pixelEvent": "CompleteRegistration",
    },
  },
  {
    id: "meta-scorecard-lead-magnet",
    name: "Promote a Lead Magnet / Scorecard",
    description: "Drive downloads of a free guide, checklist, or scorecard assessment. Capture emails for your nurture sequence.",
    difficulty: "beginner",
    platform: "meta",
    industry: "Professional Services",
    objective: "Lead Generation",
    dailyBudget: "$20/day",
    estimatedCPL: "$5–$12",
    estimatedReach: "3,000–8,000/day",
    timeToComplete: "12 min",
    tags: ["lead magnet", "email list", "assessment"],
    prefill: {
      "meta.objective": "Leads",
      "meta.performanceGoal": "Maximize number of leads",
      "meta.budget": "$20",
      "meta.adFormat": "single_image",
      "meta.cta": "Download",
      "meta.pixelEvent": "Lead",
    },
  },
  {
    id: "meta-retargeting",
    name: "Retarget Website Visitors",
    description: "Re-engage people who visited your site but didn't convert. Uses custom audiences and urgency-driven creative.",
    difficulty: "intermediate",
    platform: "meta",
    industry: "Any",
    objective: "Conversions",
    dailyBudget: "$15/day",
    estimatedCPL: "$3–$8",
    estimatedReach: "500–2,000/day",
    timeToComplete: "10 min",
    tags: ["retargeting", "conversions", "warm audience"],
    prefill: {
      "meta.objective": "Sales",
      "meta.performanceGoal": "Maximize conversions",
      "meta.budget": "$15",
      "meta.adFormat": "carousel",
      "meta.cta": "Learn More",
      "meta.pixelEvent": "Purchase",
    },
  },
  {
    id: "meta-video-brand",
    name: "Video Brand Awareness Campaign",
    description: "Build brand recognition with a 30-second video ad across Facebook and Instagram. Optimize for ThruPlay.",
    difficulty: "intermediate",
    platform: "meta",
    industry: "Personal Brand",
    objective: "Awareness",
    dailyBudget: "$25/day",
    estimatedCPL: "N/A (CPV: $0.02–$0.05)",
    estimatedReach: "10,000–25,000/day",
    timeToComplete: "12 min",
    tags: ["video", "awareness", "branding"],
    prefill: {
      "meta.objective": "Awareness",
      "meta.performanceGoal": "Maximize reach",
      "meta.budget": "$25",
      "meta.adFormat": "video",
      "meta.cta": "Watch More",
    },
  },
  {
    id: "meta-book-calls",
    name: "High-Ticket Strategy Call Booking",
    description: "Drive qualified booked calls for a $2,500+ coaching offer. Uses conversion-optimized funnel with qualifying questions.",
    difficulty: "advanced",
    platform: "meta",
    industry: "High-Ticket Coaching",
    objective: "Booked Calls",
    dailyBudget: "$50/day",
    estimatedCPL: "$25–$60",
    estimatedReach: "1,500–4,000/day",
    timeToComplete: "20 min",
    tags: ["high-ticket", "booked calls", "coaching"],
    prefill: {
      "meta.objective": "Leads",
      "meta.performanceGoal": "Maximize conversions",
      "meta.budget": "$50",
      "meta.adFormat": "video",
      "meta.cta": "Book Now",
      "meta.pixelEvent": "Schedule",
    },
  },

  // GOOGLE SCENARIOS
  {
    id: "google-search-leads",
    name: "Google Search Lead Gen",
    description: "Capture high-intent leads searching for your exact service. Best ROI for service businesses with proven demand.",
    difficulty: "beginner",
    platform: "google",
    industry: "Service Business",
    objective: "Leads",
    dailyBudget: "$30/day",
    estimatedCPL: "$15–$40",
    estimatedReach: "200–500 clicks/week",
    timeToComplete: "15 min",
    tags: ["search", "high intent", "leads"],
    prefill: {
      "google.campaignGoal": "Leads",
      "google.campaignType": "Search",
      "google.budget": "$30",
      "google.biddingStrategy": "Maximize Conversions",
      "google.matchType": "phrase",
    },
  },
  {
    id: "google-pmax-ecommerce",
    name: "Performance Max for Products",
    description: "Let Google's AI optimize across Search, Display, YouTube, Gmail, and Discover to maximize sales or leads.",
    difficulty: "intermediate",
    platform: "google",
    industry: "E-commerce / Products",
    objective: "Sales",
    dailyBudget: "$50/day",
    estimatedCPL: "$10–$30",
    estimatedReach: "5,000–15,000 impressions/day",
    timeToComplete: "18 min",
    tags: ["performance max", "AI", "multi-channel"],
    prefill: {
      "google.campaignGoal": "Sales",
      "google.campaignType": "Performance Max",
      "google.budget": "$50",
      "google.biddingStrategy": "Target ROAS",
    },
  },
  {
    id: "google-local-service",
    name: "Local Service Business Ads",
    description: "Target people searching for services in your area. Ideal for local entrepreneurs, service providers, coaches, and small businesses.",
    difficulty: "beginner",
    platform: "google",
    industry: "Local Business",
    objective: "Leads",
    dailyBudget: "$25/day",
    estimatedCPL: "$20–$50",
    estimatedReach: "100–300 clicks/week",
    timeToComplete: "12 min",
    tags: ["local", "service", "search"],
    prefill: {
      "google.campaignGoal": "Leads",
      "google.campaignType": "Search",
      "google.budget": "$25",
      "google.biddingStrategy": "Maximize Conversions",
      "google.matchType": "phrase",
      "google.locationTargeting": "Within 25 miles",
    },
  },

  // LINKEDIN SCENARIOS
  {
    id: "linkedin-b2b-leadgen",
    name: "B2B Lead Generation",
    description: "Target decision-makers by job title, company size, and industry. Use LinkedIn's native lead forms for lower friction.",
    difficulty: "intermediate",
    platform: "linkedin",
    industry: "B2B / Professional Services",
    objective: "Lead Generation",
    dailyBudget: "$75/day",
    estimatedCPL: "$30–$80",
    estimatedReach: "5,000–15,000 impressions/day",
    timeToComplete: "15 min",
    tags: ["B2B", "lead gen", "decision-makers"],
    prefill: {
      "linkedin.objective": "Lead Generation",
      "linkedin.adFormat": "Single Image",
      "linkedin.budget": "$75",
      "linkedin.cta": "Download",
    },
  },
  {
    id: "linkedin-thought-leadership",
    name: "Thought Leadership Campaign",
    description: "Build authority with sponsored document ads or video content targeting industry professionals.",
    difficulty: "advanced",
    platform: "linkedin",
    industry: "Professional Services",
    objective: "Engagement",
    dailyBudget: "$50/day",
    estimatedCPL: "N/A (CPE: $3–$8)",
    estimatedReach: "8,000–20,000 impressions/day",
    timeToComplete: "18 min",
    tags: ["thought leadership", "authority", "engagement"],
    prefill: {
      "linkedin.objective": "Engagement",
      "linkedin.adFormat": "Document Ad",
      "linkedin.budget": "$50",
      "linkedin.cta": "Learn More",
    },
  },
  {
    id: "linkedin-event-promo",
    name: "Event / Webinar Promotion",
    description: "Promote a live event or webinar to professionals in your target industry. Optimize for registrations.",
    difficulty: "beginner",
    platform: "linkedin",
    industry: "Events / Education",
    objective: "Lead Generation",
    dailyBudget: "$60/day",
    estimatedCPL: "$20–$50",
    estimatedReach: "6,000–12,000 impressions/day",
    timeToComplete: "12 min",
    tags: ["event", "webinar", "registration"],
    prefill: {
      "linkedin.objective": "Lead Generation",
      "linkedin.adFormat": "Event Ad",
      "linkedin.budget": "$60",
      "linkedin.cta": "Register",
    },
  },
];

export function getScenariosByPlatform(platform: SimulatorPlatform): ScenarioTemplate[] {
  return SCENARIO_TEMPLATES.filter(s => s.platform === platform);
}

export function getScenariosByDifficulty(difficulty: ScenarioTemplate["difficulty"]): ScenarioTemplate[] {
  return SCENARIO_TEMPLATES.filter(s => s.difficulty === difficulty);
}

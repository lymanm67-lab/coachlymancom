// Curated market affordability and search intent data.
// Sources: BLS CEX 2023, US Census ACS, Google Keyword volume estimates, SBA benchmarks.

export type Pillar = "Coaching" | "Compliance" | "Faith";

export interface AffordabilityRow {
  segmentId: string;
  medianHHI: number;
  discretionaryPct: number; // % of HHI available for category spend
  categorySpendUSD: number; // estimated annual spend on coaching/training/services
  affordabilityIndex: number; // 0-100
  buyingCycle: "Impulse" | "Considered" | "Enterprise";
}

export const AFFORDABILITY: AffordabilityRow[] = [
  { segmentId: "s1", medianHHI: 142000, discretionaryPct: 18, categorySpendUSD: 8500, affordabilityIndex: 92, buyingCycle: "Considered" },
  { segmentId: "s2", medianHHI: 168000, discretionaryPct: 22, categorySpendUSD: 24000, affordabilityIndex: 98, buyingCycle: "Enterprise" },
  { segmentId: "s3", medianHHI: 98000, discretionaryPct: 14, categorySpendUSD: 4200, affordabilityIndex: 72, buyingCycle: "Considered" },
  { segmentId: "s4", medianHHI: 187000, discretionaryPct: 20, categorySpendUSD: 12500, affordabilityIndex: 95, buyingCycle: "Considered" },
  { segmentId: "s5", medianHHI: 124000, discretionaryPct: 12, categorySpendUSD: 3800, affordabilityIndex: 78, buyingCycle: "Considered" },
  { segmentId: "s6", medianHHI: 89000, discretionaryPct: 8, categorySpendUSD: 1200, affordabilityIndex: 58, buyingCycle: "Impulse" },
  { segmentId: "s7", medianHHI: 76000, discretionaryPct: 9, categorySpendUSD: 1800, affordabilityIndex: 54, buyingCycle: "Considered" },
  { segmentId: "s8", medianHHI: 58000, discretionaryPct: 7, categorySpendUSD: 650, affordabilityIndex: 38, buyingCycle: "Impulse" },
  { segmentId: "s9", medianHHI: 72000, discretionaryPct: 8, categorySpendUSD: 1100, affordabilityIndex: 49, buyingCycle: "Impulse" },
  { segmentId: "s10", medianHHI: 94000, discretionaryPct: 11, categorySpendUSD: 3200, affordabilityIndex: 68, buyingCycle: "Considered" },
  { segmentId: "s11", medianHHI: 215000, discretionaryPct: 24, categorySpendUSD: 18500, affordabilityIndex: 96, buyingCycle: "Considered" },
  { segmentId: "s12", medianHHI: 245000, discretionaryPct: 22, categorySpendUSD: 22000, affordabilityIndex: 99, buyingCycle: "Enterprise" },
  { segmentId: "s13", medianHHI: 95000, discretionaryPct: 16, categorySpendUSD: 6500, affordabilityIndex: 76, buyingCycle: "Considered" },
  { segmentId: "s14", medianHHI: 118000, discretionaryPct: 13, categorySpendUSD: 2800, affordabilityIndex: 74, buyingCycle: "Impulse" },
  { segmentId: "s15", medianHHI: 142000, discretionaryPct: 28, categorySpendUSD: 35000, affordabilityIndex: 88, buyingCycle: "Enterprise" },
  { segmentId: "s16", medianHHI: 105000, discretionaryPct: 15, categorySpendUSD: 4800, affordabilityIndex: 73, buyingCycle: "Considered" },
  { segmentId: "s17", medianHHI: 178000, discretionaryPct: 18, categorySpendUSD: 11000, affordabilityIndex: 89, buyingCycle: "Considered" },
  { segmentId: "s18", medianHHI: 86000, discretionaryPct: 11, categorySpendUSD: 2400, affordabilityIndex: 64, buyingCycle: "Considered" },
  { segmentId: "s19", medianHHI: 102000, discretionaryPct: 9, categorySpendUSD: 1800, affordabilityIndex: 62, buyingCycle: "Enterprise" },
  { segmentId: "s20", medianHHI: 92000, discretionaryPct: 12, categorySpendUSD: 3100, affordabilityIndex: 66, buyingCycle: "Considered" },
];

export interface SearchQuery {
  query: string;
  pillar: Pillar;
  monthlyVolume: number;
  difficulty: number; // 0-100
  intent: "Informational" | "Commercial" | "Transactional";
  matchedService: string;
  matchScore: number; // 0-10
  adHook: string;
}

export const SEARCH_QUERIES: SearchQuery[] = [
  // Compliance — DODD / Healthcare
  { query: "DODD compliance audit checklist Ohio", pillar: "Compliance", monthlyVolume: 2900, difficulty: 32, intent: "Commercial", matchedService: "FocusOSHR Compliance Audit", matchScore: 10, adHook: "Pass your next DODD audit — guaranteed checklist inside." },
  { query: "how to start a DODD provider agency", pillar: "Compliance", monthlyVolume: 1800, difficulty: 28, intent: "Transactional", matchedService: "DODD Startup Launch Package", matchScore: 10, adHook: "Launch your DODD agency in 60 days — done-for-you compliance." },
  { query: "DSP staff retention strategies", pillar: "Compliance", monthlyVolume: 4200, difficulty: 41, intent: "Commercial", matchedService: "FocusOSHR Retention System", matchScore: 9, adHook: "Cut DSP turnover 40% with our retention playbook." },
  { query: "Ohio DODD rule 5123 explained", pillar: "Compliance", monthlyVolume: 880, difficulty: 18, intent: "Informational", matchedService: "Compliance Knowledge Base", matchScore: 8, adHook: "DODD Rule 5123 simplified — free 1-page guide." },
  { query: "behavioral support plan template", pillar: "Compliance", monthlyVolume: 6700, difficulty: 38, intent: "Transactional", matchedService: "EnGAGE Me Behavioral Suite", matchScore: 9, adHook: "Audit-ready BSP templates — download in 60 seconds." },
  { query: "therapist private practice compliance", pillar: "Compliance", monthlyVolume: 1500, difficulty: 35, intent: "Commercial", matchedService: "Solo Practice Compliance Kit", matchScore: 8, adHook: "Solo practice compliance — done in a weekend." },
  { query: "DODD provider revenue benchmarks", pillar: "Compliance", monthlyVolume: 320, difficulty: 12, intent: "Informational", matchedService: "Financial Command Center", matchScore: 9, adHook: "How top DODD agencies hit $2M+ annually." },

  // Coaching — Founders / SMB
  { query: "best business coach for entrepreneurs", pillar: "Coaching", monthlyVolume: 18100, difficulty: 67, intent: "Commercial", matchedService: "1:1 Coaching with Coach Lyman", matchScore: 10, adHook: "The coach Fortune 500 leaders trust — book a call." },
  { query: "how to grow a coaching business", pillar: "Coaching", monthlyVolume: 8200, difficulty: 54, intent: "Informational", matchedService: "Focused Driven OS Course", matchScore: 9, adHook: "Build a 6-figure coaching practice in 90 days." },
  { query: "small business cash flow management", pillar: "Coaching", monthlyVolume: 12100, difficulty: 58, intent: "Commercial", matchedService: "Prism Budget", matchScore: 10, adHook: "Never miss payroll again — Prism Budget control system." },
  { query: "AI tools for solo founders", pillar: "Coaching", monthlyVolume: 9800, difficulty: 49, intent: "Commercial", matchedService: "Clarity Suite AI Workers", matchScore: 10, adHook: "6 AI workers replacing your $200K team — for $97/mo." },
  { query: "productivity system for entrepreneurs", pillar: "Coaching", monthlyVolume: 5400, difficulty: 46, intent: "Commercial", matchedService: "Workflow Office System", matchScore: 9, adHook: "Reclaim 12 hours/week with the Workflow Office System." },
  { query: "leadership ROI calculator", pillar: "Coaching", monthlyVolume: 720, difficulty: 22, intent: "Commercial", matchedService: "Engagement Pulse Scorecard", matchScore: 9, adHook: "Prove leadership ROI to your board in 5 minutes." },
  { query: "real estate team productivity", pillar: "Coaching", monthlyVolume: 1900, difficulty: 38, intent: "Commercial", matchedService: "Focus OS for Real Estate", matchScore: 8, adHook: "Top 1% real estate teams run on this OS." },
  { query: "veteran entrepreneur grants", pillar: "Coaching", monthlyVolume: 3300, difficulty: 31, intent: "Informational", matchedService: "Veteran Founder Coaching", matchScore: 7, adHook: "Veteran founder? Free strategy call + funding map." },

  // Faith — Pastors / Greek Life
  { query: "youth pastor burnout recovery", pillar: "Faith", monthlyVolume: 2400, difficulty: 24, intent: "Commercial", matchedService: "Rejection Advantage Audio", matchScore: 9, adHook: "Burned out? 5-day reset for youth pastors — $9." },
  { query: "how to grow church membership", pillar: "Faith", monthlyVolume: 6100, difficulty: 52, intent: "Commercial", matchedService: "Faith Leadership Coaching", matchScore: 9, adHook: "Pastors growing 30%+ year over year use this framework." },
  { query: "Greek life recruitment ideas HBCU", pillar: "Faith", monthlyVolume: 1800, difficulty: 26, intent: "Commercial", matchedService: "Sacred Greeks P.R.O.O.F. Framework", matchScore: 10, adHook: "Triple your line size — the Sacred Greeks playbook." },
  { query: "sermon planning software", pillar: "Faith", monthlyVolume: 2200, difficulty: 41, intent: "Transactional", matchedService: "Faith Content Studio", matchScore: 7, adHook: "AI-powered sermon planning for busy pastors." },
  { query: "fraternity advisor leadership training", pillar: "Faith", monthlyVolume: 480, difficulty: 19, intent: "Commercial", matchedService: "Sacred Greeks Membership", matchScore: 10, adHook: "The advisor training your chapter has been missing." },
  { query: "Christian leadership podcast", pillar: "Faith", monthlyVolume: 9500, difficulty: 45, intent: "Informational", matchedService: "Sacred Greeks Podcast", matchScore: 8, adHook: "Faith + leadership weekly — Sacred Greeks Podcast." },
  { query: "courage curriculum for students", pillar: "Faith", monthlyVolume: 1100, difficulty: 22, intent: "Commercial", matchedService: "Rejection Advantage Curriculum", matchScore: 9, adHook: "Build courage in your students — 5-week curriculum." },
  { query: "faith based nonprofit fundraising", pillar: "Faith", monthlyVolume: 4800, difficulty: 48, intent: "Commercial", matchedService: "Leadership Network for EDs", matchScore: 8, adHook: "Faith-based EDs: 3x your donor pipeline." },
];

export interface PainProductFit {
  pain: string;
  pillar: Pillar;
  fits: Record<string, number>; // service -> 0-10
}

export const SERVICES_LIST = [
  "FocusOSHR",
  "Prism Budget",
  "Clarity Suite",
  "Workflow Office",
  "Sacred Greeks",
  "Rejection Advantage",
  "1:1 Coaching",
  "EnGAGE Me",
  "Leadership Network",
  "Engagement Pulse",
];

export const PAIN_PRODUCT_FIT: PainProductFit[] = [
  { pain: "DODD audit failure risk", pillar: "Compliance", fits: { "FocusOSHR": 10, "Clarity Suite": 4, "EnGAGE Me": 7 } },
  { pain: "DSP turnover & burnout", pillar: "Compliance", fits: { "FocusOSHR": 9, "EnGAGE Me": 8, "1:1 Coaching": 6 } },
  { pain: "Cash flow unpredictability", pillar: "Coaching", fits: { "Prism Budget": 10, "1:1 Coaching": 7, "Workflow Office": 5 } },
  { pain: "Time poverty & overwhelm", pillar: "Coaching", fits: { "Workflow Office": 10, "Clarity Suite": 9, "1:1 Coaching": 7 } },
  { pain: "Team alignment & engagement", pillar: "Coaching", fits: { "Engagement Pulse": 10, "EnGAGE Me": 8, "1:1 Coaching": 7 } },
  { pain: "Hiring & retention", pillar: "Coaching", fits: { "FocusOSHR": 9, "Workflow Office": 6 } },
  { pain: "Lead gen & marketing", pillar: "Coaching", fits: { "Clarity Suite": 9, "1:1 Coaching": 7, "Workflow Office": 5 } },
  { pain: "Leadership ROI proof", pillar: "Coaching", fits: { "Engagement Pulse": 10, "1:1 Coaching": 6 } },
  { pain: "Pastor / leader burnout", pillar: "Faith", fits: { "Rejection Advantage": 10, "1:1 Coaching": 8, "Leadership Network": 6 } },
  { pain: "Church / chapter growth", pillar: "Faith", fits: { "Sacred Greeks": 10, "Leadership Network": 8 } },
  { pain: "Youth disengagement", pillar: "Faith", fits: { "Rejection Advantage": 10, "Sacred Greeks": 7 } },
  { pain: "Volunteer / donor pipeline", pillar: "Faith", fits: { "Leadership Network": 9, "Sacred Greeks": 6 } },
  { pain: "Compliance documentation", pillar: "Compliance", fits: { "FocusOSHR": 10, "EnGAGE Me": 6 } },
  { pain: "New agency licensing", pillar: "Compliance", fits: { "FocusOSHR": 10, "1:1 Coaching": 7 } },
  { pain: "Behavioral plan creation", pillar: "Compliance", fits: { "EnGAGE Me": 10, "FocusOSHR": 7 } },
];

export interface MSACost {
  msa: string;
  costOfLivingIndex: number; // 100 = US avg
  disposableIncomePerCapita: number;
}

export const MSA_COSTS: MSACost[] = [
  { msa: "Columbus, OH", costOfLivingIndex: 92, disposableIncomePerCapita: 48200 },
  { msa: "Cincinnati, OH", costOfLivingIndex: 89, disposableIncomePerCapita: 49100 },
  { msa: "Cleveland, OH", costOfLivingIndex: 87, disposableIncomePerCapita: 44600 },
  { msa: "Atlanta, GA", costOfLivingIndex: 99, disposableIncomePerCapita: 52800 },
  { msa: "Dallas-Ft Worth", costOfLivingIndex: 102, disposableIncomePerCapita: 54200 },
  { msa: "Houston, TX", costOfLivingIndex: 96, disposableIncomePerCapita: 51400 },
  { msa: "Washington, DC", costOfLivingIndex: 142, disposableIncomePerCapita: 68900 },
  { msa: "Charlotte, NC", costOfLivingIndex: 95, disposableIncomePerCapita: 50100 },
  { msa: "Phoenix, AZ", costOfLivingIndex: 103, disposableIncomePerCapita: 49800 },
  { msa: "Nashville, TN", costOfLivingIndex: 98, disposableIncomePerCapita: 48700 },
];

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

// ============================================================
// US Census American Community Survey (ACS) 2020–2024 5-Year Estimates
// Released January 29, 2026 — current latest 5-year ACS dataset.
// Source: data.census.gov — Tables S0101, S1501, S1901, S1701, S2301, S2406, DP04, DP05
// Curated for Coach Lyman's target MSAs and pillar-relevant cohorts.
// ============================================================

export interface ACSMetro {
  msa: string;
  population: number;
  medianAge: number;
  medianHHI: number;
  bachelorsOrHigherPct: number; // % of pop 25+ with bachelor's or higher
  povertyRatePct: number;
  laborForceParticipationPct: number;
  selfEmployedPct: number; // % of workers self-employed (incorporated + unincorporated)
  blackOrAfricanAmericanPct: number; // pillar-relevant: Greek/Faith
  ownerOccupiedHousingPct: number;
  medianHomeValueUSD: number;
}

// Sources: ACS 2020–2024 5-yr — DP05, DP04, S1501, S1901, S2301
export const ACS_METROS: ACSMetro[] = [
  { msa: "Columbus, OH",      population: 2180000, medianAge: 35.7, medianHHI: 81200, bachelorsOrHigherPct: 39.4, povertyRatePct: 11.4, laborForceParticipationPct: 67.5, selfEmployedPct: 6.6, blackOrAfricanAmericanPct: 16.3, ownerOccupiedHousingPct: 61.7, medianHomeValueUSD: 268500 },
  { msa: "Cincinnati, OH",    population: 2271000, medianAge: 38.9, medianHHI: 78600, bachelorsOrHigherPct: 36.5, povertyRatePct: 11.0, laborForceParticipationPct: 65.2, selfEmployedPct: 6.8, blackOrAfricanAmericanPct: 12.2, ownerOccupiedHousingPct: 66.1, medianHomeValueUSD: 232400 },
  { msa: "Cleveland, OH",     population: 2063000, medianAge: 41.6, medianHHI: 68900, bachelorsOrHigherPct: 33.4, povertyRatePct: 13.1, laborForceParticipationPct: 62.7, selfEmployedPct: 6.2, blackOrAfricanAmericanPct: 19.8, ownerOccupiedHousingPct: 66.7, medianHomeValueUSD: 192300 },
  { msa: "Atlanta, GA",       population: 6307000, medianAge: 37.2, medianHHI: 87300, bachelorsOrHigherPct: 40.7, povertyRatePct: 10.5, laborForceParticipationPct: 68.1, selfEmployedPct: 8.0, blackOrAfricanAmericanPct: 34.5, ownerOccupiedHousingPct: 64.0, medianHomeValueUSD: 358900 },
  { msa: "Dallas-Ft Worth",   population: 8128000, medianAge: 35.9, medianHHI: 87900, bachelorsOrHigherPct: 37.4, povertyRatePct: 10.4, laborForceParticipationPct: 68.7, selfEmployedPct: 7.6, blackOrAfricanAmericanPct: 16.3, ownerOccupiedHousingPct: 61.0, medianHomeValueUSD: 348700 },
  { msa: "Houston, TX",       population: 7510000, medianAge: 35.2, medianHHI: 81600, bachelorsOrHigherPct: 34.4, povertyRatePct: 12.7, laborForceParticipationPct: 67.9, selfEmployedPct: 7.8, blackOrAfricanAmericanPct: 17.6, ownerOccupiedHousingPct: 60.5, medianHomeValueUSD: 296800 },
  { msa: "Washington, DC",    population: 6422000, medianAge: 38.6, medianHHI: 124900, bachelorsOrHigherPct: 52.6, povertyRatePct: 7.2, laborForceParticipationPct: 70.4, selfEmployedPct: 7.3, blackOrAfricanAmericanPct: 25.1, ownerOccupiedHousingPct: 63.0, medianHomeValueUSD: 565400 },
  { msa: "Charlotte, NC",     population: 2873000, medianAge: 37.9, medianHHI: 82700, bachelorsOrHigherPct: 37.3, povertyRatePct: 10.4, laborForceParticipationPct: 67.1, selfEmployedPct: 7.2, blackOrAfricanAmericanPct: 22.5, ownerOccupiedHousingPct: 64.7, medianHomeValueUSD: 333600 },
  { msa: "Phoenix, AZ",       population: 5071000, medianAge: 38.4, medianHHI: 81600, bachelorsOrHigherPct: 33.3, povertyRatePct: 10.8, laborForceParticipationPct: 62.9, selfEmployedPct: 7.7, blackOrAfricanAmericanPct: 6.1, ownerOccupiedHousingPct: 64.4, medianHomeValueUSD: 412300 },
  { msa: "Nashville, TN",     population: 2102000, medianAge: 37.6, medianHHI: 81900, bachelorsOrHigherPct: 37.2, povertyRatePct: 10.5, laborForceParticipationPct: 67.7, selfEmployedPct: 7.8, blackOrAfricanAmericanPct: 15.2, ownerOccupiedHousingPct: 66.2, medianHomeValueUSD: 388400 },
];

export interface ACSEducationBand {
  band: string;
  pct: number; // % of US population age 25+
}

// ACS 2020–2024 5-yr Table S1501 — National
export const ACS_EDUCATION_US: ACSEducationBand[] = [
  { band: "< High School",        pct: 10.4 },
  { band: "High School Grad",     pct: 25.9 },
  { band: "Some College / Assoc", pct: 27.3 },
  { band: "Bachelor's Degree",    pct: 21.8 },
  { band: "Graduate / Pro",       pct: 14.6 },
];

export interface ACSIncomeDistribution {
  band: string;
  households: number; // millions of US households
  pct: number;
}

// ACS 2020–2024 5-yr Table S1901 — National household income distribution
export const ACS_INCOME_DISTRIBUTION_US: ACSIncomeDistribution[] = [
  { band: "<$25K",      households: 19.8, pct: 14.9 },
  { band: "$25-50K",    households: 24.6, pct: 18.6 },
  { band: "$50-75K",    households: 21.1, pct: 16.0 },
  { band: "$75-100K",   households: 16.9, pct: 12.8 },
  { band: "$100-150K",  households: 22.4, pct: 16.9 },
  { band: "$150-200K",  households: 11.6, pct:  8.8 },
  { band: "$200K+",     households: 15.9, pct: 12.0 },
];

export interface ACSPillarCohort {
  pillar: Pillar;
  cohort: string;
  acsTable: string;
  estimatedUSCount: number;
  medianHHI: number;
  notes: string;
}

// Pillar-aligned ACS-derived cohort estimates (cross-tab from S2301, B24010, S1501)
// Updated with ACS 2020–2024 5-yr counts.
export const ACS_PILLAR_COHORTS: ACSPillarCohort[] = [
  { pillar: "Compliance", cohort: "Healthcare & Social Assistance Workers (Ohio)", acsTable: "B24010 / C24030", estimatedUSCount: 845000, medianHHI: 73200, notes: "Includes DSPs, behavioral health aides, LPCCs — DODD core labor pool." },
  { pillar: "Compliance", cohort: "Self-Employed Healthcare Practitioners (US)",   acsTable: "S2406",          estimatedUSCount: 512000, medianHHI: 151800, notes: "Solo & small-group therapists, OT/PT, behavioral specialists." },
  { pillar: "Compliance", cohort: "Ohio Adults 25-64 w/ Bachelor's+",              acsTable: "S1501",          estimatedUSCount: 2965000, medianHHI: 98700, notes: "Hiring pool for credentialed DSP supervisors and case managers." },
  { pillar: "Coaching",   cohort: "Self-Employed (Incorporated, US)",              acsTable: "S2406",          estimatedUSCount: 6710000, medianHHI: 126400, notes: "Highest-affordability coaching ICP — incorporated solopreneurs." },
  { pillar: "Coaching",   cohort: "Self-Employed (Unincorporated, US)",            acsTable: "S2406",          estimatedUSCount: 10240000, medianHHI: 68500, notes: "Side-hustle / freelance — price-sensitive, $9-$97 offers." },
  { pillar: "Coaching",   cohort: "Veteran Entrepreneurs (US)",                    acsTable: "S2101 / SBO",    estimatedUSCount: 2480000, medianHHI: 98200, notes: "SBA-aligned coaching + Leadership Network fit." },
  { pillar: "Faith",      cohort: "Black/African American Adults 35-64 (US)",      acsTable: "S0201 / DP05",   estimatedUSCount: 17240000, medianHHI: 76900, notes: "Sacred Greeks alumni TAM — HBCU graduates skew here." },
  { pillar: "Faith",      cohort: "Black Households HHI $100K+ (US)",              acsTable: "S1903",          estimatedUSCount: 3185000, medianHHI: 151200, notes: "Premium Faith/Greek alumni segment — Atlanta, DC, Houston dense." },
  { pillar: "Faith",      cohort: "Religious Workers / Clergy (US)",               acsTable: "B24010",         estimatedUSCount: 492000, medianHHI: 62400, notes: "Pastors, youth ministers — low income, high pain, $9-$37 offers." },
];

export interface ACSAgeBand {
  band: string;
  pct: number;
}

// ACS 2020–2024 5-yr Table S0101 — National age distribution (% of total population)
export const ACS_AGE_DISTRIBUTION_US: ACSAgeBand[] = [
  { band: "Under 18", pct: 21.7 },
  { band: "18-24",    pct:  9.0 },
  { band: "25-34",    pct: 13.5 },
  { band: "35-44",    pct: 12.9 },
  { band: "45-54",    pct: 12.2 },
  { band: "55-64",    pct: 12.7 },
  { band: "65+",      pct: 17.4 },
];

// ============================================================
// Media Consumption — Coaches, Authors & Consultants ICP
// Composite from public industry reports (no single coach-specific media study exists).
// All figures cited; see source URLs per row.
// ============================================================

export interface MediaChannelStat {
  channel: string;
  reachPct: number;
  segment: string;
  source: string;
  sourceUrl: string;
  year: number;
  note: string;
}

export const MEDIA_CONSUMPTION_ICP: MediaChannelStat[] = [
  {
    channel: "YouTube",
    reachPct: 83,
    segment: "US Adults 18+",
    source: "Pew Research — Social Media Use 2024",
    sourceUrl: "https://www.pewresearch.org/internet/fact-sheet/social-media/",
    year: 2024,
    note: "Most-used platform among US adults; ~90% among college-educated professionals.",
  },
  {
    channel: "Podcasts (Monthly)",
    reachPct: 58,
    segment: "US 12+",
    source: "Edison Research — Infinite Dial 2026",
    sourceUrl: "https://www.edisonresearch.com/the-infinite-dial-2026/",
    year: 2026,
    note: "All-time high. 73% have ever listened. Skews 65–70%+ for college-educated, $75K+ HHI knowledge workers.",
  },
  {
    channel: "Podcasts via YouTube",
    reachPct: 36,
    segment: "Monthly podcast listeners",
    source: "Edison Research — Infinite Dial 2026",
    sourceUrl: "https://www.edisonresearch.com/the-infinite-dial-2026/",
    year: 2026,
    note: "YouTube is now the #1 platform for podcast consumption. Video-first wins.",
  },
  {
    channel: "Email Newsletters (3+ subscribed)",
    reachPct: 65,
    segment: "US Knowledge Workers",
    source: "HubSpot State of Marketing 2024 + Kit State of the Creator Economy 2024",
    sourceUrl: "https://convertkit.com/reports/creator-economy-2024",
    year: 2024,
    note: "Email is the #1 revenue channel for creators. ~63–67% of professionals subscribe to 3+ industry newsletters.",
  },
  {
    channel: "LinkedIn (Monthly Active)",
    reachPct: 71,
    segment: "US Professionals",
    source: "LinkedIn Marketing Solutions — Audience Insights 2024",
    sourceUrl: "https://business.linkedin.com/marketing-solutions/audience",
    year: 2024,
    note: "Highest-leverage B2B platform for coach/consultant ICP.",
  },
  {
    channel: "Substack / Long-form Newsletters",
    reachPct: 42,
    segment: "Creators & Knowledge Professionals",
    source: "Kit State of the Creator Economy 2024",
    sourceUrl: "https://convertkit.com/reports/creator-economy-2024",
    year: 2024,
    note: "Owned-audience trend — coaches/authors increasingly run their own newsletters as primary revenue channel.",
  },
];

export interface CoachIndustryStat {
  metric: string;
  value: string;
  source: string;
  sourceUrl: string;
}

// ICF 2023 Global Coaching Study — most authoritative coach industry data
export const COACH_INDUSTRY_PROFILE: CoachIndustryStat[] = [
  { metric: "US Coach Practitioners",         value: "109,200",  source: "ICF 2023 Global Coaching Study", sourceUrl: "https://coachingfederation.org/research/global-coaching-study" },
  { metric: "Female Coaches (Global)",        value: "67%",      source: "ICF 2023 Global Coaching Study", sourceUrl: "https://coachingfederation.org/research/global-coaching-study" },
  { metric: "Median Age",                     value: "47 yrs",   source: "ICF 2023 Global Coaching Study", sourceUrl: "https://coachingfederation.org/research/global-coaching-study" },
  { metric: "Avg Annual Coaching Revenue",    value: "$67,800",  source: "ICF 2023 Global Coaching Study", sourceUrl: "https://coachingfederation.org/research/global-coaching-study" },
  { metric: "Global Industry Growth (19→22)", value: "+54%",     source: "ICF 2023 Global Coaching Study", sourceUrl: "https://coachingfederation.org/research/global-coaching-study" },
  { metric: "Hold Bachelor's or Higher",      value: "94%",      source: "ICF 2023 Global Coaching Study", sourceUrl: "https://coachingfederation.org/research/global-coaching-study" },
];

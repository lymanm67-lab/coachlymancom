export type CampaignMode = "quick" | "advanced";
export type SimulatorMode = "practice" | "build" | "audit";
export type SimulatorPlatform = "meta" | "google" | "linkedin" | "";

export interface SimulatorData {
  platform: SimulatorPlatform;
  mode: SimulatorMode;
  readinessScore: number;

  // Meta fields
  meta: {
    objective: string;
    campaignName: string;
    specialCategory: string;
    conversionLocation: string;
    performanceGoal: string;
    budget: string;
    schedule: string;
    audienceLocation: string;
    ageRange: string;
    gender: string;
    detailedTargeting: string;
    placements: string;
    adFormat: string;
    primaryText: string;
    headline: string;
    description: string;
    cta: string;
    destinationUrl: string;
    pixelEvent: string;
  };

  // Google fields
  google: {
    campaignGoal: string;
    campaignType: string;
    campaignName: string;
    networks: string;
    locationTargeting: string;
    language: string;
    budget: string;
    biddingStrategy: string;
    adGroupName: string;
    keywords: string;
    matchType: string;
    headlines: string;
    descriptions: string;
    landingPage: string;
    sitelinks: string;
    callouts: string;
    conversionTracking: string;
  };

  // LinkedIn fields
  linkedin: {
    objective: string;
    campaignName: string;
    audienceLocation: string;
    companyTargeting: string;
    industryTargeting: string;
    jobTitleTargeting: string;
    seniorityTargeting: string;
    memberTraits: string;
    adFormat: string;
    budget: string;
    schedule: string;
    conversionTracking: string;
    introText: string;
    headline: string;
    description: string;
    destinationUrl: string;
    cta: string;
  };

  // Audit mode
  audit: {
    existingSetupNotes: string;
    weaknesses: string[];
    recommendations: string[];
  };
}

export interface CampaignDraft {
  id: string;
  mode: CampaignMode;
  simulatorMode: SimulatorMode;
  currentSection: number;
  lastUpdated: string;

  // Section 1: Campaign Strategy
  strategy: {
    campaignName: string;
    brandName: string;
    businessType: string;
    offerName: string;
    objective: string;
    desiredAction: string;
    funnelStage: string;
    primaryMetric: string;
    secondaryMetric: string;
    startDate: string;
    endDate: string;
    platformChoice: string;
  };

  // Section 2: Audience
  audience: {
    primaryAudience: string;
    warmAudience: string;
    retargetingAudience: string;
    geography: string;
    ageRange: string;
    gender: string;
    industry: string;
    jobTitle: string;
    incomeLevel: string;
    interests: string;
    behaviors: string;
    painPoints: string;
    desiredOutcomes: string;
    frustrations: string;
    objections: string;
    awarenessLevel: string;
    buyingStage: string;
    exclusions: string;
  };

  // Section 3: Offer & Messaging
  messaging: {
    offerTitle: string;
    offerType: string;
    offerDescription: string;
    corePromise: string;
    mainOutcome: string;
    cta: string;
    leadMagnetTitle: string;
    offerDeadline: string;
    pricing: string;
    socialProof: string;
    testimonials: string;
    authorityMarkers: string;
    faq: string;
    landingPageUrl: string;
    thankYouPageUrl: string;
  };

  // Section 4: Creative Studio
  creative: {
    adFormat: string;
    creativeVersions: string;
    brandStyle: string;
    messageTone: string;
    videoNeeded: boolean;
    graphicNeeded: boolean;
    imageRatio: string;
    videoRatio: string;
    videoLength: string;
    captionNeeded: boolean;
    videoStyle: string;
    ctaEndScreen: boolean;
  };

  // Section 7: Budget
  budget: {
    totalBudget: string;
    dailyBudget: string;
    testBudget: string;
    campaignLength: string;
    bidStrategy: string;
    cplGoal: string;
    cpcGoal: string;
    cpbGoal: string;
    breakEvenPoint: string;
    expectedConversionValue: string;
    retargetingBudgetPct: string;
    prospectingBudgetPct: string;
  };

  // Section 8: Simulator
  simulator: SimulatorData;

  // Section 9: Funnel Connection
  funnel: {
    funnelUrl: string;
    thankYouPageUrl: string;
    crmDestination: string;
    calendarIntegration: string;
    emailPlatform: string;
    smsPlatform: string;
    automationActive: boolean;
    followUpActive: boolean;
  };

  // Section 10: Tracking
  tracking: {
    metaPixelInstalled: boolean;
    conversionsApiActive: boolean;
    googleTagInstalled: boolean;
    linkedinInsightTag: boolean;
    conversionEventName: string;
    utmSource: string;
    utmMedium: string;
    utmCampaign: string;
    crmIntegrationComplete: boolean;
    bookingTrackingComplete: boolean;
    revenueTrackingActive: boolean;
  };

  // AI Outputs
  aiOutputs: {
    strategySummary: string;
    audienceSummary: string;
    messagingSummary: string;
    creativeSummary: string;
    platformRecommendation: string;
    budgetRecommendation: string;
    launchReadiness: string;
    optimizationPlan: string;
  };
}

export const CAMPAIGN_SECTIONS = [
  { id: 1, label: "Strategy", emoji: "🎯", quickStart: true },
  { id: 2, label: "Audience", emoji: "👥", quickStart: true },
  { id: 3, label: "Messaging", emoji: "💬", quickStart: true },
  { id: 4, label: "Creative", emoji: "🎨", quickStart: true },
  { id: 5, label: "Templates", emoji: "📐", quickStart: false },
  { id: 6, label: "Placements", emoji: "📍", quickStart: false },
  { id: 7, label: "Budget", emoji: "💰", quickStart: true },
  { id: 8, label: "Simulator", emoji: "🖥️", quickStart: true },
  { id: 9, label: "Funnel", emoji: "🔗", quickStart: true },
  { id: 10, label: "Tracking", emoji: "📊", quickStart: true },
  { id: 11, label: "Naming", emoji: "🏷️", quickStart: true },
  { id: 12, label: "Hypothesis", emoji: "🧪", quickStart: true },
  { id: 13, label: "Compliance", emoji: "🛡️", quickStart: true },
  { id: 14, label: "Retargeting", emoji: "🔄", quickStart: false },
  { id: 15, label: "Lead Quality", emoji: "📈", quickStart: false },
  { id: 16, label: "Alerts", emoji: "🔔", quickStart: false },
  { id: 17, label: "Approvals", emoji: "✅", quickStart: true },
  { id: 18, label: "Review", emoji: "📋", quickStart: true },
  { id: 19, label: "Launch", emoji: "🚀", quickStart: true },
  { id: 20, label: "Dashboard", emoji: "📈", quickStart: false },
  { id: 21, label: "Optimize", emoji: "⚡", quickStart: false },
] as const;

export const OBJECTIVES = [
  "Awareness", "Traffic", "Lead Generation", "Webinar Registration",
  "Booked Calls", "Sales", "Retargeting", "App Promotion",
] as const;

export const PLATFORMS = ["Meta Ads", "Google Ads", "LinkedIn Ads", "AI Recommend"] as const;

export const AD_FORMATS = [
  "Single Image", "Carousel", "Short Video (15-30s)", "Long Video (60s+)",
  "Text Ad", "Lead Form", "Conversation Ad",
] as const;

export const PLACEMENTS = [
  { name: "Facebook Feed", platform: "Meta", ratio: "1:1 or 4:5", copyLength: "Medium" },
  { name: "Instagram Feed", platform: "Meta", ratio: "1:1 or 4:5", copyLength: "Short" },
  { name: "Instagram Stories", platform: "Meta", ratio: "9:16", copyLength: "Minimal" },
  { name: "Instagram Reels", platform: "Meta", ratio: "9:16", copyLength: "Minimal" },
  { name: "Facebook Stories", platform: "Meta", ratio: "9:16", copyLength: "Minimal" },
  { name: "Messenger", platform: "Meta", ratio: "1:1", copyLength: "Short" },
  { name: "LinkedIn Feed", platform: "LinkedIn", ratio: "1.91:1 or 1:1", copyLength: "Long" },
  { name: "LinkedIn Sponsored", platform: "LinkedIn", ratio: "1.91:1", copyLength: "Medium" },
  { name: "Google Search", platform: "Google", ratio: "N/A", copyLength: "Short" },
  { name: "Google Display", platform: "Google", ratio: "Various", copyLength: "Short" },
  { name: "YouTube Video", platform: "Google", ratio: "16:9", copyLength: "N/A" },
] as const;

export const GRAPHIC_TEMPLATES = [
  { name: "Static Image Ad", useCase: "Product/service promotion", platforms: ["Meta", "LinkedIn"], dimensions: "1080×1080", ctaPlacement: "Bottom center" },
  { name: "Carousel Ad", useCase: "Multi-feature showcase", platforms: ["Meta", "LinkedIn"], dimensions: "1080×1080 per card", ctaPlacement: "Last card" },
  { name: "Lead Magnet Ad", useCase: "Free guide/checklist offer", platforms: ["Meta"], dimensions: "1080×1080", ctaPlacement: "Bottom overlay" },
  { name: "Webinar Registration", useCase: "Event promotion", platforms: ["Meta", "LinkedIn"], dimensions: "1200×628", ctaPlacement: "Right side" },
  { name: "Testimonial Graphic", useCase: "Social proof", platforms: ["Meta", "LinkedIn"], dimensions: "1080×1080", ctaPlacement: "Below quote" },
  { name: "Retargeting Reminder", useCase: "Re-engagement", platforms: ["Meta"], dimensions: "1080×1080", ctaPlacement: "Center" },
  { name: "Quote Graphic", useCase: "Authority building", platforms: ["LinkedIn"], dimensions: "1080×1080", ctaPlacement: "Bottom" },
  { name: "Authority Graphic", useCase: "Thought leadership", platforms: ["LinkedIn"], dimensions: "1200×628", ctaPlacement: "Bottom right" },
  { name: "Display Ad Banner", useCase: "Google Display Network", platforms: ["Google"], dimensions: "300×250, 728×90", ctaPlacement: "Right side" },
] as const;

export const VIDEO_TEMPLATES = [
  { name: "15-Second Ad", useCase: "Quick hook ad", runtime: "15s", platforms: ["Meta", "LinkedIn"], ratio: "9:16 or 1:1", hookStructure: "Problem statement → Solution tease" },
  { name: "30-Second Promo", useCase: "Product/service promo", runtime: "30s", platforms: ["Meta", "YouTube"], ratio: "16:9 or 1:1", hookStructure: "Question → Pain → Solution → CTA" },
  { name: "60-Second Story", useCase: "Story-driven ad", runtime: "60s", platforms: ["Meta", "YouTube"], ratio: "16:9", hookStructure: "Story hook → Problem → Transformation → CTA" },
  { name: "Talking Head Ad", useCase: "Personal brand/trust", runtime: "30-60s", platforms: ["Meta", "LinkedIn"], ratio: "9:16 or 1:1", hookStructure: "Direct address → Credibility → Offer → CTA" },
  { name: "Problem-Solution", useCase: "Pain-point targeting", runtime: "30-45s", platforms: ["Meta"], ratio: "1:1 or 4:5", hookStructure: "Pain → Agitation → Solution → Proof → CTA" },
  { name: "Testimonial Video", useCase: "Social proof", runtime: "30-60s", platforms: ["Meta", "LinkedIn"], ratio: "1:1", hookStructure: "Before → After → Recommendation" },
  { name: "Webinar Invite", useCase: "Registration driver", runtime: "30-45s", platforms: ["Meta", "LinkedIn"], ratio: "16:9", hookStructure: "Problem → What you'll learn → Register CTA" },
  { name: "Retargeting Video", useCase: "Re-engagement", runtime: "15-30s", platforms: ["Meta"], ratio: "1:1", hookStructure: "Reminder → Urgency → CTA" },
  { name: "LinkedIn Authority", useCase: "Professional positioning", runtime: "60-90s", platforms: ["LinkedIn"], ratio: "16:9", hookStructure: "Industry insight → Framework → CTA" },
  { name: "Short Vertical Reel", useCase: "Reels/Stories", runtime: "15-30s", platforms: ["Meta"], ratio: "9:16", hookStructure: "Pattern interrupt → Value → CTA" },
] as const;

const EMPTY_SIMULATOR: SimulatorData = {
  platform: "",
  mode: "build",
  readinessScore: 0,
  meta: { objective: "", campaignName: "", specialCategory: "", conversionLocation: "", performanceGoal: "", budget: "", schedule: "", audienceLocation: "", ageRange: "", gender: "", detailedTargeting: "", placements: "", adFormat: "", primaryText: "", headline: "", description: "", cta: "", destinationUrl: "", pixelEvent: "" },
  google: { campaignGoal: "", campaignType: "", campaignName: "", networks: "", locationTargeting: "", language: "", budget: "", biddingStrategy: "", adGroupName: "", keywords: "", matchType: "", headlines: "", descriptions: "", landingPage: "", sitelinks: "", callouts: "", conversionTracking: "" },
  linkedin: { objective: "", campaignName: "", audienceLocation: "", companyTargeting: "", industryTargeting: "", jobTitleTargeting: "", seniorityTargeting: "", memberTraits: "", adFormat: "", budget: "", schedule: "", conversionTracking: "", introText: "", headline: "", description: "", destinationUrl: "", cta: "" },
  audit: { existingSetupNotes: "", weaknesses: [], recommendations: [] },
};

export function createEmptyDraft(mode: CampaignMode): CampaignDraft {
  return {
    id: crypto.randomUUID(),
    mode,
    simulatorMode: "build",
    currentSection: 1,
    lastUpdated: new Date().toISOString(),
    strategy: { campaignName: "", brandName: "", businessType: "", offerName: "", objective: "", desiredAction: "", funnelStage: "", primaryMetric: "", secondaryMetric: "", startDate: "", endDate: "", platformChoice: "" },
    audience: { primaryAudience: "", warmAudience: "", retargetingAudience: "", geography: "", ageRange: "", gender: "", industry: "", jobTitle: "", incomeLevel: "", interests: "", behaviors: "", painPoints: "", desiredOutcomes: "", frustrations: "", objections: "", awarenessLevel: "", buyingStage: "", exclusions: "" },
    messaging: { offerTitle: "", offerType: "", offerDescription: "", corePromise: "", mainOutcome: "", cta: "", leadMagnetTitle: "", offerDeadline: "", pricing: "", socialProof: "", testimonials: "", authorityMarkers: "", faq: "", landingPageUrl: "", thankYouPageUrl: "" },
    creative: { adFormat: "", creativeVersions: "1", brandStyle: "", messageTone: "", videoNeeded: false, graphicNeeded: true, imageRatio: "1:1", videoRatio: "9:16", videoLength: "", captionNeeded: true, videoStyle: "", ctaEndScreen: true },
    budget: { totalBudget: "", dailyBudget: "", testBudget: "", campaignLength: "", bidStrategy: "", cplGoal: "", cpcGoal: "", cpbGoal: "", breakEvenPoint: "", expectedConversionValue: "", retargetingBudgetPct: "20", prospectingBudgetPct: "80" },
    simulator: { ...EMPTY_SIMULATOR },
    funnel: { funnelUrl: "", thankYouPageUrl: "", crmDestination: "", calendarIntegration: "", emailPlatform: "", smsPlatform: "", automationActive: false, followUpActive: false },
    tracking: { metaPixelInstalled: false, conversionsApiActive: false, googleTagInstalled: false, linkedinInsightTag: false, conversionEventName: "", utmSource: "", utmMedium: "", utmCampaign: "", crmIntegrationComplete: false, bookingTrackingComplete: false, revenueTrackingActive: false },
    aiOutputs: { strategySummary: "", audienceSummary: "", messagingSummary: "", creativeSummary: "", platformRecommendation: "", budgetRecommendation: "", launchReadiness: "", optimizationPlan: "" },
  };
}

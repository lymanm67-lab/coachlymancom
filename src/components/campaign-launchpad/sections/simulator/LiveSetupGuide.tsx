import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { CampaignDraft } from "../../types";
import { CampaignScore } from "../../scoring";
import { Printer, Rocket, CheckCircle2, Circle, ChevronDown, ChevronUp, ExternalLink } from "lucide-react";

interface Props {
  draft: CampaignDraft;
  score: CampaignScore;
}

interface SetupStep {
  id: string;
  title: string;
  description: string;
  details: string[];
  tip?: string;
  link?: { label: string; url: string };
  prefilled?: string;
}

function getMetaSteps(draft: CampaignDraft): SetupStep[] {
  const m = draft.simulator.meta;
  return [
    {
      id: "meta-1",
      title: "1. Open Meta Ads Manager",
      description: "Navigate to Meta Business Suite and open Ads Manager.",
      details: [
        "Go to business.facebook.com → Ads Manager",
        "Select the correct Ad Account from the dropdown",
        "Click the green \"+ Create\" button to start a new campaign",
      ],
      link: { label: "Open Ads Manager", url: "https://adsmanager.facebook.com" },
    },
    {
      id: "meta-2",
      title: "2. Choose Campaign Objective",
      description: "Select the objective that matches your goal.",
      details: [
        "Select campaign buying type: Auction (recommended)",
        `Choose objective: ${m.objective || "—"}`,
        "Name your campaign: " + (m.campaignName || draft.strategy.campaignName || "—"),
        "Enable Campaign Budget Optimization (CBO) if desired",
      ],
      prefilled: m.objective ? `Your simulator chose: ${m.objective}` : undefined,
      tip: "If your goal is leads, choose 'Leads' or 'Conversions'. For brand awareness, choose 'Awareness'.",
    },
    {
      id: "meta-3",
      title: "3. Set Budget & Schedule",
      description: "Configure your daily or lifetime budget.",
      details: [
        `Daily Budget: ${m.budget || draft.budget.dailyBudget || "—"}`,
        `Start Date: ${draft.strategy.startDate || "Set your preferred start date"}`,
        `End Date: ${draft.strategy.endDate || "Set your preferred end date"}`,
        "Choose 'Daily Budget' for ongoing campaigns or 'Lifetime Budget' for fixed-duration campaigns",
      ],
      prefilled: m.budget ? `Simulator budget: $${m.budget}/day` : undefined,
    },
    {
      id: "meta-4",
      title: "4. Define Your Audience",
      description: "Set targeting parameters from your campaign plan.",
      details: [
        `Location: ${m.audienceLocation || draft.audience.geography || "—"}`,
        `Age Range: ${m.ageRange || draft.audience.ageRange || "—"}`,
        `Detailed Targeting: ${m.detailedTargeting || draft.audience.interests || "—"}`,
        "Consider creating a Custom Audience from your website visitors or email list",
        "Save this audience for future campaigns",
      ],
      prefilled: m.detailedTargeting ? `Targeting: ${m.detailedTargeting}` : undefined,
      tip: "Keep audiences between 1M–10M for optimal delivery. Too narrow = expensive, too broad = wasted spend.",
    },
    {
      id: "meta-5",
      title: "5. Select Placements",
      description: "Choose where your ads will appear.",
      details: [
        "Start with 'Advantage+ Placements' (recommended by Meta)",
        "Or manually select: Facebook Feed, Instagram Feed, Instagram Stories, Reels",
        "Disable Audience Network if you want higher-quality placements only",
      ],
      tip: "Advantage+ placements let Meta's algorithm find the best performing spots automatically.",
    },
    {
      id: "meta-6",
      title: "6. Create Your Ad",
      description: "Build the actual ad creative using your simulator content.",
      details: [
        `Ad Format: ${m.adFormat || "Single Image (recommended for first campaign)"}`,
        `Primary Text: ${m.primaryText || "—"}`,
        `Headline: ${m.headline || "—"}`,
        `Description: ${m.description || "—"}`,
        `CTA Button: ${m.cta || "Learn More"}`,
        "Upload your image/video (recommended: 1080x1080 for feed, 1080x1920 for stories)",
      ],
      prefilled: m.primaryText ? "Ad copy from simulator is ready to paste" : undefined,
    },
    {
      id: "meta-7",
      title: "7. Set Destination & Tracking",
      description: "Configure where users go and how you track them.",
      details: [
        `Destination URL: ${m.destinationUrl || draft.messaging.landingPageUrl || "—"}`,
        `Pixel Event: ${m.pixelEvent || "Lead / Purchase"}`,
        `UTM Source: ${draft.tracking.utmSource || "facebook"}`,
        `UTM Medium: ${draft.tracking.utmMedium || "paid-social"}`,
        `UTM Campaign: ${draft.tracking.utmCampaign || "—"}`,
        "Verify your Meta Pixel is installed and firing correctly",
      ],
      tip: "Use Meta's Pixel Helper Chrome extension to verify your pixel is working before launching.",
    },
    {
      id: "meta-8",
      title: "8. Review & Publish",
      description: "Final checks before going live.",
      details: [
        "Review all settings in the campaign summary",
        "Check ad preview on all placements (mobile + desktop)",
        "Verify your daily spend cap is correct",
        "Confirm billing method is up to date",
        "Click 'Publish' — your ad will enter review (usually 24hrs)",
      ],
      tip: "Meta reviews ads within 24 hours. Avoid policy-violating content to prevent rejections.",
    },
  ];
}

function getGoogleSteps(draft: CampaignDraft): SetupStep[] {
  const g = draft.simulator.google;
  return [
    {
      id: "google-1",
      title: "1. Open Google Ads",
      description: "Navigate to your Google Ads dashboard.",
      details: [
        "Go to ads.google.com and sign in",
        "Select the correct account if you manage multiple",
        "Click the blue '+ New Campaign' button",
      ],
      link: { label: "Open Google Ads", url: "https://ads.google.com" },
    },
    {
      id: "google-2",
      title: "2. Select Campaign Goal & Type",
      description: "Choose the goal and campaign type.",
      details: [
        `Campaign Goal: ${g.campaignGoal || "—"}`,
        `Campaign Type: ${g.campaignType || "Search (recommended for lead gen)"}`,
        "For Search campaigns, you'll create text ads shown in Google results",
        "For Performance Max, Google automates placement across all channels",
      ],
      prefilled: g.campaignGoal ? `Simulator goal: ${g.campaignGoal}` : undefined,
    },
    {
      id: "google-3",
      title: "3. Set Budget & Bidding",
      description: "Configure your daily budget and bid strategy.",
      details: [
        `Daily Budget: $${g.budget || draft.budget.dailyBudget || "—"}`,
        `Bidding Strategy: ${g.biddingStrategy || "Maximize Conversions"}`,
        "Set a target CPA if using 'Target CPA' bidding",
        `CPL Goal: ${draft.budget.cplGoal || "—"}`,
      ],
      prefilled: g.budget ? `Simulator budget: $${g.budget}/day` : undefined,
      tip: "Start with 'Maximize Conversions' and switch to 'Target CPA' after 30+ conversions.",
    },
    {
      id: "google-4",
      title: "4. Configure Location & Language",
      description: "Set geographic and language targeting.",
      details: [
        `Location: ${g.locationTargeting || draft.audience.geography || "—"}`,
        "Select 'Presence: People in or regularly in your targeted locations'",
        "Set language to match your ad copy language",
        "Exclude irrelevant locations if needed",
      ],
    },
    {
      id: "google-5",
      title: "5. Add Keywords",
      description: "Enter your target keywords and match types.",
      details: [
        `Keywords: ${g.keywords || "—"}`,
        `Match Type: ${g.matchType || "Phrase Match (recommended)"}`,
        "Add 10-20 keywords per ad group to start",
        "Add negative keywords to block irrelevant searches",
        "Use Google's Keyword Planner for volume estimates",
      ],
      prefilled: g.keywords ? "Keywords from simulator are ready" : undefined,
      tip: "Start with Phrase Match for a balance of reach and relevance. Exact Match = most precise but limited.",
    },
    {
      id: "google-6",
      title: "6. Write Your Ads",
      description: "Create responsive search ads with your copy.",
      details: [
        `Headlines (up to 15): ${g.headlines || "—"}`,
        `Descriptions (up to 4): ${g.descriptions || "—"}`,
        `Landing Page: ${g.landingPage || draft.messaging.landingPageUrl || "—"}`,
        "Pin your best headline to Position 1",
        "Include keywords in at least 3 headlines",
        "Add a clear CTA in at least 1 description",
      ],
    },
    {
      id: "google-7",
      title: "7. Add Extensions",
      description: "Boost your ad with sitelinks, callouts, and more.",
      details: [
        `Sitelinks: ${g.sitelinks || "Add 4+ sitelink extensions"}`,
        `Callouts: ${g.callouts || "Add 4+ callout extensions"}`,
        "Add Structured Snippets (e.g., Services, Types)",
        "Add Call Extension if you accept phone calls",
        "Extensions increase ad real estate and CTR by 10-15%",
      ],
      tip: "Ads with 4+ extensions typically get 20% higher CTR than ads without.",
    },
    {
      id: "google-8",
      title: "8. Set Conversion Tracking & Launch",
      description: "Verify tracking and publish your campaign.",
      details: [
        `Google Tag: ${draft.tracking.googleTagInstalled ? "✅ Installed" : "❌ Not installed — add it now"}`,
        `UTM Source: ${draft.tracking.utmSource || "google"}`,
        `UTM Medium: ${draft.tracking.utmMedium || "cpc"}`,
        "Set up conversion actions in Tools → Conversions",
        "Review campaign summary and click 'Publish'",
        "Ads typically begin serving within a few hours",
      ],
    },
  ];
}

function getLinkedInSteps(draft: CampaignDraft): SetupStep[] {
  const l = draft.simulator.linkedin;
  return [
    {
      id: "linkedin-1",
      title: "1. Open LinkedIn Campaign Manager",
      description: "Navigate to Campaign Manager.",
      details: [
        "Go to linkedin.com/campaignmanager",
        "Select the correct ad account",
        "Click 'Create Campaign'",
      ],
      link: { label: "Open Campaign Manager", url: "https://www.linkedin.com/campaignmanager" },
    },
    {
      id: "linkedin-2",
      title: "2. Choose Campaign Objective",
      description: "Select the objective that aligns with your goal.",
      details: [
        `Objective: ${l.objective || "—"}`,
        `Campaign Name: ${l.campaignName || draft.strategy.campaignName || "—"}`,
        "Brand Awareness = top of funnel, Lead Gen = bottom of funnel",
        "Website Visits = drive traffic, Engagement = social proof",
      ],
      prefilled: l.objective ? `Simulator chose: ${l.objective}` : undefined,
    },
    {
      id: "linkedin-3",
      title: "3. Define B2B Audience",
      description: "LinkedIn's targeting is unmatched for B2B.",
      details: [
        `Location: ${l.audienceLocation || draft.audience.geography || "—"}`,
        `Industry: ${l.industryTargeting || "—"}`,
        `Job Titles: ${l.jobTitleTargeting || "—"}`,
        `Seniority: ${l.seniorityTargeting || "—"}`,
        "Target audience should be 50K–500K for optimal delivery",
        "Consider using Matched Audiences (website retargeting, email lists)",
      ],
      prefilled: l.jobTitleTargeting ? "B2B targeting from simulator is ready" : undefined,
      tip: "Layer Job Title + Seniority + Industry for precise B2B targeting. Avoid adding too many filters.",
    },
    {
      id: "linkedin-4",
      title: "4. Set Budget & Schedule",
      description: "Configure your campaign budget.",
      details: [
        `Daily Budget: $${l.budget || draft.budget.dailyBudget || "—"}`,
        "Minimum daily budget on LinkedIn is $10/day",
        "Choose 'Daily Budget' for flexibility",
        `Start Date: ${draft.strategy.startDate || "—"}`,
        `End Date: ${draft.strategy.endDate || "—"}`,
      ],
      tip: "LinkedIn CPCs are typically $5-12. Plan your budget accordingly — $50/day minimum recommended.",
    },
    {
      id: "linkedin-5",
      title: "5. Choose Ad Format & Create Ad",
      description: "Build your LinkedIn ad creative.",
      details: [
        `Ad Format: ${l.adFormat || "Single Image Ad (most common)"}`,
        `Intro Text: ${l.introText || "—"}`,
        `Headline: ${l.headline || "—"}`,
        `CTA: ${l.cta || "Learn More"}`,
        "Image specs: 1200x627px for Single Image",
        "Keep intro text under 150 characters for mobile",
      ],
      prefilled: l.introText ? "Ad copy from simulator is ready to paste" : undefined,
    },
    {
      id: "linkedin-6",
      title: "6. Set Destination & Tracking",
      description: "Configure click destination and conversion tracking.",
      details: [
        `Destination URL: ${l.destinationUrl || draft.messaging.landingPageUrl || "—"}`,
        `LinkedIn Insight Tag: ${draft.tracking.linkedinInsightTag ? "✅ Installed" : "❌ Not installed — add it now"}`,
        `UTM Source: ${draft.tracking.utmSource || "linkedin"}`,
        `UTM Medium: ${draft.tracking.utmMedium || "paid-social"}`,
        "Set up conversion tracking in Campaign Manager → Analyze → Conversion Tracking",
      ],
      tip: "Install the LinkedIn Insight Tag before launching to track conversions and build retargeting audiences.",
    },
    {
      id: "linkedin-7",
      title: "7. Review & Launch",
      description: "Final review before going live.",
      details: [
        "Preview your ad on desktop and mobile",
        "Double-check audience size (aim for 50K–500K)",
        "Verify budget and schedule",
        "Confirm billing info is current",
        "Click 'Launch Campaign' — review takes ~24 hours",
      ],
    },
  ];
}

function StepCard({ step, checked, onToggle, expanded, onExpand }: {
  step: SetupStep;
  checked: boolean;
  onToggle: () => void;
  expanded: boolean;
  onExpand: () => void;
}) {
  return (
    <Card className={`transition-all print:break-inside-avoid ${checked ? "border-green-500/40 bg-green-500/5" : ""}`}>
      <CardContent className="pt-4 pb-3 space-y-2">
        <div className="flex items-start gap-3">
          <div className="pt-0.5 print:hidden">
            <Checkbox checked={checked} onCheckedChange={onToggle} />
          </div>
          <div className="print:hidden pt-1">
            {checked ? (
              <CheckCircle2 className="w-4 h-4 text-green-500 hidden print:block" />
            ) : (
              <Circle className="w-4 h-4 text-muted-foreground hidden print:block" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h4 className={`text-sm font-semibold ${checked ? "line-through text-muted-foreground" : ""}`}>
                {step.title}
              </h4>
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0 print:hidden" onClick={onExpand}>
                {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">{step.description}</p>

            {(expanded || true) && (
              <div className={`mt-2 space-y-2 ${expanded ? "block" : "hidden print:block"}`}>
                {step.prefilled && (
                  <Badge variant="secondary" className="text-[10px] gap-1">
                    ✅ {step.prefilled}
                  </Badge>
                )}
                <ul className="space-y-1">
                  {step.details.map((d, i) => (
                    <li key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                      <span className="text-primary mt-0.5">→</span>
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
                {step.tip && (
                  <div className="bg-primary/5 border border-primary/10 rounded-md px-3 py-2">
                    <p className="text-[10px] text-primary font-medium">💡 Pro Tip: {step.tip}</p>
                  </div>
                )}
                {step.link && (
                  <a href={step.link.url} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-primary hover:underline print:hidden">
                    <ExternalLink className="w-3 h-3" />
                    {step.link.label}
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function LiveSetupGuide({ draft, score }: Props) {
  const platform = draft.simulator.platform;
  const printRef = useRef<HTMLDivElement>(null);
  const [checkedSteps, setCheckedSteps] = useState<Set<string>>(new Set());
  const [expandedSteps, setExpandedSteps] = useState<Set<string>>(new Set());
  const [allExpanded, setAllExpanded] = useState(true);

  const steps = platform === "meta"
    ? getMetaSteps(draft)
    : platform === "google"
    ? getGoogleSteps(draft)
    : getLinkedInSteps(draft);

  const platformLabel = platform === "meta" ? "Meta Ads" : platform === "google" ? "Google Ads" : "LinkedIn Ads";
  const platformIcon = platform === "meta" ? "📘" : platform === "google" ? "🔍" : "💼";

  const completedCount = checkedSteps.size;
  const totalCount = steps.length;
  const progressPct = Math.round((completedCount / totalCount) * 100);

  const toggleStep = (id: string) => {
    setCheckedSteps(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleExpand = (id: string) => {
    setExpandedSteps(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAllExpanded = () => {
    if (allExpanded) {
      setExpandedSteps(new Set());
    } else {
      setExpandedSteps(new Set(steps.map(s => s.id)));
    }
    setAllExpanded(!allExpanded);
  };

  const handlePrint = () => {
    // Expand all for print, then trigger
    setExpandedSteps(new Set(steps.map(s => s.id)));
    setAllExpanded(true);
    setTimeout(() => window.print(), 300);
  };

  return (
    <div ref={printRef} className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Rocket className="w-4 h-4 text-primary" />
              Go Live: {platformIcon} {platformLabel} Setup Guide
            </CardTitle>
            <div className="flex items-center gap-2 print:hidden">
              <Button variant="outline" size="sm" className="text-xs gap-1.5 h-7" onClick={toggleAllExpanded}>
                {allExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                {allExpanded ? "Collapse All" : "Expand All"}
              </Button>
              <Button variant="outline" size="sm" className="text-xs gap-1.5 h-7" onClick={handlePrint}>
                <Printer className="w-3 h-3" />
                Print Guide
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-[10px] text-muted-foreground">
            Follow these step-by-step cards to set up your live {platformLabel} campaign. 
            Your simulator settings are pre-filled where available. Check off each step as you complete it.
          </p>

          {/* Progress bar */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium">{completedCount}/{totalCount} steps completed</span>
              <span className="text-xs text-muted-foreground">{progressPct}%</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {score.overall < 60 && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-md px-3 py-2">
              <p className="text-[10px] text-destructive font-medium">
                ⚠️ Your campaign score is {score.overall}% ({score.grade}). Consider improving your simulator setup before going live.
              </p>
            </div>
          )}

          {completedCount === totalCount && totalCount > 0 && (
            <div className="bg-green-500/10 border border-green-500/20 rounded-md px-4 py-3 text-center">
              <p className="text-sm font-semibold text-green-600">🎉 All steps complete! Your campaign is ready to go live.</p>
              <p className="text-[10px] text-muted-foreground mt-1">
                Monitor performance daily for the first week. Optimize based on data after 3-5 days.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Step cards */}
      <div className="space-y-3">
        {steps.map(step => (
          <StepCard
            key={step.id}
            step={step}
            checked={checkedSteps.has(step.id)}
            onToggle={() => toggleStep(step.id)}
            expanded={allExpanded || expandedSteps.has(step.id)}
            onExpand={() => toggleExpand(step.id)}
          />
        ))}
      </div>
    </div>
  );
}

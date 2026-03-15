import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { CampaignDraft, SimulatorMode } from "../../types";
import { Info } from "lucide-react";

interface Props {
  data: CampaignDraft["simulator"]["google"];
  mode: SimulatorMode;
  onChange: (field: string, value: string) => void;
  draft: CampaignDraft;
}

function Tip({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-1.5 p-2 rounded bg-primary/5 text-[10px] text-muted-foreground">
      <Info className="w-3 h-3 shrink-0 mt-0.5 text-primary" />
      <span>{children}</span>
    </div>
  );
}

const GOOGLE_GOALS = ["Sales", "Leads", "Website Traffic", "Brand Awareness", "App Promotion", "Local Store Visits"];
const CAMPAIGN_TYPES = ["Search", "Display", "Video (YouTube)", "Performance Max", "Demand Gen"];
const BID_STRATEGIES = ["Maximize Conversions", "Target CPA", "Maximize Clicks", "Target ROAS", "Manual CPC"];

export function GoogleSimulator({ data, mode, onChange, draft }: Props) {
  const isPractice = mode === "practice";

  return (
    <div className="space-y-4">
      {/* Step 1: Campaign Settings */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">🔍 Step 1: Campaign Settings</CardTitle>
            <Badge variant="outline" className="text-[10px]">Campaign Level</Badge>
          </div>
          {isPractice && <CardDescription className="text-xs">Google campaign settings determine what type of campaign you're running and where your ads will appear across Google's network.</CardDescription>}
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Campaign Goal *</Label>
              <Select value={data.campaignGoal} onValueChange={v => onChange("campaignGoal", v)}>
                <SelectTrigger><SelectValue placeholder="Select goal" /></SelectTrigger>
                <SelectContent>
                  {GOOGLE_GOALS.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                </SelectContent>
              </Select>
              {isPractice && <Tip>For service businesses, "Leads" is best. For e-commerce, choose "Sales". "Website Traffic" is for awareness plays.</Tip>}
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Campaign Type *</Label>
              <Select value={data.campaignType} onValueChange={v => onChange("campaignType", v)}>
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>
                  {CAMPAIGN_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
              {isPractice && <Tip>Search = high intent (people looking for you). Display = awareness (visual ads across websites). Performance Max = AI-driven across all Google properties.</Tip>}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Campaign Name *</Label>
              <Input value={data.campaignName} onChange={e => onChange("campaignName", e.target.value)} placeholder={draft.strategy.campaignName || "e.g., DODD-Search-Leads"} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Networks</Label>
              <Input value={data.networks} onChange={e => onChange("networks", e.target.value)} placeholder="e.g., Google Search, Search Partners" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Step 2: Targeting & Budget */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">🔍 Step 2: Targeting & Budget</CardTitle>
            <Badge variant="outline" className="text-[10px]">Settings</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Location Targeting *</Label>
              <Input value={data.locationTargeting} onChange={e => onChange("locationTargeting", e.target.value)} placeholder={draft.audience.geography || "e.g., United States"} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Language</Label>
              <Input value={data.language} onChange={e => onChange("language", e.target.value)} placeholder="e.g., English" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Daily Budget *</Label>
              <Input value={data.budget} onChange={e => onChange("budget", e.target.value)} placeholder={draft.budget.dailyBudget || "e.g., $30"} />
              {isPractice && <Tip>For Search, $20-50/day is a good test budget. You need enough clicks to measure results — usually 15-20 clicks/day minimum.</Tip>}
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Bidding Strategy *</Label>
              <Select value={data.biddingStrategy} onValueChange={v => onChange("biddingStrategy", v)}>
                <SelectTrigger><SelectValue placeholder="Select strategy" /></SelectTrigger>
                <SelectContent>
                  {BID_STRATEGIES.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                </SelectContent>
              </Select>
              {isPractice && <Tip>"Maximize Conversions" is best for new campaigns. Switch to "Target CPA" once you have 30+ conversions and know your target cost.</Tip>}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Step 3: Keywords & Ad Groups */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">🔍 Step 3: Keywords & Ad Groups</CardTitle>
            <Badge variant="outline" className="text-[10px]">Ad Group Level</Badge>
          </div>
          {isPractice && <CardDescription className="text-xs">Keywords determine when your ads show up. Group related keywords together in ad groups for better relevance and quality scores.</CardDescription>}
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Ad Group Name</Label>
            <Input value={data.adGroupName} onChange={e => onChange("adGroupName", e.target.value)} placeholder="e.g., DODD Compliance Keywords" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Keywords * (one per line)</Label>
            <Textarea value={data.keywords} onChange={e => onChange("keywords", e.target.value)} placeholder={`e.g.,\nDODD compliance consulting\nhome care agency compliance\nHCBS provider audit help`} rows={4} />
            {isPractice && <Tip>Start with 10-15 keywords per ad group. Mix branded, competitor, and problem-based terms. Use phrase or exact match to control relevance.</Tip>}
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Match Type</Label>
            <Select value={data.matchType} onValueChange={v => onChange("matchType", v)}>
              <SelectTrigger><SelectValue placeholder="Phrase Match (Recommended)" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="broad">Broad Match</SelectItem>
                <SelectItem value="phrase">Phrase Match</SelectItem>
                <SelectItem value="exact">Exact Match</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Step 4: Ad Copy */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">🔍 Step 4: Ad Copy & Assets</CardTitle>
            <Badge variant="outline" className="text-[10px]">Ad Level</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Headlines * (up to 15, 30 chars each)</Label>
            <Textarea value={data.headlines} onChange={e => onChange("headlines", e.target.value)} placeholder={`e.g.,\nFree Compliance Scorecard\nAre You Audit-Ready?\nDODD Agency Help`} rows={3} />
            {isPractice && <Tip>Google rotates headlines. Include your keyword, a benefit, and a CTA across your headlines. Use all 15 slots for Responsive Search Ads.</Tip>}
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Descriptions * (up to 4, 90 chars each)</Label>
            <Textarea value={data.descriptions} onChange={e => onChange("descriptions", e.target.value)} placeholder="e.g., Know your compliance risk in 5 minutes. Free scorecard for DODD agencies." rows={2} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Landing Page URL *</Label>
              <Input value={data.landingPage} onChange={e => onChange("landingPage", e.target.value)} placeholder={draft.funnel.funnelUrl || "https://..."} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Conversion Tracking</Label>
              <Input value={data.conversionTracking} onChange={e => onChange("conversionTracking", e.target.value)} placeholder="e.g., Form submission, Phone call" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Sitelink Extensions</Label>
              <Input value={data.sitelinks} onChange={e => onChange("sitelinks", e.target.value)} placeholder="e.g., About, Contact, Pricing" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Callout Extensions</Label>
              <Input value={data.callouts} onChange={e => onChange("callouts", e.target.value)} placeholder="e.g., Free Consultation, 24/7 Support" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

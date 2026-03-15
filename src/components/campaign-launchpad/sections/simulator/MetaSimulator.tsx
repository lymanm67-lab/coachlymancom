import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { CampaignDraft, SimulatorMode } from "../../types";
import { Info } from "lucide-react";

interface Props {
  data: CampaignDraft["simulator"]["meta"];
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

const META_OBJECTIVES = [
  "Awareness", "Traffic", "Engagement", "Leads", "App Promotion", "Sales",
];

const META_CTAS = [
  "Learn More", "Sign Up", "Book Now", "Download", "Get Offer", "Contact Us", "Apply Now", "Watch More", "Shop Now",
];

export function MetaSimulator({ data, mode, onChange, draft }: Props) {
  const isPractice = mode === "practice";

  return (
    <div className="space-y-4">
      {/* Step 1: Campaign Level */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">📘 Step 1: Campaign Settings</CardTitle>
            <Badge variant="outline" className="text-[10px]">Campaign Level</Badge>
          </div>
          {isPractice && <CardDescription className="text-xs">This is where you define what you want Meta to optimize for. Your objective tells the algorithm what kind of results to find.</CardDescription>}
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Campaign Objective *</Label>
              <Select value={data.objective} onValueChange={v => onChange("objective", v)}>
                <SelectTrigger><SelectValue placeholder="Choose objective" /></SelectTrigger>
                <SelectContent>
                  {META_OBJECTIVES.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                </SelectContent>
              </Select>
              {isPractice && <Tip>Choose "Leads" for lead gen funnels, "Sales" for direct purchase, "Traffic" for awareness campaigns.</Tip>}
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Campaign Name *</Label>
              <Input value={data.campaignName} onChange={e => onChange("campaignName", e.target.value)} placeholder={draft.strategy.campaignName || "e.g., DODD-Scorecard-Leads-Mar2026"} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Special Ad Category</Label>
              <Select value={data.specialCategory} onValueChange={v => onChange("specialCategory", v)}>
                <SelectTrigger><SelectValue placeholder="None" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="housing">Housing</SelectItem>
                  <SelectItem value="employment">Employment</SelectItem>
                  <SelectItem value="credit">Credit</SelectItem>
                  <SelectItem value="social">Social Issues</SelectItem>
                </SelectContent>
              </Select>
              {isPractice && <Tip>Select a category only if your ad involves housing, employment, credit, or social issues. This limits targeting options.</Tip>}
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Performance Goal</Label>
              <Input value={data.performanceGoal} onChange={e => onChange("performanceGoal", e.target.value)} placeholder="e.g., Maximize conversions" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Step 2: Ad Set Level */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">📘 Step 2: Ad Set — Budget & Audience</CardTitle>
            <Badge variant="outline" className="text-[10px]">Ad Set Level</Badge>
          </div>
          {isPractice && <CardDescription className="text-xs">The Ad Set controls who sees your ad, when, and how much you spend. This is where targeting precision matters most.</CardDescription>}
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Daily Budget *</Label>
              <Input value={data.budget} onChange={e => onChange("budget", e.target.value)} placeholder={draft.budget.dailyBudget || "e.g., $20"} />
              {isPractice && <Tip>Start with $20-30/day for testing. You need enough spend for the algorithm to learn — usually 50 events per week.</Tip>}
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Schedule</Label>
              <Input value={data.schedule} onChange={e => onChange("schedule", e.target.value)} placeholder="e.g., Start Mar 20 – Ongoing" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Audience Location *</Label>
              <Input value={data.audienceLocation} onChange={e => onChange("audienceLocation", e.target.value)} placeholder={draft.audience.geography || "e.g., United States"} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Age Range</Label>
              <Input value={data.ageRange} onChange={e => onChange("ageRange", e.target.value)} placeholder={draft.audience.ageRange || "e.g., 35-55"} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Detailed Targeting (Interests, Behaviors, Demographics)</Label>
            <Textarea value={data.detailedTargeting} onChange={e => onChange("detailedTargeting", e.target.value)} placeholder="e.g., Small business owners, Entrepreneurship, Business consulting" rows={2} />
            {isPractice && <Tip>Layer 3-5 related interests. Avoid making audiences too narrow (&lt;100k) or too broad (&gt;10M) for lead gen.</Tip>}
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Placements</Label>
            <Select value={data.placements} onValueChange={v => onChange("placements", v)}>
              <SelectTrigger><SelectValue placeholder="Advantage+ (Recommended)" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="advantage_plus">Advantage+ Placements (Recommended)</SelectItem>
                <SelectItem value="manual">Manual Placements</SelectItem>
              </SelectContent>
            </Select>
            {isPractice && <Tip>Advantage+ lets Meta optimize across all placements. Use manual only if you have specific creative sizes.</Tip>}
          </div>
        </CardContent>
      </Card>

      {/* Step 3: Ad Level */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">📘 Step 3: Ad Creative & Copy</CardTitle>
            <Badge variant="outline" className="text-[10px]">Ad Level</Badge>
          </div>
          {isPractice && <CardDescription className="text-xs">This is what people actually see. Your primary text, headline, and creative determine whether someone stops scrolling or keeps going.</CardDescription>}
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Ad Format</Label>
            <Select value={data.adFormat} onValueChange={v => onChange("adFormat", v)}>
              <SelectTrigger><SelectValue placeholder="Select format" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="single_image">Single Image</SelectItem>
                <SelectItem value="carousel">Carousel</SelectItem>
                <SelectItem value="video">Video</SelectItem>
                <SelectItem value="collection">Collection</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Primary Text *</Label>
            <Textarea value={data.primaryText} onChange={e => onChange("primaryText", e.target.value)} placeholder="The main body copy that appears above the image/video..." rows={3} />
            {isPractice && <Tip>Lead with the problem or a question. Keep the first line punchy — it's all most people see before "See more".</Tip>}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Headline *</Label>
              <Input value={data.headline} onChange={e => onChange("headline", e.target.value)} placeholder="e.g., Free Compliance Scorecard" />
              {isPractice && <Tip>Keep it under 40 characters. State the value proposition directly.</Tip>}
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Link Description</Label>
              <Input value={data.description} onChange={e => onChange("description", e.target.value)} placeholder="e.g., Find your risk level in 5 minutes" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">CTA Button *</Label>
              <Select value={data.cta} onValueChange={v => onChange("cta", v)}>
                <SelectTrigger><SelectValue placeholder="Select CTA" /></SelectTrigger>
                <SelectContent>
                  {META_CTAS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Destination URL *</Label>
              <Input value={data.destinationUrl} onChange={e => onChange("destinationUrl", e.target.value)} placeholder={draft.funnel.funnelUrl || "https://..."} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Pixel / Conversion Event</Label>
            <Input value={data.pixelEvent} onChange={e => onChange("pixelEvent", e.target.value)} placeholder="e.g., Lead, CompleteRegistration, Purchase" />
            {isPractice && <Tip>Match this to the action on your landing page. "Lead" for form fills, "CompleteRegistration" for signups, "Purchase" for sales.</Tip>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

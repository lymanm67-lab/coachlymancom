import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { CampaignDraft, SimulatorMode } from "../../types";
import { Info } from "lucide-react";

interface Props {
  data: CampaignDraft["simulator"]["linkedin"];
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

const LI_OBJECTIVES = ["Brand Awareness", "Website Visits", "Engagement", "Video Views", "Lead Generation", "Website Conversions", "Job Applicants"];
const LI_FORMATS = ["Single Image", "Carousel Image", "Video", "Text Ad", "Spotlight Ad", "Message Ad", "Document Ad", "Event Ad"];
const LI_CTAS = ["Learn More", "Sign Up", "Register", "Download", "Apply Now", "Request Demo", "Get Quote", "Subscribe", "Contact Us"];
const SENIORITY = ["Entry", "Senior", "Manager", "Director", "VP", "CXO", "Owner/Partner"];

export function LinkedInSimulator({ data, mode, onChange, draft }: Props) {
  const isPractice = mode === "practice";

  return (
    <div className="space-y-4">
      {/* Step 1: Campaign Settings */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">💼 Step 1: Campaign Objective</CardTitle>
            <Badge variant="outline" className="text-[10px]">Campaign Level</Badge>
          </div>
          {isPractice && <CardDescription className="text-xs">LinkedIn Campaign Manager starts with choosing an objective. This determines which ad formats and bidding options are available.</CardDescription>}
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Campaign Objective *</Label>
              <Select value={data.objective} onValueChange={v => onChange("objective", v)}>
                <SelectTrigger><SelectValue placeholder="Select objective" /></SelectTrigger>
                <SelectContent>
                  {LI_OBJECTIVES.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                </SelectContent>
              </Select>
              {isPractice && <Tip>"Lead Generation" uses LinkedIn's native lead forms (higher conversion, lower friction). "Website Conversions" sends traffic to your landing page.</Tip>}
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Campaign Name *</Label>
              <Input value={data.campaignName} onChange={e => onChange("campaignName", e.target.value)} placeholder={draft.strategy.campaignName || "e.g., Agency-Compliance-LeadGen"} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Step 2: Audience Targeting */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">💼 Step 2: Professional Audience Targeting</CardTitle>
            <Badge variant="outline" className="text-[10px]">Targeting</Badge>
          </div>
          {isPractice && <CardDescription className="text-xs">LinkedIn's targeting is its superpower. You can target by job title, company size, industry, seniority, and skills — more precise than any other platform for B2B.</CardDescription>}
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Location *</Label>
              <Input value={data.audienceLocation} onChange={e => onChange("audienceLocation", e.target.value)} placeholder={draft.audience.geography || "e.g., United States"} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Company Industry</Label>
              <Input value={data.industryTargeting} onChange={e => onChange("industryTargeting", e.target.value)} placeholder={draft.audience.industry || "e.g., Hospital & Health Care"} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Job Title Targeting</Label>
              <Input value={data.jobTitleTargeting} onChange={e => onChange("jobTitleTargeting", e.target.value)} placeholder={draft.audience.jobTitle || "e.g., Executive Director, CEO, Owner"} />
              {isPractice && <Tip>Be specific. "Executive Director" is better than "Director" — fewer wasted impressions on non-relevant roles.</Tip>}
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Seniority Level</Label>
              <Select value={data.seniorityTargeting} onValueChange={v => onChange("seniorityTargeting", v)}>
                <SelectTrigger><SelectValue placeholder="Select seniority" /></SelectTrigger>
                <SelectContent>
                  {SENIORITY.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Company Targeting</Label>
              <Input value={data.companyTargeting} onChange={e => onChange("companyTargeting", e.target.value)} placeholder="e.g., Company size 11-200 employees" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Member Traits / Interests</Label>
              <Input value={data.memberTraits} onChange={e => onChange("memberTraits", e.target.value)} placeholder="e.g., Business Compliance, Healthcare" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Step 3: Ad Format & Budget */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">💼 Step 3: Ad Format & Budget</CardTitle>
            <Badge variant="outline" className="text-[10px]">Settings</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Ad Format *</Label>
              <Select value={data.adFormat} onValueChange={v => onChange("adFormat", v)}>
                <SelectTrigger><SelectValue placeholder="Select format" /></SelectTrigger>
                <SelectContent>
                  {LI_FORMATS.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                </SelectContent>
              </Select>
              {isPractice && <Tip>"Single Image" is the most common and cost-effective. "Document Ads" (carousel PDFs) are great for thought leadership. "Message Ads" have high open rates but limited scale.</Tip>}
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Daily Budget *</Label>
              <Input value={data.budget} onChange={e => onChange("budget", e.target.value)} placeholder={draft.budget.dailyBudget || "e.g., $50"} />
              {isPractice && <Tip>LinkedIn CPCs are higher ($5-15+). Plan for $50-100/day minimum for meaningful data. Lead gen forms can reduce CPL.</Tip>}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Schedule</Label>
              <Input value={data.schedule} onChange={e => onChange("schedule", e.target.value)} placeholder="e.g., Continuous, or set end date" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Conversion Tracking</Label>
              <Input value={data.conversionTracking} onChange={e => onChange("conversionTracking", e.target.value)} placeholder="e.g., Insight Tag + URL conversion" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Step 4: Ad Creative */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">💼 Step 4: Ad Creative & Copy</CardTitle>
            <Badge variant="outline" className="text-[10px]">Ad Level</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Introductory Text *</Label>
            <Textarea value={data.introText} onChange={e => onChange("introText", e.target.value)} placeholder="The main text that appears above the image/video in the feed..." rows={3} />
            {isPractice && <Tip>LinkedIn audiences respond to authority and insight. Lead with a data point, industry observation, or direct question. Keep professional but not stiff.</Tip>}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Headline *</Label>
              <Input value={data.headline} onChange={e => onChange("headline", e.target.value)} placeholder="e.g., Is Your Agency Audit-Ready?" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Description</Label>
              <Input value={data.description} onChange={e => onChange("description", e.target.value)} placeholder="e.g., Free 5-minute assessment" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Destination URL *</Label>
              <Input value={data.destinationUrl} onChange={e => onChange("destinationUrl", e.target.value)} placeholder={draft.funnel.funnelUrl || "https://..."} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">CTA Button *</Label>
              <Select value={data.cta} onValueChange={v => onChange("cta", v)}>
                <SelectTrigger><SelectValue placeholder="Select CTA" /></SelectTrigger>
                <SelectContent>
                  {LI_CTAS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

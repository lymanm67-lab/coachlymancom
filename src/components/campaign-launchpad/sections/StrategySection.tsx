import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SectionProps } from "./SectionProps";
import { OBJECTIVES, PLATFORMS } from "../types";
import { Target } from "lucide-react";

export function StrategySection({ draft, updateSection }: SectionProps) {
  const s = draft.strategy;
  const update = (field: string, value: string) => updateSection("strategy", { ...s, [field]: value });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><Target className="w-5 h-5 text-primary" /> Campaign Strategy</CardTitle>
        <CardDescription>Define what you're trying to accomplish with this campaign.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs">Campaign Name *</Label>
            <Input value={s.campaignName} onChange={e => update("campaignName", e.target.value)} placeholder="e.g., Spring Coaching Launch 2026" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Brand Name</Label>
            <Input value={s.brandName} onChange={e => update("brandName", e.target.value)} placeholder="e.g., Focused Driven" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Business Type</Label>
            <Input value={s.businessType} onChange={e => update("businessType", e.target.value)} placeholder="e.g., Coaching, Service Business, Course Creator" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Offer Name *</Label>
            <Input value={s.offerName} onChange={e => update("offerName", e.target.value)} placeholder="e.g., Compliance Scorecard" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs">Campaign Objective *</Label>
            <Select value={s.objective} onValueChange={v => update("objective", v)}>
              <SelectTrigger><SelectValue placeholder="Select objective" /></SelectTrigger>
              <SelectContent>
                {OBJECTIVES.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Desired Action</Label>
            <Input value={s.desiredAction} onChange={e => update("desiredAction", e.target.value)} placeholder="e.g., Book a call, Download guide" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs">Funnel Stage</Label>
            <Select value={s.funnelStage} onValueChange={v => update("funnelStage", v)}>
              <SelectTrigger><SelectValue placeholder="Select stage" /></SelectTrigger>
              <SelectContent>
                {["Top of Funnel (TOFU)", "Middle of Funnel (MOFU)", "Bottom of Funnel (BOFU)", "Retargeting"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Platform *</Label>
            <Select value={s.platformChoice} onValueChange={v => update("platformChoice", v)}>
              <SelectTrigger><SelectValue placeholder="Select or let AI recommend" /></SelectTrigger>
              <SelectContent>
                {PLATFORMS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>

        {draft.mode === "advanced" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs">Primary Success Metric</Label>
              <Input value={s.primaryMetric} onChange={e => update("primaryMetric", e.target.value)} placeholder="e.g., Cost per lead" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Secondary Success Metric</Label>
              <Input value={s.secondaryMetric} onChange={e => update("secondaryMetric", e.target.value)} placeholder="e.g., ROAS" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Start Date</Label>
              <Input type="date" value={s.startDate} onChange={e => update("startDate", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">End Date</Label>
              <Input type="date" value={s.endDate} onChange={e => update("endDate", e.target.value)} />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

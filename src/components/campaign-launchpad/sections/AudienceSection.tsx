import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SectionProps } from "./SectionProps";
import { Users } from "lucide-react";

export function AudienceSection({ draft, updateSection }: SectionProps) {
  const a = draft.audience;
  const update = (field: string, value: string) => updateSection("audience", { ...a, [field]: value });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><Users className="w-5 h-5 text-primary" /> Audience & Market Discovery</CardTitle>
        <CardDescription>Define who this campaign is for and why they would respond.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs">Primary Audience *</Label>
            <Input value={a.primaryAudience} onChange={e => update("primaryAudience", e.target.value)} placeholder="e.g., Small business owners, coaches, service providers" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Geography *</Label>
            <Input value={a.geography} onChange={e => update("geography", e.target.value)} placeholder="e.g., United States, Ohio" />
          </div>
        </div>

        {draft.mode === "advanced" && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Warm Audience</Label>
                <Input value={a.warmAudience} onChange={e => update("warmAudience", e.target.value)} placeholder="e.g., Email list, past webinar attendees" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Retargeting Audience</Label>
                <Input value={a.retargetingAudience} onChange={e => update("retargetingAudience", e.target.value)} placeholder="e.g., Website visitors last 30 days" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Age Range</Label>
                <Input value={a.ageRange} onChange={e => update("ageRange", e.target.value)} placeholder="e.g., 35-55" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Industry</Label>
                <Input value={a.industry} onChange={e => update("industry", e.target.value)} placeholder="e.g., Healthcare, Social Services" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Job Title / Role</Label>
                <Input value={a.jobTitle} onChange={e => update("jobTitle", e.target.value)} placeholder="e.g., Founder, CEO, Business Owner" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Awareness Level</Label>
                <Select value={a.awarenessLevel} onValueChange={v => update("awarenessLevel", v)}>
                  <SelectTrigger><SelectValue placeholder="Select level" /></SelectTrigger>
                  <SelectContent>
                    {["Unaware", "Problem Aware", "Solution Aware", "Product Aware", "Most Aware"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-3 p-3 rounded-lg bg-muted/30 border">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Psychographic Prompts</p>
              <div className="space-y-1.5">
                <Label className="text-xs">Pain Points — What are they tired of?</Label>
                <Textarea value={a.painPoints} onChange={e => update("painPoints", e.target.value)} placeholder="e.g., Not enough leads, wearing too many hats, inconsistent revenue..." rows={2} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Desired Outcomes — What would success look like?</Label>
                <Textarea value={a.desiredOutcomes} onChange={e => update("desiredOutcomes", e.target.value)} placeholder="e.g., Consistent leads, booked calls, predictable revenue..." rows={2} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Frustrations — What are they afraid of?</Label>
                <Textarea value={a.frustrations} onChange={e => update("frustrations", e.target.value)} placeholder="e.g., Running out of cash, losing customers, wasting ad spend..." rows={2} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Objections — Why might they not trust this?</Label>
                <Textarea value={a.objections} onChange={e => update("objections", e.target.value)} placeholder="e.g., 'I've tried ads before and wasted money', 'I don't have time'" rows={2} />
              </div>
            </div>
          </>
        )}

        {draft.mode === "quick" && (
          <div className="space-y-1.5">
            <Label className="text-xs">Key Pain Points</Label>
            <Textarea value={a.painPoints} onChange={e => update("painPoints", e.target.value)} placeholder="What problem does your audience face?" rows={2} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

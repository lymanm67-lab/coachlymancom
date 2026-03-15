import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SectionProps } from "./SectionProps";
import { DollarSign } from "lucide-react";

export function BudgetSection({ draft, updateSection }: SectionProps) {
  const b = draft.budget;
  const update = (field: string, value: string) => updateSection("budget", { ...b, [field]: value });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><DollarSign className="w-5 h-5 text-primary" /> Budget & Media Plan</CardTitle>
        <CardDescription>Plan your spend and testing strategy.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs">Total Budget *</Label>
            <Input value={b.totalBudget} onChange={e => update("totalBudget", e.target.value)} placeholder="e.g., $500" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Daily Budget *</Label>
            <Input value={b.dailyBudget} onChange={e => update("dailyBudget", e.target.value)} placeholder="e.g., $20-30/day" />
          </div>
        </div>

        {draft.mode === "advanced" && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Test Budget</Label>
                <Input value={b.testBudget} onChange={e => update("testBudget", e.target.value)} placeholder="e.g., $100 for first 5 days" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Campaign Length</Label>
                <Input value={b.campaignLength} onChange={e => update("campaignLength", e.target.value)} placeholder="e.g., 14 days, 30 days" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Cost per Lead Goal</Label>
                <Input value={b.cplGoal} onChange={e => update("cplGoal", e.target.value)} placeholder="e.g., $5-10" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Cost per Click Goal</Label>
                <Input value={b.cpcGoal} onChange={e => update("cpcGoal", e.target.value)} placeholder="e.g., $1-3" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Break-Even Point</Label>
                <Input value={b.breakEvenPoint} onChange={e => update("breakEvenPoint", e.target.value)} placeholder="e.g., 10 conversions" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Expected Conversion Value</Label>
                <Input value={b.expectedConversionValue} onChange={e => update("expectedConversionValue", e.target.value)} placeholder="e.g., $47 per sale" />
              </div>
            </div>

            <div className="p-3 rounded-lg bg-muted/30 border space-y-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Budget Split</p>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Prospecting %</Label>
                  <Input value={b.prospectingBudgetPct} onChange={e => update("prospectingBudgetPct", e.target.value)} placeholder="80" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Retargeting %</Label>
                  <Input value={b.retargetingBudgetPct} onChange={e => update("retargetingBudgetPct", e.target.value)} placeholder="20" />
                </div>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

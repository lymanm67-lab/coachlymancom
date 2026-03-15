import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { SectionProps } from "./SectionProps";
import { Rocket, CheckCircle, Circle } from "lucide-react";

const LAUNCH_STEPS = [
  "Finalize strategy",
  "Finalize audience",
  "Finalize budget",
  "Finalize creatives",
  "Assign placements",
  "Connect funnel",
  "Confirm tracking",
  "Complete final QA",
  "Launch campaign",
  "Verify traffic",
  "Verify leads",
  "Verify follow-up",
];

export function LaunchControl({ draft }: SectionProps) {
  const d = draft;
  const stepStatus = [
    !!d.strategy.objective && !!d.strategy.campaignName,
    !!d.audience.primaryAudience,
    !!d.budget.totalBudget || !!d.budget.dailyBudget,
    !!d.creative.adFormat,
    !!d.strategy.platformChoice,
    !!d.funnel.funnelUrl,
    d.tracking.metaPixelInstalled || d.tracking.googleTagInstalled,
    !!d.messaging.cta && !!d.messaging.offerTitle,
    false, false, false, false,
  ];

  const completedCount = stepStatus.filter(Boolean).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><Rocket className="w-5 h-5 text-primary" /> Launch Control</CardTitle>
        <CardDescription>Guide your campaign into launch with clarity. {completedCount}/{LAUNCH_STEPS.length} steps complete.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          {LAUNCH_STEPS.map((step, i) => (
            <div key={i} className={`flex items-center gap-3 p-2.5 rounded-lg ${stepStatus[i] ? "bg-primary/5" : "bg-muted/30"}`}>
              {stepStatus[i] ? (
                <CheckCircle className="w-4 h-4 text-primary shrink-0" />
              ) : (
                <Circle className="w-4 h-4 text-muted-foreground/40 shrink-0" />
              )}
              <span className="text-xs font-medium flex-1">{i + 1}. {step}</span>
              <Badge variant={stepStatus[i] ? "default" : "outline"} className="text-[10px] h-5">
                {stepStatus[i] ? "Done" : "Pending"}
              </Badge>
            </div>
          ))}
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs">Launch Notes</Label>
          <Textarea placeholder="Add any notes for launch day..." rows={3} />
        </div>
      </CardContent>
    </Card>
  );
}

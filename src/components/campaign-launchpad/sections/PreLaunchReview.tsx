import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SectionProps } from "./SectionProps";
import { CheckCircle, XCircle, AlertTriangle, ClipboardCheck } from "lucide-react";

interface CheckItem {
  label: string;
  done: boolean;
  critical: boolean;
}

export function PreLaunchReview({ draft }: SectionProps) {
  const d = draft;
  const checks: CheckItem[] = [
    { label: "Objective selected", done: !!d.strategy.objective, critical: true },
    { label: "Audience defined", done: !!d.audience.primaryAudience, critical: true },
    { label: "Offer clear", done: !!d.messaging.offerTitle || !!d.messaging.corePromise, critical: true },
    { label: "CTA clear", done: !!d.messaging.cta, critical: true },
    { label: "Ad format selected", done: !!d.creative.adFormat, critical: true },
    { label: "Funnel connected", done: !!d.funnel.funnelUrl, critical: true },
    { label: "Platform chosen", done: !!d.strategy.platformChoice, critical: true },
    { label: "Budget entered", done: !!d.budget.totalBudget || !!d.budget.dailyBudget, critical: true },
    { label: "Tracking tags installed", done: d.tracking.metaPixelInstalled || d.tracking.googleTagInstalled, critical: true },
    { label: "Follow-up active", done: d.funnel.followUpActive, critical: false },
    { label: "Message match confirmed", done: !!d.messaging.landingPageUrl, critical: false },
    { label: "UTM parameters set", done: !!d.tracking.utmSource && !!d.tracking.utmCampaign, critical: false },
    { label: "Geography set", done: !!d.audience.geography, critical: false },
    { label: "Simulator completed", done: !!d.simulator.platform, critical: false },
    { label: "Thank you page set", done: !!d.funnel.thankYouPageUrl, critical: false },
  ];

  const criticalDone = checks.filter(c => c.critical && c.done).length;
  const criticalTotal = checks.filter(c => c.critical).length;
  const allDone = checks.filter(c => c.done).length;

  let status: string;
  let statusColor: string;
  if (criticalDone === criticalTotal && allDone === checks.length) {
    status = "Ready to Launch"; statusColor = "bg-primary/10 text-primary";
  } else if (criticalDone === criticalTotal) {
    status = "Needs Review"; statusColor = "bg-yellow-500/10 text-yellow-600";
  } else if (criticalDone > 0) {
    status = "In Progress"; statusColor = "bg-accent/10 text-accent";
  } else {
    status = "Not Started"; statusColor = "bg-muted text-muted-foreground";
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base"><ClipboardCheck className="w-5 h-5 text-primary" /> Pre-Launch Review</CardTitle>
          <Badge className={`${statusColor} border-0`}>{status}</Badge>
        </div>
        <CardDescription>
          {allDone}/{checks.length} items complete · {criticalDone}/{criticalTotal} critical items ready
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-1.5">
          {checks.map((c, i) => (
            <div key={i} className={`flex items-center gap-2 p-2 rounded-lg text-sm ${c.done ? "bg-primary/5" : c.critical ? "bg-destructive/5" : "bg-muted/30"}`}>
              {c.done ? (
                <CheckCircle className="w-4 h-4 text-primary shrink-0" />
              ) : c.critical ? (
                <XCircle className="w-4 h-4 text-destructive shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-yellow-500 shrink-0" />
              )}
              <span className={`text-xs ${c.done ? "text-foreground" : "text-muted-foreground"}`}>{c.label}</span>
              {c.critical && !c.done && <Badge variant="destructive" className="text-[10px] h-4 ml-auto">Required</Badge>}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

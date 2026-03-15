import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { SectionProps } from "./SectionProps";
import { BarChart3, TrendingUp, DollarSign, Eye, MousePointer, Users } from "lucide-react";

const METRICS = [
  { label: "Spend", value: "—", icon: DollarSign },
  { label: "Impressions", value: "—", icon: Eye },
  { label: "Reach", value: "—", icon: Users },
  { label: "CTR", value: "—", icon: MousePointer },
  { label: "CPC", value: "—", icon: DollarSign },
  { label: "CPL", value: "—", icon: DollarSign },
  { label: "Leads", value: "—", icon: Users },
  { label: "ROAS", value: "—", icon: TrendingUp },
];

export function TrackingDashboard({ draft }: SectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><BarChart3 className="w-5 h-5 text-primary" /> Campaign Tracking Dashboard</CardTitle>
        <CardDescription>Review campaign health at a glance. Connect platform data to see live metrics.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {METRICS.map(m => (
            <div key={m.label} className="rounded-lg border p-3 text-center">
              <m.icon className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
              <p className="text-lg font-bold">{m.value}</p>
              <p className="text-[10px] text-muted-foreground">{m.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            { title: "Daily Check", period: "Today", items: ["Check spend vs. budget", "Review CPL/CPC", "Verify lead flow", "Check ad approvals"] },
            { title: "Weekly Review", period: "This Week", items: ["Compare metrics to goals", "Identify top creative", "Check audience fatigue", "Review funnel conversion rate"] },
            { title: "30-Day Summary", period: "This Month", items: ["Total ROAS calculation", "Best performing audience", "Creative performance ranking", "Scale or pause decision"] },
          ].map(review => (
            <div key={review.title} className="rounded-lg border p-3 space-y-2">
              <p className="text-sm font-semibold">{review.title}</p>
              <p className="text-[10px] text-muted-foreground">{review.period}</p>
              <ul className="space-y-1">
                {review.items.map((item, i) => (
                  <li key={i} className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-muted-foreground/40 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-lg bg-muted/30 border text-center">
          <p className="text-sm text-muted-foreground">
            📊 Live tracking data will populate here once your campaign is live and connected to your ad platform.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

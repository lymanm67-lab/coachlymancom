import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SectionProps } from "./SectionProps";
import { Zap, TrendingUp, RefreshCw, Palette, Link2, Pause, ArrowUpRight } from "lucide-react";

const OUTCOMES = [
  { label: "Scale", icon: TrendingUp, desc: "Metrics strong — increase budget", color: "bg-primary/10 text-primary" },
  { label: "Refine", icon: RefreshCw, desc: "Adjust targeting or bid strategy", color: "bg-yellow-500/10 text-yellow-600" },
  { label: "Replace Creative", icon: Palette, desc: "Creative fatigue detected", color: "bg-accent/10 text-accent" },
  { label: "Rework Offer", icon: ArrowUpRight, desc: "Low conversion despite traffic", color: "bg-orange-500/10 text-orange-600" },
  { label: "Fix Funnel", icon: Link2, desc: "Clicks but no conversions", color: "bg-destructive/10 text-destructive" },
  { label: "Pause", icon: Pause, desc: "Below benchmarks — reassess", color: "bg-muted text-muted-foreground" },
];

export function OptimizationSection({ draft }: SectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><Zap className="w-5 h-5 text-primary" /> Evaluation & Optimization</CardTitle>
        <CardDescription>Use AI to analyze results and determine next steps.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {OUTCOMES.map(o => (
            <div key={o.label} className={`rounded-lg p-3 space-y-1.5 ${o.color}`}>
              <o.icon className="w-5 h-5" />
              <p className="text-sm font-semibold">{o.label}</p>
              <p className="text-[10px]">{o.desc}</p>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-lg bg-muted/30 border space-y-3">
          <p className="text-sm font-semibold">AI Optimization Analysis</p>
          <p className="text-xs text-muted-foreground">
            Click "Get AI Insight" in the advisor panel to receive a detailed evaluation covering:
          </p>
          <ul className="grid grid-cols-2 gap-1 text-xs text-muted-foreground">
            {["What worked", "What didn't work", "What to test next", "What to scale", "What to stop", "What to improve first"].map((item, i) => (
              <li key={i} className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-lg border p-3 space-y-2">
            <p className="text-sm font-semibold">7-Day Review Plan</p>
            <ul className="space-y-1 text-xs text-muted-foreground">
              <li>Day 1-2: Monitor delivery & spend</li>
              <li>Day 3: First performance review</li>
              <li>Day 4-5: Kill underperformers</li>
              <li>Day 6: Test new creative variations</li>
              <li>Day 7: Full performance report</li>
            </ul>
          </div>
          <div className="rounded-lg border p-3 space-y-2">
            <p className="text-sm font-semibold">30-Day Optimization Plan</p>
            <ul className="space-y-1 text-xs text-muted-foreground">
              <li>Week 1: Test & learn phase</li>
              <li>Week 2: Double down on winners</li>
              <li>Week 3: Expand audiences</li>
              <li>Week 4: Scale or pivot decision</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

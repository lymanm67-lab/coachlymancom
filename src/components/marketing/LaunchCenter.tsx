import { useCampaigns } from "./hooks";
import { Rocket, Clock, CheckCircle, AlertTriangle, Calendar } from "lucide-react";

const LAUNCH_CHECKLIST = [
  "Strategy document complete",
  "Landing page copy reviewed",
  "Email sequence drafted",
  "Social media assets ready",
  "Ad creatives approved",
  "Tracking pixels installed",
  "Webinar/event scheduled",
  "PR release prepared",
  "Lead magnet finalized",
  "CTA tested and working",
];

const LaunchCenter = () => {
  const { data: campaigns } = useCampaigns();
  const activeCampaigns = campaigns?.filter((c) => c.status === "in_progress") || [];

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Launch Command Center</h1>
        <p className="text-sm text-muted-foreground mt-1">Timeline, checklists, and launch readiness at a glance</p>
      </div>

      {/* Launch readiness */}
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading text-base font-bold text-foreground">Launch Readiness Checklist</h2>
          <span className="text-xs font-bold text-muted-foreground bg-muted px-2 py-1 rounded-full">
            0 / {LAUNCH_CHECKLIST.length} complete
          </span>
        </div>
        <div className="grid md:grid-cols-2 gap-2">
          {LAUNCH_CHECKLIST.map((item, i) => (
            <label key={i} className="flex items-center gap-3 p-3 rounded-lg border border-border bg-background hover:bg-muted/30 cursor-pointer transition-all">
              <input type="checkbox" className="rounded border-border text-accent focus:ring-accent" />
              <span className="text-sm text-foreground">{item}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Active launches */}
      <div>
        <h2 className="font-heading text-base font-bold text-foreground mb-3">Active Launches</h2>
        {activeCampaigns.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-border rounded-xl">
            <Rocket className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">No active launches</p>
          </div>
        ) : (
          <div className="space-y-3">
            {activeCampaigns.map((c) => (
              <div key={c.id} className="rounded-xl border border-border bg-card p-4 flex items-center gap-4">
                <Rocket className="w-5 h-5 text-accent shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-heading text-sm font-bold text-foreground truncate">{c.campaign_name}</p>
                  <p className="text-xs text-muted-foreground">{c.brand}</p>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-accent">
                  <Clock className="w-3.5 h-3.5" /> In Progress
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Timeline placeholder */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="font-heading text-base font-bold text-foreground mb-4">Launch Timeline</h2>
        <div className="space-y-4">
          {["Week 1: Pre-launch & Awareness", "Week 2: Launch & Promotion", "Week 3: Follow-up & Optimization", "Week 4: Analysis & Next Steps"].map((phase, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center text-sm font-bold text-accent shrink-0">
                {i + 1}
              </div>
              <div className="flex-1 p-3 rounded-lg border border-border bg-background">
                <p className="text-sm font-medium text-foreground">{phase}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LaunchCenter;

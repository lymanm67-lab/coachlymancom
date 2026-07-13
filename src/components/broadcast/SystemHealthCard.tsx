import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, AlertTriangle, CheckCircle, Clock } from "lucide-react";

type Health = {
  lastRun: string | null;
  ageMin: number | null;
  overdueCount: number;
  nextScheduledAt: string | null;
  nextScheduledName: string | null;
  failedLast24h: number;
  preflightAlerts: number;
  retryQueue: number;
  needsReview: number;
};

export default function SystemHealthCard() {
  const [h, setH] = useState<Health | null>(null);

  const load = async () => {
    const now = Date.now();
    const [hb, overdue, next, failed, preflight, retry, dead] = await Promise.all([
      supabase.from("scheduler_heartbeat").select("last_run_at").eq("name", "broadcast-scheduler").maybeSingle(),
      supabase.from("broadcast_campaigns").select("id", { count: "exact", head: true })
        .eq("status", "scheduled").lt("scheduled_at", new Date(now - 5 * 60 * 1000).toISOString()),
      supabase.from("broadcast_campaigns").select("name, scheduled_at")
        .eq("status", "scheduled").gte("scheduled_at", new Date(now).toISOString())
        .order("scheduled_at", { ascending: true }).limit(1).maybeSingle(),
      supabase.from("broadcast_sends").select("id", { count: "exact", head: true })
        .eq("status", "failed").gte("created_at", new Date(now - 24 * 3600 * 1000).toISOString()),
      supabase.from("broadcast_preflight_alerts").select("id", { count: "exact", head: true })
        .eq("resolved", false),
      supabase.from("broadcast_sends").select("id", { count: "exact", head: true })
        .eq("status", "failed").lt("attempt_count", 3),
      supabase.from("broadcast_sends").select("id", { count: "exact", head: true })
        .eq("status", "needs_review"),
    ]);
    const lastRun = hb.data?.last_run_at ?? null;
    setH({
      lastRun,
      ageMin: lastRun ? (now - new Date(lastRun).getTime()) / 60000 : null,
      overdueCount: overdue.count ?? 0,
      nextScheduledAt: next.data?.scheduled_at ?? null,
      nextScheduledName: next.data?.name ?? null,
      failedLast24h: failed.count ?? 0,
      preflightAlerts: preflight.count ?? 0,
      retryQueue: retry.count ?? 0,
      needsReview: dead.count ?? 0,
    });
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 60_000);
    return () => clearInterval(t);
  }, []);

  if (!h) return null;

  const schedulerHealthy = h.ageMin !== null && h.ageMin < 5;
  const overdueOk = h.overdueCount === 0;
  const preflightOk = h.preflightAlerts === 0;
  const needsReviewOk = h.needsReview === 0;
  const overall = schedulerHealthy && overdueOk && preflightOk && needsReviewOk ? "green" : "red";

  const tone =
    overall === "green"
      ? "border-green-500/40 bg-green-500/5"
      : "border-destructive/50 bg-destructive/5";

  return (
    <Card className={tone}>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            {overall === "green" ? (
              <CheckCircle className="h-6 w-6 text-green-500" />
            ) : (
              <AlertTriangle className="h-6 w-6 text-destructive" />
            )}
            <div>
              <p className="font-semibold">
                System Health: {overall === "green" ? "All systems go" : "Attention needed"}
              </p>
              <p className="text-xs text-muted-foreground">
                Auto-refreshes every 60s. Alerts email {" "}
                <span className="font-mono">lymanm67@gmail.com</span> on failure.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm w-full md:w-auto">
            <Stat
              icon={<Activity className="h-4 w-4" />}
              label="Scheduler"
              value={
                h.ageMin === null
                  ? "No heartbeat"
                  : h.ageMin < 5
                  ? `OK (${h.ageMin.toFixed(1)}m ago)`
                  : `STALE (${h.ageMin.toFixed(0)}m ago)`
              }
              good={schedulerHealthy}
            />
            <Stat
              icon={<AlertTriangle className="h-4 w-4" />}
              label="Overdue"
              value={String(h.overdueCount)}
              good={overdueOk}
            />
            <Stat
              icon={<Clock className="h-4 w-4" />}
              label="Next send"
              value={
                h.nextScheduledAt
                  ? `${h.nextScheduledName ?? "—"} @ ${new Date(h.nextScheduledAt).toLocaleString()}`
                  : "None queued"
              }
              good
            />
            <Stat
              icon={<AlertTriangle className="h-4 w-4" />}
              label="Failed (24h)"
              value={String(h.failedLast24h)}
              good={h.failedLast24h < 20}
            />
            <Stat
              icon={<AlertTriangle className="h-4 w-4" />}
              label="Preflight alerts"
              value={String(h.preflightAlerts)}
              good={preflightOk}
            />
            <Stat
              icon={<Clock className="h-4 w-4" />}
              label="Retry queue"
              value={String(h.retryQueue)}
              good
            />
            <Stat
              icon={<AlertTriangle className="h-4 w-4" />}
              label="Needs review"
              value={String(h.needsReview)}
              good={needsReviewOk}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function Stat({
  icon,
  label,
  value,
  good,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  good: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      <div className={good ? "text-muted-foreground" : "text-destructive"}>{icon}</div>
      <div>
        <p className="text-xs text-muted-foreground leading-tight">{label}</p>
        <Badge variant={good ? "secondary" : "destructive"} className="text-xs">
          {value}
        </Badge>
      </div>
    </div>
  );
}

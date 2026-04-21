import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Activity, Sparkles, Target, Send, ArrowRight, UserPlus, FileText, Plus, Pencil, CalendarCheck, BellRing, CheckCircle2 } from "lucide-react";
import type { ActivityType } from "./activityLog";

type Entry = {
  id: string;
  activity_type: ActivityType;
  summary: string;
  metadata: Record<string, unknown>;
  created_at: string;
};

const ICONS: Record<ActivityType, typeof Activity> = {
  score_changed: Target,
  ai_generated: Sparkles,
  draft_saved: FileText,
  pitch_logged: Send,
  pitch_sent: Send,
  stage_changed: ArrowRight,
  crm_synced: UserPlus,
  note_added: FileText,
  opportunity_created: Plus,
  opportunity_updated: Pencil,
  booking_reminder: CalendarCheck,
  follow_up_scheduled: BellRing,
  follow_up_completed: CheckCircle2,
};

const COLORS: Record<ActivityType, string> = {
  score_changed: "text-sky-400",
  ai_generated: "text-primary",
  draft_saved: "text-emerald-400",
  pitch_logged: "text-amber-400",
  pitch_sent: "text-amber-400",
  stage_changed: "text-violet-400",
  crm_synced: "text-emerald-400",
  note_added: "text-muted-foreground",
  opportunity_created: "text-muted-foreground",
  opportunity_updated: "text-muted-foreground",
  booking_reminder: "text-emerald-400",
  follow_up_scheduled: "text-primary",
  follow_up_completed: "text-emerald-400",
};

export const BOPAActivityTimeline = ({ opportunityId, refreshKey = 0 }: {
  opportunityId: string; refreshKey?: number;
}) => {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const { data } = await supabase
        .from("bopa_activity_log")
        .select("id, activity_type, summary, metadata, created_at")
        .eq("opportunity_id", opportunityId)
        .order("created_at", { ascending: false })
        .limit(100);
      if (!cancelled) { setEntries((data ?? []) as Entry[]); setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, [opportunityId, refreshKey]);

  return (
    <section className="bg-card/30 border border-border/40 rounded-lg p-5">
      <div className="flex items-center gap-2 mb-3">
        <Activity className="w-4 h-4 text-primary" />
        <h3 className="font-heading text-lg">Activity Log</h3>
        <span className="text-xs text-muted-foreground ml-auto">{entries.length}</span>
      </div>

      {loading ? (
        <p className="text-xs text-muted-foreground">Loading...</p>
      ) : entries.length === 0 ? (
        <p className="text-xs text-muted-foreground">No activity yet. Score, generate, pitch, or sync to see entries.</p>
      ) : (
        <ol className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
          {entries.map((e) => {
            const Icon = ICONS[e.activity_type] ?? Activity;
            return (
              <li key={e.id} className="flex gap-3 text-xs">
                <div className={`mt-0.5 shrink-0 ${COLORS[e.activity_type] ?? "text-muted-foreground"}`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-foreground">{e.summary}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {new Date(e.created_at).toLocaleString()}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
};

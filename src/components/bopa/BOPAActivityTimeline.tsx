import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Activity, Sparkles, Target, Send, ArrowRight, UserPlus, FileText, Plus, Pencil, CalendarCheck, BellRing, CheckCircle2, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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

type FilterKey = "all" | "booking" | "outreach" | "ai" | "stage";

const FILTER_GROUPS: Record<FilterKey, { label: string; types: ActivityType[] | "all" }> = {
  all: { label: "All", types: "all" },
  booking: { label: "Booking & RSVP", types: ["booking_reminder", "follow_up_scheduled", "follow_up_completed"] },
  outreach: { label: "Outreach", types: ["pitch_logged", "pitch_sent", "draft_saved"] },
  ai: { label: "AI", types: ["ai_generated"] },
  stage: { label: "Stage", types: ["stage_changed", "opportunity_created", "opportunity_updated", "crm_synced", "score_changed"] },
};

export const BOPAActivityTimeline = ({ opportunityId, refreshKey = 0 }: {
  opportunityId: string; refreshKey?: number;
}) => {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [search, setSearch] = useState("");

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

  const filtered = useMemo(() => {
    const group = FILTER_GROUPS[filter];
    const q = search.trim().toLowerCase();
    return entries.filter((e) => {
      if (group.types !== "all" && !group.types.includes(e.activity_type)) return false;
      if (q && !e.summary.toLowerCase().includes(q) && !e.activity_type.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [entries, filter, search]);

  return (
    <section className="bg-card/30 border border-border/40 rounded-lg p-5">
      <div className="flex items-center gap-2 mb-3">
        <Activity className="w-4 h-4 text-primary" />
        <h3 className="font-heading text-lg">Activity Log</h3>
        <span className="text-xs text-muted-foreground ml-auto">
          {filter === "all" && !search ? entries.length : `${filtered.length} of ${entries.length}`}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-3">
        {(Object.keys(FILTER_GROUPS) as FilterKey[]).map((k) => (
          <Button
            key={k}
            size="sm"
            variant={filter === k ? "default" : "outline"}
            onClick={() => setFilter(k)}
            className="h-6 px-2 text-[10px]"
          >
            {FILTER_GROUPS[k].label}
          </Button>
        ))}
      </div>

      <div className="relative mb-3">
        <Search className="w-3.5 h-3.5 absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search summaries..."
          className="h-8 pl-7 pr-7 text-xs"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            aria-label="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {loading ? (
        <p className="text-xs text-muted-foreground">Loading...</p>
      ) : entries.length === 0 ? (
        <p className="text-xs text-muted-foreground">No activity yet. Score, generate, pitch, or sync to see entries.</p>
      ) : filtered.length === 0 ? (
        <p className="text-xs text-muted-foreground">No entries match this filter.</p>
      ) : (
        <ol className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
          {filtered.map((e) => {
            const Icon = ICONS[e.activity_type] ?? Activity;
            const tz = typeof e.metadata?.timezone === "string" ? (e.metadata.timezone as string) : null;
            const isBookingRelated =
              e.activity_type === "booking_reminder" ||
              e.activity_type === "follow_up_scheduled" ||
              e.activity_type === "follow_up_completed" ||
              (e.activity_type === "stage_changed" && (
                typeof e.metadata?.action === "string" &&
                ["booked", "rescheduled"].includes(e.metadata.action as string)
              ));
            return (
              <li key={e.id} className="flex gap-3 text-xs">
                <div className={`mt-0.5 shrink-0 ${COLORS[e.activity_type] ?? "text-muted-foreground"}`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-foreground">{e.summary}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {new Date(e.created_at).toLocaleString()}
                    {isBookingRelated && tz && (
                      <span className="ml-1.5 uppercase tracking-wide text-muted-foreground/80">· tz: {tz}</span>
                    )}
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

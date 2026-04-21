import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { BellRing, CalendarClock, Check, AlertTriangle, Plus } from "lucide-react";
import { logActivity } from "./activityLog";
import { useToast } from "@/hooks/use-toast";

type FollowUp = {
  id: string;
  summary: string;
  metadata: Record<string, unknown> & {
    due_at?: string;
    note?: string;
    completed_at?: string | null;
  };
  created_at: string;
};

const formatRel = (iso: string) => {
  const due = new Date(iso).getTime();
  const diff = due - Date.now();
  const abs = Math.abs(diff);
  const day = 86_400_000;
  if (abs < 3_600_000) return `${Math.round(abs / 60_000)}m ${diff < 0 ? "overdue" : "away"}`;
  if (abs < day) return `${Math.round(abs / 3_600_000)}h ${diff < 0 ? "overdue" : "away"}`;
  return `${Math.round(abs / day)}d ${diff < 0 ? "overdue" : "away"}`;
};

const toLocalInputValue = (offsetDays = 1) => {
  const d = new Date(Date.now() + offsetDays * 86_400_000);
  d.setSeconds(0, 0);
  const tzOffset = d.getTimezoneOffset() * 60_000;
  return new Date(d.getTime() - tzOffset).toISOString().slice(0, 16);
};

export const BOPAFollowUp = ({
  opportunityId, opportunityName, userId,
}: { opportunityId: string; opportunityName: string; userId: string }) => {
  const { toast } = useToast();
  const [items, setItems] = useState<FollowUp[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [dueAt, setDueAt] = useState(toLocalInputValue(1));
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("bopa_activity_log")
      .select("id, summary, metadata, created_at")
      .eq("opportunity_id", opportunityId)
      .eq("activity_type", "follow_up_scheduled")
      .order("created_at", { ascending: false })
      .limit(20);
    setItems((data ?? []) as FollowUp[]);
    setLoading(false);
  };

  useEffect(() => { void load(); }, [opportunityId]);

  const openItems = useMemo(() => items.filter((i) => !i.metadata?.completed_at), [items]);
  const next = openItems[openItems.length - 1] ?? openItems[0]; // earliest pending
  const overdueCount = openItems.filter((i) => {
    const due = i.metadata?.due_at;
    return due && new Date(due).getTime() < Date.now();
  }).length;

  const schedule = async () => {
    if (!dueAt) return;
    setSaving(true);
    const iso = new Date(dueAt).toISOString();
    await logActivity({
      opportunityId, userId,
      type: "follow_up_scheduled",
      summary: `Follow-up scheduled for ${new Date(iso).toLocaleString()}${note ? ` — ${note}` : ""}`,
      metadata: { due_at: iso, note: note || null, completed_at: null, opportunity_name: opportunityName },
    });
    toast({ title: "Reminder scheduled", description: new Date(iso).toLocaleString() });
    setOpen(false);
    setNote("");
    setDueAt(toLocalInputValue(1));
    setSaving(false);
    void load();
  };

  const complete = async (item: FollowUp) => {
    await logActivity({
      opportunityId, userId,
      type: "follow_up_completed",
      summary: `Completed follow-up that was due ${item.metadata?.due_at ? new Date(item.metadata.due_at).toLocaleString() : ""}`,
      metadata: { source_id: item.id, due_at: item.metadata?.due_at, note: item.metadata?.note ?? null },
    });
    await supabase.from("bopa_activity_log").insert([{
      opportunity_id: opportunityId,
      user_id: userId,
      actor_id: userId,
      activity_type: "follow_up_scheduled",
      summary: item.summary,
      metadata: { ...item.metadata, completed_at: new Date().toISOString(), supersedes: item.id } as any,
    }]);
    toast({ title: "Marked complete" });
    void load();
  };

  return (
    <>
      <section className="bg-card/30 border border-border/40 rounded-lg p-5 space-y-3 text-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BellRing className="w-4 h-4 text-primary" />
            <h3 className="font-heading text-lg">Follow-ups</h3>
          </div>
          {overdueCount > 0 && (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase text-destructive bg-destructive/10 border border-destructive/30 rounded px-1.5 py-0.5">
              <AlertTriangle className="w-3 h-3" /> {overdueCount} overdue
            </span>
          )}
        </div>

        {next?.metadata?.due_at ? (
          <div className="text-xs">
            <p className="text-muted-foreground">
              Next: <strong className={`${new Date(next.metadata.due_at).getTime() < Date.now() ? "text-destructive" : "text-foreground"}`}>
                {new Date(next.metadata.due_at).toLocaleString()}
              </strong>{" "}
              <span className="text-muted-foreground">({formatRel(next.metadata.due_at)})</span>
            </p>
            {next.metadata?.note && <p className="text-muted-foreground mt-1 italic">"{String(next.metadata.note)}"</p>}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">No reminders scheduled.</p>
        )}

        <Button size="sm" variant="outline" onClick={() => setOpen(true)} className="w-full">
          <Plus className="w-3.5 h-3.5 mr-1.5" /> Schedule follow-up reminder
        </Button>

        {!loading && openItems.length > 0 && (
          <div className="pt-3 border-t border-border/30 space-y-2">
            <h4 className="text-xs uppercase text-muted-foreground font-semibold">Pending</h4>
            <ul className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
              {openItems.map((item) => {
                const due = item.metadata?.due_at ? new Date(item.metadata.due_at) : null;
                const overdue = due && due.getTime() < Date.now();
                return (
                  <li key={item.id} className="flex items-start gap-2 text-xs">
                    <CalendarClock className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${overdue ? "text-destructive" : "text-muted-foreground"}`} />
                    <div className="flex-1 min-w-0">
                      <p className={overdue ? "text-destructive font-medium" : "text-foreground"}>
                        {due ? due.toLocaleString() : "No date"}
                        {overdue && <span className="ml-1.5 text-[10px] uppercase">overdue</span>}
                      </p>
                      {item.metadata?.note && (
                        <p className="text-[11px] text-muted-foreground italic truncate">{String(item.metadata.note)}</p>
                      )}
                    </div>
                    <Button size="sm" variant="ghost" className="h-6 px-2 text-[10px]" onClick={() => complete(item)}>
                      <Check className="w-3 h-3 mr-1" /> Done
                    </Button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BellRing className="w-4 h-4 text-primary" /> Schedule follow-up
            </DialogTitle>
            <DialogDescription className="text-xs">
              Set a due date. You'll see an "overdue" badge here once the date passes.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">Due date & time</Label>
              <Input
                type="datetime-local"
                value={dueAt}
                onChange={(e) => setDueAt(e.target.value)}
                className="mt-1.5"
              />
              <div className="flex gap-1.5 mt-1.5">
                {[1, 3, 7, 14].map((d) => (
                  <Button key={d} size="sm" variant="ghost" className="h-6 px-2 text-[10px]" onClick={() => setDueAt(toLocalInputValue(d))}>
                    +{d}d
                  </Button>
                ))}
              </div>
            </div>
            <div>
              <Label className="text-xs">Note (optional)</Label>
              <Textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="What's the next step?"
                rows={3}
                className="mt-1.5 text-xs"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)} disabled={saving}>Cancel</Button>
            <Button onClick={schedule} disabled={saving || !dueAt}>Schedule</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

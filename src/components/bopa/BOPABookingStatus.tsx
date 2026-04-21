import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { CalendarCheck, Check, X, Bell, Clock } from "lucide-react";
import { logActivity } from "./activityLog";
import { useToast } from "@/hooks/use-toast";

type ReminderStatus = "sent" | "accepted" | "declined" | "no_response";

type Entry = {
  id: string;
  summary: string;
  metadata: Record<string, unknown>;
  created_at: string;
};

const STATUS_LABEL: Record<ReminderStatus, string> = {
  sent: "Reminder sent",
  accepted: "Accepted invite",
  declined: "Declined invite",
  no_response: "No response",
};

const STATUS_COLOR: Record<ReminderStatus, string> = {
  sent: "text-sky-400",
  accepted: "text-emerald-400",
  declined: "text-destructive",
  no_response: "text-amber-400",
};

const STATUS_ICON: Record<ReminderStatus, typeof Bell> = {
  sent: Bell,
  accepted: Check,
  declined: X,
  no_response: Clock,
};

export const BOPABookingStatus = ({ opportunityId, opportunityName, userId, isBooked }: {
  opportunityId: string; opportunityName: string; userId: string; isBooked: boolean;
}) => {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirm, setConfirm] = useState<"accepted" | "declined" | null>(null);
  const { toast } = useToast();

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("bopa_activity_log")
      .select("id, summary, metadata, created_at")
      .eq("opportunity_id", opportunityId)
      .eq("activity_type", "booking_reminder")
      .order("created_at", { ascending: false })
      .limit(20);
    setEntries((data ?? []) as Entry[]);
    setLoading(false);
  };

  useEffect(() => { void load(); }, [opportunityId]);

  const log = async (status: ReminderStatus) => {
    await logActivity({
      opportunityId, userId,
      type: "booking_reminder",
      summary: `${STATUS_LABEL[status]} — ${opportunityName}`,
      metadata: { status, logged_at: new Date().toISOString() },
    });
    toast({ title: "Logged", description: STATUS_LABEL[status] });
    void load();
  };

  const requestRsvp = (status: "accepted" | "declined") => setConfirm(status);
  const confirmRsvp = async () => {
    if (!confirm) return;
    await log(confirm);
    setConfirm(null);
  };

  const latestStatus = (entries[0]?.metadata?.status as ReminderStatus | undefined) ?? null;

  return (
    <section className="bg-card/30 border border-border/40 rounded-lg p-5 space-y-3 text-sm">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <CalendarCheck className="w-4 h-4 text-primary" />
          <h3 className="font-heading text-lg">Invite & Reminders</h3>
        </div>
        {latestStatus ? (() => {
          const LatestIcon = STATUS_ICON[latestStatus];
          return (
            <div
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border bg-background/40 ${STATUS_COLOR[latestStatus]} border-current/40`}
              title={`Latest RSVP logged ${new Date(entries[0].created_at).toLocaleString()}`}
            >
              <LatestIcon className="w-3.5 h-3.5" />
              <span className="text-xs font-bold uppercase tracking-wide">{STATUS_LABEL[latestStatus]}</span>
            </div>
          );
        })() : (
          <span className="text-[10px] uppercase tracking-wide text-muted-foreground px-2 py-1 rounded-full border border-border/40">
            No RSVP yet
          </span>
        )}
      </div>

      {latestStatus && entries[0] && (
        <p className="text-[11px] text-muted-foreground">
          Last update {new Date(entries[0].created_at).toLocaleString()}
        </p>
      )}

      {!isBooked && (
        <p className="text-xs text-muted-foreground">
          No booking yet. Once moved to <strong>Booked</strong>, log reminders and RSVP responses here.
        </p>
      )}

      <div className="grid grid-cols-2 gap-2">
        <Button size="sm" variant="outline" onClick={() => log("sent")}>
          <Bell className="w-3.5 h-3.5 mr-1" /> Reminder sent
        </Button>
        <Button size="sm" variant="outline" onClick={() => log("no_response")}>
          <Clock className="w-3.5 h-3.5 mr-1" /> No response
        </Button>
        <Button size="sm" variant="outline" onClick={() => requestRsvp("accepted")} className="text-emerald-400 hover:text-emerald-300">
          <Check className="w-3.5 h-3.5 mr-1" /> Accepted
        </Button>
        <Button size="sm" variant="outline" onClick={() => requestRsvp("declined")} className="text-destructive hover:text-destructive">
          <X className="w-3.5 h-3.5 mr-1" /> Declined
        </Button>
      </div>

      <div className="pt-3 border-t border-border/30">
        <h4 className="text-xs uppercase text-muted-foreground font-semibold mb-2">History</h4>
        {loading ? (
          <p className="text-xs text-muted-foreground">Loading...</p>
        ) : entries.length === 0 ? (
          <p className="text-xs text-muted-foreground">No reminder activity yet.</p>
        ) : (
          <ol className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
            {entries.map((e) => {
              const status = (e.metadata?.status as ReminderStatus | undefined) ?? "sent";
              const Icon = STATUS_ICON[status];
              return (
                <li key={e.id} className="flex gap-2 text-xs">
                  <Icon className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${STATUS_COLOR[status]}`} />
                  <div className="flex-1 min-w-0">
                    <p className={STATUS_COLOR[status]}>{STATUS_LABEL[status]}</p>
                    <p className="text-[10px] text-muted-foreground">{new Date(e.created_at).toLocaleString()}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      <AlertDialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Confirm RSVP: {confirm === "accepted" ? "Accepted" : "Declined"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              You're about to log <strong>{confirm === "accepted" ? "Accepted invite" : "Declined invite"}</strong> for <strong>{opportunityName}</strong>.
              This appears in the activity timeline and can affect downstream reporting. Continue?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmRsvp}
              className={confirm === "declined" ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" : ""}
            >
              Yes, log {confirm === "accepted" ? "Accepted" : "Declined"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
};

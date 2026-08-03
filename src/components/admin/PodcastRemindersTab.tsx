import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { CalendarCheck, RefreshCw, Mail, MessageSquare, CheckCircle2, AlertTriangle, Clock } from "lucide-react";

const OFFSETS: { key: string; label: string }[] = [
  { key: "7d", label: "7 days" },
  { key: "3d", label: "3 days" },
  { key: "day_of", label: "Day of" },
  { key: "1h", label: "1 hour" },
];

const ET = "America/New_York";

function fmtET(iso: string | null) {
  if (!iso) return "Not scheduled";
  return new Date(iso).toLocaleString("en-US", {
    timeZone: ET,
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
}

export default function PodcastRemindersTab() {
  const { toast } = useToast();
  const [episodes, setEpisodes] = useState<any[]>([]);
  const [reminders, setReminders] = useState<any[]>([]);
  const [apps, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [running, setRunning] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const [epRes, remRes, appRes] = await Promise.all([
      supabase
        .from("iwill_episodes")
        .select("id, episode_number, title, guest_name, recorded_at, google_event_id, calendar_synced_at, reminders_enabled")
        .not("recorded_at", "is", null)
        .order("recorded_at", { ascending: true }),
      supabase
        .from("podcast_reminders")
        .select("id, episode_id, offset_key, channel, recipient, status, sent_at, error")
        .order("created_at", { ascending: false }),
      supabase
        .from("iwill_guest_applications")
        .select("id, name, email, phone, linked_episode_id")
        .not("linked_episode_id", "is", null),
    ]);
    setEpisodes(epRes.data || []);
    setReminders(remRes.data || []);
    setApps(appRes.data || []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const invoke = async (fn: string, label: string, setBusy: (b: boolean) => void) => {
    setBusy(true);
    const { data, error } = await supabase.functions.invoke(fn, { body: {} });
    setBusy(false);
    if (error) {
      toast({ title: `${label} failed`, description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: `${label} complete`, description: JSON.stringify(data).slice(0, 160) });
    load();
  };

  const toggleReminders = async (id: string, enabled: boolean) => {
    const { error } = await supabase.from("iwill_episodes").update({ reminders_enabled: enabled }).eq("id", id);
    if (error) {
      toast({ title: "Could not update", description: error.message, variant: "destructive" });
      return;
    }
    setEpisodes((prev) => prev.map((e) => (e.id === id ? { ...e, reminders_enabled: enabled } : e)));
  };

  const now = Date.now();
  const upcoming = episodes.filter((e) => new Date(e.recorded_at).getTime() > now - 86400000);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <CalendarCheck className="w-4 h-4" /> Google Calendar and guest reminders
          </CardTitle>
          <CardDescription>
            Every scheduled episode is mirrored to your Google Calendar with the guest invited. If you move an event in
            Google, the new time flows back into the app and pending reminders are recalculated. Guests get an email at 7
            days, 3 days, the morning of, and one hour before, with you copied. The one hour reminder also goes out by
            text when a phone number is on file. Both jobs run automatically every 15 minutes.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" disabled={syncing} onClick={() => invoke("podcast-calendar-sync", "Calendar sync", setSyncing)}>
            <RefreshCw className={`w-4 h-4 mr-1 ${syncing ? "animate-spin" : ""}`} /> Sync calendar now
          </Button>
          <Button size="sm" variant="outline" disabled={running} onClick={() => invoke("podcast-reminder-cron", "Reminder run", setRunning)}>
            <Clock className={`w-4 h-4 mr-1 ${running ? "animate-spin" : ""}`} /> Run reminders now
          </Button>
          <Button size="sm" variant="ghost" onClick={load}>Refresh</Button>
        </CardContent>
      </Card>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading...</p>
      ) : upcoming.length === 0 ? (
        <Card><CardContent className="p-8 text-center text-muted-foreground">No scheduled recordings yet.</CardContent></Card>
      ) : (
        upcoming.map((ep) => {
          const app = apps.find((a) => a.linked_episode_id === ep.id);
          const epReminders = reminders.filter((r) => r.episode_id === ep.id);
          return (
            <Card key={ep.id}>
              <CardContent className="p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      {ep.episode_number != null && <span className="text-xs text-muted-foreground">#{ep.episode_number}</span>}
                      <h3 className="font-semibold truncate">{ep.guest_name || app?.name || ep.title}</h3>
                      {ep.google_event_id ? (
                        <Badge variant="secondary" className="gap-1"><CheckCircle2 className="w-3 h-3" /> On calendar</Badge>
                      ) : (
                        <Badge variant="outline" className="gap-1"><AlertTriangle className="w-3 h-3" /> Not synced</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{fmtET(ep.recorded_at)}</p>
                    <p className="text-xs text-muted-foreground">
                      {app?.email || "No guest email on file"}
                      {app?.phone ? ` • ${app.phone}` : " • no phone, text reminder will be skipped"}
                    </p>
                  </div>
                  <label className="flex items-center gap-2 text-xs text-muted-foreground">
                    Reminders
                    <Switch checked={!!ep.reminders_enabled} onCheckedChange={(v) => toggleReminders(ep.id, v)} />
                  </label>
                </div>

                <div className="flex flex-wrap gap-2">
                  {OFFSETS.map((o) => {
                    const email = epReminders.find((r) => r.offset_key === o.key && r.channel === "email");
                    const sms = epReminders.find((r) => r.offset_key === o.key && r.channel === "sms");
                    const state = (r: any) =>
                      !r ? "border-border text-muted-foreground"
                        : r.status === "sent" ? "border-primary/40 text-primary"
                        : r.status === "failed" ? "border-destructive/50 text-destructive"
                        : "border-border text-muted-foreground";
                    return (
                      <div key={o.key} className={`rounded-md border px-2.5 py-1.5 text-xs ${state(email)}`}>
                        <div className="font-medium">{o.label}</div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{email ? email.status : "pending"}</span>
                          {o.key === "1h" && (
                            <span className={`flex items-center gap-1 ${sms?.status === "failed" ? "text-destructive" : ""}`}>
                              <MessageSquare className="w-3 h-3" />{sms ? sms.status : app?.phone ? "pending" : "n/a"}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {epReminders.filter((r) => r.status === "failed").map((r) => (
                  <p key={r.id} className="text-xs text-destructive">
                    {r.offset_key} {r.channel} failed: {r.error}
                  </p>
                ))}
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );
}

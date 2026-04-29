import { useState, useMemo, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CalendarClock, Loader2, Users } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  campaignId: string;
  campaignName: string;
  currentScheduledAt: string | null;
  onScheduled: () => void;
}

const COMMON_TIMEZONES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Phoenix",
  "America/Los_Angeles",
  "America/Anchorage",
  "Pacific/Honolulu",
  "America/Toronto",
  "America/Mexico_City",
  "America/Sao_Paulo",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Europe/Madrid",
  "Europe/Rome",
  "Europe/Amsterdam",
  "Europe/Moscow",
  "Africa/Johannesburg",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Hong_Kong",
  "Asia/Shanghai",
  "Asia/Tokyo",
  "Asia/Seoul",
  "Australia/Sydney",
  "Pacific/Auckland",
  "UTC",
];

function getBrowserTz(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

function toInputValueInTz(iso: string | null, tz: string): string {
  const d = iso ? new Date(iso) : new Date(Date.now() + 60 * 60 * 1000);
  // Format date parts in the target timezone
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

// Parse a "YYYY-MM-DDTHH:mm" wall-clock string in tz to an absolute Date (UTC).
function zonedWallTimeToDate(wall: string, tz: string): Date {
  const [datePart, timePart] = wall.split("T");
  const [y, mo, d] = datePart.split("-").map(Number);
  const [h, mi] = timePart.split(":").map(Number);
  // Start with the wall time interpreted as UTC, then correct by tz offset at that instant.
  const utcGuess = Date.UTC(y, mo - 1, d, h, mi, 0);
  const asDate = new Date(utcGuess);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(asDate);
  const map: Record<string, number> = {};
  for (const p of parts) if (p.type !== "literal") map[p.type] = Number(p.value);
  const tzAsUtc = Date.UTC(map.year, map.month - 1, map.day, map.hour === 24 ? 0 : map.hour, map.minute, map.second);
  const offset = tzAsUtc - utcGuess;
  return new Date(utcGuess - offset);
}

export default function ScheduleCampaignDialog({
  open,
  onOpenChange,
  campaignId,
  campaignName,
  currentScheduledAt,
  onScheduled,
}: Props) {
  const browserTz = useMemo(getBrowserTz, []);
  const [tz, setTz] = useState<string>(browserTz);
  const [value, setValue] = useState<string>(toInputValueInTz(currentScheduledAt, browserTz));
  const [saving, setSaving] = useState(false);
  const [recipientCount, setRecipientCount] = useState<number | null>(null);
  const [unsubCount, setUnsubCount] = useState<number>(0);
  const [countLoading, setCountLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    (async () => {
      setCountLoading(true);
      try {
        const { data: campaign } = await supabase
          .from("broadcast_campaigns")
          .select("segment_filter")
          .eq("id", campaignId)
          .single();
        const filter = (campaign?.segment_filter as Record<string, any>) || {};
        let q = supabase
          .from("broadcast_contacts")
          .select("email", { count: "exact", head: false })
          .eq("status", "active")
          .limit(1000);
        if (filter.tags && Array.isArray(filter.tags) && filter.tags.length > 0) {
          q = q.overlaps("tags", filter.tags);
        }
        if (filter.source) q = q.eq("source", filter.source);
        const { data: contacts } = await q;
        if (cancelled) return;
        const emails = (contacts ?? []).map((c: any) => c.email);
        let unsubExcluded = 0;
        if (emails.length > 0) {
          const { data: unsubs } = await supabase
            .from("email_unsubscribes")
            .select("email, resubscribed_at")
            .in("email", emails);
          unsubExcluded = (unsubs ?? []).filter(
            (u: any) => !u.resubscribed_at,
          ).length;
        }
        if (cancelled) return;
        setRecipientCount(emails.length - unsubExcluded);
        setUnsubCount(unsubExcluded);
      } catch (e) {
        if (!cancelled) setRecipientCount(null);
      } finally {
        if (!cancelled) setCountLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, campaignId]);

  const tzOptions = useMemo(() => {
    const set = new Set<string>([browserTz, ...COMMON_TIMEZONES]);
    return Array.from(set);
  }, [browserTz]);

  const handleTzChange = (newTz: string) => {
    // Re-render the input value as the same wall-clock instant viewed in the new tz.
    const currentInstant = zonedWallTimeToDate(value, tz);
    setTz(newTz);
    setValue(toInputValueInTz(currentInstant.toISOString(), newTz));
  };

  const previewIso = useMemo(() => {
    try {
      return zonedWallTimeToDate(value, tz).toISOString();
    } catch {
      return "";
    }
  }, [value, tz]);

  const handleSchedule = async () => {
    const when = zonedWallTimeToDate(value, tz);
    if (isNaN(when.getTime())) {
      toast.error("Invalid date/time");
      return;
    }
    if (when.getTime() < Date.now() - 30_000) {
      toast.error("Pick a time in the future");
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from("broadcast_campaigns")
      .update({ status: "scheduled", scheduled_at: when.toISOString() })
      .eq("id", campaignId);
    setSaving(false);
    if (error) {
      toast.error(`Schedule failed: ${error.message}`);
      return;
    }
    toast.success(`Scheduled for ${when.toLocaleString()} (${tz})`);
    onOpenChange(false);
    onScheduled();
  };

  const handleUnschedule = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("broadcast_campaigns")
      .update({ status: "draft", scheduled_at: null })
      .eq("id", campaignId);
    setSaving(false);
    if (error) {
      toast.error(`Unschedule failed: ${error.message}`);
      return;
    }
    toast.success("Campaign moved back to draft");
    onOpenChange(false);
    onScheduled();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4" /> Schedule Campaign
          </DialogTitle>
          <DialogDescription>"{campaignName}" will be sent automatically at the time you choose.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="schedule-tz">Timezone</Label>
            <Select value={tz} onValueChange={handleTzChange}>
              <SelectTrigger id="schedule-tz">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                {tzOptions.map((z) => (
                  <SelectItem key={z} value={z}>
                    {z}{z === browserTz ? " (browser)" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="schedule-at">Send date and time</Label>
            <Input
              id="schedule-at"
              type="datetime-local"
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              {previewIso
                ? `Will send at ${new Date(previewIso).toLocaleString()} (your local). Scheduler runs every minute.`
                : "Pick a valid date and time."}
            </p>
          </div>
          <div className="rounded-md border bg-muted/40 p-3 flex items-start gap-3">
            <Users className="h-4 w-4 mt-0.5 text-muted-foreground" />
            <div className="text-sm flex-1">
              {countLoading ? (
                <span className="text-muted-foreground flex items-center gap-2">
                  <Loader2 className="h-3 w-3 animate-spin" /> Calculating recipients…
                </span>
              ) : recipientCount === null ? (
                <span className="text-destructive">Could not load recipient count.</span>
              ) : (
                <>
                  <div className="font-medium">
                    {recipientCount.toLocaleString()} {recipientCount === 1 ? "recipient" : "recipients"} will receive this email
                  </div>
                  {unsubCount > 0 && (
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {unsubCount} unsubscribed contact{unsubCount === 1 ? "" : "s"} excluded
                    </div>
                  )}
                  {recipientCount === 0 && (
                    <div className="text-xs text-amber-600 dark:text-amber-400 mt-0.5">
                      No matching contacts. Adjust the campaign segment before scheduling.
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
        <DialogFooter className="gap-2 sm:gap-2">
          {currentScheduledAt && (
            <Button variant="outline" onClick={handleUnschedule} disabled={saving}>
              Unschedule
            </Button>
          )}
          <Button onClick={handleSchedule} disabled={saving || recipientCount === 0}>
            {saving ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <CalendarClock className="h-4 w-4 mr-1" />}
            {currentScheduledAt ? "Update Schedule" : "Schedule Send"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

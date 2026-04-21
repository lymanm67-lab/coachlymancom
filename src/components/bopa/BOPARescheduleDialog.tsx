import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarPlus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { buildGoogleCalendarUrl, COMMON_TIMEZONES, detectBrowserTimezone, wallTimeToUtcIso } from "./calendar";
import { logActivity } from "./activityLog";
import type { Opportunity } from "./types";

// Convert an ISO instant to a wall-clock string (YYYY-MM-DDTHH:mm) in the given IANA timezone,
// suitable for <input type="datetime-local">.
const isoToWallInTz = (iso: string | null, tz: string): string => {
  const d = iso ? new Date(iso) : new Date();
  const dtf = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz, hour12: false,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit",
  });
  const parts = dtf.formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
};

const DURATIONS = [15, 30, 45, 60, 90, 120];
const TZ_STORAGE_KEY = "pass.booking.timezone";
const TZ_PER_OPP_STORAGE_KEY = "pass.booking.timezone.byOpportunity";

const readPerOppTz = (oppId: string | undefined): string | null => {
  if (!oppId || typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(TZ_PER_OPP_STORAGE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, string>;
    return map?.[oppId] ?? null;
  } catch { return null; }
};

const writePerOppTz = (oppId: string, tz: string) => {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(TZ_PER_OPP_STORAGE_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    map[oppId] = tz;
    localStorage.setItem(TZ_PER_OPP_STORAGE_KEY, JSON.stringify(map));
  } catch { /* ignore */ }
};

export const BOPARescheduleDialog = ({
  opp,
  open,
  onOpenChange,
  onUpdated,
  forceStageBooked = true,
}: {
  opp: Opportunity | null;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onUpdated?: () => void;
  /** Also set stage to "booked" on save (default true). */
  forceStageBooked?: boolean;
}) => {
  const { toast } = useToast();
  const [value, setValue] = useState<string>("");
  const [duration, setDuration] = useState<number>(60);
  const [location, setLocation] = useState<string>("");
  const [timezone, setTimezone] = useState<string>(() => {
    if (typeof window === "undefined") return "UTC";
    return localStorage.getItem(TZ_STORAGE_KEY) || detectBrowserTimezone();
  });
  const [saving, setSaving] = useState(false);

  const browserTz = useMemo(() => detectBrowserTimezone(), []);

  // Live preview of the chosen start time in both the selected tz and the browser's local tz.
  const preview = useMemo(() => {
    if (!value) return null;
    let utcIso: string;
    try {
      utcIso = wallTimeToUtcIso(value, timezone);
    } catch {
      return null;
    }
    const d = new Date(utcIso);
    if (Number.isNaN(d.getTime())) return null;
    const fmt = (tz: string) =>
      new Intl.DateTimeFormat(undefined, {
        timeZone: tz,
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        timeZoneName: "short",
      }).format(d);
    return {
      selected: fmt(timezone),
      browser: fmt(browserTz),
      sameTz: timezone === browserTz,
    };
  }, [value, timezone, browserTz]);

  // Ensure browser-detected tz appears in the dropdown if it's not already in the curated list.
  const tzOptions = useMemo(() => {
    const browser = detectBrowserTimezone();
    const exists = COMMON_TIMEZONES.some((t) => t.value === browser);
    const current = timezone;
    const currentExists = COMMON_TIMEZONES.some((t) => t.value === current) || current === browser;
    const extras: { value: string; label: string }[] = [];
    if (!exists) extras.push({ value: browser, label: `${browser} (your browser)` });
    if (!currentExists) extras.push({ value: current, label: current });
    return [...extras, ...COMMON_TIMEZONES];
  }, [timezone]);

  useEffect(() => {
    if (open && opp) {
      // Prefer a per-opportunity saved tz; fall back to current state (global default).
      const perOppTz = readPerOppTz(opp.id);
      const effectiveTz = perOppTz || timezone;
      if (perOppTz && perOppTz !== timezone) setTimezone(perOppTz);
      setValue(isoToWallInTz(opp.booked_date, effectiveTz));
      setDuration(60);
      setLocation(opp.location ?? "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, opp]);

  // When timezone changes while the dialog is open, re-render the wall-clock from the existing UTC instant
  // so the displayed time stays anchored to the same moment unless the user retypes it.
  useEffect(() => {
    if (open && opp && opp.booked_date) {
      setValue(isoToWallInTz(opp.booked_date, timezone));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timezone]);

  if (!opp) return null;
  const previous = opp.booked_date;
  const isReschedule = !!previous;

  const onTzChange = (tz: string) => {
    setTimezone(tz);
    try { localStorage.setItem(TZ_STORAGE_KEY, tz); } catch { /* ignore */ }
    if (opp?.id) writePerOppTz(opp.id, tz);
  };

  const save = async (openCalendar: boolean) => {
    if (!value) {
      toast({ title: "Pick a date and time", variant: "destructive" });
      return;
    }
    setSaving(true);
    const newIso = wallTimeToUtcIso(value, timezone);
    const trimmedLocation = location.trim();
    const update: Record<string, unknown> = { booked_date: newIso };
    if (forceStageBooked) update.stage = "booked";
    if (trimmedLocation !== (opp.location ?? "")) update.location = trimmedLocation || null;

    const { error } = await supabase
      .from("bopa_opportunities")
      .update(update)
      .eq("id", opp.id);
    if (error) {
      setSaving(false);
      toast({ title: "Save failed", description: error.message, variant: "destructive" });
      return;
    }

    // Persist the tz used for this opportunity so reopening reuses it.
    writePerOppTz(opp.id, timezone);

    const tzLabel = timezone;
    const displayWhen = `${value.replace("T", " ")} ${tzLabel}`;
    await logActivity({
      opportunityId: opp.id,
      userId: opp.user_id,
      type: "stage_changed",
      summary: isReschedule
        ? `Rescheduled to ${displayWhen} (${duration} min${trimmedLocation ? `, ${trimmedLocation}` : ""})`
        : `Booked for ${displayWhen} (${duration} min${trimmedLocation ? `, ${trimmedLocation}` : ""})`,
      metadata: {
        from_date: previous,
        to_date: newIso,
        duration_minutes: duration,
        location: trimmedLocation || null,
        timezone,
        wall_time: value,
        action: isReschedule ? "rescheduled" : "booked",
      },
    });

    if (openCalendar) {
      const calUrl = buildGoogleCalendarUrl(
        { ...opp, booked_date: newIso, location: trimmedLocation || opp.location },
        { startWall: value, durationMinutes: duration, timezone },
      );
      window.open(calUrl, "_blank", "noopener,noreferrer");
    }

    toast({
      title: isReschedule ? "Rescheduled" : "Booked",
      description: openCalendar ? "Google Calendar draft opened in a new tab." : "Saved.",
    });
    setSaving(false);
    onOpenChange(false);
    onUpdated?.();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isReschedule ? "Reschedule booking" : "Set booking details"}</DialogTitle>
          <DialogDescription>
            {isReschedule ? (
              <>Currently booked for <strong>{new Date(previous!).toLocaleString()}</strong>. Update the time, duration, timezone, or location and refresh the calendar draft.</>
            ) : (
              <>Set the start time, duration, timezone, and optional location, then create the Google Calendar draft.</>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="booked-at">Start date & time</Label>
              <Input
                id="booked-at"
                type="datetime-local"
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="timezone">Timezone</Label>
              <Select value={timezone} onValueChange={onTzChange}>
                <SelectTrigger id="timezone" className="min-w-[200px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {tzOptions.map((tz) => (
                    <SelectItem key={tz.value} value={tz.value}>{tz.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {preview && (
            <div className="rounded-md border border-border bg-muted/40 px-3 py-2 text-xs space-y-1">
              <div className="flex items-baseline gap-2">
                <span className="text-muted-foreground w-20 shrink-0">Selected tz</span>
                <span className="font-medium text-foreground">{preview.selected}</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-muted-foreground w-20 shrink-0">Your local</span>
                <span className="font-medium text-foreground">
                  {preview.sameTz ? <span className="text-muted-foreground italic">same as selected ({browserTz})</span> : preview.browser}
                </span>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="duration">Duration</Label>
            <div className="flex flex-wrap gap-1.5">
              {DURATIONS.map((m) => (
                <Button
                  key={m}
                  type="button"
                  size="sm"
                  variant={duration === m ? "default" : "outline"}
                  className="h-8 px-3 text-xs"
                  onClick={() => setDuration(m)}
                >
                  {m < 60 ? `${m} min` : m === 60 ? "1 hr" : `${m / 60} hr`}
                </Button>
              ))}
              <Input
                id="duration"
                type="number"
                min={5}
                step={5}
                value={duration}
                onChange={(e) => setDuration(Math.max(5, Number(e.target.value) || 60))}
                className="h-8 w-20 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="location">Location <span className="text-muted-foreground font-normal">(optional)</span></Label>
            <Input
              id="location"
              type="text"
              placeholder="Zoom link, address, or room name"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={saving}>Cancel</Button>
          <Button variant="outline" onClick={() => save(false)} disabled={saving}>Save only</Button>
          <Button onClick={() => save(true)} disabled={saving}>
            <CalendarPlus className="w-4 h-4 mr-1.5" />
            {isReschedule ? "Save & refresh calendar" : "Save & open calendar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

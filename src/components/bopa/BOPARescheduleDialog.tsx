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

// Round up to the next 5-minute increment in the given IANA timezone.
const next5MinInTz = (tz: string): string => {
  const now = new Date();
  const dtf = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz, hour12: false,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit",
  });
  const parts = dtf.formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  const year = Number(get("year"));
  const month = Number(get("month"));
  const day = Number(get("day"));
  const hour = Number(get("hour"));
  let minute = Number(get("minute"));
  minute = Math.ceil(minute / 5) * 5;
  if (minute >= 60) {
    minute = 0;
    const nextHour = new Date(year, month - 1, day, hour + 1);
    return isoToWallInTz(nextHour.toISOString(), tz);
  }
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour").padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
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
  const [originalTz, setOriginalTz] = useState<string | null>(null);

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

  // Inline validation for the datetime-local input.
  // Treats anything not matching YYYY-MM-DDTHH:mm, unparseable, or > 5 min in the past as invalid.
  const validation = useMemo<{ ok: boolean; message: string | null; tone: "error" | "warn" | "info" }>(() => {
    if (!value) return { ok: false, message: "Pick a start date and time.", tone: "info" };
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) {
      return { ok: false, message: "Date/time looks incomplete. Use the format YYYY-MM-DD HH:MM.", tone: "error" };
    }
    let utcIso: string;
    try { utcIso = wallTimeToUtcIso(value, timezone); }
    catch { return { ok: false, message: "Could not interpret that date/time in the selected timezone.", tone: "error" }; }
    const d = new Date(utcIso);
    if (Number.isNaN(d.getTime())) return { ok: false, message: "That date/time is not valid.", tone: "error" };
    const year = Number(value.slice(0, 4));
    if (year < 1970 || year > 2100) return { ok: false, message: "Year must be between 1970 and 2100.", tone: "error" };
    const diffMin = (d.getTime() - Date.now()) / 60000;
    if (diffMin < -5) return { ok: false, message: `That start time is in the past for ${timezone}. Pick a future time.`, tone: "error" };
    if (diffMin < 15) return { ok: true, message: "Heads up: this start time is less than 15 minutes from now.", tone: "warn" };
    return { ok: true, message: null, tone: "info" };
  }, [value, timezone]);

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
      setOriginalTz(effectiveTz);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, opp]);

  // When timezone changes while the dialog is open, keep the entered wall-clock string as typed.
  // Validation (which depends on [value, timezone]) automatically re-runs against the new tz context.

  if (!opp) return null;
  const previous = opp.booked_date;
  const isReschedule = !!previous;

  const onTzChange = (tz: string) => {
    setTimezone(tz);
    try { localStorage.setItem(TZ_STORAGE_KEY, tz); } catch { /* ignore */ }
    if (opp?.id) writePerOppTz(opp.id, tz);
  };

  const save = async (openCalendar: boolean) => {
    if (!validation.ok) {
      toast({
        title: "Fix the start time",
        description: validation.message ?? "Please pick a valid future date and time.",
        variant: "destructive",
      });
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
              <div className="flex items-center gap-2">
                <Input
                  id="booked-at"
                  type="datetime-local"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  min="1970-01-01T00:00"
                  max="2100-12-31T23:59"
                  aria-invalid={!validation.ok}
                  aria-describedby="booked-at-help"
                  className={!validation.ok ? "border-destructive focus-visible:ring-destructive" : undefined}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-9 px-2 text-xs shrink-0"
                  onClick={() => setValue(next5MinInTz(timezone))}
                >
                  Set to now
                </Button>
              </div>
              {validation.message && (
                <p
                  id="booked-at-help"
                  className={`text-[11px] ${
                    validation.tone === "error"
                      ? "text-destructive"
                      : validation.tone === "warn"
                      ? "text-amber-500"
                      : "text-muted-foreground"
                  }`}
                >
                  {validation.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="timezone">Timezone</Label>
                {originalTz && originalTz !== timezone && (
                  <button
                    type="button"
                    onClick={() => onTzChange(originalTz)}
                    className="text-[11px] text-primary hover:underline"
                  >
                    Reset to {originalTz}
                  </button>
                )}
              </div>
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
          <Button variant="outline" onClick={() => save(false)} disabled={saving || !validation.ok}>Save only</Button>
          <Button onClick={() => save(true)} disabled={saving || !validation.ok}>
            <CalendarPlus className="w-4 h-4 mr-1.5" />
            {isReschedule ? "Save & refresh calendar" : "Save & open calendar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

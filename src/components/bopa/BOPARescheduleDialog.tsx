import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CalendarPlus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { buildGoogleCalendarUrl } from "./calendar";
import { logActivity } from "./activityLog";
import type { Opportunity } from "./types";

// Convert ISO/Date to value compatible with <input type="datetime-local">
const toLocalInput = (iso: string | null) => {
  const d = iso ? new Date(iso) : new Date();
  const tz = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tz).toISOString().slice(0, 16);
};

const DURATIONS = [15, 30, 45, 60, 90, 120];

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
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open && opp) {
      setValue(toLocalInput(opp.booked_date));
      setDuration(60);
      setLocation(opp.location ?? "");
    }
  }, [open, opp]);

  if (!opp) return null;
  const previous = opp.booked_date;
  const isReschedule = !!previous;

  const save = async (openCalendar: boolean) => {
    if (!value) {
      toast({ title: "Pick a date and time", variant: "destructive" });
      return;
    }
    setSaving(true);
    const newIso = new Date(value).toISOString();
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

    await logActivity({
      opportunityId: opp.id,
      userId: opp.user_id,
      type: "stage_changed",
      summary: isReschedule
        ? `Rescheduled from ${new Date(previous!).toLocaleString()} to ${new Date(newIso).toLocaleString()} (${duration} min${trimmedLocation ? `, ${trimmedLocation}` : ""})`
        : `Booked for ${new Date(newIso).toLocaleString()} (${duration} min${trimmedLocation ? `, ${trimmedLocation}` : ""})`,
      metadata: {
        from_date: previous,
        to_date: newIso,
        duration_minutes: duration,
        location: trimmedLocation || null,
        action: isReschedule ? "rescheduled" : "booked",
      },
    });

    if (openCalendar) {
      const calUrl = buildGoogleCalendarUrl(
        { ...opp, booked_date: newIso, location: trimmedLocation || opp.location },
        { start: new Date(value), durationMinutes: duration }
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
              <>Currently booked for <strong>{new Date(previous!).toLocaleString()}</strong>. Update the time, duration, or location and refresh the calendar draft.</>
            ) : (
              <>Set the start time, duration, and optional location, then create the Google Calendar draft.</>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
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

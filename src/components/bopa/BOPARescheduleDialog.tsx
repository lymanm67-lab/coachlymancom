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

export const BOPARescheduleDialog = ({
  opp,
  open,
  onOpenChange,
  onUpdated,
}: {
  opp: Opportunity | null;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onUpdated?: () => void;
}) => {
  const { toast } = useToast();
  const [value, setValue] = useState<string>("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open && opp) setValue(toLocalInput(opp.booked_date));
  }, [open, opp]);

  if (!opp) return null;
  const previous = opp.booked_date;

  const save = async (openCalendar: boolean) => {
    if (!value) {
      toast({ title: "Pick a date and time", variant: "destructive" });
      return;
    }
    setSaving(true);
    const newIso = new Date(value).toISOString();
    const { error } = await supabase
      .from("bopa_opportunities")
      .update({ booked_date: newIso, stage: "booked" })
      .eq("id", opp.id);
    if (error) {
      setSaving(false);
      toast({ title: "Reschedule failed", description: error.message, variant: "destructive" });
      return;
    }

    await logActivity({
      opportunityId: opp.id,
      userId: opp.user_id,
      type: "stage_changed",
      summary: previous
        ? `Rescheduled from ${new Date(previous).toLocaleString()} to ${new Date(newIso).toLocaleString()}`
        : `Booked for ${new Date(newIso).toLocaleString()}`,
      metadata: { from_date: previous, to_date: newIso, action: previous ? "rescheduled" : "booked" },
    });

    if (openCalendar) {
      const calUrl = buildGoogleCalendarUrl({ ...opp, booked_date: newIso });
      window.open(calUrl, "_blank", "noopener,noreferrer");
    }

    toast({
      title: previous ? "Rescheduled" : "Booked",
      description: openCalendar ? "Calendar draft refreshed in a new tab." : "Saved.",
    });
    setSaving(false);
    onOpenChange(false);
    onUpdated?.();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{previous ? "Reschedule booking" : "Set booking time"}</DialogTitle>
          <DialogDescription>
            {previous ? (
              <>Currently booked for <strong>{new Date(previous).toLocaleString()}</strong>. Pick a new time and refresh the calendar draft.</>
            ) : (
              <>Pick the date and time, then open a Google Calendar draft.</>
            )}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2 py-2">
          <Label htmlFor="booked-at">Date & time</Label>
          <Input
            id="booked-at"
            type="datetime-local"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </div>
        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={saving}>Cancel</Button>
          <Button variant="outline" onClick={() => save(false)} disabled={saving}>Save only</Button>
          <Button onClick={() => save(true)} disabled={saving}>
            <CalendarPlus className="w-4 h-4 mr-1.5" />
            {previous ? "Save & refresh calendar" : "Save & open calendar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

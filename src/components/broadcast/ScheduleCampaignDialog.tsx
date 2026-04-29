import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CalendarClock, Loader2 } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  campaignId: string;
  campaignName: string;
  currentScheduledAt: string | null;
  onScheduled: () => void;
}

function toLocalInputValue(iso: string | null): string {
  const d = iso ? new Date(iso) : new Date(Date.now() + 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function ScheduleCampaignDialog({
  open,
  onOpenChange,
  campaignId,
  campaignName,
  currentScheduledAt,
  onScheduled,
}: Props) {
  const [value, setValue] = useState<string>(toLocalInputValue(currentScheduledAt));
  const [saving, setSaving] = useState(false);

  const handleSchedule = async () => {
    const when = new Date(value);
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
    toast.success(`Scheduled for ${when.toLocaleString()}`);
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
        <div className="space-y-2">
          <Label htmlFor="schedule-at">Send date and time (your local timezone)</Label>
          <Input
            id="schedule-at"
            type="datetime-local"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            The scheduler checks every minute and sends within ~60 seconds of the chosen time.
          </p>
        </div>
        <DialogFooter className="gap-2 sm:gap-2">
          {currentScheduledAt && (
            <Button variant="outline" onClick={handleUnschedule} disabled={saving}>
              Unschedule
            </Button>
          )}
          <Button onClick={handleSchedule} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <CalendarClock className="h-4 w-4 mr-1" />}
            {currentScheduledAt ? "Update Schedule" : "Schedule Send"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

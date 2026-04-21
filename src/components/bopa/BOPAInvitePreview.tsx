import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Mail, Send } from "lucide-react";
import { buildMailtoUrl, openInNewTab } from "./sendActions";
import { buildGoogleCalendarUrl } from "./calendar";
import { logActivity } from "./activityLog";
import type { Opportunity } from "./types";

const buildDefaults = (opp: Opportunity) => {
  const calUrl = buildGoogleCalendarUrl(opp);
  const when = opp.booked_date ? new Date(opp.booked_date).toLocaleString() : "";
  const subject = `Invite: ${opp.name}${when ? ` — ${when}` : ""}`;
  const body = [
    `Hi${opp.contact_name ? ` ${opp.contact_name.split(" ")[0]}` : ""},`,
    ``,
    `Confirming our session${when ? ` on ${when}` : ""}.`,
    ``,
    `Add it to your calendar with one click:`,
    calUrl,
    ``,
    `Looking forward to it.`,
    ``,
    `— Coach Lyman`,
  ].join("\n");
  return { subject, body, calUrl };
};

export const BOPAInvitePreview = ({ opp, userId, onSent }: {
  opp: Opportunity; userId: string | null; onSent?: () => void;
}) => {
  const defaults = useMemo(() => buildDefaults(opp), [opp]);
  const [open, setOpen] = useState(false);
  const [subject, setSubject] = useState(defaults.subject);
  const [body, setBody] = useState(defaults.body);

  const onOpenChange = (next: boolean) => {
    if (next) { setSubject(defaults.subject); setBody(defaults.body); }
    setOpen(next);
  };

  const send = async () => {
    if (!opp.contact_email) return;
    openInNewTab(buildMailtoUrl(opp.contact_email, subject, body));
    if (userId) {
      await logActivity({
        opportunityId: opp.id, userId,
        type: "booking_reminder",
        summary: `Sent calendar invite to ${opp.contact_email}`,
        metadata: { status: "sent", channel: "email", calendar_url: defaults.calUrl, subject },
      });
    }
    setOpen(false);
    onSent?.();
  };

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button
          size="sm"
          variant="outline"
          disabled={!opp.contact_email}
          title={opp.contact_email ? `Preview invite to ${opp.contact_email}` : "No contact email on file"}
        >
          <Mail className="w-3.5 h-3.5 mr-1.5" /> Preview & email invite
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[360px] space-y-3">
        <div>
          <h4 className="font-heading text-sm">Preview email</h4>
          <p className="text-[11px] text-muted-foreground">
            To: <span className="text-foreground">{opp.contact_email}</span>
          </p>
        </div>
        <div className="space-y-1">
          <label className="text-[10px] uppercase tracking-wide text-muted-foreground">Subject</label>
          <Input value={subject} onChange={(e) => setSubject(e.target.value)} className="h-8 text-xs" />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] uppercase tracking-wide text-muted-foreground">Body</label>
          <Textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={10}
            className="text-xs font-mono leading-relaxed resize-none"
          />
        </div>
        <div className="flex items-center justify-between gap-2">
          <Button size="sm" variant="ghost" onClick={() => { setSubject(defaults.subject); setBody(defaults.body); }}>
            Reset
          </Button>
          <Button size="sm" onClick={send} disabled={!opp.contact_email}>
            <Send className="w-3.5 h-3.5 mr-1.5" /> Open in mail app
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

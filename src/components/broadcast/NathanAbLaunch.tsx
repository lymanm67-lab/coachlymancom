import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Loader2, FlaskConical, Users, Send, CalendarClock, Copy } from "lucide-react";
import {
  buildNathanHenryHtml,
  NATHAN_SEGMENTS,
  NATHAN_VARIANTS,
  NATHAN_FOLLOWUP_SUBJECT,
  NATHAN_LINKEDIN_POST,
} from "./templates/nathanHenry";

type SegmentKey = (typeof NATHAN_SEGMENTS)[number]["value"];

/** Format a Date as a value the datetime-local input accepts (browser local time). */
function toLocalInput(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Next occurrence of a weekday (0=Sun) at 8:00 AM Eastern, expressed locally. */
function nextWeekdayAtEastern8am(weekday: number) {
  const now = new Date();
  const d = new Date(now);
  const diff = (weekday - d.getDay() + 7) % 7 || 7;
  d.setDate(d.getDate() + diff);
  // 8:00 AM Eastern = 12:00 UTC during daylight time
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 12, 0, 0));
}

export default function NathanAbLaunch({ onCreated }: { onCreated?: () => void }) {
  const [selected, setSelected] = useState<SegmentKey[]>(["growth-tools"]);
  const [previewTo, setPreviewTo] = useState("lymanm67@gmail.com");
  const [mainAt, setMainAt] = useState(toLocalInput(nextWeekdayAtEastern8am(2)));
  const [followAt, setFollowAt] = useState(toLocalInput(nextWeekdayAtEastern8am(5)));
  const [saving, setSaving] = useState(false);
  const [sendingPreview, setSendingPreview] = useState(false);

  const toggle = (key: SegmentKey) =>
    setSelected((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));

  const launch = async () => {
    if (!selected.length) {
      toast.error("Pick at least one audience segment");
      return;
    }
    if (!mainAt) {
      toast.error("Pick a send time for the first email");
      return;
    }
    setSaving(true);
    const stamp = new Date().toISOString().slice(0, 10);
    const mainIso = new Date(mainAt).toISOString();
    const followIso = followAt ? new Date(followAt).toISOString() : null;

    const rows = selected.flatMap((segKey) => {
      const seg = NATHAN_SEGMENTS.find((s) => s.value === segKey)!;
      const base = (tag: string) => ({
        tags: seg.tags,
        exclude_tags: seg.excludeTags,
        from_email: "lyman@coachlyman.com",
        from_name: "Dr. Lyman A. Montgomery",
        reply_to: "lymanm67@gmail.com",
        resend_campaign_tag: tag,
      });

      const mains = NATHAN_VARIANTS.map((v) => ({
        name: `Nathan Henry guide · ${seg.label} · Variant ${v.value} (${stamp})`,
        subject: v.subject,
        html_body: buildNathanHenryHtml({ variant: v.value, segment: segKey, email: "main" }),
        status: "scheduled",
        scheduled_at: mainIso,
        brand: null,
        segment_filter: {
          ...base(`nathan-${segKey}-${v.value.toLowerCase()}`),
          ab_test_id: `nathan-${segKey}-${stamp}`,
          ab_group: v.value,
          ab_split: 50,
        } as unknown as Record<string, never>,
      }));

      const followup = followIso
        ? [
            {
              name: `Nathan Henry follow-up · ${seg.label} (${stamp})`,
              subject: NATHAN_FOLLOWUP_SUBJECT,
              html_body: buildNathanHenryHtml({ segment: segKey, email: "followup" }),
              status: "scheduled",
              scheduled_at: followIso,
              brand: null,
              segment_filter: base(`nathan-followup-${segKey}`) as unknown as Record<string, never>,
            },
          ]
        : [];

      return [...mains, ...followup];
    });

    const { error } = await supabase.from("broadcast_campaigns").insert(rows);
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`Scheduled ${rows.length} campaigns — review them in the Campaigns tab`);
    onCreated?.();
  };

  const sendPreview = async () => {
    const to = previewTo.trim();
    if (!to) {
      toast.error("Add a preview email address");
      return;
    }
    setSendingPreview(true);
    try {
      for (const segKey of selected.length ? selected : (["growth-tools"] as SegmentKey[])) {
        for (const v of NATHAN_VARIANTS) {
          const { error } = await supabase.functions.invoke("send-adhoc-email", {
            body: {
              to,
              subject: `[PREVIEW ${segKey} / ${v.value}] ${v.subject}`,
              html: buildNathanHenryHtml({ variant: v.value, segment: segKey, name: "Lyman", email: "main" }),
            },
          });
          if (error) throw error;
        }
        const { error: fErr } = await supabase.functions.invoke("send-adhoc-email", {
          body: {
            to,
            subject: `[PREVIEW ${segKey} / follow-up] ${NATHAN_FOLLOWUP_SUBJECT}`,
            html: buildNathanHenryHtml({ segment: segKey, name: "Lyman", email: "followup" }),
          },
        });
        if (fErr) throw fErr;
      }
      toast.success(`Previews sent to ${to}`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Preview send failed");
    } finally {
      setSendingPreview(false);
    }
  };

  return (
    <div className="rounded-xl border border-accent/40 bg-accent/5 p-4 space-y-3">
      <div className="flex items-start gap-2">
        <FlaskConical className="h-4 w-4 text-accent mt-0.5" />
        <div>
          <p className="text-sm font-semibold">Schedule Nathan Henry's guide as an A/B test</p>
          <p className="text-xs text-muted-foreground">
            Creates one campaign per variant for each segment you pick, plus a follow-up reminder.
            Each contact only sees one variant.
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-xs flex items-center gap-1">
          <Users className="h-3.5 w-3.5" /> Audience segments
        </Label>
        {NATHAN_SEGMENTS.map((s) => (
          <label key={s.value} className="flex items-center gap-2 text-sm">
            <Checkbox checked={selected.includes(s.value)} onCheckedChange={() => toggle(s.value)} />
            <span>{s.label}</span>
            <Badge variant="outline" className="text-[10px]">{s.tags.join(", ")}</Badge>
          </label>
        ))}
        <p className="text-xs text-muted-foreground">EBN is excluded from every campaign created here.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label className="text-xs flex items-center gap-1">
            <CalendarClock className="h-3.5 w-3.5" /> First email sends
          </Label>
          <Input type="datetime-local" value={mainAt} onChange={(e) => setMainAt(e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label className="text-xs flex items-center gap-1">
            <CalendarClock className="h-3.5 w-3.5" /> Follow-up reminder sends
          </Label>
          <Input type="datetime-local" value={followAt} onChange={(e) => setFollowAt(e.target.value)} />
          <p className="text-[11px] text-muted-foreground">Leave blank to skip the reminder.</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
        {NATHAN_VARIANTS.map((v) => (
          <span key={v.value} className="rounded-md border border-border bg-background px-2 py-1">
            <strong>Variant {v.value}:</strong> {v.subject}
          </span>
        ))}
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Send previews to</Label>
        <div className="flex flex-col sm:flex-row gap-2">
          <Input
            value={previewTo}
            onChange={(e) => setPreviewTo(e.target.value)}
            placeholder="you@example.com"
            className="sm:max-w-xs"
          />
          <Button variant="outline" onClick={sendPreview} disabled={sendingPreview}>
            {sendingPreview ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
            Email me all versions
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <Button onClick={launch} disabled={saving} className="w-full sm:w-auto">
          {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <CalendarClock className="h-4 w-4 mr-2" />}
          Schedule {selected.length * NATHAN_VARIANTS.length + (followAt ? selected.length : 0)} campaigns
        </Button>
        <Button
          variant="outline"
          className="w-full sm:w-auto"
          onClick={async () => {
            await navigator.clipboard.writeText(NATHAN_LINKEDIN_POST);
            toast.success("LinkedIn post copied");
          }}
        >
          <Copy className="h-4 w-4 mr-2" /> Copy LinkedIn post
        </Button>
      </div>
    </div>
  );
}

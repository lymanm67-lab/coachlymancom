import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Loader2, FlaskConical, Users, Send, Video } from "lucide-react";
import {
  buildPodcastInviteHtml,
  podcastInviteSubject,
  PODCAST_INVITE_SEGMENTS,
  type InviteSegment,
  type InviteVariant,
} from "./templates/podcastInvite";

const VARIANTS: { value: InviteVariant; label: string }[] = [
  { value: "A", label: "Variant A (invitation hook)" },
  { value: "B", label: "Variant B (ROI question hook)" },
];

export default function PodcastInviteAbLaunch({ onCreated }: { onCreated?: () => void }) {
  const [selected, setSelected] = useState<InviteSegment[]>(PODCAST_INVITE_SEGMENTS.map((s) => s.value));
  const [guestName, setGuestName] = useState("Hazel June");
  const [guestTitle, setGuestTitle] = useState("AI systems strategist for coaches, authors, and speakers");
  const [topic, setTopic] = useState("Find Out Where AI Has the Highest ROI In Your Business");
  const [dateLabel, setDateLabel] = useState("Tonight at 7:00 PM Eastern");
  const [zoomUrl, setZoomUrl] = useState(
    "https://us06web.zoom.us/j/84380428170?pwd=CPDxjLhYFymnHXINoK5axDvh6J7o82.1",
  );
  const [previewTo, setPreviewTo] = useState("lymanm67@gmail.com");
  const [saving, setSaving] = useState(false);
  const [sendingPreview, setSendingPreview] = useState(false);

  const toggle = (key: InviteSegment) =>
    setSelected((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));

  const html = (variant: InviteVariant, segment: InviteSegment) =>
    buildPodcastInviteHtml({ variant, segment, guestName, guestTitle, topic, dateLabel, zoomUrl });

  const launch = async () => {
    if (!selected.length) return toast.error("Pick at least one audience segment");
    if (!zoomUrl.trim()) return toast.error("Add the Zoom link");
    setSaving(true);
    const stamp = new Date().toISOString().slice(0, 10);
    const slug = guestName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const rows = selected.flatMap((segKey) => {
      const seg = PODCAST_INVITE_SEGMENTS.find((s) => s.value === segKey)!;
      return VARIANTS.map((v) => ({
        name: `Podcast invite · ${guestName} · ${seg.label} · Variant ${v.value} (${stamp})`,
        subject: podcastInviteSubject(v.value, guestName),
        html_body: html(v.value, segKey),
        status: "draft",
        scheduled_at: null,
        brand: null,
        segment_filter: {
          tags: seg.tags,
          exclude_tags: seg.excludeTags,
          from_email: "lyman@coachlyman.com",
          from_name: "Dr. Lyman A. Montgomery",
          reply_to: "lymanm67@gmail.com",
          resend_campaign_tag: `podcast-invite-${slug}-${segKey}-${v.value.toLowerCase()}`,
          ab_test_id: `podcast-invite-${slug}-${segKey}-${stamp}`,
          ab_group: v.value,
          ab_split: 50,
        } as unknown as Record<string, never>,
      }));
    });

    const { error } = await supabase.from("broadcast_campaigns").insert(rows);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(`Created ${rows.length} draft campaigns — open the Campaigns tab to send`);
    onCreated?.();
  };

  const sendPreview = async () => {
    const to = previewTo.trim();
    if (!to) return toast.error("Add a preview email address");
    setSendingPreview(true);
    try {
      for (const segKey of selected.length ? selected : PODCAST_INVITE_SEGMENTS.map((s) => s.value)) {
        for (const v of VARIANTS) {
          const { error } = await supabase.functions.invoke("send-adhoc-email", {
            body: {
              to,
              subject: `[PREVIEW ${segKey} / ${v.value}] ${podcastInviteSubject(v.value, guestName)}`,
              html: html(v.value, segKey).replace(/\{\{name\}\}/g, "Lyman"),
            },
          });
          if (error) throw error;
        }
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
        <Video className="h-4 w-4 text-accent mt-0.5" />
        <div>
          <p className="text-sm font-semibold">Launch the live recording invite as an A/B test</p>
          <p className="text-xs text-muted-foreground">
            One draft per variant for each segment. Opens and Zoom link clicks are tracked per variant and segment in the
            Analytics tab.
          </p>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <Label className="text-xs">Guest name</Label>
          <Input value={guestName} onChange={(e) => setGuestName(e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Guest title</Label>
          <Input value={guestTitle} onChange={(e) => setGuestTitle(e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Topic</Label>
          <Input value={topic} onChange={(e) => setTopic(e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Date label</Label>
          <Input value={dateLabel} onChange={(e) => setDateLabel(e.target.value)} />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <Label className="text-xs">Zoom link</Label>
          <Input value={zoomUrl} onChange={(e) => setZoomUrl(e.target.value)} />
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-xs flex items-center gap-1">
          <Users className="h-3.5 w-3.5" /> Audience segments
        </Label>
        {PODCAST_INVITE_SEGMENTS.map((s) => (
          <label key={s.value} className="flex items-center gap-2 text-sm">
            <Checkbox checked={selected.includes(s.value)} onCheckedChange={() => toggle(s.value)} />
            <span>{s.label}</span>
            <Badge variant="outline" className="text-[10px]">{s.tags.join(", ")}</Badge>
          </label>
        ))}
        <p className="text-xs text-muted-foreground">EBN is excluded from every campaign created here.</p>
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Send previews to</Label>
        <div className="flex flex-col sm:flex-row gap-2">
          <Input value={previewTo} onChange={(e) => setPreviewTo(e.target.value)} className="sm:max-w-xs" />
          <Button variant="outline" onClick={sendPreview} disabled={sendingPreview}>
            {sendingPreview ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
            Email me all variants
          </Button>
        </div>
      </div>

      <Button onClick={launch} disabled={saving} className="w-full sm:w-auto">
        {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <FlaskConical className="h-4 w-4 mr-2" />}
        Create {selected.length * VARIANTS.length} A/B drafts
      </Button>
    </div>
  );
}

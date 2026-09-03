import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Loader2, FlaskConical, Users, Send } from "lucide-react";
import {
  buildBrettGuideHtml,
  BRETT_SEGMENTS,
  BRETT_VARIANTS,
  type BrettSegment,
} from "./templates/brettGuide";

type SegmentKey = Exclude<BrettSegment, "default">;

const TESTABLE_SEGMENTS = BRETT_SEGMENTS.filter(
  (s): s is (typeof BRETT_SEGMENTS)[number] & { value: SegmentKey } => s.value !== "default"
);

export default function BrettAbLaunch({ onCreated }: { onCreated?: () => void }) {
  const [selected, setSelected] = useState<SegmentKey[]>(TESTABLE_SEGMENTS.map((s) => s.value));
  const [previewTo, setPreviewTo] = useState("lymanm67@gmail.com");
  const [saving, setSaving] = useState(false);
  const [sendingPreview, setSendingPreview] = useState(false);

  const toggle = (key: SegmentKey) =>
    setSelected((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));

  const launch = async () => {
    if (!selected.length) {
      toast.error("Pick at least one audience segment");
      return;
    }
    setSaving(true);
    const stamp = new Date().toISOString().slice(0, 10);
    const rows = selected.flatMap((segKey) => {
      const seg = TESTABLE_SEGMENTS.find((s) => s.value === segKey)!;
      const abTestId = `brett-${segKey}-${stamp}`;
      return BRETT_VARIANTS.map((v) => ({
        name: `Brett Penager guide · ${seg.label} · Variant ${v.value} (${stamp})`,
        subject: v.subject,
        html_body: buildBrettGuideHtml({ variant: v.value, segment: segKey }),
        status: "draft",
        scheduled_at: null,
        brand: null,
        segment_filter: {
          tags: seg.tags,
          exclude_tags: seg.excludeTags,
          from_email: "lyman@coachlyman.com",
          from_name: "Dr. Lyman A. Montgomery",
          reply_to: "lymanm67@gmail.com",
          resend_campaign_tag: `brett-${segKey}-${v.value.toLowerCase()}`,
          ab_test_id: abTestId,
          ab_group: v.value,
          ab_split: 50,
        } as unknown as Record<string, never>,
      }));
    });

    const { error } = await supabase.from("broadcast_campaigns").insert(rows);
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`Created ${rows.length} draft campaigns — review them in the Campaigns tab`);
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
      for (const segKey of selected.length ? selected : TESTABLE_SEGMENTS.map((s) => s.value)) {
        for (const v of BRETT_VARIANTS) {
          const { error } = await supabase.functions.invoke("send-adhoc-email", {
            body: {
              to,
              subject: `[PREVIEW ${segKey} / ${v.value}] ${v.subject}`,
              html: buildBrettGuideHtml({ variant: v.value, segment: segKey, name: "Lyman" }),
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
        <FlaskConical className="h-4 w-4 text-accent mt-0.5" />
        <div>
          <p className="text-sm font-semibold">Launch Brett's guide as an A/B test</p>
          <p className="text-xs text-muted-foreground">
            Creates one draft per variant for each segment you pick. Variant A tells the identity
            shift story, Variant B is the short playbook share. Each contact only sees one variant.
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-xs flex items-center gap-1">
          <Users className="h-3.5 w-3.5" /> Audience segments
        </Label>
        {TESTABLE_SEGMENTS.map((s) => (
          <label key={s.value} className="flex items-center gap-2 text-sm">
            <Checkbox checked={selected.includes(s.value)} onCheckedChange={() => toggle(s.value)} />
            <span>{s.label}</span>
            <Badge variant="outline" className="text-[10px]">{s.tags.join(", ")}</Badge>
          </label>
        ))}
        <p className="text-xs text-muted-foreground">EBN is excluded from every campaign created here.</p>
      </div>

      <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
        {BRETT_VARIANTS.map((v) => (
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
            Email me all variants
          </Button>
        </div>
      </div>

      <Button onClick={launch} disabled={saving} className="w-full sm:w-auto">
        {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <FlaskConical className="h-4 w-4 mr-2" />}
        Create {selected.length * BRETT_VARIANTS.length} A/B drafts
      </Button>
    </div>
  );
}

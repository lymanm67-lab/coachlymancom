import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, FlaskConical, Users } from "lucide-react";
import {
  buildRootsRoundtablesHtml,
  ROOTS_SEGMENTS,
  ROOTS_VARIANTS,
  type RootsSegment,
} from "./templates/rootsRoundtables";

type SegmentKey = Exclude<RootsSegment, "default">;

const TESTABLE_SEGMENTS = ROOTS_SEGMENTS.filter(
  (s): s is (typeof ROOTS_SEGMENTS)[number] & { value: SegmentKey } => s.value !== "default"
);

export default function RootsAbLaunch({ onCreated }: { onCreated?: () => void }) {
  const [selected, setSelected] = useState<SegmentKey[]>(
    TESTABLE_SEGMENTS.map((s) => s.value)
  );
  const [saving, setSaving] = useState(false);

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
      // One shared test id per segment, so the 50/50 split happens inside that audience.
      const abTestId = `roots-${segKey}-${stamp}`;
      return ROOTS_VARIANTS.map((v) => ({
        name: `ROOTS Roundtables · ${seg.label} · Variant ${v.value} (${stamp})`,
        subject: v.subject,
        html_body: buildRootsRoundtablesHtml({ variant: v.value, segment: segKey }),
        status: "draft",
        scheduled_at: null,
        brand: null,
        segment_filter: {
          tags: seg.tags,
          exclude_tags: seg.excludeTags,
          from_email: "lyman@coachlyman.com",
          from_name: "Dr. Lyman A. Montgomery",
          reply_to: "lymanm67@gmail.com",
          resend_campaign_tag: `roots-${segKey}-${v.value.toLowerCase()}`,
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
    toast.success(
      `Created ${rows.length} draft campaigns — open the Campaigns tab to review and send`
    );
    onCreated?.();
  };

  return (
    <div className="rounded-xl border border-accent/40 bg-accent/5 p-4 space-y-3">
      <div className="flex items-start gap-2">
        <FlaskConical className="h-4 w-4 text-accent mt-0.5" />
        <div>
          <p className="text-sm font-semibold">Launch as an A/B test</p>
          <p className="text-xs text-muted-foreground">
            Creates one draft per variant for each segment you pick. Subject line and opening hook
            differ, everything else stays identical, and each contact only ever sees one variant.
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
        <p className="text-xs text-muted-foreground">
          EBN is excluded from every campaign created here.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
        {ROOTS_VARIANTS.map((v) => (
          <span key={v.value} className="rounded-md border border-border bg-background px-2 py-1">
            <strong>Variant {v.value}:</strong> {v.subject}
          </span>
        ))}
      </div>

      <Button onClick={launch} disabled={saving} className="w-full sm:w-auto">
        {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <FlaskConical className="h-4 w-4 mr-2" />}
        Create {selected.length * ROOTS_VARIANTS.length} A/B drafts
      </Button>
    </div>
  );
}

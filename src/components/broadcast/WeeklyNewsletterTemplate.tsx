import { useEffect, useMemo, useState } from "react";
import { useContentNamespace } from "@/hooks/useSiteContent";
import { WEEKLY_NS } from "@/lib/contentKeys";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, Loader2, Newspaper, Save, Users, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PARTNER_BLOCK_EVENT, PARTNER_BLOCK_KEY, renderPartnerBlockHtml, type PartnerBlock } from "./partnerBlock";


/**
 * Weekly two-variant newsletter builder for "From I CAN'T to I WILL".
 * One shared spine (Shift / Story / Move / The Book) with a swapped
 * story + CTA per audience, so both lists get relevant value.
 */

const SITE = "https://www.coachlyman.com";
const BOOK_URL = `${SITE}/preorder-i-will`;
const GUEST_URL = `${SITE}/podcast/i-cant-to-i-will/be-a-guest`;
const BOOK_COVER =
  `${SITE}/__l5e/assets-v1/fa67c5d6-f7ec-493f-b771-be169db8cd1a/from-i-cant-to-i-will-cover.png`;
const DEFAULT_HERO =
  `${SITE}/__l5e/assets-v1/a02be655-35d5-45a7-bbe8-8ce48833b770/newsletter-header.png`;

type VariantKey = "dodd" | "growth";

const VARIANTS: Record<VariantKey, {
  label: string;
  audience: string;
  accent: string;
  segment: Record<string, unknown>;
  fromName: string;
  fromEmail: string;
  bestDay: string;
}> = {
  dodd: {
    label: "DODD Providers",
    audience: "Ohio DODD provider agencies",
    accent: "#0d9488",
    segment: { source: "focusos", from_name: "Dr. Lyman Montgomery", from_email: "hello@coachlyman.com", reply_to: "hello@coachlyman.com", resend_campaign_tag: "weekly-iwill-dodd" },
    fromName: "Dr. Lyman Montgomery",
    fromEmail: "hello@coachlyman.com",
    bestDay: "Thursday 10:00 AM ET",
  },
  growth: {
    label: "Growth Tools Partners",
    audience: "Coaches, creators, and consultants",
    accent: "#b45309",
    segment: { tags: ["growth-tools-partners"], from_name: "Dr. Lyman Montgomery", from_email: "hello@coachlyman.com", reply_to: "hello@coachlyman.com", resend_campaign_tag: "weekly-iwill-growth" },
    fromName: "Dr. Lyman Montgomery",
    fromEmail: "hello@coachlyman.com",
    bestDay: "Tuesday 10:00 AM ET",
  },
};

export const DEFAULTS = {
  issueTitle: "The week you stop negotiating with your own excuses",
  shift: "Every I CAN'T is a sentence you finished for yourself before anyone else got a vote. The work is not finding more motivation. The work is catching the sentence mid air and finishing it differently.",
  move: "Write down the one sentence you have repeated about your business for the last 90 days. Cross out I CAN'T. Write I WILL, then add the very next physical action. One action. This week.",
  doddStory: "A provider agency in Summit County told me they could not keep direct support professionals longer than four months. Not a pay problem. A promise problem. Nobody knew what the next 12 months looked like for them. We built a simple 90 day path with a named skill, a named check in, and a named raise. Turnover dropped by half in two quarters. Same budget. Different sentence.",
  growthStory: "A coach told me she could not raise her rate because her people could not afford it. What she actually meant was that she could not say the number out loud without flinching. We practiced the number 40 times in one afternoon. She quoted it that Friday. They said yes and never blinked.",
  doddCta: "See the staffing and compliance systems",
  doddCtaUrl: "https://www.coachlyman.com/focused-driven-compliance",
  growthCta: "Share the pre-order with your audience",
  growthCtaUrl: "https://www.coachlyman.com/preorder-i-will",
  bookTeaser: "From I CAN'T to I WILL is the full framework behind these stories. Intention, Worth, Integrity, Learning, Leverage. The book releases November 2026, so it is pre-order only right now. Reserve your copy and the digital workbook lands in your inbox today.",
  heroImage: DEFAULT_HERO,
  chartTitle: "What changes when the sentence changes",
  chartData: "Turnover after 90 days | -52% | 52\nRate raised without pushback | 3x | 78\nFollow through on the weekly move | 91% | 91",
};

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function paras(text: string, color = "#334155") {
  return text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p style="margin:0 0 14px;font-size:16px;line-height:1.65;color:${color};">${esc(p).replace(/\n/g, "<br/>")}</p>`)
    .join("");
}

function chartHtml(raw: string, accent: string, title: string) {
  const rows = raw
    .split("\n")
    .map((l) => l.split("|").map((s) => s.trim()))
    .filter((p) => p[0])
    .slice(0, 5);
  if (!rows.length) return "";
  const bars = rows
    .map(([label, value, pctRaw]) => {
      const pct = Math.max(6, Math.min(100, Number(pctRaw) || 50));
      return `<tr>
        <td style="padding:0 0 4px;font-size:13px;color:#475569;">${esc(label)}</td>
        <td style="padding:0 0 4px;font-size:13px;font-weight:800;color:${accent};text-align:right;white-space:nowrap;">${esc(value || "")}</td>
      </tr>
      <tr>
        <td colspan="2" style="padding:0 0 14px;">
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:separate;background:#e2e8f0;border-radius:6px;">
            <tr><td width="${pct}%" style="height:12px;background:${accent};border-radius:6px;font-size:0;line-height:0;">&nbsp;</td><td style="font-size:0;line-height:0;">&nbsp;</td></tr>
          </table>
        </td>
      </tr>`;
    })
    .join("");
  return `<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:16px 18px;margin:6px 0 4px;">
    <p style="margin:0 0 14px;font-size:14px;font-weight:800;color:#0f172a;">${esc(title)}</p>
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%">${bars}</table>
  </div>`;
}

export function buildNewsletterHtml(v: VariantKey, f: typeof DEFAULTS, partner?: PartnerBlock | null) {
  const cfg = VARIANTS[v];
  const story = v === "dodd" ? f.doddStory : f.growthStory;
  const ctaLabel = v === "dodd" ? f.doddCta : f.growthCta;
  const ctaUrl = v === "dodd" ? f.doddCtaUrl : f.growthCtaUrl;
  const kicker = v === "dodd" ? "For Ohio DODD providers" : "For Growth Tools partners";

  const h2 = (t: string) =>
    `<h2 style="margin:28px 0 10px;font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:${cfg.accent};font-weight:700;">${t}</h2>`;

  const partnerHtml = partner ? renderPartnerBlockHtml(partner, cfg.accent) : "";
  const heroHtml = f.heroImage
    ? `<img src="${esc(f.heroImage)}" alt="The I WILL Letter" width="600" style="display:block;width:100%;max-width:600px;height:auto;border:0;" />`
    : "";
  const graph = chartHtml(f.chartData, cfg.accent, f.chartTitle);

  return `<div style="margin:0;padding:0;background:#f5f5f4;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;font-family:'Plus Jakarta Sans',Arial,Helvetica,sans-serif;">
    <div style="background:#0f172a;padding:22px 28px;">
      <p style="margin:0;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:${cfg.accent};font-weight:700;">${kicker}</p>
      <p style="margin:6px 0 0;font-size:20px;font-weight:800;color:#ffffff;">The I WILL Letter</p>
    </div>

    ${heroHtml}

    <div style="padding:26px 28px 8px;">
      <p style="margin:0 0 6px;font-size:14px;color:#64748b;">Hi {{first_name}},</p>
      <h1 style="margin:0 0 4px;font-size:26px;line-height:1.25;font-weight:800;color:#0f172a;">${esc(f.issueTitle)}</h1>
    </div>

    <div style="padding:0 28px 8px;">
      ${h2("The Shift")}
      ${paras(f.shift)}

      ${h2("The Story")}
      <div style="border-left:3px solid ${cfg.accent};padding-left:14px;">
        ${paras(story, "#475569")}
      </div>

      ${graph ? h2("By the Numbers") + graph : ""}

      ${h2("The Move")}
      ${paras(f.move)}

      ${h2("Pre-Order the Book")}
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#0f172a;border-radius:12px;">
        <tr>
          <td width="140" style="padding:18px 0 18px 18px;vertical-align:top;">
            <a href="${esc(BOOK_URL)}"><img src="${esc(BOOK_COVER)}" alt="From I CAN'T to I WILL book cover" width="120" style="display:block;width:120px;height:auto;border-radius:6px;border:0;" /></a>
          </td>
          <td style="padding:18px;vertical-align:top;">
            <p style="margin:0 0 6px;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:${cfg.accent};font-weight:700;">Releases November 2026</p>
            <p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:#e2e8f0;">${esc(f.bookTeaser)}</p>
            <a href="${esc(BOOK_URL)}" style="display:inline-block;background:${cfg.accent};color:#ffffff;text-decoration:none;font-size:14px;font-weight:700;padding:11px 20px;border-radius:8px;">Pre-order your copy</a>
          </td>
        </tr>
      </table>

      ${partnerHtml ? h2("A Resource I Vetted") + partnerHtml : ""}

      ${h2("I am always looking for resources to help you grow")}
      <div style="background:#f8fafc;border-left:3px solid ${cfg.accent};border-radius:0 10px 10px 0;padding:16px 18px;">
        <p style="margin:0 0 12px;font-size:15px;line-height:1.65;color:#334155;">One thing you can always count on from me is this: I am always looking for practical resources, tools, conversations, and opportunities that can help you succeed in business, life, leadership, and family.</p>
        <p style="margin:0 0 12px;font-size:15px;line-height:1.65;color:#334155;">When I come across something I believe can help you move from stuck to clear, from overwhelmed to focused, or from I CAN'T to I WILL, I want to share it with you.</p>
        <p style="margin:0 0 12px;font-size:15px;line-height:1.65;color:#334155;">That may include helpful guides, trainings, podcast episodes, business tools, leadership resources, faith based encouragement, or personal development strategies.</p>
        <p style="margin:0;font-size:15px;line-height:1.65;color:#334155;">My goal is simple: to bring you resources that help you grow with clarity, confidence, and purpose.</p>
      </div>

      ${h2("Want to be a guest on the new podcast?")}
      <div style="background:#0f172a;border-radius:12px;padding:18px 20px;">
        <p style="margin:0 0 12px;font-size:15px;line-height:1.65;color:#e2e8f0;">I am booking guests for the From I CAN'T to I WILL podcast. If you have a story about the moment you stopped saying I CAN'T, I want to hear it. Fill out the short guest form and my team will follow up.</p>
        <a href="${esc(GUEST_URL)}" style="display:inline-block;background:${cfg.accent};color:#ffffff;text-decoration:none;font-size:14px;font-weight:700;padding:11px 20px;border-radius:8px;">Complete the guest form</a>
      </div>

      <div style="text-align:center;margin:26px 0 8px;">
        <a href="${esc(ctaUrl)}" style="display:inline-block;background:${cfg.accent};color:#ffffff;text-decoration:none;font-size:15px;font-weight:700;padding:13px 26px;border-radius:8px;">${esc(ctaLabel)}</a>
      </div>


      <p style="margin:22px 0 0;font-size:15px;line-height:1.6;color:#334155;">Keep going,<br/><b>Dr. Lyman Montgomery</b><br/><span style="color:#64748b;font-size:13px;">Author, From I CAN'T to I WILL, pre-order now</span></p>
    </div>

    <div style="padding:22px 28px 28px;">
      <hr style="border:none;border-top:1px solid #e2e8f0;margin:0 0 12px;"/>
      <p style="margin:0;font-size:11px;line-height:1.6;color:#94a3b8;">
        You are receiving this because you connected with ${esc(cfg.audience)} through Coach Lyman.<br/>
        <a href="{{unsubscribe_url}}" style="color:#94a3b8;">Unsubscribe</a>
      </p>
    </div>
  </div>
</div>`;
}

export default function WeeklyNewsletterTemplate({ onCreated }: { onCreated?: () => void }) {
  const [f, setF] = useState(DEFAULTS);
  const { fields: savedFields, loading: contentLoading } = useContentNamespace(WEEKLY_NS, DEFAULTS);

  // Load any copy saved in the Content Editor so the builder starts from it.
  useEffect(() => {
    if (!contentLoading) setF(savedFields);
  }, [contentLoading, savedFields]);

  const [subjectDodd, setSubjectDodd] = useState("The promise problem behind your turnover");
  const [subjectGrowth, setSubjectGrowth] = useState("She could not say the number out loud");
  const [weekLabel, setWeekLabel] = useState(() => new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);
  const [partner, setPartner] = useState<PartnerBlock | null>(() => {
    try {
      const raw = sessionStorage.getItem(PARTNER_BLOCK_KEY);
      return raw ? (JSON.parse(raw) as PartnerBlock) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const handler = (e: Event) => setPartner((e as CustomEvent<PartnerBlock>).detail ?? null);
    window.addEventListener(PARTNER_BLOCK_EVENT, handler);
    return () => window.removeEventListener(PARTNER_BLOCK_EVENT, handler);
  }, []);

  function clearPartner() {
    sessionStorage.removeItem(PARTNER_BLOCK_KEY);
    setPartner(null);
  }

  const set = (k: keyof typeof DEFAULTS) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF((p) => ({ ...p, [k]: e.target.value }));

  const htmlDodd = useMemo(() => buildNewsletterHtml("dodd", f, partner), [f, partner]);
  const htmlGrowth = useMemo(() => buildNewsletterHtml("growth", f, partner), [f, partner]);


  function nextDay(target: number) {
    const d = new Date();
    const diff = ((target - d.getDay() + 7) % 7) || 7;
    d.setDate(d.getDate() + diff);
    d.setHours(10, 0, 0, 0);
    return d.toISOString();
  }

  async function createDrafts(schedule: boolean) {
    setSaving(true);
    try {
      const { data: auth } = await supabase.auth.getUser();
      const rows = [
        {
          name: `I WILL Weekly ${weekLabel} — Growth Tools`,
          subject: subjectGrowth,
          html_body: htmlGrowth,
          brand: "Growth Tools",
          campaign_type: "newsletter",
          segment_filter: VARIANTS.growth.segment as any,
          status: schedule ? "scheduled" : "draft",
          scheduled_at: schedule ? nextDay(2) : null,
          created_by: auth.user?.id ?? null,
        },
        {
          name: `I WILL Weekly ${weekLabel} — DODD`,
          subject: subjectDodd,
          html_body: htmlDodd,
          brand: "Compliance",
          campaign_type: "newsletter",
          segment_filter: VARIANTS.dodd.segment as any,
          status: schedule ? "scheduled" : "draft",
          scheduled_at: schedule ? nextDay(4) : null,
          created_by: auth.user?.id ?? null,
        },
      ];
      const { error } = await supabase.from("broadcast_campaigns").insert(rows);
      if (error) throw error;
      toast.success(schedule ? "Both variants scheduled (Tue Growth Tools, Thu DODD)" : "Both variants saved as drafts");
      onCreated?.();
    } catch (e: any) {
      toast.error(e.message || "Could not save campaigns");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="border-primary/40">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Newspaper className="h-5 w-5 text-primary" /> Weekly I WILL Newsletter (two variants)
        </CardTitle>
        <CardDescription>
          Write the week once. The Shift, The Move, and the book block are shared. The story and the call to action swap per list, so DODD providers and Growth Tools partners each get an email written for them.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {partner && (
          <div className="flex flex-wrap items-center gap-3 rounded-md border border-amber-500/50 bg-amber-500/10 p-3">
            <Badge variant="outline" className="border-amber-600 text-amber-700">Partner block inserted</Badge>
            <p className="text-sm flex-1 min-w-[200px]">
              <b>{partner.name}</b>
              {partner.angle ? <span className="text-muted-foreground"> · {partner.angle}</span> : null}
            </p>
            <Button size="sm" variant="ghost" onClick={clearPartner}>
              <X className="h-4 w-4 mr-1" /> Remove
            </Button>
          </div>
        )}

        <div className="grid gap-3 md:grid-cols-3">
          <div className="space-y-1">
            <Label>Week label</Label>
            <Input value={weekLabel} onChange={(e) => setWeekLabel(e.target.value)} />
          </div>
          <div className="space-y-1 md:col-span-2">
            <Label>Issue title (shared)</Label>
            <Input value={f.issueTitle} onChange={set("issueTitle")} />
          </div>
        </div>

        <div className="space-y-1">
          <Label>Header image URL (shared, leave blank to hide)</Label>
          <Input value={f.heroImage} onChange={set("heroImage")} placeholder="https://..." />
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <div className="space-y-1">
            <Label>Chart title</Label>
            <Input value={f.chartTitle} onChange={set("chartTitle")} />
          </div>
          <div className="space-y-1 md:col-span-2">
            <Label>Chart bars (one per line: Label | Value | Percent 0-100)</Label>
            <Textarea rows={3} value={f.chartData} onChange={set("chartData")} />
          </div>
        </div>

        <div className="space-y-1">
          <Label>The Shift (shared)</Label>
          <Textarea rows={4} value={f.shift} onChange={set("shift")} />
        </div>
        <div className="space-y-1">
          <Label>The Move (shared)</Label>
          <Textarea rows={3} value={f.move} onChange={set("move")} />
        </div>
        <div className="space-y-1">
          <Label>From the Book (shared)</Label>
          <Textarea rows={2} value={f.bookTeaser} onChange={set("bookTeaser")} />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-3 rounded-md border p-3">
            <Badge variant="outline" className="border-amber-600 text-amber-700">Growth Tools variant</Badge>
            <div className="space-y-1">
              <Label className="text-xs">Subject</Label>
              <Input value={subjectGrowth} onChange={(e) => setSubjectGrowth(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Story</Label>
              <Textarea rows={5} value={f.growthStory} onChange={set("growthStory")} />
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <Input value={f.growthCta} onChange={set("growthCta")} placeholder="CTA label" />
              <Input value={f.growthCtaUrl} onChange={set("growthCtaUrl")} placeholder="CTA link" />
            </div>
            <p className="text-[11px] text-muted-foreground flex items-center gap-1">
              <Users className="h-3 w-3" /> Tag: growth-tools-partners · <CalendarDays className="h-3 w-3" /> {VARIANTS.growth.bestDay}
            </p>
          </div>

          <div className="space-y-3 rounded-md border p-3">
            <Badge variant="outline" className="border-teal-600 text-teal-700">DODD variant</Badge>
            <div className="space-y-1">
              <Label className="text-xs">Subject</Label>
              <Input value={subjectDodd} onChange={(e) => setSubjectDodd(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Story</Label>
              <Textarea rows={5} value={f.doddStory} onChange={set("doddStory")} />
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <Input value={f.doddCta} onChange={set("doddCta")} placeholder="CTA label" />
              <Input value={f.doddCtaUrl} onChange={set("doddCtaUrl")} placeholder="CTA link" />
            </div>
            <p className="text-[11px] text-muted-foreground flex items-center gap-1">
              <Users className="h-3 w-3" /> Source: focusos · <CalendarDays className="h-3 w-3" /> {VARIANTS.dodd.bestDay}
            </p>
          </div>
        </div>

        <Tabs defaultValue="growth">
          <TabsList>
            <TabsTrigger value="growth">Preview: Growth Tools</TabsTrigger>
            <TabsTrigger value="dodd">Preview: DODD</TabsTrigger>
          </TabsList>
          <TabsContent value="growth">
            <div className="border rounded-md overflow-auto max-h-[520px]" dangerouslySetInnerHTML={{ __html: htmlGrowth }} />
          </TabsContent>
          <TabsContent value="dodd">
            <div className="border rounded-md overflow-auto max-h-[520px]" dangerouslySetInnerHTML={{ __html: htmlDodd }} />
          </TabsContent>
        </Tabs>

        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" disabled={saving} onClick={() => createDrafts(false)}>
            {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
            Save both as drafts
          </Button>
          <Button disabled={saving} onClick={() => createDrafts(true)}>
            {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <CalendarDays className="h-4 w-4 mr-2" />}
            Schedule Tue + Thu 10 AM
          </Button>
        </div>
        <p className="text-[11px] text-muted-foreground text-right">
          Saved campaigns appear in the campaign list where you can send a test, adjust recipients, or send.
        </p>
      </CardContent>
    </Card>
  );
}

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Rocket, Eye, Monitor, Smartphone, Wand2, Copy, FileText, PenLine } from "lucide-react";
import { BRANDS } from "@/components/marketing/constants";
import { CAMPAIGN_STARTERS } from "./campaignStarters";

const AUDIENCE_PRESETS = [
  { label: "Growth Tools", tags: "growth-tools" },
  { label: "DODD providers", tags: "dodd-provider" },
  { label: "EBN members", tags: "ebn" },
  { label: "Webinar leads", tags: "webinar-lead" },
];

type PastCampaign = {
  id: string;
  name: string;
  subject: string | null;
  html_body: string | null;
  brand: string | null;
  segment_filter: unknown;
  created_at: string;
};

function filterToTags(filter: unknown, key: "tags" | "exclude_tags"): string {
  const f = (filter ?? {}) as Record<string, unknown>;
  const v = f[key];
  return Array.isArray(v) ? v.join(", ") : "";
}


function wrapPlainText(body: string, subject: string) {
  const paragraphs = body
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.65;color:#1f2937">${p.replace(/\n/g, "<br/>")}</p>`)
    .join("");
  return `<div style="background:#f4f6fa;padding:24px 0"><div style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif">
  <div style="background:#0f1b3d;padding:22px 28px"><span style="color:#f0d78c;font-size:13px;letter-spacing:.14em;text-transform:uppercase">Coach Lyman</span>
  <h1 style="margin:8px 0 0;color:#ffffff;font-size:23px;line-height:1.3">${subject || "Your update"}</h1></div>
  <div style="padding:28px">${paragraphs}</div>
  <div style="padding:18px 28px;background:#f4f6fa;color:#64748b;font-size:12px">Dr. Lyman Montgomery · coachlyman.com</div>
</div></div>`;
}

export default function QuickCampaignCreate({ onCreated }: { onCreated?: () => void }) {
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [brand, setBrand] = useState("");
  const [tags, setTags] = useState("");
  const [excludeTags, setExcludeTags] = useState("");
  const [mode, setMode] = useState<"text" | "html">("text");
  const [body, setBody] = useState("");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(true);

  const html = useMemo(() => (mode === "html" ? body : wrapPlainText(body, subject)), [mode, body, subject]);
  const ready = name.trim() && subject.trim() && body.trim();

  const save = async () => {
    if (!ready) { toast.error("Add a name, subject, and body first"); return; }
    setSaving(true);
    const segment_filter: Record<string, string[]> = {};
    const inc = tags.split(",").map((t) => t.trim()).filter(Boolean);
    const exc = excludeTags.split(",").map((t) => t.trim()).filter(Boolean);
    if (inc.length) segment_filter.tags = inc;
    if (exc.length) segment_filter.exclude_tags = exc;

    const { error } = await supabase.from("broadcast_campaigns").insert({
      name: name.trim(),
      subject: subject.trim(),
      html_body: html,
      segment_filter: segment_filter as unknown as Record<string, never>,
      status: "draft",
      brand: brand || null,
    });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Draft campaign created — open the Campaigns tab to preview and send");
    setName(""); setSubject(""); setBody(""); setTags(""); setExcludeTags(""); setBrand("");
    onCreated?.();
  };

  return (
    <Card className="border-accent/30">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Rocket className="h-5 w-5 text-accent" /> Create a campaign in 3 steps</CardTitle>
        <CardDescription>Name it, pick who gets it, paste your copy. It saves as a draft so nothing sends until you approve it.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Step 1 */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="rounded-full">1</Badge>
            <h3 className="font-semibold text-sm">Name and subject</h3>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <Label>Internal name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="August partner swap" className="mt-1" />
            </div>
            <div>
              <Label>Subject line</Label>
              <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Two questions that can change a community" className="mt-1" />
            </div>
          </div>
        </section>

        {/* Step 2 */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="rounded-full">2</Badge>
            <h3 className="font-semibold text-sm">Who gets it</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {AUDIENCE_PRESETS.map((p) => (
              <button
                key={p.tags}
                type="button"
                onClick={() => setTags(p.tags)}
                className={`text-xs px-3 py-1 rounded-full border font-medium transition-colors ${tags === p.tags ? "border-accent bg-accent/10 text-accent" : "border-border text-muted-foreground hover:border-accent/40"}`}
              >{p.label}</button>
            ))}
            <button
              type="button"
              onClick={() => setTags("")}
              className={`text-xs px-3 py-1 rounded-full border font-medium transition-colors ${!tags ? "border-accent bg-accent/10 text-accent" : "border-border text-muted-foreground hover:border-accent/40"}`}
            >Everyone</button>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <div>
              <Label className="text-xs">Include tags</Label>
              <Input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="growth-tools" className="mt-1" />
            </div>
            <div>
              <Label className="text-xs">Exclude tags</Label>
              <Input value={excludeTags} onChange={(e) => setExcludeTags(e.target.value)} placeholder="ebn" className="mt-1" />
            </div>
            <div>
              <Label className="text-xs">Brand</Label>
              <Select value={brand || "__none"} onValueChange={(v) => setBrand(v === "__none" ? "" : v)}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="No brand" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none">No brand</SelectItem>
                  {BRANDS.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        </section>

        {/* Step 3 */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="rounded-full">3</Badge>
              <h3 className="font-semibold text-sm">Your copy</h3>
            </div>
            <div className="flex gap-1">
              <Button size="sm" variant={mode === "text" ? "default" : "outline"} onClick={() => setMode("text")}>
                <Wand2 className="h-3.5 w-3.5 mr-1" /> Paste text
              </Button>
              <Button size="sm" variant={mode === "html" ? "default" : "outline"} onClick={() => setMode("html")}>HTML</Button>
            </div>
          </div>
          <Textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={mode === "html" ? 12 : 9}
            className={mode === "html" ? "font-mono text-xs" : "text-sm"}
            placeholder={mode === "html" ? "<div>…</div>" : "Paste the plain email here. Blank lines become paragraphs and we wrap it in your branded layout.\n\nUse {{name}}, {{agency}}, {{email}} for personalization."}
          />
          <p className="text-xs text-muted-foreground">Personalization tokens: {"{{name}}"}, {"{{agency}}"}, {"{{email}}"}</p>
        </section>

        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={save} disabled={saving || !ready}>
            {saving ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Rocket className="h-4 w-4 mr-1" />}
            Save as draft
          </Button>
          <Button variant="outline" onClick={() => setShowPreview((s) => !s)}>
            <Eye className="h-4 w-4 mr-1" /> {showPreview ? "Hide preview" : "Show preview"}
          </Button>
          {showPreview && (
            <div className="flex gap-1 ml-auto">
              <Button size="icon" variant={device === "desktop" ? "default" : "outline"} onClick={() => setDevice("desktop")} aria-label="Desktop preview"><Monitor className="h-4 w-4" /></Button>
              <Button size="icon" variant={device === "mobile" ? "default" : "outline"} onClick={() => setDevice("mobile")} aria-label="Mobile preview"><Smartphone className="h-4 w-4" /></Button>
            </div>
          )}
        </div>

        {showPreview && (
          <div className="rounded-lg border border-border bg-muted/30 p-3 overflow-x-auto">
            <iframe
              title="Campaign preview"
              srcDoc={body.trim() ? html : "<p style='font-family:sans-serif;color:#94a3b8;padding:24px'>Your email preview shows up here.</p>"}
              className="bg-background rounded-md border border-border"
              style={{ width: device === "mobile" ? 390 : "100%", height: 520, maxWidth: "100%" }}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

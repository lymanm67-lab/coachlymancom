import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Rocket, Eye, Monitor, Smartphone, Wand2, Copy, FileText, PenLine, Braces, CalendarClock, Send } from "lucide-react";
import { BRANDS } from "@/components/marketing/constants";
import { CAMPAIGN_STARTERS } from "./campaignStarters";
import TemplateGallery from "./TemplateGallery";
import RootsAbLaunch from "./RootsAbLaunch";
import BrettAbLaunch from "./BrettAbLaunch";
import NathanAbLaunch from "./NathanAbLaunch";
import PodcastInviteAbLaunch from "./PodcastInviteAbLaunch";
import { wrapPlainText } from "./emailLayout";
import { DictationMicButton } from "@/components/DictationMicButton";

// Tokens supported by the broadcast-send personalize() step.
const MERGE_TAGS = [
  { label: "First name", token: "{{first_name}}", fallback: "there" },
  { label: "Full name", token: "{{name}}", fallback: "there" },
  { label: "Agency", token: "{{agency}}", fallback: "your agency" },
  { label: "Email", token: "{{email}}", fallback: "their email address" },
];

const AUDIENCE_PRESETS = [
  { label: "Growth Tools", tags: "growth-tools" },
  { label: "DODD providers", tags: "dodd-provider" },
  { label: "EBN members", tags: "ebn" },
  { label: "Webinar leads", tags: "webinar-lead" },
];

const TIMEZONES = [
  { value: "America/New_York", label: "Eastern (New York)" },
  { value: "America/Chicago", label: "Central (Chicago)" },
  { value: "America/Denver", label: "Mountain (Denver)" },
  { value: "America/Los_Angeles", label: "Pacific (Los Angeles)" },
  { value: "UTC", label: "UTC" },
];

// Offset of a timezone (minutes ahead of UTC) at a given instant.
function tzOffsetMinutes(instant: Date, tz: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hour12: false,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(instant);
  const g = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(g("year"), g("month") - 1, g("day"), g("hour") % 24, g("minute"), g("second"));
  return Math.round((asUtc - instant.getTime()) / 60000);
}

// Turn a wall-clock date + time in a chosen timezone into a real UTC instant.
function zonedToUtc(dateStr: string, timeStr: string, tz: string): Date {
  const naive = new Date(`${dateStr}T${timeStr}:00Z`).getTime();
  let guess = naive - tzOffsetMinutes(new Date(naive), tz) * 60000;
  guess = naive - tzOffsetMinutes(new Date(guess), tz) * 60000; // second pass handles DST edges
  return new Date(guess);
}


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
  const [delivery, setDelivery] = useState<"draft" | "schedule" | "now">("draft");
  const [sendDate, setSendDate] = useState(() => new Date(Date.now() + 864e5).toISOString().slice(0, 10));
  const [sendTime, setSendTime] = useState("09:00");
  const [timezone, setTimezone] = useState("America/New_York");
  const bodyRef = useRef<HTMLTextAreaElement | null>(null);

  // Drop a merge tag at the cursor (or replace the selection), then keep focus in the editor.
  const insertMergeTag = (token: string) => {
    const el = bodyRef.current;
    if (!el) { setBody((b) => b + token); return; }
    const start = el.selectionStart ?? body.length;
    const end = el.selectionEnd ?? start;
    const next = body.slice(0, start) + token + body.slice(end);
    setBody(next);
    requestAnimationFrame(() => {
      el.focus();
      const caret = start + token.length;
      el.setSelectionRange(caret, caret);
    });
  };



  const [source, setSource] = useState<"scratch" | "template" | "clone">("scratch");
  const [starterId, setStarterId] = useState("");
  const [cloneId, setCloneId] = useState("");
  const [past, setPast] = useState<PastCampaign[]>([]);
  const [loadingPast, setLoadingPast] = useState(false);

  useEffect(() => {
    if (source !== "clone" || past.length || loadingPast) return;
    setLoadingPast(true);
    (async () => {
      const { data, error } = await supabase
        .from("broadcast_campaigns")
        .select("id,name,subject,html_body,brand,segment_filter,created_at")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) toast.error(error.message);
      setPast((data ?? []) as PastCampaign[]);
      setLoadingPast(false);
    })();
  }, [source, past.length, loadingPast]);

  const applyStarter = (id: string) => {
    setStarterId(id);
    const s = CAMPAIGN_STARTERS.find((x) => x.id === id);
    if (!s) return;
    const useHtml = s.mode === "html" && s.html_body;
    setMode(useHtml ? "html" : "text");
    setSubject(s.subject);
    setBody(useHtml ? s.html_body! : s.body);
    setTags(s.tags ?? "");
    setExcludeTags(s.excludeTags ?? "");
    if (!name.trim()) setName(s.label);
    toast.success(`Loaded the ${s.label} template`);
  };

  const applyClone = (id: string) => {
    setCloneId(id);
    const c = past.find((x) => x.id === id);
    if (!c) return;
    setMode("html");
    setSubject(c.subject ?? "");
    setBody(c.html_body ?? "");
    setBrand(c.brand ?? "");
    setTags(filterToTags(c.segment_filter, "tags"));
    setExcludeTags(filterToTags(c.segment_filter, "exclude_tags"));
    setName(`${c.name} (copy)`);
    toast.success("Copied that campaign — edit anything before saving");
  };

  const startFresh = () => {
    setSource("scratch");
    setStarterId(""); setCloneId("");
    setName(""); setSubject(""); setBody(""); setTags(""); setExcludeTags(""); setBrand("");
    setMode("text");
  };

  const html = useMemo(() => (mode === "html" ? body : wrapPlainText(body, subject)), [mode, body, subject]);
  const ready = name.trim() && subject.trim() && body.trim();

  const scheduledAt = useMemo(() => {
    if (delivery !== "schedule" || !sendDate || !sendTime) return null;
    const d = zonedToUtc(sendDate, sendTime, timezone);
    return isNaN(d.getTime()) ? null : d;
  }, [delivery, sendDate, sendTime, timezone]);

  const save = async () => {
    if (!ready) { toast.error("Add a name, subject, and body first"); return; }
    if (delivery === "schedule") {
      if (!scheduledAt) { toast.error("Pick a valid send date and time"); return; }
      if (scheduledAt.getTime() < Date.now() + 60000) { toast.error("Pick a send time at least a minute from now"); return; }
    }
    setSaving(true);
    const segment_filter: Record<string, string[]> = {};
    const inc = tags.split(",").map((t) => t.trim()).filter(Boolean);
    const exc = excludeTags.split(",").map((t) => t.trim()).filter(Boolean);
    if (inc.length) segment_filter.tags = inc;
    if (exc.length) segment_filter.exclude_tags = exc;

    const { data, error } = await supabase.from("broadcast_campaigns").insert({
      name: name.trim(),
      subject: subject.trim(),
      html_body: html,
      segment_filter: segment_filter as unknown as Record<string, never>,
      status: delivery === "schedule" ? "scheduled" : "draft",
      scheduled_at: delivery === "schedule" ? scheduledAt!.toISOString() : null,
      brand: brand || null,
    }).select("id").single();
    if (error) { setSaving(false); toast.error(error.message); return; }

    if (delivery === "now") {
      const { error: sendErr } = await supabase.functions.invoke("broadcast-send", {
        body: { action: "send_campaign", campaign_id: data.id },
      });
      setSaving(false);
      if (sendErr) { toast.error(`Saved as draft, but sending failed: ${sendErr.message}`); onCreated?.(); return; }
      toast.success("Sending now — watch progress in the Campaigns tab");
    } else {
      setSaving(false);
      toast.success(
        delivery === "schedule"
          ? `Scheduled for ${scheduledAt!.toLocaleString("en-US", { timeZone: timezone, dateStyle: "medium", timeStyle: "short" })} ${timezone.split("/").pop()?.replace("_", " ")}`
          : "Draft campaign created — open the Campaigns tab to preview and send"
      );
    }
    setName(""); setSubject(""); setBody(""); setTags(""); setExcludeTags(""); setBrand("");
    setStarterId(""); setCloneId("");
    onCreated?.();
  };

  return (
    <Card className="border-accent/30">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Rocket className="h-5 w-5 text-accent" /> Create a campaign</CardTitle>
        <CardDescription>Start from scratch, a template, or a copy of a past campaign. It saves as a draft so nothing sends until you approve it.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Step 0: start from */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="rounded-full">1</Badge>
            <h3 className="font-semibold text-sm">Start from</h3>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            {[
              { key: "scratch" as const, label: "From scratch", icon: PenLine, hint: "Blank canvas" },
              { key: "template" as const, label: "Use a template", icon: FileText, hint: "Proven layouts" },
              { key: "clone" as const, label: "Clone a campaign", icon: Copy, hint: "Reuse a past send" },
            ].map((o) => (
              <button
                key={o.key}
                type="button"
                onClick={() => (o.key === "scratch" ? startFresh() : setSource(o.key))}
                className={`text-left rounded-lg border p-3 transition-colors ${source === o.key ? "border-accent bg-accent/10" : "border-border hover:border-accent/40"}`}
              >
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <o.icon className="h-4 w-4 text-accent" /> {o.label}
                </span>
                <span className="block text-xs text-muted-foreground mt-1">{o.hint}</span>
              </button>
            ))}
          </div>

          {source === "template" && (
            <TemplateGallery selectedId={starterId} onSelect={applyStarter} />
          )}

          {source === "template" && starterId === "roots-roundtables" && (
            <RootsAbLaunch onCreated={onCreated} />
          )}

          {source === "template" && starterId === "brett-be-larger-than" && (
            <BrettAbLaunch onCreated={onCreated} />
          )}

          {source === "template" && starterId === "nathan-henry-bankable" && (
            <NathanAbLaunch onCreated={onCreated} />
          )}

          {source === "template" && starterId === "podcast-live-invite" && (
            <PodcastInviteAbLaunch onCreated={onCreated} />
          )}

          {source === "clone" && (
            <div>
              <Label className="text-xs">Choose a past campaign</Label>
              <Select value={cloneId} onValueChange={applyClone} disabled={loadingPast}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder={loadingPast ? "Loading campaigns…" : "Pick a campaign to copy"} />
                </SelectTrigger>
                <SelectContent>
                  {past.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name} · {new Date(c.created_at).toLocaleDateString()}
                    </SelectItem>
                  ))}
                  {!loadingPast && past.length === 0 && (
                    <SelectItem value="__none" disabled>No past campaigns yet</SelectItem>
                  )}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">Copies the subject, HTML, brand, and audience tags. The original is untouched.</p>
            </div>
          )}
        </section>

        {/* Step 1 */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">

            <Badge variant="outline" className="rounded-full">2</Badge>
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
            <Badge variant="outline" className="rounded-full">3</Badge>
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
              <Badge variant="outline" className="rounded-full">4</Badge>
              <h3 className="font-semibold text-sm">Your copy</h3>
            </div>
            <div className="flex gap-1">
              <Button size="sm" variant={mode === "text" ? "default" : "outline"} onClick={() => setMode("text")}>
                <Wand2 className="h-3.5 w-3.5 mr-1" /> Paste text
              </Button>
              <Button size="sm" variant={mode === "html" ? "default" : "outline"} onClick={() => setMode("html")}>HTML</Button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-muted/30 p-2">
            <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
              <Braces className="h-3.5 w-3.5 text-accent" /> Insert contact variable:
            </span>
            {MERGE_TAGS.map((t) => (
              <button
                key={t.token}
                type="button"
                onClick={() => insertMergeTag(t.token)}
                title={`${t.label} — falls back to "${t.fallback}"`}
                className="text-xs px-2 py-1 rounded-md border border-border bg-background font-mono hover:border-accent hover:text-accent transition-colors"
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="relative">
            <Textarea
              ref={bodyRef}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={mode === "html" ? 12 : 9}
              className={(mode === "html" ? "font-mono text-xs" : "text-sm") + (mode === "html" ? "" : " pr-12")}
              placeholder={mode === "html" ? "<div>…</div>" : "Paste the plain email here, or tap the mic and speak it. Blank lines become paragraphs and we wrap it in your branded layout.\n\nClick a variable above to personalize, for example {{first_name}}."}
            />
            {mode !== "html" && (
              <DictationMicButton
                className="absolute right-2 top-2"
                onText={(t) => setBody((b) => (b ? `${b}\n\n${t}` : t))}
                mergeText={(current, dictated) => (current ? `${current}\n\n${dictated}` : dictated)}
                getCurrentText={() => body}
                onReplace={(t) => setBody(t)}
              />
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            Variables fill in per contact when the email sends. If a contact is missing the value we use a friendly fallback, so {"{{first_name}}"} becomes "there".
          </p>

        </section>

        {/* Step 5: delivery */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="rounded-full">5</Badge>
            <h3 className="font-semibold text-sm">When it goes out</h3>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            {[
              { key: "draft" as const, label: "Save as draft", icon: FileText, hint: "Send later by hand" },
              { key: "schedule" as const, label: "Schedule it", icon: CalendarClock, hint: "Pick date and time" },
              { key: "now" as const, label: "Send immediately", icon: Send, hint: "Goes out on save" },
            ].map((o) => (
              <button
                key={o.key}
                type="button"
                onClick={() => setDelivery(o.key)}
                className={`text-left rounded-lg border p-3 transition-colors ${delivery === o.key ? "border-accent bg-accent/10" : "border-border hover:border-accent/40"}`}
              >
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <o.icon className="h-4 w-4 text-accent" /> {o.label}
                </span>
                <span className="block text-xs text-muted-foreground mt-1">{o.hint}</span>
              </button>
            ))}
          </div>

          {delivery === "schedule" && (
            <div className="grid gap-3 md:grid-cols-3">
              <div>
                <Label className="text-xs">Send date</Label>
                <Input type="date" value={sendDate} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setSendDate(e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label className="text-xs">Send time</Label>
                <Input type="time" value={sendTime} onChange={(e) => setSendTime(e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label className="text-xs">Timezone</Label>
                <Select value={timezone} onValueChange={setTimezone}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {TIMEZONES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          {delivery === "schedule" && scheduledAt && (
            <p className="text-xs text-muted-foreground">
              Queued for {scheduledAt.toLocaleString("en-US", { timeZone: timezone, dateStyle: "full", timeStyle: "short" })} in the timezone you picked. The scheduler releases it automatically.
            </p>
          )}
          {delivery === "now" && (
            <p className="text-xs text-amber-600 dark:text-amber-400">
              This sends to everyone matching your audience tags as soon as you save. There is no undo.
            </p>
          )}
        </section>

        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={save} disabled={saving || !ready}>
            {saving ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Rocket className="h-4 w-4 mr-1" />}
            {delivery === "now" ? "Save and send now" : delivery === "schedule" ? "Schedule campaign" : "Save as draft"}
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

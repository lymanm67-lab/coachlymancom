import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Loader2, Copy, Check, Sparkles, AlertTriangle, Megaphone, Image as ImageIcon, RefreshCw, FileText, Clock, Target, Youtube } from "lucide-react";
import { toast } from "sonner";

type Brief = {
  summary: string;
  core_claim: string;
  audience_pulse: string;
  weakness: string;
  why_respond: string;
  why_you: string;
  silence_risk: string;
  urgency: string;
  script: { hook: string; bridge: string; point_1: string; point_2: string; point_3: string; receipts: string[]; cta: string };
  length_recommendation: string;
  hooks: string[];
  titles: string[];
  thumbnail_concepts: { headline: string; visual: string }[];
  pinned_comment: string;
  avoid: { words: string[]; tone_traps: string[]; legal_risks: string[]; naming_rules: string; format_mistakes: string[] };
  amplification: { post_time: string; repurpose_plan: string[]; hashtags: string[]; comment_hijack_targets: string[] };
  chapters?: { timestamp: string; title: string }[];
  youtube_description?: string;
  tags?: string[];
};

type BrandMode = "sacred_greeks" | "dodd" | "coaching";

interface Props {
  open: boolean;
  onClose: () => void;
  videoId: string;
  videoTitle: string;
  channel: string;
  profile: string;
}

const CopyBtn = ({ text, label = "Copy" }: { text: string; label?: string }) => {
  const [copied, setCopied] = useState(false);
  return (
    <Button size="sm" variant="ghost" onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
      {copied ? <Check className="w-3 h-3 mr-1" /> : <Copy className="w-3 h-3 mr-1" />}
      {copied ? "Copied" : label}
    </Button>
  );
};

const Section = ({ title, children, action }: any) => (
  <Card className="p-4 bg-card/60 border-border">
    <div className="flex items-center justify-between mb-2">
      <h4 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">{title}</h4>
      {action}
    </div>
    {children}
  </Card>
);

export default function ResponseBriefDialog({ open, onClose, videoId, videoTitle, channel, profile }: Props) {
  const [loading, setLoading] = useState(false);
  const [brief, setBrief] = useState<Brief | null>(null);
  const [autoFormatDesc, setAutoFormatDesc] = useState(true);

  const formatDescription = (raw: string): string => {
    let s = raw.replace(/\r\n/g, "\n").replace(/[ \t]+\n/g, "\n");
    // Collapse 3+ blank lines to a single blank line
    s = s.replace(/\n{3,}/g, "\n\n");
    // Trim trailing spaces on each line
    s = s.split("\n").map((l) => l.replace(/[ \t]+$/g, "")).join("\n");
    // Ensure blank line before known section headers
    s = s.replace(/\n(⏱[^\n]*|CHAPTERS[^\n]*|LINKS?[^\n]*|🔗[^\n]*|FOLLOW[^\n]*|SUBSCRIBE[^\n]*|#[A-Za-z0-9_]+)/g, (m, p1, offset, full) => {
      const before = full.slice(0, offset);
      return before.endsWith("\n\n") ? `\n${p1}` : `\n\n${p1}`;
    });
    // Normalize chapter rows: "MM:SS  Title" -> single space, line per chapter
    s = s.replace(/^(\d{1,2}:\d{2}(?::\d{2})?)\s+(.+)$/gm, "$1 $2");
    // Collapse multiple spaces (not at start of line) to single
    s = s.split("\n").map((l) => l.replace(/(\S) {2,}/g, "$1 ")).join("\n");
    return s.trim() + "\n";
  };

  const displayedDescription = brief?.youtube_description
    ? (autoFormatDesc ? formatDescription(brief.youtube_description) : brief.youtube_description)
    : "";

  // Thumbnail engine state
  const [brand, setBrand] = useState<BrandMode>(profile === "dodd" ? "dodd" : profile === "sacred_greeks" ? "sacred_greeks" : "coaching");
  const [thumbHook, setThumbHook] = useState("");
  const [thumbContext, setThumbContext] = useState("");
  const [subjectType, setSubjectType] = useState("Black man");
  const [previewPrompt, setPreviewPrompt] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [thumbStep, setThumbStep] = useState<"setup" | "review" | "done">("setup");
  const [thumbLoading, setThumbLoading] = useState(false);

  useEffect(() => {
    if (open && videoId) loadBrief(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, videoId]);

  const loadBrief = async (force: boolean) => {
    setLoading(true);
    setBrief(null);
    try {
      const { data, error } = await supabase.functions.invoke("youtube-response-brief", {
        body: { video_id: videoId, profile, force_refresh: force, video_meta: { title: videoTitle, channel } },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setBrief(data.brief);
      if (data.thumbnail_url) setThumbnailUrl(data.thumbnail_url);
      // Pre-fill thumbnail engine with first concept
      if (data.brief?.thumbnail_concepts?.[0]) {
        setThumbHook(data.brief.thumbnail_concepts[0].headline);
        setThumbContext(data.brief.thumbnail_concepts[0].visual);
      }
      if (data.cached) toast.info("Loaded cached brief");
      else toast.success("Brief generated");
    } catch (e: any) {
      const msg = e?.message || "Failed";
      if (msg.includes("RATE_LIMIT")) toast.error("AI rate limit. Try again in a moment.");
      else if (msg.includes("PAYMENT_REQUIRED")) toast.error("Add AI credits in Workspace Settings → Usage.");
      else toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const previewThumbnail = async () => {
    if (!thumbHook.trim()) { toast.error("Hook required (2-5 words)"); return; }
    if (thumbHook.split(/\s+/).length > 5) { toast.error("Hook must be 5 words or less"); return; }
    setThumbLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("youtube-thumbnail-generate", {
        body: { mode: "preview", brand, video_title: videoTitle, context: thumbContext, hook: thumbHook, subject_type: subjectType },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setPreviewPrompt(data.rewritten_prompt);
      setThumbStep("review");
    } catch (e: any) {
      toast.error(e.message || "Preview failed");
    } finally {
      setThumbLoading(false);
    }
  };

  const generateThumbnail = async () => {
    setThumbLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("youtube-thumbnail-generate", {
        body: { mode: "generate", brand, hook: thumbHook, subject_type: subjectType, custom_prompt: previewPrompt, video_id: videoId },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setThumbnailUrl(data.thumbnail_url);
      setThumbStep("done");
      toast.success("Thumbnail generated");
    } catch (e: any) {
      const msg = e.message || "Generation failed";
      if (msg.includes("RATE_LIMIT")) toast.error("AI rate limit. Try again shortly.");
      else if (msg.includes("PAYMENT_REQUIRED")) toast.error("Add AI credits in Workspace Settings → Usage.");
      else toast.error(msg);
    } finally {
      setThumbLoading(false);
    }
  };

  const fullScript = brief ? `HOOK (0-7s):\n${brief.script.hook}\n\nBRIDGE:\n${brief.script.bridge}\n\nPOINT 1:\n${brief.script.point_1}\n\nPOINT 2:\n${brief.script.point_2}\n\nPOINT 3:\n${brief.script.point_3}\n\nRECEIPTS:\n${brief.script.receipts.map(r => `• ${r}`).join("\n")}\n\nCTA:\n${brief.script.cta}` : "";

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-start justify-between gap-4">
            <div>
              <div className="text-base font-semibold line-clamp-2">{videoTitle}</div>
              <div className="text-xs text-muted-foreground font-normal mt-1">{channel} · Response Brief</div>
            </div>
            <Button size="sm" variant="outline" onClick={() => loadBrief(true)} disabled={loading}>
              <RefreshCw className={`w-3 h-3 mr-1 ${loading ? "animate-spin" : ""}`} /> Regenerate
            </Button>
          </DialogTitle>
        </DialogHeader>

        {loading && (
          <div className="py-20 text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3 text-primary" />
            <p className="text-sm text-muted-foreground">Building your response brief…</p>
          </div>
        )}

        {brief && (
          <Tabs defaultValue="summary" className="mt-2">
            <TabsList className="grid grid-cols-6 w-full">
              <TabsTrigger value="summary"><FileText className="w-3 h-3 mr-1" />Summary</TabsTrigger>
              <TabsTrigger value="script"><Target className="w-3 h-3 mr-1" />Script</TabsTrigger>
              <TabsTrigger value="publish"><Youtube className="w-3 h-3 mr-1" />Publish</TabsTrigger>
              <TabsTrigger value="thumbnail"><ImageIcon className="w-3 h-3 mr-1" />Thumbnail</TabsTrigger>
              <TabsTrigger value="avoid"><AlertTriangle className="w-3 h-3 mr-1" />Avoid</TabsTrigger>
              <TabsTrigger value="amplify"><Megaphone className="w-3 h-3 mr-1" />Amplify</TabsTrigger>
            </TabsList>

            {/* SUMMARY */}
            <TabsContent value="summary" className="space-y-3 mt-4">
              <div className="flex gap-2 flex-wrap">
                <Badge className="bg-red-500 text-white"><Clock className="w-3 h-3 mr-1" />{brief.urgency}</Badge>
                <Badge variant="outline">{brief.length_recommendation}</Badge>
              </div>
              <Section title="Video Summary" action={<CopyBtn text={brief.summary} />}>
                <p className="text-sm text-foreground/90">{brief.summary}</p>
              </Section>
              <Section title="Core Claim Made"><p className="text-sm">{brief.core_claim}</p></Section>
              <Section title="Audience Pulse"><p className="text-sm">{brief.audience_pulse}</p></Section>
              <Section title="Where It's Weak (Your Opening)"><p className="text-sm">{brief.weakness}</p></Section>
              <Section title="Why You Must Respond">
                <p className="text-sm mb-2"><span className="text-muted-foreground">Stakes:</span> {brief.why_respond}</p>
                <p className="text-sm mb-2"><span className="text-muted-foreground">Why your voice:</span> {brief.why_you}</p>
                <p className="text-sm"><span className="text-muted-foreground">Silence risk:</span> {brief.silence_risk}</p>
              </Section>
            </TabsContent>

            {/* SCRIPT */}
            <TabsContent value="script" className="space-y-3 mt-4">
              <Section title="Full Script (Shootable)" action={<CopyBtn text={fullScript} label="Copy All" />}>
                <div className="space-y-3 text-sm">
                  <div className="border-l-2 border-red-500 pl-3"><div className="text-xs text-red-400 font-semibold mb-1">HOOK · 0-7s</div>{brief.script.hook}</div>
                  <div className="border-l-2 border-amber-500 pl-3"><div className="text-xs text-amber-400 font-semibold mb-1">BRIDGE</div>{brief.script.bridge}</div>
                  <div className="border-l-2 border-sky-500 pl-3"><div className="text-xs text-sky-400 font-semibold mb-1">POINT 1</div>{brief.script.point_1}</div>
                  <div className="border-l-2 border-sky-500 pl-3"><div className="text-xs text-sky-400 font-semibold mb-1">POINT 2</div>{brief.script.point_2}</div>
                  <div className="border-l-2 border-sky-500 pl-3"><div className="text-xs text-sky-400 font-semibold mb-1">POINT 3</div>{brief.script.point_3}</div>
                  <div className="border-l-2 border-emerald-500 pl-3">
                    <div className="text-xs text-emerald-400 font-semibold mb-1">RECEIPTS</div>
                    <ul className="list-disc pl-4 space-y-1">{brief.script.receipts.map((r, i) => <li key={i}>{r}</li>)}</ul>
                  </div>
                  <div className="border-l-2 border-fuchsia-500 pl-3"><div className="text-xs text-fuchsia-400 font-semibold mb-1">CTA</div>{brief.script.cta}</div>
                </div>
              </Section>
              <Section title="5 Hook Variations (A/B Test)">
                <ul className="space-y-1.5">{brief.hooks.map((h, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm"><span className="text-muted-foreground shrink-0">{i+1}.</span><span className="flex-1">{h}</span><CopyBtn text={h} label="" /></li>
                ))}</ul>
              </Section>
              <Section title="Title Formulas">
                <ul className="space-y-1.5">{brief.titles.map((t, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm"><span className="text-muted-foreground shrink-0">{i+1}.</span><span className="flex-1">{t}</span><CopyBtn text={t} label="" /></li>
                ))}</ul>
              </Section>
              <Section title="Pinned Comment Draft" action={<CopyBtn text={brief.pinned_comment} />}>
                <p className="text-sm whitespace-pre-wrap">{brief.pinned_comment}</p>
              </Section>
            </TabsContent>

            {/* PUBLISH */}
            <TabsContent value="publish" className="space-y-3 mt-4">
              <Section title="Chapter Timestamps" action={brief.chapters?.length ? <CopyBtn text={brief.chapters.map(c => `${c.timestamp} ${c.title}`).join("\n")} label="Copy Chapters" /> : undefined}>
                {brief.chapters?.length ? (
                  <ul className="space-y-1 text-sm font-mono">
                    {brief.chapters.map((c, i) => (
                      <li key={i} className="flex items-center gap-2 group">
                        <span className="text-muted-foreground shrink-0 w-14">{c.timestamp}</span>
                        <span className="flex-1">{c.title}</span>
                        <div className="flex gap-0.5 opacity-60 group-hover:opacity-100 transition-opacity">
                          <CopyBtn text={c.timestamp} label="Time" />
                          <CopyBtn text={c.title} label="Title" />
                          <CopyBtn text={`${c.timestamp} ${c.title}`} label="Both" />
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : <p className="text-sm text-muted-foreground italic">Regenerate brief to produce chapters.</p>}
              </Section>
              <Section
                title="YouTube Description"
                action={brief.youtube_description ? (
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer">
                      <Switch checked={autoFormatDesc} onCheckedChange={setAutoFormatDesc} />
                      Auto-format
                    </label>
                    <CopyBtn text={displayedDescription} label="Copy Description" />
                  </div>
                ) : undefined}
              >
                {brief.youtube_description ? (
                  <Textarea readOnly value={displayedDescription} rows={14} className="text-sm font-mono" />
                ) : <p className="text-sm text-muted-foreground italic">Regenerate brief to produce description.</p>}
              </Section>
              <Section title={`SEO Tags${brief.tags?.length ? ` (${brief.tags.length})` : ""}`} action={brief.tags?.length ? <CopyBtn text={brief.tags.join(", ")} label="Copy Tags" /> : undefined}>
                {brief.tags?.length ? (
                  <div className="flex flex-wrap gap-1">
                    {brief.tags.map((t, i) => (
                      <span key={i} className="text-xs px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/30">{t}</span>
                    ))}
                  </div>
                ) : <p className="text-sm text-muted-foreground italic">Regenerate brief to produce tags.</p>}
              </Section>
            </TabsContent>

            {/* THUMBNAIL */}
            <TabsContent value="thumbnail" className="space-y-3 mt-4">
              <Section title="AI-Suggested Concepts">
                <div className="grid gap-2">
                  {brief.thumbnail_concepts.map((c, i) => (
                    <button key={i} onClick={() => { setThumbHook(c.headline); setThumbContext(c.visual); setThumbStep("setup"); }}
                      className="text-left p-3 rounded border border-border hover:border-primary bg-muted/30 transition">
                      <div className="font-semibold text-sm">"{c.headline}"</div>
                      <div className="text-xs text-muted-foreground mt-1">{c.visual}</div>
                    </button>
                  ))}
                </div>
              </Section>

              <Section title="Brand Thumbnail Engine">
                {thumbStep === "setup" && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-xs text-muted-foreground">Brand Mode</label>
                        <Select value={brand} onValueChange={(v: BrandMode) => setBrand(v)}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="sacred_greeks">Sacred Greeks (cinematic, red accents)</SelectItem>
                            <SelectItem value="dodd">DODD / FocusOS (navy + gold)</SelectItem>
                            <SelectItem value="coaching">Coach Lyman (teal/gold premium)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <label className="text-xs text-muted-foreground">Subject Type</label>
                        <Select value={subjectType} onValueChange={setSubjectType}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Black man">Black man</SelectItem>
                            <SelectItem value="White man">White man</SelectItem>
                            <SelectItem value="Black woman">Black woman</SelectItem>
                            <SelectItem value="White woman">White woman</SelectItem>
                            <SelectItem value="Iota Phi Theta member">Iota Phi Theta member</SelectItem>
                            <SelectItem value="Symbolic object scene">Symbolic object scene</SelectItem>
                            <SelectItem value="Professional office scene">Professional office scene</SelectItem>
                            <SelectItem value="Debate or tension scene">Debate / tension scene</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground">Hook Text (2-5 words MAX, never the title)</label>
                      <Input value={thumbHook} onChange={(e) => setThumbHook(e.target.value)} placeholder="e.g. The Real Reason" maxLength={40} />
                      <div className="text-[10px] text-muted-foreground mt-1">{thumbHook.split(/\s+/).filter(Boolean).length} words</div>
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground">Visual Context</label>
                      <Textarea value={thumbContext} onChange={(e) => setThumbContext(e.target.value)} placeholder="Describe the scene, mood, props, expression…" rows={2} />
                    </div>
                    <Button onClick={previewThumbnail} disabled={thumbLoading || !thumbHook.trim()} className="w-full">
                      {thumbLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
                      Step 1: Preview Prompt
                    </Button>
                  </div>
                )}

                {thumbStep === "review" && (
                  <div className="space-y-3">
                    <div className="flex gap-2 flex-wrap">
                      <Badge>Brand: {brand.replace("_", " ")}</Badge>
                      <Badge variant="outline">Hook: "{thumbHook}"</Badge>
                      <Badge variant="outline">Subject: {subjectType}</Badge>
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground">Rewritten Prompt (edit if needed)</label>
                      <Textarea value={previewPrompt} onChange={(e) => setPreviewPrompt(e.target.value)} rows={6} className="text-xs font-mono" />
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" onClick={() => setThumbStep("setup")}>← Back</Button>
                      <Button onClick={generateThumbnail} disabled={thumbLoading} className="flex-1">
                        {thumbLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <ImageIcon className="w-4 h-4 mr-2" />}
                        Step 2: Generate Final Thumbnail
                      </Button>
                    </div>
                  </div>
                )}

                {thumbStep === "done" && thumbnailUrl && (
                  <div className="space-y-3">
                    <img src={thumbnailUrl} alt="Generated thumbnail" className="w-full rounded border border-border" />
                    <div className="flex gap-2">
                      <Button variant="outline" onClick={() => setThumbStep("setup")}>New Thumbnail</Button>
                      <Button variant="outline" asChild>
                        <a href={thumbnailUrl} download target="_blank" rel="noreferrer">Download</a>
                      </Button>
                      <CopyBtn text={thumbnailUrl} label="Copy URL" />
                    </div>
                  </div>
                )}

                {thumbnailUrl && thumbStep === "setup" && (
                  <div className="mt-3 pt-3 border-t border-border">
                    <div className="text-xs text-muted-foreground mb-2">Last generated:</div>
                    <img src={thumbnailUrl} alt="" className="w-full rounded border border-border" />
                  </div>
                )}
              </Section>
            </TabsContent>

            {/* AVOID */}
            <TabsContent value="avoid" className="space-y-3 mt-4">
              <Section title="Demonetization / Shadow-Ban Words">
                <div className="flex flex-wrap gap-1">{brief.avoid.words.map((w, i) => (
                  <span key={i} className="text-xs px-2 py-0.5 rounded bg-red-500/10 text-red-300 border border-red-500/30">{w}</span>
                ))}</div>
              </Section>
              <Section title="Tone Traps">
                <ul className="list-disc pl-5 space-y-1 text-sm">{brief.avoid.tone_traps.map((t, i) => <li key={i}>{t}</li>)}</ul>
              </Section>
              <Section title="Legal / Defamation Risks">
                <ul className="list-disc pl-5 space-y-1 text-sm">{brief.avoid.legal_risks.map((t, i) => <li key={i}>{t}</li>)}</ul>
              </Section>
              <Section title="Naming Rules"><p className="text-sm">{brief.avoid.naming_rules}</p></Section>
              <Section title="Format Mistakes">
                <ul className="list-disc pl-5 space-y-1 text-sm">{brief.avoid.format_mistakes.map((t, i) => <li key={i}>{t}</li>)}</ul>
              </Section>
            </TabsContent>

            {/* AMPLIFY */}
            <TabsContent value="amplify" className="space-y-3 mt-4">
              <Section title="Best Post Time"><p className="text-sm">{brief.amplification.post_time}</p></Section>
              <Section title="Cross-Platform Repurpose Plan">
                <ul className="list-disc pl-5 space-y-1 text-sm">{brief.amplification.repurpose_plan.map((t, i) => <li key={i}>{t}</li>)}</ul>
              </Section>
              <Section title="Hashtags" action={<CopyBtn text={brief.amplification.hashtags.join(" ")} />}>
                <div className="flex flex-wrap gap-1">{brief.amplification.hashtags.map((h, i) => (
                  <span key={i} className="text-xs px-2 py-0.5 rounded bg-sky-500/10 text-sky-300 border border-sky-500/30">{h}</span>
                ))}</div>
              </Section>
              <Section title="Comment Hijack Targets">
                <ul className="list-disc pl-5 space-y-1 text-sm">{brief.amplification.comment_hijack_targets.map((t, i) => <li key={i}>{t}</li>)}</ul>
              </Section>
            </TabsContent>
          </Tabs>
        )}
      </DialogContent>
    </Dialog>
  );
}

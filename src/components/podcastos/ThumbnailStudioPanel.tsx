import { useCallback, useEffect, useState } from "react";
import { Loader2, Sparkles, Check, Flame, Save, Trash2, Wand2, Download, FlaskConical, Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";


type Variant = {
  path: string;
  url: string | null;
  score: number | null;
  reason: string;
  tips: string[];
  style: string;
};

type SavedThumb = {
  id: string;
  path: string;
  style: string | null;
  overlay_text: string | null;
  notes: string | null;
  score: number | null;
  reason: string | null;
  tips: string[];
  created_at: string;
  url?: string | null;
};

type ABTest = {
  id: string;
  label: string | null;
  variant_a_id: string | null;
  variant_b_id: string | null;
  variant_a_path: string;
  variant_b_path: string;
  a_impressions: number;
  a_clicks: number;
  b_impressions: number;
  b_clicks: number;
  winner: string | null;
  status: string;
  created_at: string;
  urlA?: string | null;
  urlB?: string | null;
};

/** YouTube safe zones: keep the hook text out of the bottom right timestamp badge and the very edges. */
const OVERLAY_MAX_CHARS = 24;
const OVERLAY_MAX_WORDS = 5;

function overlayCheck(text: string) {
  const clean = text.trim();
  const words = clean ? clean.split(/\s+/).length : 0;
  const issues: string[] = [];
  if (clean.length > OVERLAY_MAX_CHARS) issues.push(`Trim to ${OVERLAY_MAX_CHARS} characters or fewer so it reads on a phone.`);
  if (words > OVERLAY_MAX_WORDS) issues.push(`Use ${OVERLAY_MAX_WORDS} words or fewer.`);
  if (clean && clean === clean.toLowerCase() && clean.length > 8) issues.push("All lowercase reads weak at small sizes. Use caps for the key words.");
  return { clean, words, issues, safe: clean.length > 0 && issues.length === 0 };
}


/** Style library. `swatch` is a token based gradient used for the template card. */
const STYLE_LIBRARY = [
  { value: "split", label: "Split screen", hint: "Host left, guest right, diagonal light streak", swatch: "from-primary/70 to-secondary" },
  { value: "reaction", label: "Big reaction", hint: "Expressive faces, dramatic rim light", swatch: "from-destructive/70 to-primary/60" },
  { value: "conversation", label: "Studio talk", hint: "Cinematic studio, warm key light", swatch: "from-amber-500/70 to-amber-900/70" },
  { value: "bold", label: "Poster cutout", hint: "Flat color background, geometric shape", swatch: "from-teal-500/70 to-teal-900/70" },
  { value: "spotlight", label: "Hero spotlight", hint: "One giant face, hard spotlight", swatch: "from-slate-300/70 to-slate-800" },
  { value: "arrow", label: "Arrow callout", hint: "Bright arrow or circle pointing at the hook", swatch: "from-yellow-400/80 to-red-600/70" },
  { value: "navy_gold", label: "Navy and gold", hint: "Premium executive brand look", swatch: "from-blue-900 to-yellow-500/70" },
  { value: "question", label: "Question block", hint: "Color block reserved for big text", swatch: "from-emerald-500/70 to-slate-900" },
  { value: "faith", label: "Faith and light", hint: "Golden rays, uplifting mood", swatch: "from-amber-300/80 to-orange-700/70" },
  { value: "boardroom", label: "Boardroom", hint: "Blurred skyline, business authority", swatch: "from-sky-700/80 to-slate-900" },
  { value: "magazine", label: "Magazine cover", hint: "Editorial spacing, premium palette", swatch: "from-stone-300/80 to-stone-700" },
  { value: "duotone", label: "Duotone punch", hint: "Two color cutout, punchy at small size", swatch: "from-fuchsia-600/70 to-cyan-500/70" },
];

const HOST_KEY = "pos-host-photo-path";
const BUCKET = "podcastos-media";
/** Industry click through benchmark. Nothing ships below this score. */
const TARGET_SCORE = 95;
const MAX_PUSH_ROUNDS = 6;


export default function ThumbnailStudioPanel({
  projectId,
  title,
  onUse,
}: {
  projectId: string;
  title: string;
  onUse: (path: string, previewUrl: string) => void;
}) {
  const { toast } = useToast();
  const [hostPath, setHostPath] = useState<string>(() => localStorage.getItem(HOST_KEY) ?? "");
  const [hostPreview, setHostPreview] = useState<string>("");
  const [guestPath, setGuestPath] = useState<string>("");
  const [guestPreview, setGuestPreview] = useState<string>("");
  const [style, setStyle] = useState("split");
  const [overlay, setOverlay] = useState("");
  const [notes, setNotes] = useState("");
  const [count, setCount] = useState("2");
  const [busy, setBusy] = useState(false);
  const [improving, setImproving] = useState<string>("");
  const [savingPath, setSavingPath] = useState<string>("");
  const [uploading, setUploading] = useState<"host" | "guest" | null>(null);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [used, setUsed] = useState<string>("");
  const [saved, setSaved] = useState<SavedThumb[]>([]);
  const [pushing, setPushing] = useState(false);
  const [pushRound, setPushRound] = useState(0);
  const [overrideGate, setOverrideGate] = useState(false);
  const [deletingId, setDeletingId] = useState<string>("");
  const [abPick, setAbPick] = useState<string[]>([]);
  const [tests, setTests] = useState<ABTest[]>([]);
  const [testBusy, setTestBusy] = useState(false);
  const [preview, setPreview] = useState<{ url: string; label: string; path: string } | null>(null);
  const [showSafeZones, setShowSafeZones] = useState(true);





  const loadSaved = useCallback(async () => {
    const { data, error } = await supabase
      .from("pos_thumbnails")
      .select("id, path, style, overlay_text, notes, score, reason, tips, created_at")
      .eq("project_id", projectId)
      .order("created_at", { ascending: false });
    if (error) {
      toast({ title: "Could not load the saved library", description: error.message, variant: "destructive" });
      return;
    }
    if (!data) return;
    const rows = data.map((r) => ({
      ...r,
      tips: Array.isArray(r.tips) ? (r.tips as string[]) : [],
    })) as SavedThumb[];
    if (rows.length === 0) {
      setSaved([]);
      return;
    }
    const signed = await supabase.storage
      .from(BUCKET)
      .createSignedUrls(rows.map((r) => r.path), 60 * 60 * 6);
    setSaved(rows.map((r, i) => ({ ...r, url: signed.data?.[i]?.signedUrl ?? null })));
  }, [projectId, toast]);


  const loadTests = useCallback(async () => {
    const { data, error } = await supabase
      .from("pos_thumbnail_tests")
      .select(
        "id, label, variant_a_id, variant_b_id, variant_a_path, variant_b_path, a_impressions, a_clicks, b_impressions, b_clicks, winner, status, created_at",
      )
      .eq("project_id", projectId)
      .order("created_at", { ascending: false });
    if (error || !data) return;
    const rows = data as ABTest[];
    if (rows.length === 0) {
      setTests([]);
      return;
    }
    const paths = rows.flatMap((t) => [t.variant_a_path, t.variant_b_path]);
    const signed = await supabase.storage.from(BUCKET).createSignedUrls(paths, 60 * 60 * 6);
    setTests(
      rows.map((t, i) => ({
        ...t,
        urlA: signed.data?.[i * 2]?.signedUrl ?? null,
        urlB: signed.data?.[i * 2 + 1]?.signedUrl ?? null,
      })),
    );
  }, [projectId]);

  useEffect(() => {
    void loadSaved();
    void loadTests();
  }, [loadSaved, loadTests]);

  /** Save any thumbnail straight to the computer. */
  const downloadThumb = async (url: string | null | undefined, filename: string) => {
    if (!url) {
      toast({ title: "No file to download", variant: "destructive" });
      return;
    }
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error("Could not fetch the image");
      const blob = await res.blob();
      const href = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = href;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(href);
    } catch (e) {
      toast({
        title: "Download failed",
        description: e instanceof Error ? e.message : "Something went wrong",
        variant: "destructive",
      });
    }
  };

  const safeName = (extra: string) =>
    `${(title || "episode").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50)}-${extra}.jpg`;

  const toggleAbPick = (id: string) => {
    setAbPick((prev) => {
      if (prev.includes(id)) return prev.filter((p) => p !== id);
      if (prev.length >= 2) {
        toast({ title: "Two variants max", description: "Unpick one before adding another." });
        return prev;
      }
      return [...prev, id];
    });
  };

  const createTest = async () => {
    if (abPick.length !== 2) return;
    setTestBusy(true);
    try {
      const { data: session } = await supabase.auth.getSession();
      const userId = session.session?.user?.id;
      if (!userId) throw new Error("You must be signed in to start a test.");
      const a = saved.find((s) => s.id === abPick[0]);
      const b = saved.find((s) => s.id === abPick[1]);
      if (!a || !b) throw new Error("Pick two saved thumbnails first.");
      const { error } = await supabase.from("pos_thumbnail_tests").insert({
        user_id: userId,
        project_id: projectId,
        label: title ? `${title} thumbnail test` : "Thumbnail test",
        variant_a_id: a.id,
        variant_b_id: b.id,
        variant_a_path: a.path,
        variant_b_path: b.path,
        a_started_at: new Date().toISOString(),
      });
      if (error) throw error;
      setAbPick([]);
      await loadTests();
      toast({
        title: "A/B test created",
        description: "Publish variant A first, then swap to B after a few days and log the numbers here.",
      });
    } catch (e) {
      toast({
        title: "Could not create the test",
        description: e instanceof Error ? e.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setTestBusy(false);
    }
  };

  const updateTest = async (id: string, patch: Partial<ABTest>) => {
    setTests((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    const { error } = await supabase.from("pos_thumbnail_tests").update(patch).eq("id", id);
    if (error) toast({ title: "Could not save the numbers", description: error.message, variant: "destructive" });
  };

  const deleteTest = async (id: string) => {
    const { error } = await supabase.from("pos_thumbnail_tests").delete().eq("id", id);
    if (error) {
      toast({ title: "Could not delete the test", description: error.message, variant: "destructive" });
      return;
    }
    setTests((prev) => prev.filter((t) => t.id !== id));
  };

  const ctr = (clicks: number, impressions: number) =>
    impressions > 0 ? `${((clicks / impressions) * 100).toFixed(2)}%` : "n/a";

  const exportTestPack = async (t: ABTest) => {
    await downloadThumb(t.urlA, safeName("variant-a"));
    await downloadThumb(t.urlB, safeName("variant-b"));
    const rows = [
      "variant,impressions,clicks,ctr",
      `A,${t.a_impressions},${t.a_clicks},${ctr(t.a_clicks, t.a_impressions)}`,
      `B,${t.b_impressions},${t.b_clicks},${ctr(t.b_clicks, t.b_impressions)}`,
    ].join("\n");
    const blob = new Blob([rows], { type: "text/csv" });
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = safeName("ab-results").replace(".jpg", ".csv");
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(href);
  };



  const uploadRef = async (file: File, kind: "host" | "guest") => {
    setUploading(kind);
    try {
      const { data: session } = await supabase.auth.getSession();
      const userId = session.session?.user?.id;
      if (!userId) throw new Error("You must be signed in to upload a photo.");
      const ext = file.name.split(".").pop()?.toLowerCase() || "png";
      const path = `${userId}/thumb-refs/${projectId}-${kind}-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
        contentType: file.type || "image/png",
        upsert: true,
      });
      if (error) throw error;
      if (kind === "host") {
        setHostPath(path);
        setHostPreview(URL.createObjectURL(file));
        localStorage.setItem(HOST_KEY, path);
      } else {
        setGuestPath(path);
        setGuestPreview(URL.createObjectURL(file));
      }
    } catch (e) {
      toast({
        title: "Photo upload failed",
        description: e instanceof Error ? e.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setUploading(null);
    }
  };

  type RunOpts = {
    runs?: number;
    styleKey?: string;
    overlayText?: string;
    fixTips?: string[];
    fixReason?: string;
  };

  const runGeneration = async (opts: RunOpts = {}) => {
    const runs = opts.runs ?? (Number(count) || 1);
    const results = await Promise.all(
      Array.from({ length: runs }).map(() =>
        supabase.functions.invoke("podcastos-thumbnail", {
          body: {
            project_id: projectId,
            title,
            host_path: hostPath,
            guest_path: guestPath || undefined,
            style: opts.styleKey ?? style,
            overlay_text: (opts.overlayText ?? overlay).trim() || undefined,
            notes: notes.trim() || undefined,
            fix_tips: opts.fixTips?.length ? opts.fixTips : undefined,
            fix_reason: opts.fixReason || undefined,
          },
        }),
      ),
    );

    const good: Variant[] = [];
    let firstError = "";
    for (const r of results) {
      const payload = r.data as (Variant & { error?: string }) | null;
      if (r.error || payload?.error) {
        firstError = payload?.error || r.error?.message || "Thumbnail generation failed";
        continue;
      }
      if (payload?.path) good.push(payload);
    }
    if (!good.length) throw new Error(firstError || "No thumbnails were generated");
    setVariants((prev) =>
      [...good, ...prev].sort((a, b) => (b.score ?? 0) - (a.score ?? 0)).slice(0, 12),
    );
    const best = [...good].sort((a, b) => (b.score ?? 0) - (a.score ?? 0))[0];
    return { firstError, best };
  };


  const generate = async () => {
    if (!hostPath) {
      toast({
        title: "Add your photo first",
        description: "Upload a clear headshot of yourself, and the guest photo when you have one.",
        variant: "destructive",
      });
      return;
    }
    setBusy(true);
    try {
      const { firstError, best } = await runGeneration();
      if (firstError) toast({ title: "Some variants failed", description: firstError });
      else if ((best?.score ?? 0) >= TARGET_SCORE)
        toast({ title: `Score ${best?.score} hits the bar`, description: "This one is cleared to publish." });
      else
        toast({
          title: "Thumbnails ready",
          description: `Best score ${best?.score ?? "n/a"}. Run "Push to ${TARGET_SCORE}" to close the gap.`,
        });
    } catch (e) {
      toast({
        title: "Thumbnail generation failed",
        description: e instanceof Error ? e.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  const overlayFor = (v: Variant) => {
    const wantsText = [v.reason, ...v.tips].join(" ").toLowerCase().includes("text");
    const fallbackOverlay = title.split(/[:.?!]/)[0].trim().slice(0, 28).toUpperCase();
    return overlay.trim() || (wantsText ? fallbackOverlay : "");
  };

  /** Regenerates one variant with its own score feedback and tips applied. */
  const improve = async (v: Variant) => {
    setImproving(v.path);
    try {
      await runGeneration({
        runs: 1,
        styleKey: v.style,
        overlayText: overlayFor(v),
        fixTips: v.tips,
        fixReason: v.reason,
      });
      toast({ title: "Improved version ready", description: "Compare the new viral score at the top." });
    } catch (e) {
      toast({
        title: "Could not improve this thumbnail",
        description: e instanceof Error ? e.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setImproving("");
    }
  };

  /** Loops the score feedback back into new renders until the 95 bar is met. */
  const pushToTarget = async () => {
    const start = [...variants].sort((a, b) => (b.score ?? 0) - (a.score ?? 0))[0];
    if (!start) {
      toast({ title: "Generate a thumbnail first", description: "Then I can push it up to the bar." });
      return;
    }
    setPushing(true);
    let current = start;
    try {
      for (let round = 1; round <= MAX_PUSH_ROUNDS; round++) {
        if ((current.score ?? 0) >= TARGET_SCORE) break;
        setPushRound(round);
        const { best } = await runGeneration({
          runs: 1,
          styleKey: current.style,
          overlayText: overlayFor(current),
          fixTips: current.tips,
          fixReason: current.reason,
        });
        if (!best) break;
        if ((best.score ?? 0) >= (current.score ?? 0)) current = best;
      }
      if ((current.score ?? 0) >= TARGET_SCORE) {
        toast({
          title: `Cleared at ${current.score}`,
          description: "Save it and use it for YouTube.",
        });
      } else {
        toast({
          title: `Stopped at ${current.score ?? "n/a"}`,
          description: `Still under ${TARGET_SCORE}. Try a different style template or a sharper hook text, then push again.`,
        });
      }
    } catch (e) {
      toast({
        title: "Push stopped early",
        description: e instanceof Error ? e.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setPushing(false);
      setPushRound(0);
    }
  };


  const saveThumb = async (v: Variant) => {
    setSavingPath(v.path);
    try {
      const { data: session } = await supabase.auth.getSession();
      const userId = session.session?.user?.id;
      if (!userId) throw new Error("You must be signed in to save a thumbnail.");
      const { error } = await supabase.from("pos_thumbnails").insert({
        user_id: userId,
        project_id: projectId,
        path: v.path,
        style: v.style,
        overlay_text: overlay.trim() || null,
        notes: notes.trim() || null,
        score: v.score,
        reason: v.reason || null,
        tips: v.tips,
      });
      if (error) throw error;
      await loadSaved();
      toast({ title: "Thumbnail saved", description: "It stays in your saved library for this episode." });
    } catch (e) {
      toast({
        title: "Save failed",
        description: e instanceof Error ? e.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setSavingPath("");
    }
  };

  const removeSaved = async (id: string, path: string) => {
    setDeletingId(id);
    try {
      const { error } = await supabase.from("pos_thumbnails").delete().eq("id", id);
      if (error) throw error;
      await supabase.storage.from(BUCKET).remove([path]);
      setSaved((prev) => prev.filter((s) => s.id !== id));
      if (used === path) setUsed("");
      toast({ title: "Thumbnail deleted" });
    } catch (e) {
      toast({
        title: "Could not delete it",
        description: e instanceof Error ? e.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setDeletingId("");
    }
  };

  const discardVariant = (path: string) => {
    setVariants((prev) => prev.filter((v) => v.path !== path));
    void supabase.storage.from(BUCKET).remove([path]);
    if (used === path) setUsed("");
  };


  const scoreTone = (score: number | null) => {
    if (score === null) return "bg-muted text-muted-foreground";
    if (score >= TARGET_SCORE) return "bg-primary text-primary-foreground";
    if (score >= 80) return "bg-secondary text-secondary-foreground";
    if (score >= 60) return "bg-muted text-muted-foreground";
    return "bg-destructive/15 text-destructive";
  };

  const bestScore = variants.reduce((m, v) => Math.max(m, v.score ?? 0), 0);
  const cleared = bestScore >= TARGET_SCORE;


  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="h-4 w-4 text-primary" />
          AI thumbnail studio
        </CardTitle>
        <CardDescription>
          Blend your headshot with the guest photo into a clickable 16 by 9 thumbnail, compare viral scores, then save
          the winners.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label>Your photo (host)</Label>
            <Input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploading !== null}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void uploadRef(f, "host");
              }}
            />
            <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
              {uploading === "host" && <Loader2 className="h-3 w-3 animate-spin" />}
              {hostPreview ? (
                <img src={hostPreview} alt="Host reference photo" className="h-14 w-14 rounded object-cover" />
              ) : hostPath ? (
                <span>Saved photo on file. Upload a new one to replace it.</span>
              ) : (
                <span>Front facing headshot works best.</span>
              )}
            </div>
          </div>
          <div>
            <Label>Guest photo (optional)</Label>
            <Input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploading !== null}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void uploadRef(f, "guest");
              }}
            />
            <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
              {uploading === "guest" && <Loader2 className="h-3 w-3 animate-spin" />}
              {guestPreview ? (
                <img src={guestPreview} alt="Guest reference photo" className="h-14 w-14 rounded object-cover" />
              ) : (
                <span>Leave empty for a solo episode.</span>
              )}
            </div>
          </div>
        </div>

        <div>
          <Label>Style library</Label>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {STYLE_LIBRARY.map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => setStyle(s.value)}
                className={cn(
                  "rounded-lg border p-2 text-left transition-colors",
                  style === s.value ? "border-primary ring-2 ring-primary/40" : "hover:border-primary/40",
                )}
              >
                <div className={cn("mb-2 aspect-video w-full rounded bg-gradient-to-br", s.swatch)} />
                <p className="text-xs font-semibold leading-tight">{s.label}</p>
                <p className="mt-0.5 text-[11px] leading-tight text-muted-foreground">{s.hint}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label>Overlay text (optional)</Label>
            <Input
              value={overlay}
              onChange={(e) => setOverlay(e.target.value)}
              placeholder="I CANT TO I WILL"
              maxLength={40}
            />
          </div>
          <div>
            <Label>Variants</Label>
            <Select value={count} onValueChange={setCount}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 variant</SelectItem>
                <SelectItem value="2">2 variants</SelectItem>
                <SelectItem value="3">3 variants</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label>Art direction notes (optional)</Label>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            placeholder="Navy and gold color scheme, city skyline behind us"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={generate} disabled={busy || pushing || uploading !== null}>
            {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
            {busy ? "Generating thumbnails" : "Generate thumbnails"}
          </Button>
          {variants.length > 0 && !cleared && (
            <Button variant="outline" onClick={() => void pushToTarget()} disabled={busy || pushing}>
              {pushing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
              {pushing ? `Pushing, round ${pushRound} of ${MAX_PUSH_ROUNDS}` : `Push to ${TARGET_SCORE}`}
            </Button>
          )}
        </div>
        {(busy || pushing) && (
          <p className="text-xs text-muted-foreground">
            Image generation takes up to a minute per variant. Keep this tab open.
          </p>
        )}

        {variants.length > 0 && (
          <div
            className={cn(
              "rounded-lg border p-3 text-sm",
              cleared ? "border-primary/40 bg-primary/5" : "border-destructive/40 bg-destructive/5",
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-medium">
                Publish gate: best score {bestScore || "n/a"} of {TARGET_SCORE}
              </span>
              <Badge className={scoreTone(bestScore || null)}>
                {cleared ? "Cleared to publish" : "Below the bar"}
              </Badge>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded bg-muted">
              <div
                className={cn("h-full rounded", cleared ? "bg-primary" : "bg-destructive")}
                style={{ width: `${Math.min(100, (bestScore / TARGET_SCORE) * 100)}%` }}
              />
            </div>
            {!cleared && (
              <p className="mt-2 text-xs text-muted-foreground">
                Industry best practice for click through: one dominant face, readable 3 to 5 word hook, high contrast,
                and a clear curiosity gap. Keep pushing until a variant scores {TARGET_SCORE} or higher.
              </p>
            )}
          </div>
        )}


        {variants.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            {variants.map((v) => (
              <div key={v.path} className="space-y-2 rounded-lg border p-3">
                {v.url && (
                  <img
                    src={v.url}
                    alt={`AI generated podcast thumbnail, ${v.style} style`}
                    className="aspect-video w-full rounded object-cover"
                  />
                )}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge className={scoreTone(v.score)}>
                    <Flame className="mr-1 h-3 w-3" />
                    Viral score {v.score ?? "n/a"}
                  </Badge>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" disabled={savingPath === v.path} onClick={() => void saveThumb(v)}>
                      {savingPath === v.path ? (
                        <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                      ) : (
                        <Save className="mr-1 h-3 w-3" />
                      )}
                      Save
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={improving === v.path || busy}
                      onClick={() => void improve(v)}
                    >
                      {improving === v.path ? (
                        <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                      ) : (
                        <Wand2 className="mr-1 h-3 w-3" />
                      )}
                      Apply tips and regenerate
                    </Button>
                    <Button
                      size="sm"
                      variant={used === v.path ? "secondary" : "default"}
                      onClick={() => {
                        if ((v.score ?? 0) < TARGET_SCORE && !overrideGate) {
                          setOverrideGate(true);
                          toast({
                            title: `Score ${v.score ?? "n/a"} is under ${TARGET_SCORE}`,
                            description: `Push it to ${TARGET_SCORE} first, or click again to use it anyway.`,
                            variant: "destructive",
                          });
                          return;
                        }
                        onUse(v.path, v.url ?? "");
                        setUsed(v.path);
                        toast({ title: "Thumbnail selected", description: "It will be set on the YouTube upload." });
                      }}
                    >
                      {used === v.path ? <Check className="mr-1 h-3 w-3" /> : null}
                      {used === v.path
                        ? "In use"
                        : (v.score ?? 0) < TARGET_SCORE && overrideGate
                          ? "Use anyway"
                          : "Use for YouTube"}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => discardVariant(v.path)}>
                      <Trash2 className="mr-1 h-3 w-3" />
                      Delete
                    </Button>

                  </div>
                </div>
                {v.reason && <p className="text-xs text-muted-foreground">{v.reason}</p>}
                {v.tips.length > 0 && (
                  <ul className="list-disc pl-4 text-xs text-muted-foreground">
                    {v.tips.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="space-y-2 border-t pt-4">
          <div className="flex items-center justify-between gap-2">
            <Label>Saved thumbnail library ({saved.length})</Label>
            <Button size="sm" variant="outline" onClick={() => void loadSaved()}>
              Refresh
            </Button>
          </div>
          {saved.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Nothing saved yet for this episode. Generate a thumbnail, then click Save to keep it here.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-3">
              {saved.map((s) => (
                <div key={s.id} className="space-y-2 rounded-lg border p-2">
                  {s.url ? (
                    <img
                      src={s.url}
                      alt={`Saved thumbnail, ${s.style ?? "custom"} style`}
                      className="aspect-video w-full rounded object-cover"
                    />
                  ) : (
                    <div className="flex aspect-video w-full items-center justify-center rounded bg-muted text-[11px] text-muted-foreground">
                      Preview unavailable
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-1">
                    <Badge variant="outline" className="text-[11px]">
                      {s.score ?? "n/a"} / 100
                    </Badge>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          onUse(s.path, s.url ?? "");
                          setUsed(s.path);
                          toast({ title: "Thumbnail selected", description: "It will be set on the YouTube upload." });
                        }}
                      >
                        Use
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={deletingId === s.id}
                        onClick={() => void removeSaved(s.id, s.path)}
                        aria-label="Delete saved thumbnail"
                      >
                        {deletingId === s.id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Trash2 className="h-3 w-3" />
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </CardContent>
    </Card>
  );
}

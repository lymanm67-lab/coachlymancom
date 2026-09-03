import { useCallback, useEffect, useState } from "react";
import { Loader2, Sparkles, Check, Flame, Save, Trash2, Wand2, Download, FlaskConical, Maximize2, RefreshCw, Contrast } from "lucide-react";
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
  video_id?: string | null;
  a_start?: string | null;
  a_end?: string | null;
  b_start?: string | null;
  b_end?: string | null;
  last_synced_at?: string | null;
  a_go_live_at?: string | null;
  b_go_live_at?: string | null;
  test_ends_at?: string | null;
  auto_rollover?: boolean | null;
  live_variant?: string | null;
  schedule_status?: string | null;
  rollover_applied_at?: string | null;
  urlA?: string | null;
  urlB?: string | null;
};


import {
  analyzeOverlayContrast,
  OVERLAY_ZONES,
  TEXT_COLORS,
  GOOD_CONTRAST,
  MIN_CONTRAST,
  type ContrastReport,
  type OverlayZoneKey,
  type TextColorKey,
} from "@/lib/thumbnailContrast";
import { composeOverlay } from "@/lib/thumbnailTextOverlay";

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
  const [syncing, setSyncing] = useState("");
  const [scheduling, setScheduling] = useState("");
  const [testBusy, setTestBusy] = useState(false);
  const [preview, setPreview] = useState<{ url: string; label: string; path: string } | null>(null);
  const [showSafeZones, setShowSafeZones] = useState(true);
  const [overlayZone, setOverlayZone] = useState<OverlayZoneKey>("top-left");
  const [overlayColor, setOverlayColor] = useState<TextColorKey>("white");
  const [overlayScrim, setOverlayScrim] = useState(false);
  /** Contrast report per generated variant path. */
  const [contrast, setContrast] = useState<Record<string, ContrastReport>>({});
  const [checking, setChecking] = useState("");
  const [artBusy, setArtBusy] = useState(false);
  const [artIdeas, setArtIdeas] = useState<string[]>([]);
  const [hookBusy, setHookBusy] = useState(false);
  const [hookIdeas, setHookIdeas] = useState<string[]>([]);

  /** Short hook lines that are deliberately different from the show title. */
  const suggestHooks = async (): Promise<string[]> => {
    setHookBusy(true);
    try {
      const { data, error } = await supabase.functions.invoke("podcastos-thumbnail", {
        body: { mode: "hook", project_id: projectId, title, show_title: "From I CANT to I WILL" },
      });
      const payload = data as { options?: string[]; error?: string } | null;
      if (error || payload?.error) {
        toast({
          title: "Could not write hook ideas",
          description: payload?.error ?? error?.message,
          variant: "destructive",
        });
        return [];
      }
      const options = payload?.options ?? [];
      setHookIdeas(options);
      return options;
    } finally {
      setHookBusy(false);
    }
  };

  /** Asks the AI art director for three ready to use art direction notes. */
  const suggestArtDirection = async () => {
    setArtBusy(true);
    try {
      const { data, error } = await supabase.functions.invoke("podcastos-thumbnail", {
        body: {
          mode: "art_direction",
          project_id: projectId,
          title,
          style,
          overlay_text: overlay.trim() || undefined,
          seed: notes.trim() || undefined,
        },
      });
      const payload = data as { options?: string[]; error?: string } | null;
      if (error || payload?.error) {
        toast({
          title: "Could not write art direction",
          description: payload?.error ?? error?.message,
          variant: "destructive",
        });
        return;
      }
      setArtIdeas(payload?.options ?? []);
    } finally {
      setArtBusy(false);
    }
  };





  /** Ask the server to sign paths the browser cannot sign itself (older non user prefixed files). */
  const signViaServer = useCallback(
    async (paths: string[]): Promise<Record<string, string>> => {
      if (paths.length === 0) return {};
      const { data, error } = await supabase.functions.invoke("podcastos-thumbnail", {
        body: { mode: "sign", project_id: projectId, paths },
      });
      if (error) return {};
      return (data as { urls?: Record<string, string> })?.urls ?? {};
    },
    [projectId],
  );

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
    const withUrls = rows.map((r, i) => ({ ...r, url: signed.data?.[i]?.signedUrl ?? null }));
    const missing = withUrls.filter((r) => !r.url).map((r) => r.path);
    if (missing.length > 0) {
      const map = await signViaServer(missing);
      setSaved(withUrls.map((r) => (r.url ? r : { ...r, url: map[r.path] ?? null })));
      return;
    }
    setSaved(withUrls);
  }, [projectId, toast, signViaServer]);



  const loadTests = useCallback(async () => {
    const { data, error } = await supabase
      .from("pos_thumbnail_tests")
      .select(
        "id, label, variant_a_id, variant_b_id, variant_a_path, variant_b_path, a_impressions, a_clicks, b_impressions, b_clicks, winner, status, created_at, video_id, a_start, a_end, b_start, b_end, last_synced_at, a_go_live_at, b_go_live_at, test_ends_at, auto_rollover, live_variant, schedule_status, rollover_applied_at",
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
    const map: Record<string, string> = {};
    paths.forEach((p, i) => {
      const u = signed.data?.[i]?.signedUrl;
      if (u) map[p] = u;
    });
    const missing = paths.filter((p) => !map[p]);
    if (missing.length > 0) Object.assign(map, await signViaServer(missing));
    setTests(
      rows.map((t) => ({
        ...t,
        urlA: map[t.variant_a_path] ?? null,
        urlB: map[t.variant_b_path] ?? null,
      })),
    );
  }, [projectId, signViaServer]);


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

  /** Pull impressions and clicks for each variant window straight from YouTube analytics. */
  const syncTest = async (t: ABTest) => {
    setSyncing(t.id);
    try {
      const { data, error } = await supabase.functions.invoke("podcastos-yt-analytics", {
        body: { project_id: projectId, test_id: t.id },
      });
      if (error) throw error;
      const payload = data as { error?: string; note?: string | null };
      if (payload?.error) throw new Error(payload.error);
      await loadTests();
      toast({
        title: "YouTube numbers pulled",
        description: payload?.note ?? "Impressions, clicks and the CTR leader are up to date.",
      });
    } catch (e) {
      toast({
        title: "Could not pull YouTube numbers",
        description: e instanceof Error ? e.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setSyncing("");
    }
  };

  /** Turns a stored timestamp into the value a datetime-local input expects. */
  const toLocalInput = (iso: string | null | undefined) => {
    if (!iso) return "";
    const d = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const fromLocalInput = (value: string) => (value ? new Date(value).toISOString() : null);

  /** Runs the scheduler now: pushes whichever variant is due and rolls over when the window closed. */
  const runSchedule = async (t: ABTest) => {
    setScheduling(t.id);
    try {
      const { data, error } = await supabase.functions.invoke("podcastos-ab-scheduler", {
        body: { project_id: projectId, test_id: t.id },
      });
      if (error) throw error;
      const payload = data as { error?: string; result?: string };
      if (payload?.error) throw new Error(payload.error);
      await loadTests();
      toast({ title: "Schedule checked", description: payload?.result ?? "Up to date." });
    } catch (e) {
      toast({
        title: "Could not run the schedule",
        description: e instanceof Error ? e.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setScheduling("");
    }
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
    zone?: OverlayZoneKey;
    color?: TextColorKey;
    scrim?: boolean;
  };

  /**
   * Burns the hook text onto a freshly rendered image in the browser, uploads the
   * composite and rescores it. Image models misspell and crop lettering, so the
   * words are never left to the model when overlay text is set.
   */
  const applyTextAndScore = async (v: Variant, text: string): Promise<Variant> => {
    if (!v.url || !text.trim()) return v;
    try {
      // Pick the most readable plate automatically so the text always clears contrast.
      let zone = overlayZone;
      let color = overlayColor;
      let scrim = overlayScrim;
      try {
        const report = await analyzeOverlayContrast(v.url, overlayZone, overlayColor);
        zone = report.best.key;
        color = report.best.bestColor;
        scrim = report.best.busyness > 0.26 || report.best.contrast < GOOD_CONTRAST;
        setContrast((prev) => ({ ...prev, [v.path]: report }));
      } catch {
        // Fall back to the chosen placement when the image cannot be sampled.
      }

      const { blob, url: localUrl } = await composeOverlay(v.url, { text, zone, color, scrim });
      const { data: session } = await supabase.auth.getSession();
      const userId = session.session?.user?.id;
      if (!userId) return { ...v, url: localUrl };
      const path = `${userId}/thumbnails/${projectId}-text-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
      const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, blob, {
        contentType: "image/jpeg",
        upsert: true,
      });
      if (upErr) return { ...v, url: localUrl };

      const { data } = await supabase.functions.invoke("podcastos-thumbnail", {
        body: { mode: "score", project_id: projectId, path, title, style: v.style },
      });
      const scored = data as { url?: string; score?: number; reason?: string; tips?: string[] } | null;
      return {
        ...v,
        path,
        url: scored?.url ?? localUrl,
        score: typeof scored?.score === "number" ? scored.score : v.score,
        reason: scored?.reason ?? v.reason,
        tips: scored?.tips ?? v.tips,
      };
    } catch {
      return v;
    }
  };

  const runGeneration = async (opts: RunOpts = {}) => {
    const runs = opts.runs ?? (Number(count) || 1);
    const hookText = (opts.overlayText ?? overlay).trim();
    const results = await Promise.all(
      Array.from({ length: runs }).map(() =>
        supabase.functions.invoke("podcastos-thumbnail", {
          body: {
            project_id: projectId,
            title,
            host_path: hostPath,
            guest_path: guestPath || undefined,
            style: opts.styleKey ?? style,
            overlay_text: hookText || undefined,
            // The browser draws the words, so the model only reserves a clean plate.
            text_render: hookText ? "local" : undefined,
            overlay_position: hookText ? (opts.zone ?? overlayZone) : undefined,
            overlay_color: hookText ? TEXT_COLORS[opts.color ?? overlayColor].label.toLowerCase() : undefined,
            overlay_scrim: hookText ? (opts.scrim ?? overlayScrim) : undefined,
            notes: notes.trim() || undefined,
            fix_tips: opts.fixTips?.length ? opts.fixTips : undefined,
            fix_reason: opts.fixReason || undefined,
          },
        }),
      ),
    );

    let good: Variant[] = [];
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
    if (hookText) good = await Promise.all(good.map((v) => applyTextAndScore(v, hookText)));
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
      // Auto add text: a thumbnail with no hook cannot clear the score bar, so the
      // app writes a short hook that is different from the show title.
      let hook = overlay.trim();
      if (!hook) {
        const ideas = await suggestHooks();
        hook = ideas[0] ?? "";
        if (hook) {
          setOverlay(hook);
          toast({ title: `Added hook text "${hook}"`, description: "Change it any time, or pick another idea." });
        }
      }
      const { firstError, best } = await runGeneration(hook ? { overlayText: hook } : {});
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

  /** Reads the rendered image and measures overlay readability in every safe zone. */
  const checkContrast = async (v: Variant) => {
    if (!v.url) return null;
    setChecking(v.path);
    try {
      const report = await analyzeOverlayContrast(v.url, overlayZone, overlayColor);
      setContrast((prev) => ({ ...prev, [v.path]: report }));
      return report;
    } catch (e) {
      toast({
        title: "Could not check contrast",
        description: e instanceof Error ? e.message : "Something went wrong",
        variant: "destructive",
      });
      return null;
    } finally {
      setChecking("");
    }
  };

  /** Applies the suggested zone and color, then regenerates that variant. */
  const fixContrast = async (v: Variant) => {
    const report = contrast[v.path] ?? (await checkContrast(v));
    if (!report) return;
    const zone = report.best.key;
    const color = report.best.bestColor;
    const scrim = report.best.busyness > 0.26 || report.best.contrast < GOOD_CONTRAST;
    setOverlayZone(zone);
    setOverlayColor(color);
    setOverlayScrim(scrim);
    setImproving(v.path);
    try {
      await runGeneration({
        runs: 1,
        styleKey: v.style,
        overlayText: overlayFor(v) || overlay.trim(),
        fixTips: [
          `Put the overlay text in the ${OVERLAY_ZONES[zone].label.toLowerCase()} area.`,
          `Render the text in ${TEXT_COLORS[color].label.toLowerCase()}.`,
          scrim ? "Put the text on a solid color block so it stays readable." : "Keep the background behind the text flat.",
        ],
        fixReason: report.issues.join(" ") || "Overlay text contrast was too low against the background.",
        zone,
        color,
        scrim,
      });
      toast({
        title: "Regenerated with safer text",
        description: `Text moved to ${OVERLAY_ZONES[zone].label.toLowerCase()} in ${TEXT_COLORS[color].label.toLowerCase()}.`,
      });
    } catch (e) {
      toast({
        title: "Could not regenerate",
        description: e instanceof Error ? e.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setImproving("");
    }
  };

  // Auto-check any new variant that carries overlay text so low contrast surfaces immediately.
  useEffect(() => {
    if (!overlay.trim()) return;
    const pending = variants.filter((v) => v.url && !contrast[v.path]);
    if (pending.length === 0) return;
    void (async () => {
      for (const v of pending) {
        try {
          const report = await analyzeOverlayContrast(v.url!, overlayZone, overlayColor);
          setContrast((prev) => ({ ...prev, [v.path]: report }));
        } catch {
          // A single unreadable image should not block the rest.
        }
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variants, overlay, overlayZone, overlayColor]);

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
            <div className="flex items-center justify-between gap-2">
              <Label>Hook text on the image</Label>
              <Button type="button" size="sm" variant="ghost" onClick={() => void suggestHooks()} disabled={hookBusy}>
                {hookBusy ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : <Sparkles className="mr-2 h-3.5 w-3.5" />}
                {hookBusy ? "Writing" : "Hook ideas"}
              </Button>
            </div>
            <Input
              value={overlay}
              onChange={(e) => setOverlay(e.target.value)}
              placeholder="I CANT TO I WILL"
              maxLength={40}
            />
            {hookIdeas.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {hookIdeas.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setOverlay(h)}
                    className="rounded border border-border/60 bg-muted/40 px-2 py-1 text-[11px] font-semibold hover:bg-muted"
                  >
                    {h}
                  </button>
                ))}
              </div>
            )}
            {overlay.trim() && (
              <div className="mt-1 space-y-1">
                {overlay.trim().toLowerCase() === title.trim().toLowerCase() && (
                  <p className="text-[11px] text-destructive">
                    This is the same as the episode title. Use a short different hook, for example THE 3 RS.
                  </p>
                )}
                <p className="text-[11px] text-muted-foreground">
                  The app draws these exact words on the image after it renders, so nothing is misspelled or cropped.
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {overlayCheck(overlay).clean.length}/{OVERLAY_MAX_CHARS} characters, {overlayCheck(overlay).words}/
                  {OVERLAY_MAX_WORDS} words.{" "}
                  {overlayCheck(overlay).safe ? "Safe for mobile." : "Tighten it for mobile."}
                </p>
                {overlayCheck(overlay).issues.map((i) => (
                  <p key={i} className="text-[11px] text-destructive">
                    {i}
                  </p>
                ))}
                <p className="text-[11px] text-muted-foreground">
                  Text is kept inside the safe frame, away from the bottom right duration badge.
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <Label className="text-[11px]">Text placement</Label>
                    <Select value={overlayZone} onValueChange={(v) => setOverlayZone(v as OverlayZoneKey)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {(Object.keys(OVERLAY_ZONES) as OverlayZoneKey[]).map((k) => (
                          <SelectItem key={k} value={k}>
                            {OVERLAY_ZONES[k].label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-[11px]">Text color</Label>
                    <Select value={overlayColor} onValueChange={(v) => setOverlayColor(v as TextColorKey)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {(Object.keys(TEXT_COLORS) as TextColorKey[]).map((k) => (
                          <SelectItem key={k} value={k}>
                            {TEXT_COLORS[k].label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <label className="flex items-center gap-2 text-[11px] text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={overlayScrim}
                    onChange={(e) => setOverlayScrim(e.target.checked)}
                  />
                  Put the words on a solid color block for guaranteed contrast
                </label>
              </div>
            )}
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
          <div className="flex items-center justify-between gap-2">
            <Label>Art direction notes (optional)</Label>
            <Button type="button" size="sm" variant="ghost" onClick={suggestArtDirection} disabled={artBusy}>
              {artBusy ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : <Sparkles className="mr-2 h-3.5 w-3.5" />}
              {artBusy ? "Writing" : "AI assist"}
            </Button>
          </div>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            placeholder="Navy and gold color scheme, city skyline behind us"
          />
          {artIdeas.length > 0 && (
            <div className="mt-2 space-y-2 rounded-md border border-border/60 bg-muted/30 p-2">
              <p className="text-xs text-muted-foreground">Tap an option to use it, or tap again to add it to what you wrote.</p>
              {artIdeas.map((idea, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setNotes((prev) => (prev.trim() ? `${prev.trim()} ${idea}` : idea))}
                  className="w-full rounded border border-border/50 bg-background p-2 text-left text-xs hover:bg-muted"
                >
                  {idea}
                </button>
              ))}
            </div>
          )}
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
                  <button
                    type="button"
                    className="relative block w-full"
                    onClick={() => setPreview({ url: v.url!, label: `${v.style} variant`, path: v.path })}
                    aria-label="Open larger preview"
                  >
                    <img
                      src={v.url}
                      alt={`AI generated podcast thumbnail, ${v.style} style`}
                      className="aspect-video w-full rounded object-cover"
                    />
                    <span className="absolute bottom-1 right-1 rounded bg-background/80 p-1">
                      <Maximize2 className="h-3 w-3" />
                    </span>
                  </button>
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
                      onClick={() => void downloadThumb(v.url, safeName(`variant-${v.score ?? "na"}`))}
                    >
                      <Download className="mr-1 h-3 w-3" />
                      Save to computer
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
                {/* Low contrast detection with automatic color and position suggestions. */}
                {v.url && (
                  <div className="space-y-1 rounded-md bg-muted/40 p-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={checking === v.path}
                        onClick={() => void checkContrast(v)}
                      >
                        {checking === v.path ? (
                          <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                        ) : (
                          <Contrast className="mr-1 h-3 w-3" />
                        )}
                        Check text contrast
                      </Button>
                      {contrast[v.path] && !contrast[v.path].passes && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={improving === v.path || busy}
                          onClick={() => void fixContrast(v)}
                        >
                          <Wand2 className="mr-1 h-3 w-3" />
                          Fix contrast and regenerate
                        </Button>
                      )}
                    </div>
                    {contrast[v.path] && (
                      <div className="space-y-1">
                        <p className="text-[11px]">
                          {contrast[v.path].passes ? (
                            <span className="text-primary">
                              Overlay text reads clearly here (
                              {contrast[v.path].currentContrast?.toFixed(1)} to 1 contrast).
                            </span>
                          ) : (
                            <span className="text-destructive">
                              Low contrast risk. Target {GOOD_CONTRAST} to 1, minimum {MIN_CONTRAST} to 1.
                            </span>
                          )}
                        </p>
                        {contrast[v.path].issues.map((i) => (
                          <p key={i} className="text-[11px] text-destructive">
                            {i}
                          </p>
                        ))}
                        {contrast[v.path].suggestions.map((sg) => (
                          <p key={sg} className="text-[11px] text-muted-foreground">
                            Suggestion: {sg}
                          </p>
                        ))}
                        <div className="flex flex-wrap gap-1 pt-1">
                          {contrast[v.path].zones.slice(0, 4).map((z) => (
                            <Badge key={z.key} variant="outline" className="text-[10px]">
                              {z.label}: {z.contrast.toFixed(1)}:1 ({TEXT_COLORS[z.bestColor].label.split(" ")[0]})
                            </Badge>
                          ))}
                        </div>
                        <div className="flex flex-wrap gap-2 pt-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              const r = contrast[v.path];
                              setOverlayZone(r.best.key);
                              setOverlayColor(r.best.bestColor);
                              toast({
                                title: "Suggestion applied",
                                description: `Next render puts the text in ${OVERLAY_ZONES[r.best.key].label.toLowerCase()} using ${TEXT_COLORS[r.best.bestColor].label.toLowerCase()}.`,
                              });
                            }}
                          >
                            Use suggested placement and color
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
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
                <div
                  key={s.id}
                  className={cn(
                    "space-y-2 rounded-lg border p-2",
                    abPick.includes(s.id) && "border-primary ring-2 ring-primary/40",
                  )}
                >
                  {s.url ? (
                    <button
                      type="button"
                      className="relative block w-full"
                      onClick={() => setPreview({ url: s.url!, label: s.style ?? "Saved thumbnail", path: s.path })}
                      aria-label="Open larger preview"
                    >
                      <img
                        src={s.url}
                        alt={`Saved thumbnail, ${s.style ?? "custom"} style`}
                        className="aspect-video w-full rounded object-cover"
                      />
                      <span className="absolute bottom-1 right-1 rounded bg-background/80 p-1">
                        <Maximize2 className="h-3 w-3" />
                      </span>
                    </button>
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
                        onClick={() => void downloadThumb(s.url, safeName(`saved-${s.score ?? "na"}`))}
                        aria-label="Download to my computer"
                      >
                        <Download className="h-3 w-3" />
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
                  <Button
                    size="sm"
                    variant={abPick.includes(s.id) ? "secondary" : "outline"}
                    className="w-full text-[11px]"
                    onClick={() => toggleAbPick(s.id)}
                  >
                    {abPick.includes(s.id)
                      ? `Picked ${abPick.indexOf(s.id) === 0 ? "A" : "B"}`
                      : "Pick for A/B test"}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* A/B thumbnail test workflow */}
        <div className="space-y-3 border-t pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label className="flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-primary" />
              A/B thumbnail tests
            </Label>
            <Button size="sm" disabled={abPick.length !== 2 || testBusy} onClick={() => void createTest()}>
              {testBusy ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : null}
              Start test with 2 picks
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Pick two saved thumbnails above, start a test, then download both and publish variant A. After 5 to 7 days
            swap to variant B, and log impressions and clicks from YouTube Studio so the CTR winner is obvious.
          </p>

          {tests.length === 0 ? (
            <p className="text-xs text-muted-foreground">No tests yet for this episode.</p>
          ) : (
            <div className="space-y-3">
              {tests.map((t) => {
                const aCtr = t.a_impressions > 0 ? t.a_clicks / t.a_impressions : 0;
                const bCtr = t.b_impressions > 0 ? t.b_clicks / t.b_impressions : 0;
                const lead = t.a_impressions > 0 && t.b_impressions > 0 ? (aCtr > bCtr ? "A" : bCtr > aCtr ? "B" : null) : null;
                return (
                  <div key={t.id} className="space-y-3 rounded-lg border p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-medium">{t.label ?? "Thumbnail test"}</span>
                      <div className="flex gap-1">
                        <Button size="sm" variant="outline" onClick={() => void exportTestPack(t)}>
                          <Download className="mr-1 h-3 w-3" />
                          Export A/B pack
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => void deleteTest(t.id)} aria-label="Delete test">
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>

                    {/* Automatic YouTube pull: one video, one live window per variant. */}
                    <div className="space-y-2 rounded-md bg-muted/40 p-2">
                      <div className="grid gap-2 sm:grid-cols-5">
                        <div className="sm:col-span-1">
                          <Label className="text-[11px]">YouTube video ID</Label>
                          <Input
                            value={t.video_id ?? ""}
                            placeholder="dQw4w9WgXcQ"
                            onChange={(e) => void updateTest(t.id, { video_id: e.target.value.trim() })}
                          />
                        </div>
                        <div>
                          <Label className="text-[11px]">A live from</Label>
                          <Input
                            type="date"
                            value={t.a_start ?? ""}
                            onChange={(e) => void updateTest(t.id, { a_start: e.target.value || null })}
                          />
                        </div>
                        <div>
                          <Label className="text-[11px]">A live to</Label>
                          <Input
                            type="date"
                            value={t.a_end ?? ""}
                            onChange={(e) => void updateTest(t.id, { a_end: e.target.value || null })}
                          />
                        </div>
                        <div>
                          <Label className="text-[11px]">B live from</Label>
                          <Input
                            type="date"
                            value={t.b_start ?? ""}
                            onChange={(e) => void updateTest(t.id, { b_start: e.target.value || null })}
                          />
                        </div>
                        <div>
                          <Label className="text-[11px]">B live to</Label>
                          <Input
                            type="date"
                            value={t.b_end ?? ""}
                            onChange={(e) => void updateTest(t.id, { b_end: e.target.value || null })}
                          />
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Button size="sm" disabled={syncing === t.id} onClick={() => void syncTest(t)}>
                          {syncing === t.id ? (
                            <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                          ) : (
                            <RefreshCw className="mr-1 h-3 w-3" />
                          )}
                          Pull YouTube numbers
                        </Button>
                        <span className="text-[11px] text-muted-foreground">
                          {t.last_synced_at
                            ? `Last synced ${new Date(t.last_synced_at).toLocaleString()}`
                            : "Set the video ID and the dates each variant was live, then pull."}
                        </span>
                      </div>
                    </div>

                    {/* Scheduled go live times plus automatic rollover to the winning thumbnail. */}
                    <div className="space-y-2 rounded-md border border-dashed p-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-medium">Schedule and auto rollover</span>
                        {t.live_variant ? (
                          <Badge variant="secondary" className="text-[10px]">Live now: variant {t.live_variant}</Badge>
                        ) : null}
                      </div>
                      <div className="grid gap-2 sm:grid-cols-3">
                        <div>
                          <Label className="text-[11px]">Variant A goes live</Label>
                          <Input
                            type="datetime-local"
                            value={toLocalInput(t.a_go_live_at)}
                            onChange={(e) =>
                              void updateTest(t.id, { a_go_live_at: fromLocalInput(e.target.value) })
                            }
                          />
                        </div>
                        <div>
                          <Label className="text-[11px]">Variant B goes live</Label>
                          <Input
                            type="datetime-local"
                            value={toLocalInput(t.b_go_live_at)}
                            onChange={(e) =>
                              void updateTest(t.id, { b_go_live_at: fromLocalInput(e.target.value) })
                            }
                          />
                        </div>
                        <div>
                          <Label className="text-[11px]">Test window ends</Label>
                          <Input
                            type="datetime-local"
                            value={toLocalInput(t.test_ends_at)}
                            onChange={(e) =>
                              void updateTest(t.id, { test_ends_at: fromLocalInput(e.target.value) })
                            }
                          />
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="flex items-center gap-2 text-[11px]">
                          <input
                            type="checkbox"
                            className="h-3 w-3"
                            checked={t.auto_rollover !== false}
                            onChange={(e) => void updateTest(t.id, { auto_rollover: e.target.checked })}
                          />
                          Roll over to the winner automatically when the window ends
                        </label>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={scheduling === t.id}
                          onClick={() => void runSchedule(t)}
                        >
                          {scheduling === t.id ? (
                            <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                          ) : (
                            <RefreshCw className="mr-1 h-3 w-3" />
                          )}
                          Run schedule now
                        </Button>
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        {t.schedule_status ??
                          "The scheduler checks every 15 minutes, swaps the thumbnail on YouTube at each go live time, then pulls the numbers and keeps the better performer."}
                      </p>
                      {t.rollover_applied_at ? (
                        <p className="text-[11px] text-muted-foreground">
                          Rollover applied {new Date(t.rollover_applied_at).toLocaleString()}
                        </p>
                      ) : null}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">

                      {(["A", "B"] as const).map((side) => {
                        const url = side === "A" ? t.urlA : t.urlB;
                        const path = side === "A" ? t.variant_a_path : t.variant_b_path;
                        const impressions = side === "A" ? t.a_impressions : t.b_impressions;
                        const clicks = side === "A" ? t.a_clicks : t.b_clicks;
                        return (
                          <div
                            key={side}
                            className={cn(
                              "space-y-2 rounded-lg border p-2",
                              t.winner === side && "border-primary ring-2 ring-primary/40",
                            )}
                          >
                            {url && (
                              <button
                                type="button"
                                className="block w-full"
                                onClick={() => setPreview({ url, label: `Variant ${side}`, path })}
                              >
                                <img
                                  src={url}
                                  alt={`Thumbnail test variant ${side}`}
                                  className="aspect-video w-full rounded object-cover"
                                />
                              </button>
                            )}
                            <div className="flex items-center justify-between gap-2">
                              <Badge variant="outline">Variant {side}</Badge>
                              <span className="text-xs text-muted-foreground">
                                CTR {ctr(clicks, impressions)}
                                {lead === side ? " (leading)" : ""}
                              </span>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <Label className="text-[11px]">Impressions</Label>
                                <Input
                                  type="number"
                                  min={0}
                                  value={impressions}
                                  onChange={(e) =>
                                    void updateTest(t.id, {
                                      [side === "A" ? "a_impressions" : "b_impressions"]: Number(e.target.value) || 0,
                                    } as Partial<ABTest>)
                                  }
                                />
                              </div>
                              <div>
                                <Label className="text-[11px]">Clicks</Label>
                                <Input
                                  type="number"
                                  min={0}
                                  value={clicks}
                                  onChange={(e) =>
                                    void updateTest(t.id, {
                                      [side === "A" ? "a_clicks" : "b_clicks"]: Number(e.target.value) || 0,
                                    } as Partial<ABTest>)
                                  }
                                />
                              </div>
                            </div>
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                variant="outline"
                                className="flex-1 text-[11px]"
                                onClick={() => {
                                  onUse(path, url ?? "");
                                  setUsed(path);
                                  toast({ title: `Variant ${side} selected for YouTube` });
                                }}
                              >
                                Publish {side}
                              </Button>
                              <Button
                                size="sm"
                                variant={t.winner === side ? "secondary" : "ghost"}
                                className="text-[11px]"
                                onClick={() =>
                                  void updateTest(t.id, { winner: side, status: "complete" })
                                }
                              >
                                {t.winner === side ? "Winner" : "Mark winner"}
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <Dialog open={!!preview} onOpenChange={(o) => !o && setPreview(null)}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>{preview?.label ?? "Thumbnail preview"}</DialogTitle>
            </DialogHeader>
            {preview && (
              <div className="space-y-3">
                <div className="relative">
                  <img src={preview.url} alt="Thumbnail preview" className="w-full rounded" />
                  {showSafeZones && (
                    <>
                      <div className="pointer-events-none absolute inset-[5%] rounded border-2 border-dashed border-primary/60" />
                      <div className="pointer-events-none absolute bottom-[6%] right-[4%] h-[12%] w-[18%] rounded border-2 border-dashed border-destructive/70 bg-destructive/10" />
                    </>
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Button size="sm" variant="outline" onClick={() => setShowSafeZones((v) => !v)}>
                    {showSafeZones ? "Hide safe zones" : "Show safe zones"}
                  </Button>
                  <Button size="sm" onClick={() => void downloadThumb(preview.url, safeName("thumbnail"))}>
                    <Download className="mr-1 h-3 w-3" />
                    Save to computer
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Keep faces and text inside the dashed frame. The red box is where YouTube stamps the duration badge,
                  so nothing important should sit there.
                </p>
              </div>
            )}
          </DialogContent>
        </Dialog>

      </CardContent>

    </Card>
  );
}

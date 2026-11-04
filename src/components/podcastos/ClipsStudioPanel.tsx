import { useMemo, useState } from "react";
import { Loader2, Play, Scissors, Sparkles, Video, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";

import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { chunkLine, cleanHook, CAPTION_STYLES, type CaptionStyle } from "@/lib/clipCaptions";
import { formatTime, type PosSegment, type PosSpeaker } from "@/lib/podcastos";
import {
  useCancelQueuedExports,
  useCreateExport,
  useGenerate,
  usePosContent,
  usePosExports,
  signExportUrl,
} from "@/hooks/usePodcastOS";

const ASPECTS = [
  { value: "9:16", label: "Vertical 9:16 (Reels, Shorts, TikTok)", ratio: 9 / 16 },
  { value: "4:5", label: "Portrait 4:5 (Instagram feed)", ratio: 4 / 5 },
  { value: "1:1", label: "Square 1:1", ratio: 1 },
  { value: "16:9", label: "Wide 16:9 (LinkedIn, YouTube)", ratio: 16 / 9 },
];

const PLATFORMS = [
  { value: "tiktok", label: "TikTok and Reels", defaults: ["9:16"] },
  { value: "instagram", label: "Instagram feed", defaults: ["4:5", "1:1"] },
  { value: "youtube", label: "YouTube", defaults: ["9:16", "16:9"] },
  { value: "linkedin", label: "LinkedIn", defaults: ["1:1", "16:9"] },
];

type ClipLayout = "solo" | "stacked" | "blurred";

const CLIP_LAYOUTS: { value: ClipLayout; label: string; hint: string }[] = [
  { value: "solo", label: "Solo (center crop)", hint: "One speaker fills the whole frame." },
  { value: "stacked", label: "Stacked (two speakers)", hint: "Host on top, guest on the bottom. Best for side-by-side interview videos." },
  { value: "blurred", label: "Blurred fill", hint: "The full video stays visible over a blurred background. Nothing gets cropped." },
];

const SHAPE_MEMORY_KEY = "podcastos:clip-shapes-by-platform";

/** Fastest turnaround: keep one batch small so the single worker clears it quickly. */
const BATCH_LIMIT = 4;
/** Warn above this many clip files in one batch. */
const SOFT_FILE_CAP = 10;

function readShapeMemory(): Record<string, string[]> {
  try {
    const raw = localStorage.getItem(SHAPE_MEMORY_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? (parsed as Record<string, string[]>) : {};
  } catch {
    return {};
  }
}

function shapesForPlatform(platform: string): string[] {
  const remembered = readShapeMemory()[platform];
  if (Array.isArray(remembered) && remembered.length) return remembered;
  return PLATFORMS.find((p) => p.value === platform)?.defaults ?? ["9:16"];
}

interface ClipPick {
  id: string;
  title: string;
  start: number;
  end: number;
  hook?: string;
  why?: string;
  score?: number;
  hookScore?: number;
  depthScore?: number;
  shareScore?: number;
  source: "ai" | "highlight";
}

/** Turns "MM:SS" or "HH:MM:SS" into seconds. */
function parseStamp(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const text = String(value ?? "").trim();
  if (!text) return null;
  const parts = text.split(":").map((p) => Number(p));
  if (parts.some((p) => !Number.isFinite(p))) return null;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0];
}

/** Groups highlighted lines that sit next to each other into one clip. */
function highlightClips(segments: PosSegment[]): ClipPick[] {
  const picks: ClipPick[] = [];
  let current: { start: number; end: number } | null = null;
  for (const s of segments) {
    if (s.removed || !s.highlighted) {
      if (current) {
        picks.push({ id: `h-${current.start}`, title: "Highlighted moment", start: current.start, end: current.end, source: "highlight" });
        current = null;
      }
      continue;
    }
    const start = Number(s.start_time);
    const end = Number(s.end_time);
    if (current && start - current.end < 1.5) current.end = end;
    else {
      if (current) picks.push({ id: `h-${current.start}`, title: "Highlighted moment", start: current.start, end: current.end, source: "highlight" });
      current = { start, end };
    }
  }
  if (current) picks.push({ id: `h-${current.start}`, title: "Highlighted moment", start: current.start, end: current.end, source: "highlight" });
  return picks;
}

/** Builds caption cues inside a clip window, timed from the clip start. */
function captionsFor(segments: PosSegment[], start: number, end: number) {
  const cues: { start: number; end: number; text: string }[] = [];
  for (const s of segments) {
    if (s.removed) continue;
    const segStart = Number(s.start_time);
    const segEnd = Number(s.end_time);
    if (segEnd <= start || segStart >= end) continue;
    const text = (s.edited_text ?? s.text ?? "").trim();
    if (!text) continue;
    const from = Math.max(segStart, start) - start;
    const to = Math.min(segEnd, end) - start;
    const span = Math.max(0.4, to - from);
    cues.push(...chunkLine(text, from, from + span, 4));
  }
  return cues;
}

interface Props {
  projectId: string;
  title: string;
  segments: PosSegment[];
  speakers: PosSpeaker[];
  hasVideo: boolean;
  onSeek: (seconds: number) => void;
}

export default function ClipsStudioPanel({ projectId, title, segments, hasVideo, onSeek }: Props) {
  const { data: content } = usePosContent(projectId);
  const { data: jobs } = usePosExports(projectId);
  const createExport = useCreateExport(projectId);
  const cancelQueued = useCancelQueuedExports(projectId);
  const generate = useGenerate(projectId);
  const { toast } = useToast();
  const [platform, setPlatform] = useState<string>(() => {
    try {
      return localStorage.getItem("podcastos:clip-platform") || "tiktok";
    } catch {
      return "tiktok";
    }
  });
  const [aspects, setAspects] = useState<string[]>(() => shapesForPlatform(platform));
  const [captions, setCaptions] = useState(true);
  const [captionStyle, setCaptionStyle] = useState<CaptionStyle>("bold_pop");
  const [showHook, setShowHook] = useState(true);
  const [clipLayout, setClipLayout] = useState<ClipLayout>(() => {
    try {
      return (localStorage.getItem("podcastos:clip-layout") as ClipLayout) || "solo";
    } catch {
      return "solo";
    }
  });
  const [hookEdits, setHookEdits] = useState<Record<string, string>>({});
  const [queueing, setQueueing] = useState<string | null>(null);
  const [queueProgress, setQueueProgress] = useState<{ done: number; total: number; label: string } | null>(null);
  const [opening, setOpening] = useState<string | null>(null);
  /** Queue every pick in batches of BATCH_LIMIT instead of only the first batch. */
  const [autoSplit, setAutoSplit] = useState(
    () => localStorage.getItem("podcastos:clip-auto-split") === "1",
  );

  // Remember the chosen shapes for each platform so the next session starts where we left off.
  const persistShapes = (nextPlatform: string, nextAspects: string[]) => {
    try {
      localStorage.setItem("podcastos:clip-platform", nextPlatform);
      localStorage.setItem(
        SHAPE_MEMORY_KEY,
        JSON.stringify({ ...readShapeMemory(), [nextPlatform]: nextAspects }),
      );
    } catch {
      /* storage unavailable */
    }
  };

  const selectPlatform = (value: string) => {
    const next = shapesForPlatform(value);
    setPlatform(value);
    setAspects(next);
    persistShapes(value, next);
  };

  const aiClips = useMemo<ClipPick[]>(() => {
    const raw = (content?.clips?.content?.clips ?? []) as Record<string, unknown>[];
    return raw
      .map((c, i) => {
        const start = parseStamp(c.start);
        const end = parseStamp(c.end);
        if (start === null || end === null || end <= start) return null;
        return {
          id: `ai-${i}`,
          title: String(c.title ?? `Clip ${i + 1}`),
          start,
          end,
          hook: c.hook ? String(c.hook) : undefined,
          why: c.why ? String(c.why) : undefined,
          score: Number(c.score) || undefined,
          hookScore: Number(c.hook_score) || undefined,
          depthScore: Number(c.depth_score) || undefined,
          shareScore: Number(c.share_score) || undefined,
          source: "ai" as const,
        };
      })
      .filter(Boolean) as ClipPick[];
  }, [content]);

  const picks = useMemo(() => [...aiClips, ...highlightClips(segments)], [aiClips, segments]);
  const clipJobs = (jobs ?? []).filter((j) => j.export_type === "social_clip");

  // The render worker handles one job at a time, so queue depth is the real speed limit.
  const pendingJobs = (jobs ?? []).filter((j) => j.status === "queued" || j.status === "processing");
  const shapeCount = (aspects.length ? aspects : ["9:16"]).length;

  /** Rough worker time for one clip file: roughly 0.7x the clip length plus fixed encode overhead. */
  const estimateSeconds = (clipSeconds: number) => Math.round(clipSeconds * 0.7 + 35);

  const formatEta = (seconds: number) => {
    if (seconds < 90) return `${Math.max(1, Math.round(seconds))} sec`;
    const mins = Math.round(seconds / 60);
    if (mins < 60) return `${mins} min`;
    const hours = Math.floor(mins / 60);
    return `${hours} hr ${mins % 60} min`;
  };

  const avgClipSeconds = picks.length
    ? picks.reduce((sum, c) => sum + (c.end - c.start), 0) / picks.length
    : 45;
  const batchSize = Math.min(BATCH_LIMIT, picks.length);
  const batchFiles = batchSize * shapeCount;
  const batchEta = batchFiles * estimateSeconds(avgClipSeconds);
  const backlogEta = pendingJobs.length * estimateSeconds(avgClipSeconds);
  const overBudget = batchFiles > SOFT_FILE_CAP;

  const setAndRemember = (next: string[]) => {
    setAspects(next);
    persistShapes(platform, next);
  };

  const toggleAspect = (value: string) =>
    setAndRemember(aspects.includes(value) ? aspects.filter((v) => v !== value) : [...aspects, value]);

  const allSelected = aspects.length === ASPECTS.length;
  const selectedShapes = ASPECTS.filter((a) => aspects.includes(a.value));
  const previewShapes = selectedShapes.length ? selectedShapes : [ASPECTS[0]];

  const queue = async (clip: ClipPick, track = true) => {
    const selected = aspects.length ? aspects : ["9:16"];
    setQueueing(clip.id);
    if (track) setQueueProgress({ done: 0, total: selected.length, label: clip.title });
    try {
      let last: { note?: string } | undefined;
      let index = 0;
      for (const aspect of selected) {
        last = await createExport.mutateAsync({
          export_type: "social_clip",
          format: "mp4",
          ranges: [{ start: clip.start, end: clip.end }],
          options: {
            aspect,
            clip_title: selected.length > 1 ? `${clip.title} (${aspect})` : clip.title,
            burn_captions: captions,
            caption_style: captionStyle,
            clip_layout: clipLayout,
            hook_banner: showHook ? cleanHook(hookEdits[clip.id] ?? clip.hook ?? clip.title) || null : null,
            captions: captions ? captionsFor(segments, clip.start, clip.end) : [],
            video_denoise: true,
          },
        });
        index += 1;
        if (track) setQueueProgress({ done: index, total: selected.length, label: clip.title });
      }
      toast({
        title: `Queued ${selected.length} frame shape${selected.length === 1 ? "" : "s"}`,
        description: last?.note ?? "The render worker will pick them up shortly.",
      });
    } catch (e) {
      toast({ title: "Could not queue the clip", description: (e as Error).message, variant: "destructive" });
    } finally {
      setQueueing(null);
      if (track) setTimeout(() => setQueueProgress(null), 1500);
    }
  };

  /** Queues the picks, either the first batch or every batch when auto-split is on. */
  const queueAll = async () => {
    const batch = autoSplit ? picks : picks.slice(0, BATCH_LIMIT);
    const total = batch.length * shapeCount;
    if (total > SOFT_FILE_CAP) {
      const rounds = Math.ceil(batch.length / BATCH_LIMIT);
      const ok = window.confirm(
        `This queues ${total} clip files${autoSplit ? ` in ${rounds} batches of ${BATCH_LIMIT}` : ""}, about ${formatEta(
          total * estimateSeconds(avgClipSeconds),
        )} of worker time. Fewer frame shapes finish much faster. Continue?`,
      );
      if (!ok) return;
    }
    let done = 0;
    setQueueProgress({ done: 0, total, label: `${batch.length} clips` });
    for (let i = 0; i < batch.length; i += BATCH_LIMIT) {
      for (const clip of batch.slice(i, i + BATCH_LIMIT)) {
        await queue(clip, false);
        done += shapeCount;
        setQueueProgress({ done, total, label: `${batch.length} clips` });
      }
    }
    setTimeout(() => setQueueProgress(null), 1500);
  };

  /** Clears anything still waiting, then queues the current selection again. */
  const cancelAndRequeue = async () => {
    try {
      await cancelQueued.mutateAsync({ onlyTypes: ["social_clip"] });
    } catch {
      return;
    }
    await queueAll();
  };

  const open = async (id: string, output: string) => {
    setOpening(id);
    try {
      const url = await signExportUrl(output);
      if (url) window.open(url, "_blank", "noreferrer");
      else toast({ title: "That file is no longer available", variant: "destructive" });
    } finally {
      setOpening(null);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-primary/30">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Scissors className="h-4 w-4 text-primary" /> Social clip settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2 rounded-lg border p-3">
            <Label className="text-xs font-medium">Platform</Label>
            <div className="flex flex-wrap gap-2">
              {PLATFORMS.map((p) => (
                <Button
                  key={p.value}
                  size="sm"
                  variant={platform === p.value ? "default" : "outline"}
                  className="h-8 text-xs"
                  onClick={() => selectPlatform(p.value)}
                >
                  {p.label}
                </Button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Your frame shapes are remembered for each platform.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2 rounded-lg border p-3">
              <div className="flex items-center justify-between gap-2">
                <Label className="text-xs font-medium">Frame shapes</Label>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 px-2 text-xs"
                  onClick={() => setAndRemember(allSelected ? ["9:16"] : ASPECTS.map((a) => a.value))}
                >
                  {allSelected ? "Clear" : "Select all"}
                </Button>
              </div>
              <div className="space-y-2">
                {ASPECTS.map((a) => (
                  <label key={a.value} className="flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={aspects.includes(a.value)}
                      onCheckedChange={() => toggleAspect(a.value)}
                    />
                    <span>{a.label}</span>
                  </label>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                Each selected shape renders as its own clip file.
              </p>
            </div>
            <div className="flex items-start justify-between gap-3 rounded-lg border p-3">
              <div>
                <Label htmlFor="clip-captions" className="text-sm font-medium">Burn in captions</Label>
                <p className="text-xs text-muted-foreground">Big centered subtitles taken from your edited transcript.</p>
              </div>
              <Switch id="clip-captions" checked={captions} onCheckedChange={setCaptions} />
            </div>
            {captions && (
              <div className="space-y-1 rounded-lg border p-3">
                <Label htmlFor="clip-style" className="text-sm font-medium">Caption style</Label>
                <select
                  id="clip-style"
                  className="w-full rounded-md border bg-background px-2 py-1.5 text-sm"
                  value={captionStyle}
                  onChange={(e) => setCaptionStyle(e.target.value as CaptionStyle)}
                >
                  {CAPTION_STYLES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <p className="text-xs text-muted-foreground">Bold Pop and Clean White show 2 to 4 words at a time.</p>
              </div>
            )}
            <div className="flex items-start justify-between gap-3 rounded-lg border p-3">
              <div>
                <Label htmlFor="clip-hook" className="text-sm font-medium">Show hook banner</Label>
                <p className="text-xs text-muted-foreground">The clip's hook line in a bold bar across the top.</p>
              </div>
              <Switch id="clip-hook" checked={showHook} onCheckedChange={setShowHook} />
            </div>
            <div className="space-y-1 rounded-lg border p-3">
              <Label htmlFor="clip-layout" className="text-sm font-medium">Video layout</Label>
              <select
                id="clip-layout"
                className="w-full rounded-md border bg-background px-2 py-1.5 text-sm"
                value={clipLayout}
                onChange={(e) => {
                  const next = e.target.value as ClipLayout;
                  setClipLayout(next);
                  try {
                    localStorage.setItem("podcastos:clip-layout", next);
                  } catch {
                    /* storage unavailable */
                  }
                }}
              >
                {CLIP_LAYOUTS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <p className="text-xs text-muted-foreground">
                {CLIP_LAYOUTS.find((o) => o.value === clipLayout)?.hint} Applies to vertical and square shapes.
              </p>
            </div>
          </div>

          <div className="space-y-2 rounded-lg border p-3">
            <Label className="text-xs font-medium">Live preview</Label>
            <div className="flex flex-wrap items-end gap-4">
              {previewShapes.map((shape) => (
                <div key={shape.value} className="space-y-1">
                  <div
                    className="relative flex items-end justify-center overflow-hidden rounded-md border bg-muted"
                    style={{ height: 132, width: 132 * shape.ratio }}
                  >
                    <div className="absolute inset-0 flex items-center justify-center text-[10px] text-muted-foreground">
                      {hasVideo ? "Video frame" : "Audio only"}
                    </div>
                    {showHook && (
                      <div className="absolute left-1/2 top-2 z-10 w-[85%] -translate-x-1/2 rounded bg-primary px-1 py-0.5 text-center text-[9px] font-bold leading-tight text-primary-foreground">
                        Your hook line
                      </div>
                    )}
                    {captions && (
                      <div className="relative z-10 mb-3 w-[85%] rounded bg-foreground/85 px-1 py-0.5 text-center text-[9px] font-semibold leading-tight text-background">
                        Your caption line
                      </div>
                    )}
                  </div>
                  <p className="text-center text-[11px] text-muted-foreground">{shape.value}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              {selectedShapes.length
                ? `${selectedShapes.length} file${selectedShapes.length === 1 ? "" : "s"} per clip.`
                : "No shape selected, so 9:16 will be used."}
            </p>
          </div>

          <div className={`space-y-1 rounded-lg border p-3 text-xs ${overBudget ? "border-destructive/50 bg-destructive/5" : ""}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium">Processing time</span>
              <Badge variant={overBudget ? "destructive" : "secondary"}>{batchFiles} files per batch</Badge>
            </div>
            <p className="text-muted-foreground">
              About {formatEta(estimateSeconds(avgClipSeconds))} per clip file, so roughly{" "}
              <span className="font-medium text-foreground">{formatEta(batchEta)}</span> for the top {batchSize} clips
              across {shapeCount} shape{shapeCount === 1 ? "" : "s"}.
            </p>
            <p className="text-muted-foreground">
              {pendingJobs.length
                ? `${pendingJobs.length} job${pendingJobs.length === 1 ? "" : "s"} already in the queue, about ${formatEta(backlogEta)} ahead of anything new.`
                : "The render queue is empty, so new clips start right away."}
            </p>
            {overBudget && (
              <p className="font-medium text-destructive">
                Over the {SOFT_FILE_CAP} file guideline. Pick one or two frame shapes for the fastest turnaround, then queue the rest later.
              </p>
            )}
          </div>

          {queueProgress && (
            <div className="space-y-1 rounded-lg border p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium">Queueing {queueProgress.label}</span>
                <span className="text-muted-foreground">
                  {queueProgress.done} of {queueProgress.total}
                </span>
              </div>
              <Progress value={queueProgress.total ? (queueProgress.done / queueProgress.total) * 100 : 0} />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={generate.isPending || !segments.length}
              onClick={async () => {
                try {
                  await generate.mutateAsync({ kind: "clips" });
                  toast({ title: "Clip picks ready" });
                } catch (e) {
                  toast({ title: "Could not pick clips", description: (e as Error).message, variant: "destructive" });
                }
              }}
            >
              {generate.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
              Find clip-worthy moments
            </Button>
            <Button size="sm" disabled={!picks.length || Boolean(queueing)} onClick={queueAll}>
              {autoSplit
                ? `Queue all ${picks.length} clips in batches of ${BATCH_LIMIT}`
                : `Queue top ${batchSize || 0} clips${batchFiles ? ` · ~${formatEta(batchEta)}` : ""}`}
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={!picks.length || Boolean(queueing) || cancelQueued.isPending}
              onClick={cancelAndRequeue}
            >
              {cancelQueued.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Cancel queued and requeue
            </Button>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
            <div className="space-y-1">
              <Label htmlFor="clip-auto-split" className="text-sm">Auto split batches</Label>
              <p className="text-xs text-muted-foreground">
                Queue every pick in groups of {BATCH_LIMIT} instead of stopping at the first batch, so nothing gets
                left behind.
              </p>
            </div>
            <Switch
              id="clip-auto-split"
              checked={autoSplit}
              onCheckedChange={(on) => {
                setAutoSplit(on);
                localStorage.setItem("podcastos:clip-auto-split", on ? "1" : "0");
              }}
            />
          </div>
          {!hasVideo && (
            <p className="text-xs text-muted-foreground">
              This episode has no video track, so clips render as a picture-free MP4. Upload the video track for full social clips.
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {picks.map((clip) => (
          <Card key={clip.id}>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-start gap-2 text-sm">
                <span className="flex-1">{clip.title}</span>
                {clip.score ? <Badge variant="secondary">{clip.score}</Badge> : null}
                {clip.source === "highlight" ? <Badge variant="outline">Highlight</Badge> : null}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {(clip.hookScore || clip.depthScore || clip.shareScore) ? (
                <div className="flex flex-wrap gap-1">
                  {clip.hookScore ? <Badge variant="outline">Hook {clip.hookScore}</Badge> : null}
                  {clip.depthScore ? <Badge variant="outline">Depth {clip.depthScore}</Badge> : null}
                  {clip.shareScore ? <Badge variant="outline">Shareable {clip.shareScore}</Badge> : null}
                </div>
              ) : null}
              <p className="text-xs text-muted-foreground">
                {formatTime(clip.start)} to {formatTime(clip.end)} · {Math.round(clip.end - clip.start)} seconds
              </p>
              {showHook ? (
                <Input
                  aria-label="Hook banner text"
                  value={hookEdits[clip.id] ?? clip.hook ?? clip.title}
                  maxLength={90}
                  onChange={(e) => setHookEdits((h) => ({ ...h, [clip.id]: e.target.value }))}
                />
              ) : clip.hook && <p className="text-sm">{clip.hook}</p>}
              {clip.why && <p className="text-xs text-muted-foreground">{clip.why}</p>}
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={() => onSeek(clip.start)}>
                  <Play className="mr-1 h-4 w-4" /> Preview
                </Button>
                <Button size="sm" variant="secondary" disabled={queueing === clip.id} onClick={() => queue(clip)}>
                  {queueing === clip.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Video className="mr-2 h-4 w-4" />}
                  Render clip
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {!picks.length && (
          <Card className="md:col-span-2">
            <CardContent className="py-12 text-center text-sm text-muted-foreground">
              No clip picks yet. Run "Find clip-worthy moments" or highlight lines in the transcript editor.
            </CardContent>
          </Card>
        )}
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Clip renders</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {clipJobs.length ? (
            clipJobs.map((job) => (
              <div key={job.id} className="rounded-lg border p-3 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">
                    {String((job.options as Record<string, unknown>)?.clip_title ?? title)}
                  </span>
                  <Badge variant="outline">{String((job.options as Record<string, unknown>)?.aspect ?? "9:16")}</Badge>
                  <Badge variant={job.status === "failed" ? "destructive" : "secondary"}>{job.status}</Badge>
                  {job.output_url && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="ml-auto"
                      disabled={opening === job.id}
                      onClick={() => open(job.id, job.output_url!)}
                    >
                      <ExternalLink className="mr-1 h-4 w-4" /> Open
                    </Button>
                  )}
                </div>
                {job.status !== "complete" && job.status !== "failed" && (
                  <Progress className="mt-2" value={job.progress} />
                )}
                {job.error_message && <p className="mt-2 text-xs text-destructive">{job.error_message}</p>}
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">No clip renders queued yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

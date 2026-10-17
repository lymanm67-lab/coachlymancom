import { useEffect, useMemo, useRef, useState } from "react";
import { Download, FileText, Music, Scissors, Video, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { formatTime, type PosSegment, type PosSpeaker } from "@/lib/podcastos";
import { useBrowserRender, useCreateExport, usePosExports, signExportUrl } from "@/hooks/usePodcastOS";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { STAGE_COPY, type RenderRange } from "@/lib/posRender";
import { findFillers, fillerSeconds, subtractRanges, findLongPauses, pauseSeconds } from "@/lib/posCleanup";
import { usePosShowAssets, type PosShowFlow } from "@/hooks/usePosShowFlow";
import { hasShowFlow, showFlowRenderOptions } from "@/lib/posShowFlow";
import MasterRenderStatus from "@/components/podcastos/MasterRenderStatus";



function download(filename: string, text: string, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function toSrt(segments: PosSegment[]) {
  const stamp = (s: number) => {
    const total = Math.max(0, s);
    const h = String(Math.floor(total / 3600)).padStart(2, "0");
    const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
    const sec = String(Math.floor(total % 60)).padStart(2, "0");
    const ms = String(Math.floor((total % 1) * 1000)).padStart(3, "0");
    return `${h}:${m}:${sec},${ms}`;
  };
  return segments
    .filter((s) => !s.removed)
    .map((s, i) => `${i + 1}\n${stamp(Number(s.start_time))} --> ${stamp(Number(s.end_time))}\n${s.edited_text ?? s.text}\n`)
    .join("\n");
}

function rangesFrom(segments: PosSegment[]): RenderRange[] {
  return segments.map((s) => ({ start: Number(s.start_time), end: Number(s.end_time) }));
}

interface Props {
  projectId: string;
  title: string;
  segments: PosSegment[];
  speakers: PosSpeaker[];
  mediaPath?: string | null;
  showFlow?: PosShowFlow;
  /** Changes each time the quick Export button under the player is pressed. */
  autoRun?: number;
  onAutoRunStarted?: () => void;
}

export default function ExportPanel({ projectId, title, segments, speakers, mediaPath, showFlow, autoRun, onAutoRunStarted }: Props) {
  const { data: showAssets = [], isSuccess: assetsReady } = usePosShowAssets();
  const { data: jobs, isSuccess: jobsReady } = usePosExports(projectId);
  const createExport = useCreateExport(projectId);
  const render = useBrowserRender(projectId, mediaPath);
  const { toast } = useToast();
  const [opening, setOpening] = useState<string | null>(null);
  const [cutFillers, setCutFillers] = useState(true);
  const [aggressive, setAggressive] = useState(true);
  const [trimPauses, setTrimPauses] = useState(true);
  const [maxPause, setMaxPause] = useState("1.5");
  const [denoise, setDenoise] = useState(true);
  const [polish, setPolish] = useState(true);
  const [upscale, setUpscale] = useState("1080p");
  const [sharpen, setSharpen] = useState(true);
  const [videoDenoise, setVideoDenoise] = useState(true);
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "episode";
  const nameOf = new Map(speakers.map((s) => [s.id, s.name]));
  /** Audio-only recordings cannot produce an MP4, so video options fall back to the MP3 master. */
  const hasVideoTrack = Boolean(mediaPath && /\.(mp4|mov|m4v|webm|mkv|avi)$/i.test(mediaPath));

  const kept = segments.filter((s) => !s.removed);
  const highlighted = kept.filter((s) => s.highlighted);
  const keptSeconds = kept.reduce((sum, s) => sum + (Number(s.end_time) - Number(s.start_time)), 0);
  const clipSeconds = highlighted.reduce((sum, s) => sum + (Number(s.end_time) - Number(s.start_time)), 0);

  /** Newest finished render, used as the default file for the validation check. */
  const latestRendered = useMemo(
    () =>
      (jobs ?? []).find(
        (j) => j.output_url && (j.status === "complete" || j.status === "completed"),
      )?.output_url ?? null,
    [jobs],
  );



  const plain = kept
    .map((s) => `[${formatTime(Number(s.start_time))}] ${nameOf.get(s.speaker_id ?? "") ?? "Speaker"}: ${s.edited_text ?? s.text}`)
    .join("\n\n");

  const fillers = useMemo(
    () => findFillers(segments, { fillers: cutFillers, aggressive }),
    [segments, cutFillers, aggressive],
  );
  const pauses = useMemo(
    () => (trimPauses ? findLongPauses(segments, Number(maxPause)) : []),
    [segments, trimPauses, maxPause],
  );
  const fillerCuts = useMemo<RenderRange[]>(
    () => [
      ...fillers.map((f) => ({ start: f.start, end: f.end })),
      ...pauses.map((p) => ({ start: p.start, end: p.end })),
    ],
    [fillers, pauses],
  );

  /** Applies filler and long pause removal to a keep list before it reaches the renderer. */
  const cleanRanges = (ranges: RenderRange[]) => (fillerCuts.length ? subtractRanges(ranges, fillerCuts) : ranges);

  const runRender = async (input: { ranges: RenderRange[]; label: string; exportType: "audio" | "clip" }) => {
    if (!mediaPath) {
      toast({ title: "No media file", description: "Upload the recording first.", variant: "destructive" });
      return;
    }
    try {
      // Full episode exports get the intro, commercials and outro; short clips stay raw.
      const withFlow = input.exportType === "audio" && showFlow && hasShowFlow(showFlow);
      const res = await render.run({
        ...input,
        polish: { denoise, polish },
        showFlow: withFlow ? { flow: showFlow!, assets: showAssets } : undefined,
      });
      const parts = res.showFlow
        ? [res.showFlow.voiceover && "opening voiceover", res.showFlow.intro && "intro", res.showFlow.ads ? `${res.showFlow.ads} ad(s)` : null, res.showFlow.outro && "outro"].filter(Boolean)
        : [];
      toast({
        title: "Render finished",
        description: `${formatTime(res.seconds)} of audio downloaded${res.savedToLibrary ? " and saved to your library" : ""}${
          parts.length ? ` with ${parts.join(", ")}` : ""
        }.`,
      });
    } catch (e) {
      toast({ title: "Render failed", description: (e as Error).message, variant: "destructive" });
    }
  };


  /** Resolves show flow ids into storage paths the render worker can download. */
  const showFlowOption = () => showFlowRenderOptions(showFlow, showAssets);

  /** The flow needs a worker build that understands the complete opening sequence. */
  const needsColdOpenWorker = Boolean(
    showFlow?.cold_open_enabled ||
      Boolean(showFlow?.highlight_voiceover_asset_id) ||
      Number(showFlow?.intro_trim_seconds ?? 0) > 0.2,
  );

  /** Last known worker capabilities, reported by the render worker on each job it claims. */
  const workerSupportsColdOpen = useMemo(() => {
    const reported = (jobs ?? [])
      .map((j) => (j.options as { worker_features?: string[] } | null)?.worker_features)
      .find((f) => Array.isArray(f) && f.length);
    if (!reported) return false;
    return (
      reported.includes("cold_open") &&
      reported.includes("intro_trim") &&
      (!showFlow?.highlight_voiceover_asset_id || reported.includes("opening_voiceover"))
    );
  }, [jobs, showFlow?.highlight_voiceover_asset_id]);

  const queueAudioMaster = async () => {
    const flow = showFlowOption();
    if (!flow) {
      toast({
        title: "No show flow set",
        description: "Set your cold open, intro sting, commercials and outro in the Show flow tab first, or this master will render without them.",
      });
    }
    // An older worker build silently drops cold cuts and the intro trim, which is how you end
    // up with a full length intro song and no cold open. Render in this tab instead.
    if (flow && needsColdOpenWorker && !workerSupportsColdOpen) {
      toast({
        title: "Rendering here instead of the worker",
        description:
          "Your render worker build cannot confirm cold cuts and the trimmed intro, so this master renders in your browser with cold cuts first, then the intro sting. Keep this tab open.",
      });
      await runRender({ ranges: cleanRanges(rangesFrom(kept)), label: `${slug}-master`, exportType: "audio" });
      return;
    }
    try {
      const res = await createExport.mutateAsync({
        export_type: "audio",
        format: "mp3",
        options: {
          denoise,
          polish,
          filler_cuts: fillerCuts,
          show_flow: flow,
          label: flow ? "Full episode master with cold open, music and commercials" : "Episode audio (no music or ads)",
        },
      });
      toast({ title: "Audio master queued", description: res?.note });
    } catch (e) {
      toast({ title: "Could not queue export", description: (e as Error).message, variant: "destructive" });
    }
  };



  // Quick export from under the player: run the full export once assets are loaded.
  const lastAutoRun = useRef(0);
  useEffect(() => {
    // Wait for past exports too: they tell us the export server can handle the 10s intro,
    // otherwise the episode falls back to an in-browser render that fails on long files.
    if (!autoRun || autoRun === lastAutoRun.current || !assetsReady || !jobsReady) return;
    lastAutoRun.current = autoRun;
    onAutoRunStarted?.();
    void queueVideo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRun, assetsReady, jobsReady]);

  const queueVideo = async () => {
    if (!hasVideoTrack) {
      toast({
        title: "No video track",
        description: "Queuing the MP3 audio master instead so you get a working file.",
      });
      await queueAudioMaster();
      return;
    }
    try {
      const res = await createExport.mutateAsync({
        export_type: "video",
        format: "mp4",
        options: {
          upscale,
          sharpen,
          video_denoise: videoDenoise,
          denoise,
          polish,
          filler_cuts: fillerCuts,
          show_flow: showFlowOption(),
        },
      });
      toast({ title: "Video export queued", description: res?.note });
    } catch (e) {
      toast({ title: "Could not queue export", description: (e as Error).message, variant: "destructive" });
    }
  };

  const openExport = async (id: string, output: string) => {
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
      <MasterRenderStatus
        projectId={projectId}
        selectedPath={latestRendered ?? mediaPath}
        onRerender={queueAudioMaster}
        episodeTitle={title}
        showFlow={showFlow}
      />


      {render.progress && (
        <Card className="border-primary/40">
          <CardContent className="space-y-2 py-4">
            <p className="text-sm font-medium">{STAGE_COPY[render.progress.stage]}</p>
            <Progress value={render.progress.percent} />
            <p className="text-xs text-muted-foreground">
              {render.progress.percent}% done. Keep this tab open while it renders. Everything happens on your computer.
            </p>
          </CardContent>
        </Card>
      )}


      <Card className="border-primary/30">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="h-4 w-4 text-primary" /> Studio cleanup
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-start justify-between gap-3 rounded-lg border p-3">
              <div>
                <Label htmlFor="cut-fillers" className="text-sm font-medium">Remove filler words</Label>
                <p className="text-xs text-muted-foreground">Cuts um, uh, er, and hmm out of the audio.</p>
              </div>
              <Switch id="cut-fillers" checked={cutFillers} onCheckedChange={setCutFillers} />
            </div>
            <div className="flex items-start justify-between gap-3 rounded-lg border p-3">
              <div>
                <Label htmlFor="aggressive" className="text-sm font-medium">Also cut crutch phrases</Label>
                <p className="text-xs text-muted-foreground">You know, I mean, basically, literally, sort of.</p>
              </div>
              <Switch id="aggressive" checked={aggressive} onCheckedChange={setAggressive} />
            </div>
            <div className="flex items-start justify-between gap-3 rounded-lg border p-3">
              <div>
                <Label htmlFor="trim-pauses" className="text-sm font-medium">Trim long pauses</Label>
                <p className="text-xs text-muted-foreground">Shortens dead air between phrases, keeping a short breath.</p>
                <div className="mt-2 w-32">
                  <Select value={maxPause} onValueChange={setMaxPause} disabled={!trimPauses}>
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Over 1 second</SelectItem>
                      <SelectItem value="1.5">Over 1.5 seconds</SelectItem>
                      <SelectItem value="2">Over 2 seconds</SelectItem>
                      <SelectItem value="3">Over 3 seconds</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Switch id="trim-pauses" checked={trimPauses} onCheckedChange={setTrimPauses} />
            </div>
            <div className="flex items-start justify-between gap-3 rounded-lg border p-3">
              <div>
                <Label htmlFor="denoise" className="text-sm font-medium">Reduce background noise</Label>
                <p className="text-xs text-muted-foreground">Pushes down room tone, hiss, and fan noise between phrases.</p>
              </div>
              <Switch id="denoise" checked={denoise} onCheckedChange={setDenoise} />
            </div>
            <div className="flex items-start justify-between gap-3 rounded-lg border p-3">
              <div>
                <Label htmlFor="polish" className="text-sm font-medium">Studio polish</Label>
                <p className="text-xs text-muted-foreground">Voice EQ, gentle compression, and even loudness.</p>
              </div>
              <Switch id="polish" checked={polish} onCheckedChange={setPolish} />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            {fillers.length
              ? `Found ${fillers.length} filler moments, about ${formatTime(fillerSeconds(fillers))} that will be cut from every render.`
              : "No filler words detected in the kept segments."}
          </p>
          <p className="text-xs text-muted-foreground">
            {pauses.length
              ? `Found ${pauses.length} long pauses, about ${formatTime(pauseSeconds(pauses))} of dead air that will be trimmed.`
              : trimPauses
                ? "No pauses longer than your threshold in the current cut."
                : "Pause trimming is off, so silences stay as recorded."}
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="h-4 w-4" /> Transcript
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => download(`${slug}-transcript.txt`, plain)}>
              TXT
            </Button>
            <Button size="sm" variant="outline" onClick={() => download(`${slug}.srt`, toSrt(segments))}>
              SRT
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => download(`${slug}-transcript.json`, JSON.stringify(segments, null, 2), "application/json")}
            >
              JSON
            </Button>
          </CardContent>
        </Card>

        <Card className="border-primary/40">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Music className="h-4 w-4" /> Episode master (audio)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button
              size="sm"
              disabled={render.busy || !kept.length}
              onClick={() => runRender({ ranges: cleanRanges(rangesFrom(kept)), label: `${slug}-master`, exportType: "audio" })}
            >
              {render.busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Render master in browser
            </Button>
            <p className="text-xs text-muted-foreground">
              {kept.length} kept segments, about {formatTime(keptSeconds)}. Exports a WAV file, saves a copy to your
              library for the Publish tab
              {showFlow && hasShowFlow(showFlow)
                ? ", and plays your cold cuts first, then the trimmed intro sting, commercials and outro."
                : "."}
            </p>
            {needsColdOpenWorker && !workerSupportsColdOpen && (
              <p className="text-xs text-amber-600">
                Your render worker build has not reported cold cut and intro trim support, so worker masters come out
                with the full length intro song and no cold cuts. Use this browser render until the worker is updated.
              </p>
            )}

          </CardContent>
        </Card>


        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Scissors className="h-4 w-4" /> Highlight reel
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button
              size="sm"
              variant="secondary"
              disabled={render.busy}
              onClick={() => {
                if (!highlighted.length) {
                  toast({
                    title: "No highlights picked yet",
                    description:
                      "Open the Transcript tab, click the star on the lines you want, then come back and render the reel.",
                  });
                  return;
                }
                runRender({
                  ranges: cleanRanges(rangesFrom(highlighted)),
                  label: `${slug}-highlights`,
                  exportType: "clip",
                });
              }}
            >
              {render.busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Render highlights
            </Button>
            <p className="text-xs text-muted-foreground">
              {highlighted.length
                ? `${highlighted.length} highlighted segments, about ${formatTime(clipSeconds)}.`
                : "Highlight lines in the transcript editor to build a clip."}
            </p>
          </CardContent>

        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Video className="h-4 w-4" /> Video cut
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="upscale" className="text-xs font-medium">Picture size</Label>
              <Select value={upscale} onValueChange={setUpscale}>
                <SelectTrigger id="upscale" className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="source">Keep original size</SelectItem>
                  <SelectItem value="1080p">Upscale to 1080p</SelectItem>
                  <SelectItem value="1440p">Upscale to 1440p</SelectItem>
                  <SelectItem value="2160p">Upscale to 4K</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="sharpen" className="text-xs">Sharpen picture</Label>
              <Switch id="sharpen" checked={sharpen} onCheckedChange={setSharpen} disabled={!hasVideoTrack} />
            </div>
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="video-denoise" className="text-xs">Clean video grain</Label>
              <Switch id="video-denoise" checked={videoDenoise} onCheckedChange={setVideoDenoise} disabled={!hasVideoTrack} />
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={queueVideo}
              disabled={createExport.isPending || !hasVideoTrack}
              title={hasVideoTrack ? undefined : "This episode has no video track"}
            >
              Queue MP4 render
            </Button>
            <Button size="sm" variant="secondary" onClick={queueAudioMaster} disabled={createExport.isPending}>
              Queue MP3 with music and ads
            </Button>
            {hasVideoTrack ? (
              <p className="text-xs text-muted-foreground">
                The render worker cuts the video, cleans the audio, then denoises, sharpens, and upscales the picture.
                Progress shows in the history below.
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                This episode is audio only, so an MP4 render would fail. Use Queue MP3 with music and ads to get the
                working audio master, or upload a video track in the Media tab first.
              </p>
            )}
          </CardContent>
        </Card>

      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Export history</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {(jobs ?? []).length === 0 && <p className="text-sm text-muted-foreground">No exports yet.</p>}
          {(jobs ?? []).map((job) => (
            <div key={job.id} className="flex flex-wrap items-center gap-3 rounded-md border p-2 text-sm">
              <Badge variant="outline">{job.export_type}</Badge>
              <span className="font-mono text-xs uppercase">{job.format}</span>
              <span className="text-muted-foreground">{job.edl?.length ?? 0} segments</span>
              <span className="ml-auto flex items-center gap-2">
                {job.status === "queued" || job.status === "processing" ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" /> {job.status} {job.progress}%
                  </>
                ) : (
                  <Badge variant={job.status === "failed" ? "destructive" : "secondary"}>{job.status}</Badge>
                )}
                {job.output_url && (
                  <Button
                    size="sm"
                    variant="ghost"
                    title="Download the rendered file"
                    disabled={opening === job.id}
                    onClick={() => openExport(job.id, job.output_url!)}
                  >
                    {opening === job.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Download className="h-4 w-4" />
                    )}
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  title="Download the edit decision list"
                  onClick={() =>
                    download(`${slug}-edl-${job.id.slice(0, 6)}.json`, JSON.stringify(job.edl, null, 2), "application/json")
                  }
                >
                  EDL
                </Button>
              </span>
              {job.error_message && <p className="w-full text-xs text-destructive">{job.error_message}</p>}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

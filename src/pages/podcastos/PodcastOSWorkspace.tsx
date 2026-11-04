import PlayerMarkerBar from "@/components/podcastos/PlayerMarkerBar";
import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowLeft, Download, Loader2, Sparkles, AlertTriangle, Check, Pencil } from "lucide-react";
import StudioShell from "@/components/podcastos/StudioShell";
import PodcastOSGate from "@/pages/podcastos/PodcastOSGate";
import TranscriptEditor from "@/components/podcastos/TranscriptEditor";
import ProducerPanel from "@/components/podcastos/ProducerPanel";
import ShowFlowPanel from "@/components/podcastos/ShowFlowPanel";
import type { PosShowFlow } from "@/hooks/usePosShowFlow";
import ExportPanel from "@/components/podcastos/ExportPanel";
import PublishPanel from "@/components/podcastos/PublishPanel";
import ProductionCheckPanel from "@/components/podcastos/ProductionCheckPanel";
import EpisodeInsightsPanel from "@/components/podcastos/EpisodeInsightsPanel";
import ClipsStudioPanel from "@/components/podcastos/ClipsStudioPanel";
import TeamPanel from "@/components/podcastos/TeamPanel";
import { Input } from "@/components/ui/input";

import AutopilotCard from "@/components/podcastos/AutopilotCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  usePosMediaUrl,
  usePosProject,
  usePosTranscript,
  useGenerate,
  useTranscribe,
  useSetProjectTitle,
} from "@/hooks/usePodcastOS";
import { formatTime, STATUS_COPY } from "@/lib/podcastos";
import { buildEditedTimeline, skipCuts, type KeptPiece } from "@/lib/posEditedTimeline";

export default function PodcastOSWorkspace() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const autoStart = searchParams.get("autopilot") === "1";
  const { data: project, isLoading } = usePosProject(id);
  const { data: transcript } = usePosTranscript(id);
  const mediaUrl = usePosMediaUrl(project?.media_path);
  const transcribe = useTranscribe(id);
  const generate = useGenerate(id);
  // Remembered per browser so the choice sticks between episodes.
  const [autoNotes, setAutoNotes] = useState(
    () => localStorage.getItem("pos-auto-notes") !== "0",
  );
  const { toast } = useToast();
  const mediaRef = useRef<HTMLMediaElement | null>(null);
  const [tab, setTab] = useState(() => searchParams.get("tab") || "transcript");
  const [exportRun, setExportRun] = useState(0);
  const [exportClickedAt, setExportClickedAt] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(project?.title ?? "");
  const setTitle = useSetProjectTitle(id ?? "");

  /** Show flow settings for this episode, with defaults for older projects. */
  const showFlow: PosShowFlow = {
    title_card_path: (project as never as Record<string, string | null>)?.thumbnail_url ?? null,
    intro_asset_id: (project as never as Record<string, string | null>)?.intro_asset_id ?? null,
    outro_asset_id: (project as never as Record<string, string | null>)?.outro_asset_id ?? null,
    highlight_voiceover_asset_id:
      (project as never as Record<string, string | null>)?.highlight_voiceover_asset_id ?? null,
    highlight_voiceover_gap_seconds: Number(
      (project as never as Record<string, number>)?.highlight_voiceover_gap_seconds ?? 2,
    ),
    intro_to_episode_gap_seconds: Number(
      (project as never as Record<string, number>)?.intro_to_episode_gap_seconds ?? 2,
    ),
    transition_style:
      ((project as never as Record<string, string>)?.transition_style as PosShowFlow["transition_style"]) ??
      "crossfade",
    transition_seconds: Number((project as never as Record<string, number>)?.transition_seconds ?? 0.8),
    music_duck_db: Number((project as never as Record<string, number>)?.music_duck_db ?? -14),
    intro_overlap_seconds: Number((project as never as Record<string, number>)?.intro_overlap_seconds ?? 3),
    outro_overlap_seconds: Number((project as never as Record<string, number>)?.outro_overlap_seconds ?? 4),
    music_fade_seconds: Number((project as never as Record<string, number>)?.music_fade_seconds ?? 2),
    normalize_loudness: (project as never as Record<string, boolean>)?.normalize_loudness ?? true,
    loudness_target_lufs: Number((project as never as Record<string, number>)?.loudness_target_lufs ?? -16),
    music_target_lufs: Number((project as never as Record<string, number>)?.music_target_lufs ?? -18),
    intro_trim_seconds: Number((project as never as Record<string, number>)?.intro_trim_seconds ?? 0),
    cold_open_enabled: (project as never as Record<string, boolean>)?.cold_open_enabled ?? false,
    cold_open_start: Number((project as never as Record<string, number>)?.cold_open_start ?? 0),
    cold_open_end: Number((project as never as Record<string, number>)?.cold_open_end ?? 0),
    cold_open_clips: Array.isArray((project as never as Record<string, unknown>)?.cold_open_clips)
      ? ((project as never as Record<string, { start: number; end: number }[]>).cold_open_clips ?? [])
      : [],
    cold_open_gap_seconds: Number((project as never as Record<string, number>)?.cold_open_gap_seconds ?? 0.6),
    host_name: (project as never as Record<string, string | null>)?.host_name ?? null,
    lower_thirds: ((project as never as Record<string, unknown>)?.lower_thirds as PosShowFlow["lower_thirds"]) ?? [],
    ad_breaks: ((project as never as Record<string, unknown>)?.ad_breaks as PosShowFlow["ad_breaks"]) ?? [],
  };

  // Playback follows the edit: cut parts are skipped as soon as they are saved.
  const piecesRef = useRef<KeptPiece[]>([]);
  piecesRef.current = transcript?.segments?.length ? buildEditedTimeline(transcript.segments).pieces : [];

  useEffect(() => {
    const el = mediaRef.current;
    if (!el) return;
    let raf = 0;
    const check = () => {
      const pieces = piecesRef.current;
      if (pieces.length) {
        const next = skipCuts(pieces, el.currentTime);
        if (next === null) {
          if (!el.paused) el.pause();
        } else if (Math.abs(next - el.currentTime) > 0.01) {
          el.currentTime = next;
        }
      }
      setCurrentTime(el.currentTime);
    };
    const loop = () => {
      check();
      if (!el.paused) raf = requestAnimationFrame(loop);
    };
    const onPlay = () => { cancelAnimationFrame(raf); loop(); };
    el.addEventListener("timeupdate", check);
    el.addEventListener("seeked", check);
    el.addEventListener("play", onPlay);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("timeupdate", check);
      el.removeEventListener("seeked", check);
      el.removeEventListener("play", onPlay);
    };
  }, [mediaUrl]);

  useEffect(() => {
    if (project?.title) setDraftTitle(project.title);
  }, [project?.title]);

  const seek = (seconds: number) => {
    if (mediaRef.current) {
      mediaRef.current.currentTime = seconds;
      void mediaRef.current.play();
    }
  };

  const run = async () => {
    try {
      const res = (await transcribe.mutateAsync()) as { estimated_timestamps?: boolean } | undefined;
      toast({
        title: "Transcript ready",
        description: res?.estimated_timestamps
          ? "Timestamps are estimated because the transcriber does not report exact word times."
          : undefined,
      });
      if (autoNotes) {
        try {
          toast({ title: "Writing the summary and show notes" });
          await generate.mutateAsync({ kind: "description" });
          await generate.mutateAsync({ kind: "show_notes" });
          toast({
            title: "Summary and show notes ready",
            description: "Open the AI producer tab to review and edit them.",
          });
        } catch (e) {
          toast({
            title: "Could not write the show notes",
            description: `${(e as Error).message}. The transcript is saved, so you can generate them in the AI producer tab.`,
            variant: "destructive",
          });
        }
      }
    } catch (e) {
      toast({ title: "Transcription failed", description: (e as Error).message, variant: "destructive" });
    }
  };

  const isVideo = (project?.media_type ?? "").startsWith("video");
  const working = ["processing", "transcribing"].includes(project?.transcript_status ?? "") || transcribe.isPending;
  const hasTranscript = Boolean(transcript?.segments.length);

  if (isLoading) {
    return (
      <PodcastOSGate>
        <StudioShell>
          <Skeleton className="h-64" />
        </StudioShell>
      </PodcastOSGate>
    );
  }

  if (!project) {
    return (
      <PodcastOSGate>
        <StudioShell>
          <Card>
            <CardContent className="py-16 text-center">
              <p className="font-medium">Episode not found</p>
              <Button variant="outline" className="mt-4" asChild>
                <Link to="/podcastos">Back to episodes</Link>
              </Button>
            </CardContent>
          </Card>
        </StudioShell>
      </PodcastOSGate>
    );
  }

  return (
    <PodcastOSGate>
      <Helmet>
        <title>{project.title} | PodcastOS Studio</title>
        <meta name="description" content={`Edit, transcribe, and package the episode ${project.title}.`} />
      </Helmet>
      <StudioShell>
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <Button size="sm" variant="ghost" asChild>
            <Link to="/podcastos">
              <ArrowLeft className="mr-1 h-4 w-4" /> Episodes
            </Link>
          </Button>
          <div className="flex items-center gap-2">
            {isEditingTitle ? (
              <div className="flex items-center gap-2">
                <Input
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      setTitle.mutate(draftTitle, {
                        onSuccess: () => {
                          setIsEditingTitle(false);
                          toast({ title: "Title updated" });
                        },
                        onError: (e) => {
                          toast({ title: "Failed to update title", description: (e as Error).message, variant: "destructive" });
                        },
                      });
                    } else if (e.key === "Escape") {
                      setDraftTitle(project.title);
                      setIsEditingTitle(false);
                    }
                  }}
                  className="h-8 w-auto min-w-[280px] font-heading text-heading"
                  autoFocus
                />
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8"
                  disabled={setTitle.isPending || !draftTitle.trim()}
                  onClick={() =>
                    setTitle.mutate(draftTitle, {
                      onSuccess: () => {
                        setIsEditingTitle(false);
                        toast({ title: "Title updated" });
                      },
                      onError: (e) => {
                        toast({ title: "Failed to update title", description: (e as Error).message, variant: "destructive" });
                      },
                    })
                  }
                >
                  {setTitle.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <h1 className="font-heading text-heading">{project.title}</h1>
                <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setIsEditingTitle(true)}>
                  <Pencil className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
          <Badge variant={project.status === "failed" ? "destructive" : "secondary"}>
            {STATUS_COPY[project.transcript_status] ?? project.transcript_status}
          </Badge>
          {project.duration ? (
            <span className="text-sm text-muted-foreground">{formatTime(project.duration)}</span>
          ) : null}
          <div className="ml-auto flex items-center gap-2">
            <Checkbox
              id="pos-auto-notes"
              checked={autoNotes}
              onCheckedChange={(v) => {
                const on = v === true;
                setAutoNotes(on);
                localStorage.setItem("pos-auto-notes", on ? "1" : "0");
              }}
            />
            <Label htmlFor="pos-auto-notes" className="text-sm font-normal text-muted-foreground">
              Auto-write summary and show notes
            </Label>
          </div>
          <Button size="sm" disabled={working || generate.isPending} onClick={run}>
            {working || generate.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
            {hasTranscript ? "Re-transcribe" : "Transcribe"}
          </Button>
        </div>

        {transcribe.progress && (
          <Card className="mb-6 border-primary/40">
            <CardContent className="flex items-start gap-2 py-4 text-sm">
              <Loader2 className="mt-0.5 h-4 w-4 animate-spin text-primary" />
              <span>{transcribe.progress}</span>
            </CardContent>
          </Card>
        )}


        {project.error_message && (
          <Card className="mb-6 border-destructive/50">
            <CardContent className="flex items-start gap-2 py-4 text-sm">
              <AlertTriangle className="mt-0.5 h-4 w-4 text-destructive" />
              <span>{project.error_message}</span>
            </CardContent>
          </Card>
        )}

        <Card className="mb-6">
          <CardContent className="py-4">
            {mediaUrl ? (
              isVideo ? (
                <video
                  ref={mediaRef as React.RefObject<HTMLVideoElement>}
                  src={mediaUrl}
                  controls
                  className="max-h-[360px] w-full rounded-md bg-black"
                />
              ) : (
                <audio ref={mediaRef as React.RefObject<HTMLAudioElement>} src={mediaUrl} controls className="w-full" />
              )
            ) : (
              <p className="text-sm text-muted-foreground">Preparing playback.</p>
            )}
            {mediaUrl && hasTranscript && (
              <PlayerMarkerBar segments={transcript!.segments} currentTime={currentTime} onSeek={seek} showFlow={showFlow} />
            )}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-muted-foreground">Your cuts save on their own. Export to make a new finished file with them.</p>
              <Button
                size="sm"
                variant={exportClickedAt ? "secondary" : "default"}
                className={exportClickedAt ? "bg-accent text-accent-foreground ring-2 ring-accent" : undefined}
                disabled={!hasTranscript || !!exportClickedAt}
                onClick={() => {
                  setTab("export");
                  setExportRun(Date.now());
                  setExportClickedAt(Date.now());
                  toast({ title: "Export started", description: "Your episode is being made. Watch progress in the Export tab." });
                  setTimeout(() => setExportClickedAt(0), 8000);
                }}
              >
                <Download className="mr-1 h-4 w-4" /> {exportClickedAt ? "Export started ✓" : "Export episode"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="mb-6">
          <AutopilotCard
            projectId={project.id}
            hasTranscript={hasTranscript}
            hasMedia={Boolean(project.media_path)}
            autoStart={autoStart}
          />
        </div>


        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1">
            <TabsTrigger value="transcript">1. Transcript editor</TabsTrigger>
            <TabsTrigger value="insights">2. Episode insights</TabsTrigger>
            <TabsTrigger value="producer">3. AI producer</TabsTrigger>
            <TabsTrigger value="clips">4. Social clips</TabsTrigger>
            <TabsTrigger value="showflow">5. Music and ads</TabsTrigger>
            <TabsTrigger value="export">6. Export</TabsTrigger>
            <TabsTrigger value="publish">7. Publish</TabsTrigger>
            <TabsTrigger value="checks">8. Checks and history</TabsTrigger>
            <TabsTrigger value="team">9. Team</TabsTrigger>

          </TabsList>

          <TabsContent value="transcript" className="pt-6">
            {hasTranscript ? (
              <TranscriptEditor
                projectId={project.id}
                segments={transcript!.segments}
                speakers={transcript!.speakers}
                currentTime={currentTime}
                onSeek={seek}
                showFlow={showFlow}
              />
            ) : (
              <Card>
                <CardContent className="py-14 text-center">
                  <p className="font-medium">No transcript yet</p>
                  <p className="mb-4 text-sm text-muted-foreground">
                    Transcribe the recording to edit it by reading, remove sections, and unlock the AI producer.
                  </p>
                  <Button disabled={working} onClick={run}>
                    {working && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Transcribe now
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="insights" className="pt-6">
            <EpisodeInsightsPanel
              segments={transcript?.segments ?? []}
              speakers={transcript?.speakers ?? []}
              onSeek={seek}
            />
          </TabsContent>

          <TabsContent value="producer" className="pt-6">
            <ProducerPanel projectId={project.id} disabled={!hasTranscript} />
          </TabsContent>

          <TabsContent value="clips" className="pt-6">
            <ClipsStudioPanel
              projectId={project.id}
              title={project.title}
              segments={transcript?.segments ?? []}
              speakers={transcript?.speakers ?? []}
              hasVideo={isVideo}
              onSeek={seek}
            />
          </TabsContent>

          <TabsContent value="showflow" className="pt-6">
            <ShowFlowPanel
              projectId={project.id}
              brandId={project.brand_id}
              guestName={project.guest_name}
              guestTitle={project.guest_title}
              guestOrg={project.guest_org}
              segments={transcript?.segments ?? []}
              flow={showFlow}
              mediaUrl={mediaUrl}
            />
          </TabsContent>

          <TabsContent value="export" className="pt-6">
            <ExportPanel
              projectId={project.id}
              title={project.title}
              segments={transcript?.segments ?? []}
              speakers={transcript?.speakers ?? []}
              mediaPath={project.audio_path ?? project.media_path}
              showFlow={showFlow}
              autoRun={exportRun}
              onAutoRunStarted={() => setExportRun(0)}
            />

          </TabsContent>

          <TabsContent value="publish" className="pt-6">
            <PublishPanel
              projectId={project.id}
              title={project.title}
              mediaPath={project.audio_path ?? project.media_path}
              showFlow={showFlow}
            />
          </TabsContent>

          <TabsContent value="checks" className="pt-6">
            <ProductionCheckPanel
              project={project}
              segments={transcript?.segments ?? []}
              speakers={transcript?.speakers ?? []}
              showFlow={showFlow}
            />
          </TabsContent>

          <TabsContent value="team" className="pt-6">
            <TeamPanel projectId={project.id} />
          </TabsContent>
        </Tabs>

      </StudioShell>
    </PodcastOSGate>
  );
}

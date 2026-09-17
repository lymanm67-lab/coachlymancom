import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Music, Pause, Play, SkipForward } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatTime } from "@/lib/podcastos";
import { resolveColdOpenClips } from "@/lib/posShowFlow";
import type { PosShowFlow } from "@/hooks/usePosShowFlow";

interface Props {
  projectId: string;
  /** Original recording path in the private podcastos-media bucket. */
  mediaPath?: string | null;
}

type Step =
  | { kind: "voiceover"; label: string; url: string; start: number; end: number }
  | { kind: "pause"; label: string; url: string; start: number; end: number }
  | { kind: "cold"; label: string; url: string; start: number; end: number }
  | { kind: "sting"; label: string; url: string; start: number; end: number }
  | { kind: "episode"; label: string; url: string; start: number; end: number };

const EPISODE_TAIL_SECONDS = 20;

function silentWavUrl(seconds: number) {
  const sampleRate = 8000;
  const samples = Math.round(sampleRate * seconds);
  const buffer = new ArrayBuffer(44 + samples * 2);
  const view = new DataView(buffer);
  const write = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i += 1) view.setUint8(offset + i, value.charCodeAt(i));
  };
  write(0, "RIFF");
  view.setUint32(4, 36 + samples * 2, true);
  write(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  write(36, "data");
  view.setUint32(40, samples * 2, true);
  return URL.createObjectURL(new Blob([buffer], { type: "audio/wav" }));
}

async function sign(path?: string | null) {
  if (!path) return null;
  const { data } = await supabase.storage.from("podcastos-media").createSignedUrl(path, 60 * 60);
  return data?.signedUrl ?? null;
}

/**
 * Auditions the cold open cuts and the trimmed intro sting in running order so the
 * new show flow can be heard before a master render exists.
 */
export default function ShowFlowPreview({ projectId, mediaPath }: Props) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const pauseUrl = useMemo(() => silentWavUrl(2), []);
  useEffect(() => () => URL.revokeObjectURL(pauseUrl), [pauseUrl]);

  const { data, isLoading } = useQuery({
    queryKey: ["pos-showflow-preview", projectId, mediaPath],
    queryFn: async () => {
      const { data: project } = await supabase
        .from("pos_projects")
        .select(
          "highlight_voiceover_asset_id, highlight_voiceover_gap_seconds, intro_to_episode_gap_seconds, intro_asset_id, intro_trim_seconds, cold_open_enabled, cold_open_start, cold_open_end, cold_open_clips, cold_open_gap_seconds",
        )
        .eq("id", projectId)
        .maybeSingle();
      const { data: assets } = await supabase
        .from("pos_show_assets")
        .select("id, name, storage_path, duration");
      const intro = (assets ?? []).find((a) => a.id === project?.intro_asset_id) ?? null;
      const voiceover = (assets ?? []).find((a) => a.id === project?.highlight_voiceover_asset_id) ?? null;
      const [mediaUrl, introUrl, voiceoverUrl] = await Promise.all([
        sign(mediaPath),
        sign(intro?.storage_path),
        sign(voiceover?.storage_path),
      ]);
      return {
        flow: (project ?? null) as unknown as PosShowFlow | null,
        intro,
        voiceover,
        mediaUrl,
        introUrl,
        voiceoverUrl,
      };
    },
    enabled: Boolean(projectId),
  });

  const steps = useMemo<Step[]>(() => {
    if (!data) return [];
    const list: Step[] = [];
    const clips = resolveColdOpenClips(data.flow);
    if (data.voiceoverUrl) {
      list.push({
        kind: "voiceover",
        label: "Female voice: Today on the podcast",
        url: data.voiceoverUrl,
        start: 0,
        end: Number(data.voiceover?.duration ?? 0) || 2,
      });
      list.push({ kind: "pause", label: "2-second pause", url: pauseUrl, start: 0, end: 2 });
    }
    if (data.mediaUrl) {
      clips.forEach((c, i) => {
        list.push({
          kind: "cold",
          label: `Cold cut ${i + 1} (${formatTime(c.start)} to ${formatTime(c.end)})`,
          url: data.mediaUrl as string,
          start: c.start,
          end: c.end,
        });
      });
    }
    if (data.introUrl) {
      const trim = Number(data.flow?.intro_trim_seconds ?? 0);
      const full = Number(data.intro?.duration ?? 0) || trim || 8;
      const end = trim > 0.2 ? Math.min(trim, full || trim) : full;
      list.push({
        kind: "sting",
        label: `${data.intro?.name ?? "Intro music"} sting (${end.toFixed(0)}s)`,
        url: data.introUrl,
        start: 0,
        end,
      });
      list.push({ kind: "pause", label: "2-second pause before episode", url: pauseUrl, start: 0, end: 2 });
    }
    if (data.mediaUrl) {
      list.push({
        kind: "episode",
        label: `Episode open (first ${EPISODE_TAIL_SECONDS}s)`,
        url: data.mediaUrl,
        start: 0,
        end: EPISODE_TAIL_SECONDS,
      });
    }
    return list;
  }, [data, pauseUrl]);

  const current = steps[index];

  const stop = useCallback(() => {
    audioRef.current?.pause();
    setPlaying(false);
  }, []);

  // Reset when the flow or media changes so a stale cut never keeps playing.
  useEffect(() => {
    stop();
    setIndex(0);
    setPosition(0);
  }, [steps, stop]);

  // Load the current step, then chain into the next one at the end of its range.
  useEffect(() => {
    const el = audioRef.current;
    if (!el || !current) return;
    if (el.src !== current.url) el.src = current.url;
    const seek = () => {
      if (Math.abs(el.currentTime - current.start) > 0.3) el.currentTime = current.start;
    };
    const onLoaded = () => {
      seek();
      if (playing) void el.play().catch(() => setPlaying(false));
    };
    const onTime = () => {
      setPosition(el.currentTime);
      if (el.currentTime >= current.end - 0.05) {
        if (index < steps.length - 1) {
          setIndex(index + 1);
        } else {
          el.pause();
          setPlaying(false);
        }
      }
    };
    const onEnded = () => {
      if (index < steps.length - 1) setIndex(index + 1);
      else setPlaying(false);
    };
    el.addEventListener("loadedmetadata", onLoaded);
    el.addEventListener("timeupdate", onTime);
    el.addEventListener("ended", onEnded);
    if (el.readyState >= 1) onLoaded();
    return () => {
      el.removeEventListener("loadedmetadata", onLoaded);
      el.removeEventListener("timeupdate", onTime);
      el.removeEventListener("ended", onEnded);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, index, steps.length]);

  const toggle = async () => {
    const el = audioRef.current;
    if (!el || !current) return;
    if (playing) {
      el.pause();
      setPlaying(false);
      return;
    }
    if (Math.abs(el.currentTime - current.start) > current.end - current.start) el.currentTime = current.start;
    setPlaying(true);
    try {
      await el.play();
    } catch {
      setPlaying(false);
    }
  };

  const restart = () => {
    stop();
    setIndex(0);
    const el = audioRef.current;
    if (el && steps[0]) el.currentTime = steps[0].start;
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Music className="h-4 w-4" /> Podcast opening preview
        </CardTitle>
        <CardDescription>
          Hear the female cue, exact pauses, highlights, trimmed intro, and episode opening in running order. This plays live from the show flow
          settings, so it reflects changes even before a new master render finishes.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {isLoading && <p className="text-sm text-muted-foreground">Loading show flow...</p>}
        {!isLoading && !steps.length && (
          <div className="flex items-start gap-2 rounded-md border border-dashed p-3 text-sm text-muted-foreground">
            <AlertTriangle className="mt-0.5 h-4 w-4" />
            <span>
              No cold cuts or intro music are set for this episode yet. Add them in the Show Flow tab, then come
              back to audition the open.
            </span>
          </div>
        )}
        {steps.length > 0 && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" onClick={toggle}>
                {playing ? <Pause className="mr-1 h-4 w-4" /> : <Play className="mr-1 h-4 w-4" />}
                {playing ? "Pause" : "Play open"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIndex(Math.min(index + 1, steps.length - 1))}
                disabled={index >= steps.length - 1}
              >
                <SkipForward className="mr-1 h-4 w-4" /> Next part
              </Button>
              <Button size="sm" variant="ghost" onClick={restart}>
                Start over
              </Button>
              {current && (
                <span className="text-xs text-muted-foreground">
                  {formatTime(Math.max(0, position - current.start))} / {formatTime(current.end - current.start)}
                </span>
              )}
            </div>
            <ol className="space-y-1 text-sm">
              {steps.map((s, i) => (
                <li
                  key={`${s.kind}-${i}`}
                  className={`flex items-center justify-between rounded-md border px-3 py-2 ${
                    i === index ? "border-primary bg-primary/5" : "border-border"
                  }`}
                >
                  <span className="truncate">{s.label}</span>
                  <Badge variant={i === index ? "default" : "secondary"}>
                    {s.kind === "voiceover"
                      ? "Voiceover"
                      : s.kind === "pause"
                        ? "Pause"
                        : s.kind === "cold"
                          ? "Highlight"
                          : s.kind === "sting"
                            ? "Music"
                            : "Episode"}
                  </Badge>
                </li>
              ))}
            </ol>
          </>
        )}
        <audio ref={audioRef} preload="metadata" className="hidden" />
      </CardContent>
    </Card>
  );
}

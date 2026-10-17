import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { formatTime, type PosSegment } from "@/lib/podcastos";
import { buildEditedTimeline, toEdited, toOriginal } from "@/lib/posEditedTimeline";
import type { PosShowFlow } from "@/hooks/usePosShowFlow";

interface Props {
  segments: PosSegment[];
  currentTime: number;
  onSeek: (seconds: number) => void;
  showFlow?: PosShowFlow;
}

/** Thin bar under the player: the episode after cuts, with intro, commercial and outro markers. */
export default function PlayerMarkerBar({ segments, currentTime, onSeek, showFlow }: Props) {
  const timeline = useMemo(() => buildEditedTimeline(segments), [segments]);
  const duration = Math.max(1, timeline.duration);
  const pct = (t: number) => `${(Math.min(Math.max(t, 0), duration) / duration) * 100}%`;

  const markers = [
    ...(showFlow?.intro_asset_id ? [{ key: "intro", at: 0, label: "Intro", cls: "bg-amber-500" }] : []),
    ...(showFlow?.ad_breaks ?? []).map((a, i) => ({
      key: a.id ?? `ad-${i}`,
      at: Math.min(a.at_seconds, duration),
      label: a.label || `Commercial ${i + 1}`,
      cls: "bg-destructive",
    })),
    ...(showFlow?.outro_asset_id ? [{ key: "outro", at: duration, label: "Outro", cls: "bg-amber-500" }] : []),
  ];

  const now = toEdited(timeline.pieces, currentTime);

  return (
    <div className="mt-3 space-y-1">
      <div
        className="relative h-6 cursor-pointer rounded bg-muted"
        role="slider"
        aria-label="Episode after cuts"
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={Math.round(now)}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const t = ((e.clientX - r.left) / r.width) * duration;
          onSeek(toOriginal(timeline.pieces, t));
        }}
      >
        <div className="pointer-events-none absolute inset-y-0 left-0 rounded bg-primary/30" style={{ width: pct(now) }} />
        {markers.map((m) => (
          <div
            key={m.key}
            title={`${m.label} at ${formatTime(m.at)}`}
            className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2"
            style={{ left: pct(m.at) }}
          >
            <div className={cn("h-full w-full", m.cls)} />
            <span
              className={cn(
                "absolute top-0.5 whitespace-nowrap rounded px-1 text-[10px] font-medium text-background",
                m.cls,
                m.at >= duration ? "right-1" : "left-1",
              )}
            >
              {m.label}
            </span>
          </div>
        ))}
        <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-foreground" style={{ left: pct(now) }} />
      </div>
      <p className="text-xs text-muted-foreground">
        {formatTime(now)} of {formatTime(duration)} after cuts. Click the bar to jump.
      </p>
    </div>
  );
}

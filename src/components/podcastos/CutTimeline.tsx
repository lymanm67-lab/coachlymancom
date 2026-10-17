import { useMemo, useRef, useState } from "react";
import { Play, Scissors, Undo2, X, ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatTime, type PosSegment } from "@/lib/podcastos";
import { usePosTimeCut } from "@/hooks/usePosTimeCut";
import { buildEditedTimeline, toEdited, toOriginal } from "@/lib/posEditedTimeline";

interface Props {
  projectId: string;
  segments: PosSegment[];
  currentTime: number;
  onSeek: (seconds: number) => void;
}

const ZOOMS = [1, 4, 12, 40];

/**
 * Visual cut editor: the whole recording as a strip. Drag across it to pick a
 * stretch, then delete it. Works for video and audio because it edits the same
 * cut list the export uses.
 */
export default function CutTimeline({ projectId, segments, currentTime, onSeek }: Props) {
  const { apply, undo, canUndo, busy } = usePosTimeCut(projectId, segments);
  const [zoomIdx, setZoomIdx] = useState(0);
  const [sel, setSel] = useState<{ a: number; b: number } | null>(null);
  const dragStart = useRef<number | null>(null);
  const moved = useRef(false);
  const stripRef = useRef<HTMLDivElement>(null);

  const timeline = useMemo(() => buildEditedTimeline(segments), [segments]);
  const pieces = timeline.pieces;
  const duration = Math.max(1, timeline.duration);
  const pct = (t: number) => `${(Math.min(Math.max(t, 0), duration) / duration) * 100}%`;

  const timeAt = (clientX: number) => {
    const rect = stripRef.current?.getBoundingClientRect();
    if (!rect) return 0;
    const ratio = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
    return Math.round(ratio * duration * 10) / 10;
  };

  const onDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    dragStart.current = timeAt(e.clientX);
    moved.current = false;
  };
  const onMove = (e: React.PointerEvent) => {
    if (dragStart.current === null) return;
    const t = timeAt(e.clientX);
    if (Math.abs(t - dragStart.current) > 0.2) moved.current = true;
    if (moved.current) setSel({ a: dragStart.current, b: t });
  };
  const onUp = (e: React.PointerEvent) => {
    if (dragStart.current !== null && !moved.current) {
      setSel(null);
      onSeek(toOriginal(pieces, timeAt(e.clientX)));
    }
    dragStart.current = null;
  };

  const from = sel ? Math.min(sel.a, sel.b) : 0;
  const to = sel ? Math.max(sel.a, sel.b) : 0;

  const nudge = (edge: "from" | "to", delta: number) => {
    if (!sel) return;
    const nf = edge === "from" ? Math.max(0, from + delta) : from;
    const nt = edge === "to" ? Math.min(duration, to + delta) : to;
    if (nt > nf) setSel({ a: nf, b: nt });
  };

  const del = async () => {
    if (!sel) return;
    if (await apply(toOriginal(pieces, from), toOriginal(pieces, to), `Cut ${formatTime(from)} to ${formatTime(to)}`)) setSel(null);
  };

  const zoom = ZOOMS[zoomIdx];

  return (
    <div className="space-y-2 rounded-lg border bg-card p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium">Cut by dragging</p>
          <p className="text-xs text-muted-foreground">
            Click to jump there. Drag across a stretch to select it, then press Delete stretch.
          </p>
        </div>
        <div className="flex items-center gap-1">
          <Button size="icon" variant="ghost" aria-label="Zoom out" disabled={zoomIdx === 0} onClick={() => setZoomIdx((z) => z - 1)}>
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="w-8 text-center text-xs text-muted-foreground">{zoom}x</span>
          <Button size="icon" variant="ghost" aria-label="Zoom in" disabled={zoomIdx === ZOOMS.length - 1} onClick={() => setZoomIdx((z) => z + 1)}>
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="outline" disabled={!canUndo || busy} onClick={undo}>
            <Undo2 className="mr-1 h-4 w-4" /> Undo cut
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div style={{ width: `${zoom * 100}%` }} className="min-w-full">
          <div
            ref={stripRef}
            className="relative h-16 cursor-crosshair select-none touch-none rounded-md bg-muted"
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            role="slider"
            aria-label="Recording timeline"
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-valuenow={Math.round(toEdited(pieces, currentTime))}
          >
            {pieces.map(({ seg: s, at, start, end }) => {
              const words = (s.edited_text ?? s.text ?? "").trim();
              const silentish = !words || words === "(pause)";
              return (
                <div
                  key={s.id}
                  title={`Recording ${formatTime(start)} to ${formatTime(end)}${silentish ? " (no words found)" : ""}`}
                  className={cn(
                    "pointer-events-none absolute inset-y-2 border-r border-background/40",
                    silentish ? "bg-muted-foreground/40" : "bg-primary/70",
                  )}
                  style={{ left: pct(at), width: `calc(${pct(at + end - start)} - ${pct(at)})` }}
                />
              );
            })}
            {sel && (
              <div
                className="pointer-events-none absolute inset-y-0 border-x-2 border-foreground bg-foreground/20"
                style={{ left: pct(from), width: `calc(${pct(to)} - ${pct(from)})` }}
              />
            )}
            <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-foreground" style={{ left: pct(toEdited(pieces, currentTime)) }} />
          </div>
          <div className="relative mt-1 h-4 text-[10px] text-muted-foreground">
            {Array.from({ length: 6 * zoom + 1 }, (_, i) => (i / (6 * zoom)) * duration).map((t, i, arr) => (
              <span
                key={i}
                className={cn("absolute", i === 0 ? "" : i === arr.length - 1 ? "-translate-x-full" : "-translate-x-1/2")}
                style={{ left: pct(t) }}
              >
                {formatTime(t)}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1"><span className="h-3 w-3 rounded-sm bg-primary/70" /> Talking</span>
        <span className="flex items-center gap-1"><span className="h-3 w-3 rounded-sm bg-muted-foreground/40" /> No words found, often a pause</span>
        <span>Cut parts are hidden. This strip shows the episode as it will play, without the intro.</span>
      </div>

      {sel && (
        <div className="flex flex-wrap items-center gap-2 rounded-md border p-2 text-sm">
          <span className="font-medium">
            {formatTime(from)} to {formatTime(to)} ({Math.round((to - from) * 10) / 10} sec)
          </span>
          <div className="flex items-center gap-1">
            <span className="text-xs text-muted-foreground">Start</span>
            <Button size="sm" variant="ghost" onClick={() => nudge("from", -0.5)}>-0.5s</Button>
            <Button size="sm" variant="ghost" onClick={() => nudge("from", 0.5)}>+0.5s</Button>
            <span className="ml-2 text-xs text-muted-foreground">End</span>
            <Button size="sm" variant="ghost" onClick={() => nudge("to", -0.5)}>-0.5s</Button>
            <Button size="sm" variant="ghost" onClick={() => nudge("to", 0.5)}>+0.5s</Button>
          </div>
          <div className="ml-auto flex gap-2">
            <Button size="sm" variant="outline" onClick={() => onSeek(toOriginal(pieces, Math.max(0, from - 2)))}>
              <Play className="mr-1 h-4 w-4" /> Play around it
            </Button>
            <Button size="sm" variant="destructive" disabled={busy} onClick={del}>
              <Scissors className="mr-1 h-4 w-4" /> Delete stretch
            </Button>
            <Button size="icon" variant="ghost" aria-label="Clear selection" onClick={() => setSel(null)}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

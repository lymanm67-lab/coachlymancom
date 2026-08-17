import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatTime } from "@/lib/podcastos";

interface Props {
  /** Signed URL for the episode master audio or video. */
  mediaUrl?: string | null;
  start: number;
  end: number;
  label?: string;
}

/** Auditions one cold open range from the episode media without leaving the panel. */
export default function ColdCutPlayer({ mediaUrl, start, end, label }: Props) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(start);

  const length = Math.max(0, end - start);

  // Stop at the end of the range so one cut never bleeds into the next.
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const onTime = () => {
      setPosition(el.currentTime);
      if (el.currentTime >= end) {
        el.pause();
        setPlaying(false);
      }
    };
    const onEnded = () => setPlaying(false);
    el.addEventListener("timeupdate", onTime);
    el.addEventListener("ended", onEnded);
    return () => {
      el.removeEventListener("timeupdate", onTime);
      el.removeEventListener("ended", onEnded);
    };
  }, [end]);

  const toggle = async () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
      return;
    }
    if (el.currentTime < start || el.currentTime >= end) el.currentTime = start;
    try {
      await el.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  if (!mediaUrl) {
    return <p className="text-xs text-muted-foreground">Upload or record episode audio to audition this cut.</p>;
  }

  const pct = length > 0 ? Math.min(100, Math.max(0, ((position - start) / length) * 100)) : 0;

  return (
    <div className="flex items-center gap-3">
      <audio ref={audioRef} src={mediaUrl} preload="metadata" className="hidden" />
      <Button size="sm" variant="outline" onClick={toggle}>
        {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        <span className="ml-2">{playing ? "Pause" : "Audition"}</span>
      </Button>
      <div className="flex-1">
        <div className="h-1.5 w-full rounded bg-muted">
          <div className="h-1.5 rounded bg-primary transition-all" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          {label ? `${label} · ` : ""}
          {formatTime(start)} to {formatTime(end)} · {length.toFixed(1)}s
        </p>
      </div>
    </div>
  );
}

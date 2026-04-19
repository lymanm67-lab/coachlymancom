import { useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Volume2, VolumeX, Loader2, Info } from "lucide-react";

interface TabIntroNarrationProps {
  title: string;
  /** Short paragraph shown on screen + read aloud */
  overview: string;
  voiceId?: string;
  /** Tailwind accent color class for the icon (e.g. "text-fuchsia-400") */
  accentClass?: string;
}

/**
 * Reusable narrated tab intro. Shows a short overview at the top of a hub tab
 * and lets the user click "Listen" to hear it via ElevenLabs TTS.
 */
export function TabIntroNarration({
  title,
  overview,
  voiceId = "gyXGf6WExgNvq2dyemv3",
  accentClass = "text-fuchsia-400",
}: TabIntroNarrationProps) {
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const toggle = async () => {
    if (playing && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setPlaying(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-tts`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: overview, voiceId }),
        }
      );
      if (!res.ok) throw new Error("TTS failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => { setPlaying(false); URL.revokeObjectURL(url); };
      await audio.play();
      setPlaying(true);
    } catch (e) {
      console.error("Tab intro TTS error:", e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-4 mb-4 bg-card/60 border-border">
      <div className="flex items-start gap-3">
        <div className={`mt-0.5 ${accentClass}`}>
          <Info className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-3 mb-1">
            <h2 className="text-sm font-bold text-foreground tracking-tight antialiased subpixel-antialiased font-serif">{title}</h2>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={toggle}
              className="h-7 px-2 text-xs gap-1.5 shrink-0"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                : playing ? <VolumeX className="w-3.5 h-3.5" />
                : <Volume2 className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{playing ? "Stop" : "Listen"}</span>
            </Button>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">{overview}</p>
        </div>
      </div>
    </Card>
  );
}

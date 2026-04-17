import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Volume2, VolumeX, Loader2 } from "lucide-react";

interface SectionTTSButtonProps {
  text: string;
  voiceId?: string;
  label?: string;
}

/**
 * Lightweight inline TTS button — narrates a "how to read & next steps" blurb
 * for individual chart/data sections. Reuses the elevenlabs-tts edge function.
 */
export function SectionTTSButton({
  text,
  voiceId = "gyXGf6WExgNvq2dyemv3",
  label = "Narrate section",
}: SectionTTSButtonProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handleClick = async () => {
    if (isPlaying && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-tts`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, voiceId }),
        }
      );
      if (!response.ok) throw new Error("TTS request failed");
      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      audio.onended = () => {
        setIsPlaying(false);
        URL.revokeObjectURL(audioUrl);
      };
      await audio.play();
      setIsPlaying(true);
    } catch (e) {
      console.error("Section TTS error:", e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      onClick={handleClick}
      className="h-7 px-2 text-xs gap-1.5 shrink-0"
      aria-label={label}
      title={label}
    >
      {isLoading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : isPlaying ? (
        <VolumeX className="w-3.5 h-3.5" />
      ) : (
        <Volume2 className="w-3.5 h-3.5" />
      )}
      <span className="hidden sm:inline">{isPlaying ? "Stop" : "Listen"}</span>
    </Button>
  );
}

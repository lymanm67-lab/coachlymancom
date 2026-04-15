import { useState, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Volume2, VolumeX, Loader2, BookOpen, ChevronDown, ChevronUp } from "lucide-react";

interface Step {
  title: string;
  description: string;
}

interface SettingsOverviewPanelProps {
  title: string;
  subtitle: string;
  overview: string;
  steps: Step[];
  ttsText: string;
  icon: React.ReactNode;
  accentColor?: string;
}

export function SettingsOverviewPanel({
  title,
  subtitle,
  overview,
  steps,
  ttsText,
  icon,
  accentColor = "text-primary",
}: SettingsOverviewPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handleTTS = async () => {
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
          body: JSON.stringify({
            text: ttsText,
            voiceId: "gyXGf6WExgNvq2dyemv3",
          }),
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
    } catch (error) {
      console.error("TTS error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5 mb-6">
      <CardContent className="p-5 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl bg-background/60 border border-border/50 ${accentColor}`}>
              {icon}
            </div>
            <div>
              <h3 className="font-semibold text-base flex items-center gap-2">
                {title}
                <Badge variant="outline" className="text-[10px]">Guide</Badge>
              </h3>
              <p className="text-xs text-muted-foreground">{subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleTTS}
              disabled={isLoading}
              className="gap-1.5 text-xs"
            >
              {isLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : isPlaying ? (
                <VolumeX className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
              {isPlaying ? "Stop" : "Listen"}
            </Button>
          </div>
        </div>

        {/* Overview text */}
        <p className="text-sm text-muted-foreground leading-relaxed">{overview}</p>

        {/* Quick Start toggle */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
        >
          <BookOpen className="w-3.5 h-3.5" />
          Quick Start Guide
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        {expanded && (
          <div className="rounded-lg border border-border/50 bg-background/40 p-4 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
            <ol className="space-y-3">
              {steps.map((step, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-xs font-medium text-foreground">{step.title}</p>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

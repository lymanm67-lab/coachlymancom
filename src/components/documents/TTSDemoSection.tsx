import { useState, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Pause, Volume2, Calendar } from "lucide-react";
import { format } from "date-fns";
import { DocumentSection } from "./DocumentChrome";
import { DocumentBrand } from "./brandConfig";

interface TTSDemoSectionProps {
  brand: DocumentBrand;
  ttsOverview?: string | null;
  demoAudioUrl?: string | null;
  demoDate?: string | null;
}

const TTSDemoSection = ({ brand, ttsOverview, demoAudioUrl, demoDate }: TTSDemoSectionProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  if (!ttsOverview && !demoAudioUrl && !demoDate) return null;

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = () => {
    const audio = audioRef.current;
    if (audio && audio.duration) {
      setProgress((audio.currentTime / audio.duration) * 100);
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !audio.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    audio.currentTime = pct * audio.duration;
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  return (
    <DocumentSection title="Text-to-Speech Overview & Demo" brand={brand} variant="highlight">
      <div className="space-y-4">
        {ttsOverview && (
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{ttsOverview}</p>
        )}

        {demoDate && (
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="w-4 h-4" style={{ color: `hsl(${brand.accentColor})` }} />
            <span className="text-muted-foreground">Demo Date:</span>
            <span className="font-semibold text-foreground">
              {format(new Date(demoDate + "T00:00:00"), "MMMM d, yyyy")}
            </span>
          </div>
        )}

        {demoAudioUrl && (
          <Card className="border-border/50 bg-muted/20">
            <CardContent className="p-4">
              <audio
                ref={audioRef}
                src={demoAudioUrl}
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
                onEnded={() => { setIsPlaying(false); setProgress(0); }}
                preload="metadata"
              />
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-10 w-10 rounded-full shrink-0"
                  style={{ borderColor: `hsl(${brand.accentColor} / 0.4)`, color: `hsl(${brand.accentColor})` }}
                  onClick={togglePlay}
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </Button>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <Volume2 className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-xs font-medium text-foreground">TTS Demo</span>
                  </div>
                  <div
                    className="h-1.5 rounded-full bg-muted cursor-pointer"
                    onClick={handleSeek}
                  >
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${progress}%`, backgroundColor: `hsl(${brand.accentColor})` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span>{formatTime((progress / 100) * duration)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DocumentSection>
  );
};

export default TTSDemoSection;

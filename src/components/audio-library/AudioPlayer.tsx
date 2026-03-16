import { useRef, useState, useEffect, useCallback } from "react";
import {
  Play, Pause, SkipBack, SkipForward, Volume2, VolumeX,
  Bookmark, Download, RotateCcw, RotateCw, Gauge,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useUpdateListenHistory, useToggleBookmark, type AudioTrack } from "@/hooks/useAudioLibrary";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface AudioPlayerProps {
  track: AudioTrack;
  tracks?: AudioTrack[];
  onTrackChange?: (track: AudioTrack) => void;
  className?: string;
}

const formatTime = (s: number) => {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
};

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

const AudioPlayer = ({ track, tracks, onTrackChange, className }: AudioPlayerProps) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(track.duration_seconds || 0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [isBookmarked, setIsBookmarked] = useState(false);

  const updateHistory = useUpdateListenHistory();
  const toggleBookmark = useToggleBookmark();

  // Save progress every 10 seconds
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      if (audioRef.current) {
        updateHistory.mutate({
          trackId: track.id,
          progress: Math.floor(audioRef.current.currentTime),
          completed: audioRef.current.currentTime >= audioRef.current.duration - 2,
        });
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [isPlaying, track.id]);

  const togglePlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch (err) {
        console.error("Playback error:", err);
      }
    }
  }, [isPlaying]);

  const skip = (seconds: number) => {
    const audio = audioRef.current;
    if (audio) audio.currentTime = Math.max(0, Math.min(audio.duration, audio.currentTime + seconds));
  };

  const handlePrev = () => {
    if (!tracks || !onTrackChange) return;
    const idx = tracks.findIndex((t) => t.id === track.id);
    if (idx > 0) onTrackChange(tracks[idx - 1]);
  };

  const handleNext = () => {
    if (!tracks || !onTrackChange) return;
    const idx = tracks.findIndex((t) => t.id === track.id);
    if (idx < tracks.length - 1) onTrackChange(tracks[idx + 1]);
  };

  const handleSeek = (value: number[]) => {
    const audio = audioRef.current;
    if (audio) audio.currentTime = value[0];
  };

  const handleBookmark = () => {
    toggleBookmark.mutate(
      { trackId: track.id, position: Math.floor(currentTime) },
      {
        onSuccess: (result) => {
          setIsBookmarked(result.action === "added");
          toast.success(result.action === "added" ? "Bookmarked!" : "Bookmark removed");
        },
        onError: () => toast.error("Sign in to bookmark tracks"),
      }
    );
  };

  const handleDownload = () => {
    if (track.audio_url) {
      const a = document.createElement("a");
      a.href = track.audio_url;
      a.download = `${track.title}.mp3`;
      a.click();
      toast.success("Download started");
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = speed;
  }, [speed]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  // Reset when track changes
  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = 0;
      audio.load();
    }
  }, [track.id]);

  return (
    <div className={cn("bg-card border border-border rounded-2xl p-6 space-y-4", className)}>
      {/* Track info */}
      <div className="flex items-start gap-4">
        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-accent/30 to-primary/30 flex items-center justify-center shrink-0">
          <Volume2 className="w-7 h-7 text-accent" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-display font-bold text-foreground truncate">{track.title}</h3>
          {track.description && (
            <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{track.description}</p>
          )}
          <p className="text-xs text-muted-foreground mt-1">
            Dr. Lyman Montgomery · {formatTime(duration)}
          </p>
        </div>
      </div>

      <audio
        ref={audioRef}
        src={track.audio_url || ""}
        preload="metadata"
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration || track.duration_seconds || 0)}
        onEnded={() => {
          setIsPlaying(false);
          handleNext();
        }}
      />

      {/* Progress */}
      <div className="space-y-1">
        <Slider
          value={[currentTime]}
          max={duration || 1}
          step={1}
          onValueChange={handleSeek}
          className="cursor-pointer"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          {/* Speed */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground">
                <Gauge className="w-3.5 h-3.5 mr-1" />
                {speed}x
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {SPEEDS.map((s) => (
                <DropdownMenuItem key={s} onClick={() => setSpeed(s)} className={s === speed ? "bg-accent/10" : ""}>
                  {s}x
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={handlePrev} disabled={!tracks || tracks[0]?.id === track.id}>
            <SkipBack className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => skip(-15)}>
            <RotateCcw className="w-4 h-4" />
          </Button>
          <Button
            onClick={togglePlay}
            size="icon"
            className="h-12 w-12 rounded-full bg-accent text-accent-foreground hover:bg-accent/90 shadow-lg"
          >
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => skip(30)}>
            <RotateCw className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={handleNext} disabled={!tracks || tracks[tracks.length - 1]?.id === track.id}>
            <SkipForward className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleBookmark}>
            <Bookmark className={cn("w-4 h-4", isBookmarked && "fill-accent text-accent")} />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleDownload}>
            <Download className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setIsMuted(!isMuted)}>
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AudioPlayer;

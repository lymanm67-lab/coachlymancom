import { useRef, useState, useEffect, useCallback } from "react";
import { Play, Pause, Volume2, VolumeX, Maximize } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface VSLPlayerProps {
  videoUrl: string;
  audioUrl?: string;
  poster?: string;
  className?: string;
}

/**
 * Synced VSL Player: plays a silent AI video with a separate ElevenLabs narration track.
 * Falls back to standard video player if no audioUrl provided.
 */
const VSLPlayer = ({ videoUrl, audioUrl, poster, className }: VSLPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [videoError, setVideoError] = useState(false);

  // Sync video and audio playback
  const togglePlay = useCallback(async () => {
    const video = videoRef.current;
    const audio = audioRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
      audio?.pause();
      setIsPlaying(false);
    } else {
      try {
        // Sync start times
        if (audio) {
          audio.currentTime = video.currentTime;
        }
        await video.play();
        if (audio) await audio.play();
        setIsPlaying(true);
      } catch (err) {
        console.error("Playback error:", err);
      }
    }
  }, [isPlaying]);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    const video = videoRef.current;
    if (audio) {
      audio.muted = !audio.muted;
      setIsMuted(audio.muted);
    } else if (video) {
      video.muted = !video.muted;
      setIsMuted(video.muted);
    }
  }, []);

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      el.requestFullscreen();
    }
  }, []);

  // Progress tracking
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      if (video.duration) {
        setProgress((video.currentTime / video.duration) * 100);
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
      // Loop video if audio is still playing
      const audio = audioRef.current;
      if (audio && !audio.ended) {
        video.currentTime = 0;
        video.play();
      }
    };

    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("ended", handleEnded);
    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("ended", handleEnded);
    };
  }, []);

  // Auto-hide controls
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(() => setShowControls(false), 3000);
    return () => clearTimeout(timer);
  }, [isPlaying, showControls]);

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    const video = videoRef.current;
    const audio = audioRef.current;
    if (video && video.duration) {
      video.currentTime = pct * video.duration;
      if (audio) audio.currentTime = pct * video.duration;
    }
  };

  // Audio-only fallback when video fails to load
  if (videoError && audioUrl) {
    return (
      <div className={cn("relative rounded-xl overflow-hidden bg-gradient-to-br from-black to-gray-900 flex flex-col items-center justify-center aspect-video", className)}>
        <div className="text-center p-6">
          <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center mx-auto mb-4">
            <Volume2 className="w-7 h-7 text-accent" />
          </div>
          <p className="text-white/80 text-sm font-body mb-4">🎧 Listen to the narration</p>
          <audio controls className="w-full max-w-xs" preload="metadata">
            <source src={audioUrl} type="audio/mpeg" />
          </audio>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={cn("relative rounded-xl overflow-hidden bg-black group cursor-pointer aspect-video", className)}
      onMouseMove={() => setShowControls(true)}
      onClick={togglePlay}
    >
      <video
        ref={videoRef}
        src={videoUrl}
        poster={poster}
        className="w-full h-full object-contain"
        muted={!audioUrl}
        preload="metadata"
        playsInline
        loop={!!audioUrl}
        onError={() => setVideoError(true)}
      />
      {audioUrl && <audio ref={audioRef} src={audioUrl} preload="metadata" />}

      {/* Play overlay */}
      {!isPlaying && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40">
          <div className="w-16 h-16 rounded-full bg-accent/90 flex items-center justify-center shadow-lg">
            <Play className="w-7 h-7 text-accent-foreground ml-1" />
          </div>
        </div>
      )}

      {/* Controls bar */}
      <div
        className={cn(
          "absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3 transition-opacity",
          showControls || !isPlaying ? "opacity-100" : "opacity-0"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Progress bar */}
        <div className="h-1 bg-white/20 rounded-full mb-2 cursor-pointer" onClick={handleSeek}>
          <div
            className="h-full bg-accent rounded-full transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={togglePlay}
              className="text-white hover:text-accent hover:bg-white/10 h-8 w-8 p-0"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </Button>
            {(audioUrl || videoUrl) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleMute}
                className="text-white hover:text-accent hover:bg-white/10 h-8 w-8 p-0"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </Button>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleFullscreen}
            className="text-white hover:text-accent hover:bg-white/10 h-8 w-8 p-0"
          >
            <Maximize className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default VSLPlayer;

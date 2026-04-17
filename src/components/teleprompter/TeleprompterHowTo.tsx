import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Play, Pause, Square, Loader2, X, Volume2, AlertTriangle, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Props {
  onClose: () => void;
}

const HOW_TO_STEPS: { title: string; body: string }[] = [
  { title: "1. Load or paste your script", body: "Use Paste, the Library, or one of the built-in scripts. Keep paragraphs short for natural pacing." },
  { title: "2. Set speed and font size", body: "Speed 4 to 6 fits most speakers. Font 36 to 48 reads well from two to three feet away." },
  { title: "3. Use Flow mode for hands-free", body: "Click Flow. Speak naturally and the script keeps pace with your voice. Best in Chrome or Edge." },
  { title: "4. Pair a phone as Remote", body: "Click Remote, then scan the code from your phone at /teleprompter/remote. Control play, pause, speed, and font from across the room." },
  { title: "5. Turn on the camera and record", body: "Toggle Cam On to overlay the script on your camera feed. Hit Record, then download or save to cloud when done." },
];

const PITFALLS: { title: string; body: string }[] = [
  { title: "Flow mode in Safari or Firefox", body: "Voice scrolling needs the Web Speech API. Use Chrome or Edge on desktop. Safari has partial support, Firefox does not." },
  { title: "Microphone blocked", body: "If Flow does not respond, check the browser address bar for a blocked mic icon. Allow microphone, then click Flow again." },
  { title: "Eyes drifting off camera", body: "Place the teleprompter directly under or behind your lens. Reading the middle third of the screen keeps your eye line on camera." },
  { title: "Recording without HTTPS", body: "Camera and microphone only work on secure pages. The preview and production URLs are fine. Local file paths are not." },
  { title: "Long single-take recordings", body: "Recordings stream to memory. For takes longer than 10 minutes, save to cloud in segments to avoid browser slowdowns." },
  { title: "Remote disconnects", body: "Remote uses real-time channels. If it drops, click Stop on both devices and re-pair with a fresh code." },
];

const NARRATION = `Welcome to the Coach Lyman Teleprompter. Here is how to get the most out of it. First, load or paste your script. Use the paste button, the library, or one of the built-in scripts. Second, set your speed and font size. Speed four to six fits most speakers. Font thirty-six to forty-eight reads well. Third, turn on Flow mode for hands-free scrolling. Speak naturally and the script keeps pace with your voice. Fourth, pair your phone as a remote control by scanning the code. Finally, turn on the camera and hit record. A few pitfalls to avoid. Flow mode works best in Chrome or Edge. Make sure your microphone is allowed. Place the teleprompter directly under your lens to keep your eye line natural. And for long recordings, save to cloud in segments. You are ready to roll.`;

export function TeleprompterHowTo({ onClose }: Props) {
  const { toast } = useToast();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const blobUrlRef = useRef<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [hasAudio, setHasAudio] = useState(false);

  useEffect(() => {
    return () => {
      if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
      if (blobUrlRef.current) { URL.revokeObjectURL(blobUrlRef.current); blobUrlRef.current = null; }
    };
  }, []);

  const ensureAudio = async () => {
    if (audioRef.current) return audioRef.current;
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("elevenlabs-tts", {
        body: { text: NARRATION, voiceId: "EXAVITQu4vr4xnSDxMaL" }, // Sarah — clear, friendly
      });
      if (error) throw error;
      // Edge function returns raw MP3 bytes; supabase-js exposes them as Blob
      const blob = data instanceof Blob ? data : new Blob([data as ArrayBuffer], { type: "audio/mpeg" });
      const url = URL.createObjectURL(blob);
      blobUrlRef.current = url;
      const audio = new Audio(url);
      audio.onended = () => setPlaying(false);
      audio.onerror = () => { setPlaying(false); toast({ title: "Audio playback failed", variant: "destructive" }); };
      audioRef.current = audio;
      setHasAudio(true);
      return audio;
    } catch (e: any) {
      toast({ title: "Could not load narration", description: e?.message || "Try again in a moment.", variant: "destructive" });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const handlePlay = async () => {
    const audio = await ensureAudio();
    if (!audio) return;
    try { await audio.play(); setPlaying(true); } catch { /* user gesture required */ }
  };

  const handlePause = () => {
    audioRef.current?.pause();
    setPlaying(false);
  };

  const handleStop = () => {
    if (!audioRef.current) return;
    audioRef.current.pause();
    audioRef.current.currentTime = 0;
    setPlaying(false);
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-lg p-4 space-y-4">
      {/* Header + TTS controls */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-300" />
          <h3 className="text-white text-sm font-semibold">How to use the Teleprompter</h3>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-white/50 text-[10px] flex items-center gap-1 mr-1"><Volume2 className="w-3 h-3" /> Narrate</span>
          {!playing ? (
            <Button onClick={handlePlay} size="sm" disabled={loading}
              className="h-8 w-8 p-0 bg-accent hover:bg-accent/80 text-white" aria-label="Play narration">
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
            </Button>
          ) : (
            <Button onClick={handlePause} size="sm"
              className="h-8 w-8 p-0 bg-white/10 hover:bg-white/20 text-white" aria-label="Pause narration">
              <Pause className="w-3.5 h-3.5" />
            </Button>
          )}
          <Button onClick={handleStop} size="sm" disabled={!hasAudio}
            variant="outline"
            className="h-8 w-8 p-0 border-white/20 text-white hover:bg-white/10 disabled:opacity-40" aria-label="Stop narration">
            <Square className="w-3.5 h-3.5" />
          </Button>
          <Button onClick={onClose} size="sm" variant="ghost" className="h-8 w-8 p-0 text-white/50 hover:text-white" aria-label="Close">
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Steps */}
      <div className="grid md:grid-cols-2 gap-3">
        <div className="space-y-2">
          <h4 className="text-white/70 text-xs font-semibold uppercase tracking-wider">Quick start</h4>
          <ul className="space-y-1.5">
            {HOW_TO_STEPS.map((step) => (
              <li key={step.title} className="bg-white/5 rounded-md px-3 py-2">
                <p className="text-white text-xs font-medium">{step.title}</p>
                <p className="text-white/60 text-[11px] leading-relaxed mt-0.5">{step.body}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* Pitfalls */}
        <div className="space-y-2">
          <h4 className="text-amber-300/80 text-xs font-semibold uppercase tracking-wider flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" /> Pitfalls to avoid
          </h4>
          <ul className="space-y-1.5">
            {PITFALLS.map((p) => (
              <li key={p.title} className="bg-amber-500/5 border border-amber-400/10 rounded-md px-3 py-2">
                <p className="text-amber-200/90 text-xs font-medium">{p.title}</p>
                <p className="text-white/60 text-[11px] leading-relaxed mt-0.5">{p.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="text-white/30 text-[10px] text-center">
        Shortcuts: Space play or pause, Up or Down for speed, R to reset, F for fullscreen.
      </p>
    </div>
  );
}

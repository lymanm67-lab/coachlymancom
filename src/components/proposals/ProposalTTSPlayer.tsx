import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Volume2, Pause, Loader2, SkipForward, X } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

interface ProposalTTSPlayerProps {
  sections: Array<{ title: string; content: string }>;
  summary?: string | null;
  brandAccent: string;
  brandPrimary: string;
}

function chunkText(text: string, maxLen = 4500): string[] {
  if (text.length <= maxLen) return [text];
  const chunks: string[] = [];
  let remaining = text;
  while (remaining.length > 0) {
    if (remaining.length <= maxLen) {
      chunks.push(remaining);
      break;
    }
    let cut = remaining.lastIndexOf(". ", maxLen);
    if (cut < maxLen * 0.5) cut = remaining.lastIndexOf("\n", maxLen);
    if (cut < maxLen * 0.3) cut = maxLen;
    chunks.push(remaining.slice(0, cut + 1).trim());
    remaining = remaining.slice(cut + 1).trim();
  }
  return chunks;
}

const ProposalTTSPlayer = ({ sections, summary, brandAccent, brandPrimary }: ProposalTTSPlayerProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentSection, setCurrentSection] = useState("");
  const [expanded, setExpanded] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const abortRef = useRef(false);

  const buildScript = useCallback(() => {
    const parts: { label: string; text: string }[] = [];
    if (summary) {
      parts.push({ label: "Executive Summary", text: summary });
    }
    for (const sec of sections) {
      // Clean bullet markers for smoother narration
      const cleaned = sec.content
        .replace(/^- /gm, "")
        .replace(/\n{2,}/g, ". ");
      parts.push({ label: sec.title, text: `${sec.title}. ${cleaned}` });
    }
    return parts;
  }, [sections, summary]);

  const fetchAudio = async (text: string): Promise<string> => {
    const resp = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-tts`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ text }),
      }
    );
    if (!resp.ok) throw new Error("TTS failed");
    const blob = await resp.blob();
    return URL.createObjectURL(blob);
  };

  const playAll = useCallback(async () => {
    abortRef.current = false;
    setIsPlaying(true);
    setExpanded(true);
    const script = buildScript();

    for (const part of script) {
      if (abortRef.current) break;
      setCurrentSection(part.label);

      const chunks = chunkText(part.text);
      for (const chunk of chunks) {
        if (abortRef.current) break;
        setIsLoading(true);
        try {
          const url = await fetchAudio(chunk);
          setIsLoading(false);
          if (abortRef.current) break;

          await new Promise<void>((resolve, reject) => {
            const audio = new Audio(url);
            audioRef.current = audio;
            audio.onended = () => { URL.revokeObjectURL(url); resolve(); };
            audio.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Playback error")); };
            audio.play().catch(reject);
          });
        } catch (err) {
          if (!abortRef.current) {
            toast.error("Audio playback failed");
          }
          setIsLoading(false);
          break;
        }
      }
    }

    setIsPlaying(false);
    setIsLoading(false);
    setCurrentSection("");
  }, [buildScript]);

  const stop = useCallback(() => {
    abortRef.current = true;
    audioRef.current?.pause();
    audioRef.current = null;
    setIsPlaying(false);
    setIsLoading(false);
    setCurrentSection("");
  }, []);

  const skip = useCallback(() => {
    audioRef.current?.pause();
    audioRef.current?.dispatchEvent(new Event("ended"));
  }, []);

  return (
    <div className="fixed bottom-6 right-6 z-50 print:hidden">
      <AnimatePresence>
        {expanded && isPlaying && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute bottom-16 right-0 w-72 rounded-xl shadow-2xl border border-slate-200 bg-white p-4 mb-2"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                Now Reading
              </span>
              <button onClick={() => setExpanded(false)} className="text-slate-300 hover:text-slate-500">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-sm font-semibold text-slate-800 truncate">{currentSection}</p>
            {isLoading && (
              <div className="flex items-center gap-2 mt-2 text-xs text-slate-400">
                <Loader2 className="w-3 h-3 animate-spin" />
                <span>Generating audio...</span>
              </div>
            )}
            {!isLoading && (
              <div className="flex items-center gap-1.5 mt-3">
                {/* Animated bars */}
                <div className="flex items-end gap-0.5 h-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <motion.div
                      key={i}
                      className="w-1 rounded-full"
                      style={{ backgroundColor: `hsl(${brandAccent})` }}
                      animate={{ height: [4, 12 + Math.random() * 4, 6, 14, 4] }}
                      transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.1 }}
                    />
                  ))}
                </div>
                <button onClick={skip} className="ml-auto text-slate-400 hover:text-slate-600" title="Skip section">
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {!isPlaying ? (
        <Button
          onClick={playAll}
          className="rounded-full h-14 w-14 shadow-xl hover:shadow-2xl transition-all"
          style={{
            backgroundColor: `hsl(${brandPrimary})`,
            color: "white",
          }}
          title="Listen to this proposal"
        >
          <Volume2 className="w-6 h-6" />
        </Button>
      ) : (
        <Button
          onClick={stop}
          className="rounded-full h-14 w-14 shadow-xl hover:shadow-2xl transition-all"
          style={{
            backgroundColor: `hsl(${brandAccent})`,
            color: "white",
          }}
          title="Stop listening"
        >
          <Pause className="w-6 h-6" />
        </Button>
      )}
    </div>
  );
};

export default ProposalTTSPlayer;

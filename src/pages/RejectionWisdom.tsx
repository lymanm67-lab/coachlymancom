import { Helmet } from "react-helmet-async";
import { useState, useRef } from "react";
import RRALayout from "@/components/rejection-advantage/RRALayout";
import { Button } from "@/components/ui/button";
import { Volume2, Pause, Play, Lock, Headphones, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

interface WisdomTrack {
  id: string;
  title: string;
  description: string;
  duration: string;
  framework: string;
  tier: "free" | "premium";
}

const WISDOM_TRACKS: WisdomTrack[] = [
  { id: "w1", title: "Rejection Is Redirection", description: "Why every 'no' is actually a compass pointing you toward your 'yes.' Learn the T in CAN'T — how trust transforms rejection into navigation.", duration: "2:30", framework: "CAN'T Model — Trust", tier: "free" },
  { id: "w2", title: "The Closed Fist vs. Open Hand", description: "When rejection hits, we clench. The F.I.S.T. framework teaches you to open your hand — moving from wrong interpretation to empowering truth.", duration: "3:15", framework: "F.I.S.T. Framework", tier: "free" },
  { id: "w3", title: "The Mask You Wear to Work", description: "The Performer mask makes you chase achievements to avoid being truly seen. What if your next rejection is actually permission to stop performing?", duration: "4:00", framework: "Shattered Masks — Performer", tier: "free" },
  { id: "w4", title: "The Cost of Not Asking", description: "The C in CAN'T stands for Cost — but we always calculate the cost of rejection. We never calculate the cost of silence.", duration: "2:45", framework: "CAN'T Model — Cost", tier: "premium" },
  { id: "w5", title: "100 Rejections: The Science", description: "Why psychologists prescribe rejection exposure therapy, and how logging 100 rejections literally rewires your amygdala response.", duration: "5:00", framework: "100 Rejections Challenge", tier: "premium" },
  { id: "w6", title: "When Family Doesn't Believe", description: "The hardest rejections come from people who love you. How to hold your vision without holding a grudge.", duration: "3:30", framework: "Domain: Family", tier: "free" },
  { id: "w7", title: "The Pleaser's Prison", description: "The Pleaser mask says 'yes' to everything to avoid the pain of 'no.' But every false yes is a rejection of yourself.", duration: "3:00", framework: "Shattered Masks — Pleaser", tier: "premium" },
  { id: "w8", title: "From Interpretation to Truth", description: "Your mind creates stories at the speed of light. This lesson teaches you to slow down between what happened and what you decided it means.", duration: "4:15", framework: "F.I.S.T. — Interpretation to Truth", tier: "premium" },
  { id: "w9", title: "Authority Is Not Permission", description: "The A in CAN'T: 'I don't have authority.' But courage doesn't wait for permission. Leaders create their own authority through action.", duration: "2:50", framework: "CAN'T Model — Authority", tier: "free" },
  { id: "w10", title: "The Daily Courage Habit", description: "One micro-rejection per day for 30 days. The compound interest of courage and why small asks build unshakeable confidence.", duration: "3:45", framework: "Daily Courage Loop", tier: "premium" },
];

export default function RejectionWisdom() {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const playTrack = async (track: WisdomTrack) => {
    if (track.tier === "premium") {
      toast.info("Premium track — upgrade to Audio Library Premium for full access.", { action: { label: "Learn More", onClick: () => window.location.href = "/audio-library/subscribe" } });
      return;
    }

    if (playingId === track.id) {
      audioRef.current?.pause();
      setPlayingId(null);
      return;
    }

    setLoadingId(track.id);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-tts`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({
            text: track.description,
            voiceId: "gyXGf6WExgNvq2dyemv3",
          }),
        }
      );

      if (!response.ok) throw new Error("TTS failed");

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);

      if (audioRef.current) {
        audioRef.current.pause();
        URL.revokeObjectURL(audioRef.current.src);
      }

      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      audio.onended = () => setPlayingId(null);
      await audio.play();
      setPlayingId(track.id);
    } catch (e) {
      console.error("TTS error:", e);
      toast.error("Could not generate audio. Please try again.");
    } finally {
      setLoadingId(null);
    }
  };

  const freeTracks = WISDOM_TRACKS.filter(t => t.tier === "free");
  const premiumTracks = WISDOM_TRACKS.filter(t => t.tier === "premium");

  return (
    <RRALayout>
      <Helmet>
        <title>Audio Wisdom — The Rejection Advantage™</title>
        <meta name="description" content="Short narrated lessons on rejection resilience by Dr. Lyman Montgomery. CAN'T Model, F.I.S.T. Framework, and Shattered Masks teachings." />
      </Helmet>

      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Audio Wisdom Series</h1>
          <p className="text-white/40 text-sm">Short narrated lessons on rejection resilience — in <span className="text-amber-400">Dr. Lyman's voice</span>.</p>
        </div>

        {/* Free tracks */}
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-white/40 uppercase tracking-wider mb-4">Free Lessons</h2>
          <div className="space-y-3">
            {freeTracks.map(track => (
              <motion.div key={track.id} whileHover={{ scale: 1.005 }} className="p-4 rounded-2xl border border-white/10 bg-white/[0.02] hover:border-amber-500/15 transition-all">
                <div className="flex items-start gap-4">
                  <button
                    onClick={() => playTrack(track)}
                    disabled={loadingId === track.id}
                    className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shrink-0 hover:opacity-90 transition-opacity"
                  >
                    {loadingId === track.id ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : playingId === track.id ? (
                      <Pause className="w-4 h-4 text-white" />
                    ) : (
                      <Play className="w-4 h-4 text-white ml-0.5" />
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-sm mb-0.5">{track.title}</h3>
                    <p className="text-white/40 text-xs line-clamp-2 mb-1">{track.description}</p>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] px-2 py-0.5 rounded border border-amber-500/20 bg-amber-500/10 text-amber-400">{track.framework}</span>
                      <span className="text-[10px] text-white/20 flex items-center gap-1"><Clock className="w-2.5 h-2.5" />{track.duration}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Premium tracks */}
        <div>
          <h2 className="text-sm font-semibold text-white/40 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Lock className="w-3 h-3" /> Premium Lessons
          </h2>
          <div className="space-y-3">
            {premiumTracks.map(track => (
              <motion.div key={track.id} whileHover={{ scale: 1.005 }} className="p-4 rounded-2xl border border-white/10 bg-white/[0.02] opacity-70 hover:opacity-90 transition-all">
                <div className="flex items-start gap-4">
                  <button
                    onClick={() => playTrack(track)}
                    className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0"
                  >
                    <Lock className="w-4 h-4 text-white/30" />
                  </button>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-sm mb-0.5">{track.title}</h3>
                    <p className="text-white/40 text-xs line-clamp-2 mb-1">{track.description}</p>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] px-2 py-0.5 rounded border border-white/10 text-white/30">{track.framework}</span>
                      <span className="text-[10px] text-white/20 flex items-center gap-1"><Clock className="w-2.5 h-2.5" />{track.duration}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-6 p-5 rounded-2xl border border-amber-500/20 bg-amber-500/5 text-center">
            <Headphones className="w-8 h-8 text-amber-400 mx-auto mb-3" />
            <p className="text-sm text-white/60 mb-3">Unlock all premium wisdom tracks with Audio Library Premium</p>
            <a href="/audio-library/subscribe">
              <Button className="bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0 text-sm">
                View Plans
              </Button>
            </a>
          </div>
        </div>
      </div>
    </RRALayout>
  );
}

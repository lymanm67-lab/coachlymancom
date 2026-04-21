import { useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  ChevronDown, ChevronUp, Volume2, Loader2, Pause,
  ListChecks, Cloud, Star, MessageSquare, GraduationCap, ListOrdered,
  QrCode, Smartphone, BarChart3,
} from "lucide-react";
import { toast } from "sonner";

const OVERVIEW_SCRIPT = `Welcome to Live Engagement. This tool turns any presentation into a two-way conversation with your audience, just like Slido or Mentimeter.

Here is how it works in three steps. First, you build a session and add polls, choosing from six question types. Second, your audience scans a QR code or visits the join link on their phone, no app or login required. Third, as they vote, results update live on your presenter screen, ready to embed in PowerPoint or display fullscreen.

You can use multiple choice for opinion polls, word clouds for brainstorming, star ratings for feedback, open text for questions, quizzes for knowledge checks with right and wrong answers, and ranking for prioritization. Pick the right type for the moment, and let your audience speak.`;

const POLL_EXAMPLES = [
  {
    type: "Multiple Choice",
    icon: ListChecks,
    color: "text-sky-400",
    bg: "bg-sky-500/10",
    question: "Which leadership style fits your team best?",
    options: ["Coaching", "Visionary", "Democratic", "Servant"],
    use: "Opinion polls, segmentation, audience profiling",
  },
  {
    type: "Word Cloud",
    icon: Cloud,
    color: "text-fuchsia-400",
    bg: "bg-fuchsia-500/10",
    question: "Describe your team culture in one word.",
    options: ["Resilient · Driven · Curious · Bold ..."],
    use: "Brainstorming, icebreakers, gathering themes",
  },
  {
    type: "Star Rating",
    icon: Star,
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    question: "How would you rate today's session?",
    options: ["★★★★★ (1–5 stars)"],
    use: "Feedback, NPS-style scoring, satisfaction",
  },
  {
    type: "Open Text",
    icon: MessageSquare,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    question: "What's your biggest leadership challenge right now?",
    options: ["Free-form responses scroll live"],
    use: "Q&A, candid feedback, idea collection",
  },
  {
    type: "Quiz",
    icon: GraduationCap,
    color: "text-rose-400",
    bg: "bg-rose-500/10",
    question: "Which framework drives FocusOS?",
    options: ["I CAN't to I WILL ✓", "Getting Things Done", "OKRs", "EOS"],
    use: "Training checks, knowledge tests, gamification",
  },
  {
    type: "Ranking",
    icon: ListOrdered,
    color: "text-violet-400",
    bg: "bg-violet-500/10",
    question: "Rank these priorities for next quarter:",
    options: ["1. Hire ops lead", "2. Launch funnel", "3. Cut SaaS costs"],
    use: "Prioritization, voting on initiatives",
  },
];

const STEPS = [
  { icon: ListChecks, title: "Build", body: "Create a session, add polls, set order. Each session gets a unique 6-character join code." },
  { icon: QrCode, title: "Share", body: "Display the QR code on your slide or share the join link. Audience joins instantly, no signup." },
  { icon: Smartphone, title: "Vote", body: "Audience votes from any phone. Anonymous by default, deduped by device." },
  { icon: BarChart3, title: "Present", body: "Results update live in your presenter view or embedded directly inside PowerPoint slides." },
];

const EngagementInstructions = () => {
  const [open, setOpen] = useState(true);
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const playOverview = async () => {
    if (playing && audioRef.current) {
      audioRef.current.pause();
      setPlaying(false);
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("elevenlabs-tts", {
        body: { text: OVERVIEW_SCRIPT },
      });
      if (error) throw error;
      const blob = data instanceof Blob ? data : new Blob([data as ArrayBuffer], { type: "audio/mpeg" });
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => setPlaying(false);
      audio.onpause = () => setPlaying(false);
      await audio.play();
      setPlaying(true);
    } catch (e: any) {
      toast.error(e.message ?? "Could not generate audio");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-border bg-card mb-6 overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between p-4 hover:bg-muted/30 transition-colors"
      >
        <div className="text-left">
          <h2 className="font-heading text-lg font-bold text-foreground">How Live Engagement works</h2>
          <p className="text-xs text-muted-foreground">3 steps · 6 poll types · audio overview available</p>
        </div>
        {open ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
      </button>

      {open && (
        <div className="border-t border-border p-5 space-y-6">
          <div className="flex flex-wrap gap-2">
            <Button onClick={playOverview} disabled={loading} variant="outline" size="sm" className="gap-2">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : playing ? <Pause className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              {loading ? "Generating…" : playing ? "Pause overview" : "Listen to overview"}
            </Button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              return (
                <div key={i} className="rounded-lg border border-border bg-background p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <Icon className="w-4 h-4 text-amber-400" />
                    <span className="text-[10px] font-bold text-muted-foreground">STEP {i + 1}</span>
                  </div>
                  <p className="font-semibold text-sm text-foreground">{s.title}</p>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{s.body}</p>
                </div>
              );
            })}
          </div>

          <div>
            <h3 className="font-semibold text-sm text-foreground mb-3">Poll types with examples</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {POLL_EXAMPLES.map((p) => {
                const Icon = p.icon;
                return (
                  <div key={p.type} className="rounded-lg border border-border bg-background p-3">
                    <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full ${p.bg} mb-2`}>
                      <Icon className={`w-3 h-3 ${p.color}`} />
                      <span className={`text-[10px] font-bold uppercase ${p.color}`}>{p.type}</span>
                    </div>
                    <p className="text-sm text-foreground font-medium leading-snug">{p.question}</p>
                    <ul className="mt-1.5 space-y-0.5">
                      {p.options.map((o, i) => (
                        <li key={i} className="text-xs text-muted-foreground">{o}</li>
                      ))}
                    </ul>
                    <p className="text-[10px] text-muted-foreground mt-2 italic">Best for: {p.use}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-lg bg-amber-500/5 border border-amber-500/20 p-3 text-xs text-muted-foreground">
            <strong className="text-amber-400">Pro tip:</strong> Use the <em>Export to PowerPoint</em> button inside any session editor to drop QR-code slides + live-result links straight into your deck.
          </div>
        </div>
      )}
    </div>
  );
};

export default EngagementInstructions;

import { useState, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import {
  Play, Pause, Volume2, VolumeX, Mic, BookOpen, Target, Heart, Shield,
  ChevronRight, Loader2, RotateCcw, Sparkles, ArrowRight
} from "lucide-react";
import { toast } from "sonner";
import Header from "@/components/Header";
import { useIsMobile } from "@/hooks/use-mobile";

const VOICES = [
  { id: "JBFqnCBsd6RMkjVDRZzb", name: "George", desc: "Warm & authoritative" },
  { id: "EXAVITQu4vr4xnSDxMaL", name: "Sarah", desc: "Clear & professional" },
  { id: "onwK4e9ZLuTAKqWW03F9", name: "Daniel", desc: "Calm & steady" },
];

interface DemoDataset {
  id: string;
  title: string;
  icon: React.ReactNode;
  description: string;
  steps: { label: string; narration: string }[];
}

const DEMO_DATASETS: DemoDataset[] = [
  {
    id: "coaching-overview",
    title: "Coaching Process Overview",
    icon: <Target className="h-5 w-5" />,
    description: "Walk through Dr. Lyman's 4-phase coaching framework with narrated guidance.",
    steps: [
      {
        label: "Phase 1: Discovery",
        narration: "Welcome to Dr. Lyman Montgomery's coaching framework. In the Discovery phase, we begin with deep listening. We explore where you are today, what's working, what's not, and what you truly want. This isn't about quick fixes. It's about understanding the real picture before making any moves.",
      },
      {
        label: "Phase 2: Clarity",
        narration: "In the Clarity phase, we name what matters most. We identify the masks you may be wearing, the tensions between who you are and who you present to the world. This is where breakthroughs happen. We distill your goals into clear, honest priorities.",
      },
      {
        label: "Phase 3: Discipline",
        narration: "The Discipline phase is where vision meets action. We build micro-routines, daily habits, and accountability structures that stick. No overwhelming overhauls. Just small, consistent steps that compound into lasting transformation.",
      },
      {
        label: "Phase 4: Integration",
        narration: "Integration is about making your growth sustainable. We review what's working, adjust what's not, and ensure your new habits and mindsets carry forward into every area of your life. This is coaching that lasts beyond our sessions together.",
      },
    ],
  },
  {
    id: "clarity-suite",
    title: "Clarity Suite Walkthrough",
    icon: <Sparkles className="h-5 w-5" />,
    description: "Hear how each AI worker in the Clarity Suite helps you move forward.",
    steps: [
      {
        label: "Clarity Pathfinder",
        narration: "The Clarity Pathfinder is your starting point. Tell it where you're stuck, and it will give you one clear next step. No overwhelm. No ten-point plans. Just the single most important action you can take right now to move forward.",
      },
      {
        label: "Session Prep Coach",
        narration: "Before every coaching session, the Session Prep Coach helps you get focused. Using the GROW framework, it guides you to define your goal, assess your current reality, explore options, and commit to a way forward. You'll walk into every session ready.",
      },
      {
        label: "Mask Breaker",
        narration: "The Mask Breaker helps you name the masks you wear, understand what they protect, and count what they cost you. This isn't therapy. It's honest reflection that helps you choose authenticity over performance.",
      },
      {
        label: "Discipline Builder",
        narration: "The Discipline Builder turns your goals into seven-minute daily routines. It uses habit stacking, distraction boundaries, and weekly reviews to build consistency without burnout. Small wins, every day.",
      },
    ],
  },
  {
    id: "faith-identity",
    title: "Faith & Identity Journey",
    icon: <Heart className="h-5 w-5" />,
    description: "Explore the intersection of faith, identity, and personal growth.",
    steps: [
      {
        label: "Sacred Not Sinful",
        narration: "Sacred Not Sinful challenges the false divide between faith and desire. Dr. Lyman's work invites you to see that your deepest longings aren't flaws to suppress but signals pointing you toward purpose. This journey starts with permission to be fully human.",
      },
      {
        label: "The Sacred Greeks",
        narration: "The Sacred Greeks explores the ancient Greek concepts of love, virtue, and excellence, and how they intersect with faith. Eros, Agape, Philia, and Storge aren't just philosophy. They're lenses for understanding how we connect with God, others, and ourselves.",
      },
      {
        label: "Faith Mode in Practice",
        narration: "When Faith Mode is enabled in the Clarity Suite, your coaching experience integrates prayer prompts and curated scripture. Every reference is admin-approved, never invented or paraphrased. It's coaching grounded in truth, not assumption.",
      },
    ],
  },
];

export default function TTSDemo() {
  const isMobile = useIsMobile();
  const [selectedVoice, setSelectedVoice] = useState(VOICES[0].id);
  const [activeDataset, setActiveDataset] = useState(DEMO_DATASETS[0].id);
  const [activeStep, setActiveStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [customText, setCustomText] = useState("");
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentDataset = DEMO_DATASETS.find((d) => d.id === activeDataset)!;

  const playNarration = useCallback(
    async (text: string) => {
      if (audioRef.current) {
        audioRef.current.pause();
        URL.revokeObjectURL(audioRef.current.src);
        audioRef.current = null;
      }

      setIsLoading(true);
      setIsPlaying(false);

      try {
        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-tts`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
              Authorization: `Bearer ${(await supabase.auth.getSession()).data.session?.access_token ?? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
            },
            body: JSON.stringify({ text, voiceId: selectedVoice }),
          }
        );

        if (!response.ok) throw new Error("TTS request failed");

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audio.muted = isMuted;
        audioRef.current = audio;

        audio.onended = () => setIsPlaying(false);
        audio.onerror = () => {
          setIsPlaying(false);
          toast.error("Audio playback failed");
        };

        await audio.play();
        setIsPlaying(true);
      } catch (err) {
        console.error(err);
        toast.error("Failed to generate narration. Please try again.");
      } finally {
        setIsLoading(false);
      }
    },
    [selectedVoice, isMuted]
  );

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    setIsMuted((prev) => {
      if (audioRef.current) audioRef.current.muted = !prev;
      return !prev;
    });
  };

  const playStep = (idx: number) => {
    setActiveStep(idx);
    playNarration(currentDataset.steps[idx].narration);
  };

  const nextStep = () => {
    if (activeStep < currentDataset.steps.length - 1) {
      playStep(activeStep + 1);
    }
  };

  return (
    <>
      <Helmet>
        <title>TTS Overview & Demo | CoachLyman</title>
        <meta name="description" content="Experience AI-narrated walkthroughs of Dr. Lyman's coaching framework with ElevenLabs text-to-speech." />
        <link rel="canonical" href="https://www.coachlyman.com/tts-demo" />
      </Helmet>
      {isMobile && <Header />}

      <div className="min-h-screen bg-background">
        {/* Hero */}
        <section className="relative py-20 px-4 text-center bg-gradient-to-b from-primary/10 to-background">
          <div className="max-w-3xl mx-auto space-y-4">
            <Badge variant="secondary" className="gap-1">
              <Volume2 className="h-3 w-3" /> AI-Powered Narration
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
              Hear the Journey
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Explore Dr. Lyman's coaching framework through AI-narrated demos. Select a dataset, choose a voice, and let the story unfold.
            </p>
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-4 pb-20 space-y-10">
          {/* Voice Selector */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Mic className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium text-muted-foreground mr-1">Voice:</span>
            {VOICES.map((v) => (
              <Button
                key={v.id}
                size="sm"
                variant={selectedVoice === v.id ? "default" : "outline"}
                onClick={() => setSelectedVoice(v.id)}
              >
                {v.name}
                <span className="hidden sm:inline ml-1 opacity-70">— {v.desc}</span>
              </Button>
            ))}
            <Button size="icon" variant="ghost" onClick={toggleMute} className="ml-2">
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </Button>
          </div>

          {/* Dataset Tabs */}
          <Tabs value={activeDataset} onValueChange={(v) => { setActiveDataset(v); setActiveStep(0); stopAudio(); }}>
            <TabsList className="w-full flex flex-wrap h-auto gap-1 bg-muted/50">
              {DEMO_DATASETS.map((ds) => (
                <TabsTrigger key={ds.id} value={ds.id} className="flex items-center gap-2 text-sm">
                  {ds.icon} {ds.title}
                </TabsTrigger>
              ))}
            </TabsList>

            {DEMO_DATASETS.map((ds) => (
              <TabsContent key={ds.id} value={ds.id} className="mt-6 space-y-6">
                <p className="text-muted-foreground text-center">{ds.description}</p>

                {/* Steps */}
                <div className="grid gap-4 md:grid-cols-2">
                  {ds.steps.map((step, idx) => (
                    <Card
                      key={idx}
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        activeStep === idx
                          ? "ring-2 ring-primary shadow-lg"
                          : "opacity-80 hover:opacity-100"
                      }`}
                      onClick={() => playStep(idx)}
                    >
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-base flex items-center gap-2">
                            <span className="flex items-center justify-center h-6 w-6 rounded-full bg-primary/10 text-primary text-xs font-bold">
                              {idx + 1}
                            </span>
                            {step.label}
                          </CardTitle>
                          {activeStep === idx && isLoading ? (
                            <Loader2 className="h-4 w-4 animate-spin text-primary" />
                          ) : activeStep === idx && isPlaying ? (
                            <Pause className="h-4 w-4 text-primary" />
                          ) : (
                            <Play className="h-4 w-4 text-muted-foreground" />
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                          {step.narration}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Playback Controls */}
                <div className="flex items-center justify-center gap-3">
                  <Button
                    onClick={() => playStep(activeStep)}
                    disabled={isLoading}
                    className="gap-2"
                  >
                    {isLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : isPlaying ? (
                      <RotateCcw className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                    {isLoading ? "Generating…" : isPlaying ? "Replay" : "Play Current Step"}
                  </Button>
                  {isPlaying && (
                    <Button variant="outline" onClick={stopAudio} className="gap-2">
                      <Pause className="h-4 w-4" /> Stop
                    </Button>
                  )}
                  {activeStep < ds.steps.length - 1 && (
                    <Button variant="secondary" onClick={nextStep} disabled={isLoading} className="gap-2">
                      Next Step <ArrowRight className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                {/* Progress */}
                <Progress value={((activeStep + 1) / ds.steps.length) * 100} className="h-2" />
              </TabsContent>
            ))}
          </Tabs>

          {/* Custom Text */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" /> Try Your Own Text
              </CardTitle>
              <CardDescription>
                Type or paste any text to hear it narrated with the selected voice.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Enter text to narrate (up to 5,000 characters)…"
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                rows={4}
                maxLength={5000}
              />
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">{customText.length}/5,000</span>
                <Button
                  onClick={() => playNarration(customText)}
                  disabled={isLoading || !customText.trim()}
                  className="gap-2"
                >
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                  Narrate
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* How It Works */}
          <section className="text-center space-y-6">
            <h2 className="text-2xl font-bold text-foreground">How It Works</h2>
            <div className="grid gap-6 md:grid-cols-3 max-w-4xl mx-auto">
              {[
                { icon: <BookOpen className="h-6 w-6" />, title: "Select a Dataset", desc: "Choose a coaching topic or enter your own text." },
                { icon: <Mic className="h-6 w-6" />, title: "Pick a Voice", desc: "Select from curated AI voices with distinct tones." },
                { icon: <Volume2 className="h-6 w-6" />, title: "Listen & Learn", desc: "Step through narrated content at your own pace." },
              ].map((item, i) => (
                <Card key={i} className="text-center">
                  <CardContent className="pt-6 space-y-3">
                    <div className="mx-auto h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      {item.icon}
                    </div>
                    <h3 className="font-semibold">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

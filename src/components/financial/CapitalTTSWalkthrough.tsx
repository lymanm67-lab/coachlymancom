import { useState, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Play, Pause, Volume2, VolumeX, Loader2, ChevronRight, AlertTriangle,
  CreditCard, Shield, TrendingUp, DollarSign, Calculator, Activity,
} from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

const VOICE_ID = "JBFqnCBsd6RMkjVDRZzb"; // George – warm & authoritative

/* ── TTS Overview narration ── */
const OVERVIEW_NARRATION =
  "Welcome to FocusOS Capital, your financial command center built specifically for DODD agency owners. " +
  "This platform brings together credit intelligence, cash flow analysis, funding readiness scoring, and Medicaid receivable tracking into one unified dashboard. " +
  "Unlike generic financial tools, every module here is calibrated for the unique challenges of developmental disability service providers — " +
  "from navigating Metro2 compliance on your credit reports, to calculating your payroll runway, to preparing dispute letters for inaccurate tradeline data. " +
  "Think of FocusOS Capital as your CFO in a box. Let's walk through the key scenarios you'll encounter and the common pitfalls to avoid.";

/* ── Walkthrough scenarios with pitfalls ── */
interface Scenario {
  id: string;
  title: string;
  icon: React.ElementType;
  color: string;
  narration: string;
  pitfall: string;
  pitfallNarration: string;
}

const SCENARIOS: Scenario[] = [
  {
    id: "credit-upload",
    title: "Uploading Your First Credit Report",
    icon: CreditCard,
    color: "text-cyan-400",
    narration:
      "Start by uploading your personal or business credit report from any of the three bureaus. " +
      "The system will parse your tradelines, identify negative items, and flag accounts that may be dragging your score down. " +
      "Upload one bureau at a time for the most accurate analysis. Focus on TransUnion first since it's used most often by SBA lenders.",
    pitfall: "Uploading outdated reports",
    pitfallNarration:
      "Pitfall to avoid: uploading a credit report that's more than 30 days old. Lenders pull fresh data, so an outdated report " +
      "gives you a false sense of your credit position. Always pull a fresh report before uploading. Many agencies waste weeks preparing " +
      "dispute letters based on stale data, only to discover the items have already been updated or removed.",
  },
  {
    id: "metro2-scan",
    title: "Running a Metro2 Compliance Scan",
    icon: Shield,
    color: "text-rose-400",
    narration:
      "The Metro2 Risk Scanner analyzes your credit data against the Consumer Data Industry Association's Metro2 reporting format standards. " +
      "It identifies violations like incorrect date-of-first-delinquency fields, improper balance reporting, or invalid account status codes. " +
      "These technical violations are your strongest leverage in dispute letters because they're objective errors, not subjective disagreements.",
    pitfall: "Disputing without Metro2 evidence",
    pitfallNarration:
      "Pitfall to avoid: sending dispute letters based on vague language like 'this isn't mine' without citing specific Metro2 field violations. " +
      "Bureaus are legally required to investigate, but generic disputes are processed by automated systems and almost always come back verified. " +
      "Metro2-specific disputes referencing exact field codes force human review and have significantly higher success rates.",
  },
  {
    id: "funding-readiness",
    title: "Checking Your Funding Readiness Score",
    icon: TrendingUp,
    color: "text-emerald-400",
    narration:
      "Your Funding Readiness Score is a proprietary 0 to 100 assessment that evaluates your agency's position across four dimensions: " +
      "credit profile strength, cash flow stability, documentation completeness, and compliance history. " +
      "A score above 70 means you're likely ready to approach lenders. Below 50 means there's foundational work to do first.",
    pitfall: "Applying for funding too early",
    pitfallNarration:
      "Pitfall to avoid: applying for SBA loans or lines of credit when your Funding Readiness Score is below 60. " +
      "Each application creates a hard inquiry on your credit report, and multiple denials within a short window signal desperation to lenders. " +
      "Use the simulator to model different scenarios and improve your score before approaching any lender. Patience here saves thousands in interest rates.",
  },
  {
    id: "medicaid-pipeline",
    title: "Managing Your Medicaid Receivable Pipeline",
    icon: DollarSign,
    color: "text-amber-400",
    narration:
      "The Medicaid Pipeline module tracks every claim from submission through approval or denial. " +
      "You can see your total receivables at a glance, identify aging claims that need follow-up, and calculate your average days-to-payment. " +
      "This data feeds directly into your Payroll Runway calculator, giving you a realistic picture of when cash will actually arrive.",
    pitfall: "Ignoring denied claims",
    pitfallNarration:
      "Pitfall to avoid: treating denied Medicaid claims as lost revenue. Over 60 percent of initial denials can be successfully appealed " +
      "when the documentation is corrected and resubmitted within the allowed window. The pipeline flags claims approaching their appeal deadline " +
      "so you never miss the window. Agencies that systematically appeal denials recover an average of 15 to 20 percent more revenue annually.",
  },
  {
    id: "payroll-runway",
    title: "Calculating Payroll Runway",
    icon: Calculator,
    color: "text-sky-400",
    narration:
      "Payroll Runway tells you exactly how many days of payroll you can cover with your current cash reserves, " +
      "factoring in your biweekly payroll obligations and monthly operating expenses. " +
      "Green means 60 plus days of coverage. Yellow means 30 to 60 days, which means it's time to accelerate collections. " +
      "Red means under 30 days, and you need to act immediately, whether that's drawing on a line of credit or accelerating Medicaid claim submissions.",
    pitfall: "Not updating regularly",
    pitfallNarration:
      "Pitfall to avoid: checking your payroll runway once a month and assuming nothing has changed. " +
      "Cash positions in DODD agencies fluctuate dramatically based on Medicaid payment cycles, staffing changes, and seasonal factors. " +
      "Update your numbers weekly, ideally every Friday, so you have the weekend to make strategic decisions rather than panicking on Monday morning.",
  },
  {
    id: "survival-index",
    title: "Understanding Your Survival Index",
    icon: Activity,
    color: "text-red-400",
    narration:
      "The DODD Agency Survival Index is a predictive health score that combines your financial metrics, compliance status, " +
      "staffing stability, and market position into a single sustainability rating. " +
      "It's designed to give you early warning signals before a crisis becomes visible in your financial statements. " +
      "Think of it as a check-engine light for your entire agency operation.",
    pitfall: "Ignoring early warning signals",
    pitfallNarration:
      "Pitfall to avoid: dismissing a declining Survival Index score because your bank account still looks okay. " +
      "By the time cash flow problems are visible, the underlying causes have usually been building for 90 to 120 days. " +
      "The Survival Index catches trends in their early stages. If your score drops more than 10 points in any 30-day period, " +
      "treat it as a mandatory review trigger, not something to revisit next quarter.",
  },
];

export default function CapitalTTSWalkthrough() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [expandedPitfall, setExpandedPitfall] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const playNarration = useCallback(
    async (text: string, id: string) => {
      if (audioRef.current) {
        audioRef.current.pause();
        URL.revokeObjectURL(audioRef.current.src);
        audioRef.current = null;
      }

      // If same id is playing, just stop
      if (playingId === id && isPlaying) {
        setIsPlaying(false);
        setPlayingId(null);
        return;
      }

      setIsLoading(true);
      setPlayingId(id);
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
            body: JSON.stringify({ text, voiceId: VOICE_ID }),
          }
        );

        if (!response.ok) throw new Error("TTS request failed");

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audio.muted = isMuted;
        audioRef.current = audio;

        audio.onended = () => {
          setIsPlaying(false);
          setPlayingId(null);
        };

        await audio.play();
        setIsPlaying(true);
      } catch {
        toast.error("Failed to generate narration. Please sign in and try again.");
        setPlayingId(null);
      } finally {
        setIsLoading(false);
      }
    },
    [isMuted, playingId, isPlaying]
  );

  const toggleMute = () => {
    setIsMuted((prev) => {
      if (audioRef.current) audioRef.current.muted = !prev;
      return !prev;
    });
  };

  return (
    <div className="space-y-8">
      {/* Overview Card */}
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">🎙️ FocusOS Capital Overview</CardTitle>
              <CardDescription className="mt-1">
                Listen to a narrated overview of your financial command center
              </CardDescription>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={toggleMute}
              >
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
            {OVERVIEW_NARRATION}
          </p>
          <Button
            onClick={() => playNarration(OVERVIEW_NARRATION, "overview")}
            disabled={isLoading && playingId === "overview"}
            variant={playingId === "overview" && isPlaying ? "secondary" : "default"}
            size="sm"
          >
            {isLoading && playingId === "overview" ? (
              <><Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" /> Generating…</>
            ) : playingId === "overview" && isPlaying ? (
              <><Pause className="h-3.5 w-3.5 mr-1.5" /> Stop Overview</>
            ) : (
              <><Play className="h-3.5 w-3.5 mr-1.5" /> Play Overview</>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Walkthrough Scenarios */}
      <div>
        <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
          <ChevronRight className="h-4 w-4 text-primary" />
          Walkthrough Scenarios & Pitfalls to Avoid
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {SCENARIOS.map((scenario, i) => {
            const Icon = scenario.icon;
            const isActive = playingId === scenario.id && isPlaying;
            const isPitfallActive = playingId === `${scenario.id}-pitfall` && isPlaying;
            const isExpanded = expandedPitfall === scenario.id;

            return (
              <motion.div
                key={scenario.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className={`h-full transition-all ${isActive || isPitfallActive ? "border-primary/40 shadow-md" : ""}`}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-2">
                      <Icon className={`h-5 w-5 ${scenario.color}`} />
                      <CardTitle className="text-sm">{scenario.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                      {scenario.narration}
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-xs h-7"
                        onClick={() => playNarration(scenario.narration, scenario.id)}
                        disabled={isLoading && playingId === scenario.id}
                      >
                        {isLoading && playingId === scenario.id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : isActive ? (
                          <><Pause className="h-3 w-3 mr-1" /> Stop</>
                        ) : (
                          <><Play className="h-3 w-3 mr-1" /> Listen</>
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs h-7 text-amber-600 hover:text-amber-700"
                        onClick={() => setExpandedPitfall(isExpanded ? null : scenario.id)}
                      >
                        <AlertTriangle className="h-3 w-3 mr-1" />
                        Pitfall
                      </Button>
                    </div>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200/50 dark:border-amber-800/30 rounded-md p-3 mt-1">
                            <div className="flex items-center gap-1.5 mb-1.5">
                              <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                              <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                                {scenario.pitfall}
                              </span>
                            </div>
                            <p className="text-xs text-amber-800/80 dark:text-amber-300/70 leading-relaxed">
                              {scenario.pitfallNarration}
                            </p>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-xs h-6 mt-2 border-amber-300 text-amber-700 hover:bg-amber-100"
                              onClick={() => playNarration(scenario.pitfallNarration, `${scenario.id}-pitfall`)}
                              disabled={isLoading && playingId === `${scenario.id}-pitfall`}
                            >
                              {isLoading && playingId === `${scenario.id}-pitfall` ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : isPitfallActive ? (
                                <><Pause className="h-3 w-3 mr-1" /> Stop</>
                              ) : (
                                <><Play className="h-3 w-3 mr-1" /> Listen to Pitfall</>
                              )}
                            </Button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Badge */}
      <div className="flex items-center justify-center gap-2 pt-2">
        <Badge variant="outline" className="text-[10px] text-muted-foreground">
          Powered by ElevenLabs TTS
        </Badge>
        <Badge variant="outline" className="text-[10px] text-muted-foreground">
          Voice: George
        </Badge>
      </div>
    </div>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { AudioLines, BookOpen, ChevronDown, ChevronUp, Loader2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import TTSVoicePicker from "@/components/ui/TTSVoicePicker";

type Severity = "critical" | "high" | "medium" | "low";

interface Metro2GuideIssue {
  issue: string;
  accountName: string;
  severity: Severity;
  recommendedAction: string;
}

interface Metro2NarratedGuideProps {
  issues: Metro2GuideIssue[];
  reportCount: number;
  tradelineCount: number;
  scannedBureaus: string[];
}

interface WalkthroughScenario {
  id: string;
  title: string;
  whatScannerChecks: string;
  example: string;
  action: string;
  severityLabel: "critical" | "high" | "medium" | "low" | "example";
  narration: string;
}

const DEFAULT_VOICE_ID = "gyXGf6WExgNvq2dyemv3";

const humanizeBureau = (bureau: string) =>
  bureau.charAt(0).toUpperCase() + bureau.slice(1).toLowerCase();

export default function Metro2NarratedGuide({
  issues,
  reportCount,
  tradelineCount,
  scannedBureaus,
}: Metro2NarratedGuideProps) {
  const [guideOpen, setGuideOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [voiceId, setVoiceId] = useState(DEFAULT_VOICE_ID);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const bureauText = useMemo(() => {
    if (scannedBureaus.length === 0) return "your parsed credit reports";
    return scannedBureaus.map(humanizeBureau).join(", ");
  }, [scannedBureaus]);

  const overviewNarration = useMemo(
    () =>
      `Metro2 Risk Scanner reviewed ${tradelineCount} tradelines from ${reportCount} parsed report${reportCount === 1 ? "" : "s"} across ${bureauText}. ` +
      "It looks for objective credit reporting inconsistencies, such as conflicting account status, closure and payment mismatches, duplicate collection reporting, and utilization risk patterns. " +
      "The goal is to turn your report data into dispute-ready evidence with clear next actions.",
    [bureauText, reportCount, tradelineCount]
  );

  const findIssueExample = useCallback(
    (keywords: string[]) => {
      const match = issues.find((issue) => {
        const issueText = issue.issue.toLowerCase();
        return keywords.some((keyword) => issueText.includes(keyword));
      });

      if (!match) return null;

      return {
        text: `${match.issue} on ${match.accountName}`,
        action: match.recommendedAction,
        severity: match.severity,
      };
    },
    [issues]
  );

  const scenarios = useMemo<WalkthroughScenario[]>(() => {
    const statusConflict = findIssueExample(["charge", "closed", "late"]);
    const collectionDuplicate = findIssueExample(["collection", "duplicate"]);
    const utilizationRisk = findIssueExample(["utilization"]);

    return [
      {
        id: "status-conflict",
        title: "Scenario 1: Status conflict checks",
        whatScannerChecks:
          "Compares account status fields to ensure charge-off, closed, and payment history indicators are logically consistent.",
        example:
          statusConflict?.text ||
          "Example: account marked closed but still showing new late-payment status.",
        action:
          statusConflict?.action ||
          "Use the conflicting status details in your dispute letter and request correction of the account status timeline.",
        severityLabel: statusConflict?.severity || "high",
        narration:
          `Scenario one: status conflict checks. ${statusConflict?.text || "A common example is a closed account still reporting new late payments."} ` +
          `${statusConflict?.action || "Your next step is to dispute the conflicting status fields and ask for corrected reporting."}`,
      },
      {
        id: "collection-duplicate",
        title: "Scenario 2: Duplicate collection balance checks",
        whatScannerChecks:
          "Flags possible double-reporting when a collection account and an original creditor appear to hold active balances at the same time.",
        example:
          collectionDuplicate?.text ||
          "Example: collection account has a balance while original creditor still reports an open balance.",
        action:
          collectionDuplicate?.action ||
          "Cross-check original creditor vs collector entries and dispute any duplicate active balances.",
        severityLabel: collectionDuplicate?.severity || "critical",
        narration:
          `Scenario two: duplicate collection checks. ${collectionDuplicate?.text || "The scanner looks for collection and original creditor balances that appear to be double-counted."} ` +
          `${collectionDuplicate?.action || "If both balances are active, dispute duplicate reporting immediately."}`,
      },
      {
        id: "utilization-impact",
        title: "Scenario 3: Utilization pressure checks",
        whatScannerChecks:
          "Finds revolving accounts with very high utilization so you can prioritize paydown strategy before lender review.",
        example:
          utilizationRisk?.text ||
          "Example: revolving card above 90% utilization, increasing score pressure.",
        action:
          utilizationRisk?.action ||
          "Prioritize reducing revolving utilization to under 30% to improve scoring impact.",
        severityLabel: utilizationRisk?.severity || "low",
        narration:
          `Scenario three: utilization pressure. ${utilizationRisk?.text || "The scanner highlights revolving accounts with utilization above healthy levels."} ` +
          `${utilizationRisk?.action || "Reduce utilization below thirty percent for better scoring outcomes."}`,
      },
    ];
  }, [findIssueExample]);

  const stopPlayback = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      const src = audioRef.current.src;
      if (src?.startsWith("blob:")) {
        URL.revokeObjectURL(src);
      }
      audioRef.current = null;
    }
    setIsPlaying(false);
    setPlayingId(null);
  }, []);

  useEffect(() => {
    return () => stopPlayback();
  }, [stopPlayback]);

  const playNarration = useCallback(
    async (text: string, id: string) => {
      if (playingId === id && isPlaying) {
        stopPlayback();
        return;
      }

      stopPlayback();
      setIsLoading(true);
      setPlayingId(id);

      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session?.access_token) {
          throw new Error("Please sign in to use narration");
        }

        const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-tts`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ text, voiceId }),
        });

        if (!response.ok) {
          const errorPayload = await response.text();
          throw new Error(errorPayload || "Narration generation failed");
        }

        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);
        const audio = new Audio(objectUrl);
        audio.muted = isMuted;
        audioRef.current = audio;

        audio.onended = () => {
          stopPlayback();
        };

        await audio.play();
        setIsPlaying(true);
      } catch (error) {
        console.error("Metro2 narration error", error);
        stopPlayback();
        toast.error("Could not play Metro2 narration right now.");
      } finally {
        setIsLoading(false);
      }
    },
    [isMuted, isPlaying, playingId, stopPlayback, voiceId]
  );

  const toggleMute = useCallback(() => {
    setIsMuted((previous) => {
      const next = !previous;
      if (audioRef.current) {
        audioRef.current.muted = next;
      }
      return next;
    });
  }, []);

  return (
    <Collapsible open={guideOpen} onOpenChange={setGuideOpen}>
      <Card className="border-border/60 bg-muted/20">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <CollapsibleTrigger asChild>
              <button className="flex items-center gap-2 text-left group">
                <AudioLines className="h-4 w-4 text-primary shrink-0" />
                <div>
                  <CardTitle className="text-base group-hover:text-primary transition-colors">
                    Metro2 Scanner Overview + Narrated Walkthrough
                  </CardTitle>
                  <CardDescription className="mt-1 text-xs">
                    Understand what the scanner does, how it uses your data, and how to act on each finding.
                  </CardDescription>
                </div>
                {guideOpen ? (
                  <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0 ml-2" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 ml-2" />
                )}
              </button>
            </CollapsibleTrigger>
            <div className="flex items-center gap-1.5">
              <TTSVoicePicker selectedVoiceId={voiceId} onVoiceChange={setVoiceId} disabled={isPlaying} />
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={toggleMute}>
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </CardHeader>

        <CollapsibleContent>
          <CardContent className="space-y-4">
            <div className="rounded-md border bg-background p-3">
              <p className="text-xs text-muted-foreground leading-relaxed">{overviewNarration}</p>
              <div className="mt-3 flex items-center gap-2">
                <Button
                  size="sm"
                  onClick={() => playNarration(overviewNarration, "overview")}
                  disabled={isLoading && playingId === "overview"}
                  variant={isPlaying && playingId === "overview" ? "secondary" : "default"}
                >
                  {isLoading && playingId === "overview" ? (
                    <><Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> Generating</>
                  ) : isPlaying && playingId === "overview" ? (
                    <><Pause className="mr-1.5 h-3.5 w-3.5" /> Stop overview</>
                  ) : (
                    <><Play className="mr-1.5 h-3.5 w-3.5" /> Play overview</>
                  )}
                </Button>
                <Badge variant="outline" className="text-[10px]">
                  TTS walkthrough
                </Badge>
              </div>
            </div>

            <div className="grid gap-3 lg:grid-cols-3">
              {scenarios.map((scenario) => {
                const isScenarioPlaying = playingId === scenario.id && isPlaying;
                const isScenarioLoading = playingId === scenario.id && isLoading;

                return (
                  <Card key={scenario.id} className="h-full border-border/70">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm leading-snug">{scenario.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <p className="text-xs text-muted-foreground">{scenario.whatScannerChecks}</p>
                      <div className="rounded-md bg-muted/60 p-2 text-xs">
                        <p className="font-medium">Example</p>
                        <p className="mt-1 text-muted-foreground">{scenario.example}</p>
                      </div>
                      <p className="text-xs">
                        <span className="font-medium">Action:</span> {scenario.action}
                      </p>
                      <div className="flex items-center justify-between pt-1">
                        <Badge variant="outline" className="capitalize text-[10px]">
                          {scenario.severityLabel}
                        </Badge>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs"
                          onClick={() => playNarration(scenario.narration, scenario.id)}
                          disabled={isScenarioLoading}
                        >
                          {isScenarioLoading ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : isScenarioPlaying ? (
                            <><Pause className="mr-1 h-3.5 w-3.5" /> Stop</>
                          ) : (
                            <><BookOpen className="mr-1 h-3.5 w-3.5" /> Listen</>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}

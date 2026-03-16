import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { AudioLines, BookOpen, ChevronDown, ChevronUp, Loader2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const VOICE_ID = "gyXGf6WExgNvq2dyemv3";

interface BroadcastOverviewNarrationProps {
  contactCount: number;
  campaignCount: number;
  sequenceCount: number;
  sentCount: number;
}

interface Scenario {
  id: string;
  title: string;
  description: string;
  example: string;
  action: string;
  narration: string;
}

export default function BroadcastOverviewNarration({
  contactCount,
  campaignCount,
  sequenceCount,
  sentCount,
}: BroadcastOverviewNarrationProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const overviewNarration = useMemo(
    () =>
      `Your Broadcast Center currently manages ${contactCount} contacts, ${campaignCount} campaigns, and ${sequenceCount} sequences with ${sentCount} emails delivered. ` +
      "This hub lets you import segmented contact lists, build branded email campaigns with the visual builder, create automated drip sequences, and track deliverability analytics — all from one place.",
    [contactCount, campaignCount, sequenceCount, sentCount]
  );

  const scenarios = useMemo<Scenario[]>(
    () => [
      {
        id: "segmentation",
        title: "Audience Segmentation",
        description:
          "Use tags and advanced filters to segment contacts by source, engagement score, or custom attributes before sending.",
        example:
          "Tag contacts as 'webinar-attendee' then filter campaigns to only reach that segment.",
        action:
          "Go to Segments tab, create a filter, then assign it when building a campaign.",
        narration:
          "Segmentation lets you target the right audience. Tag contacts by source, then use the segment builder to filter campaigns to those tags. This improves open rates and reduces unsubscribes.",
      },
      {
        id: "sequences",
        title: "Drip Sequences",
        description:
          "Automated multi-step email sequences triggered by events like signup or webinar registration.",
        example:
          "A 5-step onboarding sequence sends one email every 2 days after a contact subscribes.",
        action:
          "Create a sequence, add steps with delay intervals, then activate it.",
        narration:
          "Drip sequences automate follow-ups so you never miss a touchpoint. Create a sequence, add timed steps, and let the system send on schedule. Process sequences regularly to keep the queue moving.",
      },
      {
        id: "analytics",
        title: "Deliverability & Analytics",
        description:
          "Track opens, clicks, bounces, and engagement heatmaps to optimise future sends.",
        example:
          "The analytics dashboard shows a 42% open rate on your last campaign with a click heatmap.",
        action:
          "Review the Analytics tab after each send and use A/B tests to iterate on subject lines.",
        narration:
          "After every campaign, check the analytics tab for open and click rates. Use A/B testing to compare subject lines, and review the click heatmap to see which links drive the most engagement.",
      },
    ],
    []
  );

  const stopPlayback = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      const src = audioRef.current.src;
      if (src?.startsWith("blob:")) URL.revokeObjectURL(src);
      audioRef.current = null;
    }
    setIsPlaying(false);
    setPlayingId(null);
  }, []);

  useEffect(() => () => stopPlayback(), [stopPlayback]);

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
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.access_token) throw new Error("Please sign in to use narration");

        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-tts`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
              Authorization: `Bearer ${session.access_token}`,
            },
            body: JSON.stringify({ text, voiceId: VOICE_ID }),
          }
        );

        if (!response.ok) throw new Error((await response.text()) || "Narration failed");

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audio.muted = isMuted;
        audioRef.current = audio;
        audio.onended = () => stopPlayback();
        await audio.play();
        setIsPlaying(true);
      } catch (err) {
        console.error("Broadcast narration error", err);
        stopPlayback();
        toast.error("Could not play narration right now.");
      } finally {
        setIsLoading(false);
      }
    },
    [isMuted, isPlaying, playingId, stopPlayback]
  );

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (audioRef.current) audioRef.current.muted = next;
      return next;
    });
  }, []);

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <Card className="border-border/60 bg-muted/20">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <CollapsibleTrigger asChild>
              <button className="flex items-center gap-2 text-left group">
                <AudioLines className="h-4 w-4 text-primary shrink-0" />
                <div>
                  <CardTitle className="text-base group-hover:text-primary transition-colors">
                    Broadcast Center Overview
                  </CardTitle>
                  <CardDescription className="mt-1 text-xs">
                    Learn how to use campaigns, sequences, segmentation, and analytics.
                  </CardDescription>
                </div>
                {open ? (
                  <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0 ml-2" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 ml-2" />
                )}
              </button>
            </CollapsibleTrigger>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={toggleMute}>
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </Button>
          </div>
        </CardHeader>

        <CollapsibleContent>
          <CardContent className="space-y-4">
            {/* Overview */}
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
                <Badge variant="outline" className="text-[10px]">TTS walkthrough</Badge>
              </div>
            </div>

            {/* Scenario cards */}
            <div className="grid gap-3 lg:grid-cols-3">
              {scenarios.map((s) => {
                const playing = playingId === s.id && isPlaying;
                const loading = playingId === s.id && isLoading;
                return (
                  <Card key={s.id} className="h-full border-border/70">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm leading-snug">{s.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <p className="text-xs text-muted-foreground">{s.description}</p>
                      <div className="rounded-md bg-muted/60 p-2 text-xs">
                        <p className="font-medium">Example</p>
                        <p className="mt-1 text-muted-foreground">{s.example}</p>
                      </div>
                      <p className="text-xs">
                        <span className="font-medium">Action:</span> {s.action}
                      </p>
                      <div className="flex justify-end pt-1">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs"
                          onClick={() => playNarration(s.narration, s.id)}
                          disabled={loading}
                        >
                          {loading ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : playing ? (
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

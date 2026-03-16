import { useState, useCallback } from "react";
import { Film, Mic, Layers, Loader2, CheckCircle, AlertCircle, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import type { Funnel } from "@/hooks/useFunnel";

interface VSLProducerProps {
  funnel: Funnel;
  onComplete?: () => void;
}

type StepStatus = "idle" | "running" | "done" | "error";

interface PipelineState {
  narration: { status: StepStatus; audioUrl?: string; duration?: number; error?: string };
  clips: { status: StepStatus; urls: string[]; generating: number; total: number; error?: string };
  compose: { status: StepStatus; videoUrl?: string; error?: string };
}

const CLIP_PROMPTS = [
  "Cinematic slow dolly shot of a professional business leader reviewing documents in a modern office, golden hour lighting, shallow depth of field, high quality 4K",
  "Aerial cinematic drone shot of a thriving business district at sunset, warm tones, lens flare, smooth camera movement, professional color grading",
  "Close-up cinematic shot of hands writing strategy notes on premium paper, bokeh background with office lights, warm amber lighting, shallow DOF",
];

const VSLProducer = ({ funnel, onComplete }: VSLProducerProps) => {
  const [pipeline, setPipeline] = useState<PipelineState>({
    narration: { status: "idle" },
    clips: { status: "idle", urls: [], generating: 0, total: CLIP_PROMPTS.length },
    compose: { status: "idle" },
  });
  const [running, setRunning] = useState(false);

  const scriptPath = `/scripts/${funnel.slug}-vsl-script.txt`;

  const updateStep = useCallback((step: keyof PipelineState, patch: Partial<PipelineState[keyof PipelineState]>) => {
    setPipeline((prev) => ({ ...prev, [step]: { ...prev[step], ...patch } }));
  }, []);

  const runPipeline = async () => {
    setRunning(true);
    let audioUrl = "";
    let audioDuration = 0;

    // Step 1: Generate narration
    try {
      updateStep("narration", { status: "running" });
      const scriptRes = await fetch(scriptPath);
      if (!scriptRes.ok) throw new Error(`Script not found at ${scriptPath}`);
      const scriptText = await scriptRes.text();

      const { data, error } = await supabase.functions.invoke("generate-vsl-narration", {
        body: { scriptText, funnelSlug: funnel.slug, voiceId: "gyXGf6WExgNvq2dyemv3" },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      audioUrl = data.audioUrl;

      // Get audio duration by loading it
      const tempAudio = new Audio(audioUrl);
      await new Promise<void>((resolve, reject) => {
        tempAudio.addEventListener("loadedmetadata", () => {
          audioDuration = Math.ceil(tempAudio.duration);
          resolve();
        });
        tempAudio.addEventListener("error", () => {
          audioDuration = 120; // fallback
          resolve();
        });
        setTimeout(() => { audioDuration = audioDuration || 120; resolve(); }, 10000);
      });

      updateStep("narration", { status: "done", audioUrl, duration: audioDuration });
    } catch (err: any) {
      updateStep("narration", { status: "error", error: err.message });
      toast({ title: "Narration failed", description: err.message, variant: "destructive" });
      setRunning(false);
      return;
    }

    // Step 2: Generate AI video clips (in parallel)
    const clipUrls: string[] = [];
    try {
      updateStep("clips", { status: "running", generating: 0, total: CLIP_PROMPTS.length });

      const clipPromises = CLIP_PROMPTS.map(async (prompt, i) => {
        const { data, error } = await supabase.functions.invoke("generate-video", {
          body: {
            prompt,
            source_image_url: funnel.hero_image_url || "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1280",
            model: "luma/ray-2-720p",
            aspect_ratio: "16:9",
            duration: 5,
            loop: true,
          },
        });
        if (error) throw error;
        if (data?.error) throw new Error(data.error);

        const url = data.video_url;
        clipUrls.push(url);
        updateStep("clips", { generating: clipUrls.length });
        return url;
      });

      await Promise.all(clipPromises);
      updateStep("clips", { status: "done", urls: clipUrls });
    } catch (err: any) {
      updateStep("clips", { status: "error", error: err.message });
      toast({ title: "Video clip generation failed", description: err.message, variant: "destructive" });
      setRunning(false);
      return;
    }

    // Step 2.5: Face-swap onto clips
    try {
      const swappedUrls: string[] = [];
      for (const url of clipUrls) {
        const { data, error } = await supabase.functions.invoke("face-swap", {
          body: { video_url: url, funnel_slug: funnel.slug },
        });
        if (error || data?.error) {
          console.warn("Face-swap failed, using original clip");
          swappedUrls.push(url);
        } else {
          swappedUrls.push(data.swapped_url || url);
        }
      }
      clipUrls.length = 0;
      clipUrls.push(...swappedUrls);
    } catch (err: any) {
      console.warn("Face-swap step failed, continuing with original clips:", err.message);
    }

    // Step 3: Compose final video via Shotstack
    try {
      updateStep("compose", { status: "running" });

      const { data, error } = await supabase.functions.invoke("compose-vsl", {
        body: {
          audio_url: audioUrl,
          video_clips: clipUrls,
          funnel_slug: funnel.slug,
          audio_duration_seconds: audioDuration,
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      updateStep("compose", { status: "done", videoUrl: data.video_url });
      toast({ title: "VSL Complete!", description: `${audioDuration}s video with ${clipUrls.length} clips composed successfully.` });
      onComplete?.();
    } catch (err: any) {
      updateStep("compose", { status: "error", error: err.message });
      toast({ title: "Composition failed", description: err.message, variant: "destructive" });
    }

    setRunning(false);
  };

  const overallProgress = [
    pipeline.narration.status === "done" ? 33 : pipeline.narration.status === "running" ? 15 : 0,
    pipeline.clips.status === "done" ? 34 : pipeline.clips.status === "running"
      ? 10 + (pipeline.clips.generating / pipeline.clips.total) * 20
      : 0,
    pipeline.compose.status === "done" ? 33 : pipeline.compose.status === "running" ? 10 : 0,
  ].reduce((a, b) => a + b, 0);

  const StepIcon = ({ status }: { status: StepStatus }) => {
    if (status === "running") return <Loader2 className="w-4 h-4 animate-spin text-accent" />;
    if (status === "done") return <CheckCircle className="w-4 h-4 text-green-500" />;
    if (status === "error") return <AlertCircle className="w-4 h-4 text-destructive" />;
    return <div className="w-4 h-4 rounded-full border-2 border-muted-foreground/30" />;
  };

  return (
    <Card className="border-accent/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Film className="w-4 h-4 text-accent" />
          VSL Producer — {funnel.name}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {running && <Progress value={overallProgress} className="h-2" />}

        <div className="space-y-2">
          {/* Step 1: Narration */}
          <div className="flex items-center gap-3 text-sm">
            <StepIcon status={pipeline.narration.status} />
            <Mic className="w-4 h-4 text-muted-foreground" />
            <span className="flex-1">Generate ElevenLabs narration</span>
            {pipeline.narration.duration && (
              <Badge variant="secondary">{pipeline.narration.duration}s</Badge>
            )}
          </div>

          {/* Step 2: Video clips */}
          <div className="flex items-center gap-3 text-sm">
            <StepIcon status={pipeline.clips.status} />
            <Film className="w-4 h-4 text-muted-foreground" />
            <span className="flex-1">Generate {CLIP_PROMPTS.length} AI video clips</span>
            {pipeline.clips.status === "running" && (
              <Badge variant="secondary">
                {pipeline.clips.generating}/{pipeline.clips.total}
              </Badge>
            )}
          </div>

          {/* Step 3: Compose */}
          <div className="flex items-center gap-3 text-sm">
            <StepIcon status={pipeline.compose.status} />
            <Layers className="w-4 h-4 text-muted-foreground" />
            <span className="flex-1">Compose video + audio via Shotstack</span>
          </div>
        </div>

        {/* Error display */}
        {Object.values(pipeline).some((s) => s.status === "error") && (
          <div className="text-xs text-destructive bg-destructive/10 p-2 rounded">
            {Object.entries(pipeline)
              .filter(([, s]) => s.status === "error")
              .map(([k, s]) => `${k}: ${(s as any).error}`)
              .join(" | ")}
          </div>
        )}

        {/* Result preview */}
        {pipeline.compose.videoUrl && (
          <div className="rounded-lg overflow-hidden bg-black">
            <video src={pipeline.compose.videoUrl} controls className="w-full" />
          </div>
        )}

        <Button
          onClick={runPipeline}
          disabled={running}
          className="w-full"
          size="sm"
        >
          {running ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Producing VSL…
            </>
          ) : pipeline.compose.videoUrl ? (
            <>
              <Play className="w-4 h-4 mr-2" />
              Re-generate VSL
            </>
          ) : (
            <>
              <Film className="w-4 h-4 mr-2" />
              Produce Full VSL
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
};

export default VSLProducer;

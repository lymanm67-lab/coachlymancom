import { useState, useCallback } from "react";
import { Film, Mic, Loader2, CheckCircle, AlertCircle, Play, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

type VideoType = "bump" | "otm" | "downsell" | "thankyou";
type StepStatus = "idle" | "running" | "done" | "error";

interface VideoState {
  narration: { status: StepStatus; audioUrl?: string; error?: string };
  clips: { status: StepStatus; urls: string[]; error?: string };
  compose: { status: StepStatus; videoUrl?: string; error?: string };
}

const VIDEO_LABELS: Record<VideoType, { label: string; icon: string }> = {
  bump: { label: "Order Bump", icon: "💰" },
  otm: { label: "One-Time Offer", icon: "🎯" },
  downsell: { label: "Downsell", icon: "📉" },
  thankyou: { label: "Thank You", icon: "🎉" },
};

const CLIP_PROMPTS = [
  "Cinematic slow dolly shot of a professional middle-aged bald African American male with glasses presenting confidently in a modern corporate office, warm golden hour lighting, shallow depth of field, photorealistic, 4K, no text no titles no watermarks",
  "Aerial cinematic drone shot of a thriving business district with modern glass buildings at sunset, warm tones, lens flare, smooth camera movement, professional color grading, photorealistic, no text no titles",
  "Close-up cinematic shot of hands writing strategy notes on premium paper next to a laptop showing charts, bokeh background with office lights, warm amber lighting, shallow depth of field, photorealistic, no text no titles",
  "Cinematic medium shot of a professional middle-aged bald African American male with glasses gesturing while explaining something in a modern office, bookshelves behind, warm lighting, photorealistic, 4K, no text no titles no watermarks",
];

const UniversalVideoProducer = () => {
  const [currentType, setCurrentType] = useState<VideoType | null>(null);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [clipUrls, setClipUrls] = useState<string[]>([]);
  const [clipsGenerated, setClipsGenerated] = useState(false);
  const [results, setResults] = useState<Record<VideoType, { videoUrl?: string; error?: string }>>({
    bump: {},
    otm: {},
    downsell: {},
    thankyou: {},
  });

  const generateClips = useCallback(async () => {
    setRunning(true);
    setProgress(5);
    toast({ title: "Generating AI video clips...", description: "This will take 2-3 minutes per clip." });

    try {
      const urls: string[] = [];
      for (let i = 0; i < CLIP_PROMPTS.length; i++) {
        const { data, error } = await supabase.functions.invoke("generate-video", {
          body: {
            prompt: CLIP_PROMPTS[i],
            source_image_url: "https://vbslhjddwpnditniodwh.supabase.co/storage/v1/object/public/ai-images/face-swap/source-headshot-office.png",
            model: "luma/ray-2-720p",
            aspect_ratio: "16:9",
            duration: 5,
            loop: true,
          },
        });
        if (error) throw error;
        if (data?.error) throw new Error(data.error);
        urls.push(data.video_url);
        setProgress(5 + ((i + 1) / CLIP_PROMPTS.length) * 30);
      }
      setClipUrls(urls);
      setClipsGenerated(true);
      toast({ title: "Video clips ready!", description: `${urls.length} clips generated.` });
    } catch (err: any) {
      toast({ title: "Clip generation failed", description: err.message, variant: "destructive" });
    }
    setRunning(false);
  }, []);

  const produceVideo = useCallback(async (type: VideoType) => {
    if (!clipUrls.length) {
      toast({ title: "Generate clips first", variant: "destructive" });
      return;
    }

    setCurrentType(type);
    setRunning(true);
    const baseProgress = 35 + Object.values(results).filter(r => r.videoUrl).length * 15;
    setProgress(baseProgress);

    try {
      // Step 1: Generate narration
      const scripts: Record<VideoType, string> = {
        bump: await fetch("/scripts/universal-bump-script.txt").then(r => r.text()),
        otm: await fetch("/scripts/universal-otm-script.txt").then(r => r.text()),
        downsell: await fetch("/scripts/universal-downsell-script.txt").then(r => r.text()),
        thankyou: await fetch("/scripts/universal-thankyou-script.txt").then(r => r.text()),
      };

      const { data: narData, error: narErr } = await supabase.functions.invoke("generate-vsl-narration", {
        body: {
          scriptText: scripts[type],
          funnelSlug: `universal-${type}`,
          voiceId: "gyXGf6WExgNvq2dyemv3",
        },
      });
      if (narErr) throw narErr;
      if (narData?.error) throw new Error(narData.error);

      setProgress(baseProgress + 5);

      // Get audio duration
      const audioUrl = narData.audioUrl;
      let audioDuration = 30;
      try {
        const tempAudio = new Audio(audioUrl);
        await new Promise<void>((resolve) => {
          tempAudio.addEventListener("loadedmetadata", () => {
            audioDuration = Math.ceil(tempAudio.duration);
            resolve();
          });
          tempAudio.addEventListener("error", () => resolve());
          setTimeout(() => resolve(), 8000);
        });
      } catch { /* use default */ }

      setProgress(baseProgress + 8);

      // Step 2: Compose with Shotstack
      const { data: compData, error: compErr } = await supabase.functions.invoke("compose-vsl", {
        body: {
          audio_url: audioUrl,
          video_clips: clipUrls,
          funnel_slug: `universal-${type}`,
          audio_duration_seconds: audioDuration,
        },
      });
      if (compErr) throw compErr;
      if (compData?.error) throw new Error(compData.error);

      setResults(prev => ({ ...prev, [type]: { videoUrl: compData.video_url } }));
      setProgress(baseProgress + 15);
      toast({ title: `${VIDEO_LABELS[type].label} video complete!` });
    } catch (err: any) {
      setResults(prev => ({ ...prev, [type]: { error: err.message } }));
      toast({ title: `${VIDEO_LABELS[type].label} failed`, description: err.message, variant: "destructive" });
    }

    setCurrentType(null);
    setRunning(false);
  }, [clipUrls, results]);

  const produceAll = useCallback(async () => {
    if (!clipsGenerated) {
      await generateClips();
    }
    // Then produce each video sequentially
    for (const type of ["bump", "otm", "downsell", "thankyou"] as VideoType[]) {
      if (!results[type].videoUrl) {
        await produceVideo(type);
      }
    }
  }, [clipsGenerated, generateClips, produceVideo, results]);

  const applyToAllFunnels = useCallback(async () => {
    const videoMap: Record<string, string | undefined> = {
      bump_video_url: results.bump.videoUrl,
      otm_video_url: results.otm.videoUrl,
      downsell_video_url: results.downsell.videoUrl,
    };

    // Filter out undefined
    const updates: Record<string, string> = {};
    for (const [key, val] of Object.entries(videoMap)) {
      if (val) updates[key] = val;
    }

    if (Object.keys(updates).length === 0) {
      toast({ title: "No videos to apply", variant: "destructive" });
      return;
    }

    const { error } = await supabase
      .from("funnels" as any)
      .update(updates)
      .neq("slug", ""); // Update all rows

    if (error) {
      toast({ title: "Update failed", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "All funnels updated!", description: `Applied ${Object.keys(updates).length} universal videos to all funnels.` });
    }
  }, [results]);

  const completedCount = Object.values(results).filter(r => r.videoUrl).length;

  return (
    <Card className="border-accent/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Video className="w-5 h-5 text-accent" />
          Universal Funnel Video Producer
          {completedCount > 0 && (
            <Badge variant="secondary">{completedCount}/4 done</Badge>
          )}
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Create 4 generic narrated videos (Bump, OTM, Downsell, Thank You) that work across all funnels.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {running && <Progress value={progress} className="h-2" />}

        {/* Clip generation step */}
        <div className="flex items-center gap-3 text-sm p-2 rounded bg-muted/30">
          {clipsGenerated ? (
            <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
          ) : running && !currentType ? (
            <Loader2 className="w-4 h-4 animate-spin text-accent shrink-0" />
          ) : (
            <Film className="w-4 h-4 text-muted-foreground shrink-0" />
          )}
          <span className="flex-1">AI Video Clips ({CLIP_PROMPTS.length} presenter + B-roll)</span>
          {clipsGenerated && <Badge variant="secondary">{clipUrls.length} ready</Badge>}
          {!clipsGenerated && !running && (
            <Button size="sm" variant="outline" onClick={generateClips}>
              Generate Clips
            </Button>
          )}
        </div>

        {/* Individual video types */}
        <div className="grid grid-cols-2 gap-2">
          {(Object.entries(VIDEO_LABELS) as [VideoType, typeof VIDEO_LABELS.bump][]).map(([type, info]) => (
            <div key={type} className="flex items-center gap-2 p-2 rounded border border-border/50 text-sm">
              {results[type].videoUrl ? (
                <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
              ) : results[type].error ? (
                <AlertCircle className="w-4 h-4 text-destructive shrink-0" />
              ) : currentType === type ? (
                <Loader2 className="w-4 h-4 animate-spin text-accent shrink-0" />
              ) : (
                <Mic className="w-4 h-4 text-muted-foreground shrink-0" />
              )}
              <span className="flex-1">{info.icon} {info.label}</span>
              {results[type].videoUrl && (
                <a href={results[type].videoUrl} target="_blank" rel="noopener" className="text-accent hover:underline text-xs">
                  Preview
                </a>
              )}
              {!results[type].videoUrl && clipsGenerated && !running && (
                <Button size="sm" variant="ghost" className="h-6 text-xs px-2" onClick={() => produceVideo(type)}>
                  Produce
                </Button>
              )}
            </div>
          ))}
        </div>

        {/* Error display */}
        {Object.entries(results).some(([, r]) => r.error) && (
          <div className="text-xs text-destructive bg-destructive/10 p-2 rounded">
            {Object.entries(results)
              .filter(([, r]) => r.error)
              .map(([k, r]) => `${k}: ${r.error}`)
              .join(" | ")}
          </div>
        )}

        {/* Video previews */}
        {completedCount > 0 && (
          <div className="grid grid-cols-2 gap-2">
            {(Object.entries(results) as [VideoType, typeof results.bump][])
              .filter(([, r]) => r.videoUrl)
              .map(([type, r]) => (
                <div key={type} className="rounded overflow-hidden bg-black">
                  <p className="text-xs text-center py-1 text-muted-foreground">{VIDEO_LABELS[type].icon} {VIDEO_LABELS[type].label}</p>
                  <video src={r.videoUrl} controls className="w-full aspect-video" />
                </div>
              ))}
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-2">
          <Button
            onClick={produceAll}
            disabled={running}
            className="flex-1"
            size="sm"
          >
            {running ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {currentType ? `Producing ${VIDEO_LABELS[currentType].label}…` : "Generating clips…"}
              </>
            ) : completedCount === 4 ? (
              <>
                <Play className="w-4 h-4 mr-2" />
                Re-produce All
              </>
            ) : (
              <>
                <Film className="w-4 h-4 mr-2" />
                Produce All 4 Videos
              </>
            )}
          </Button>

          {completedCount > 0 && (
            <Button
              onClick={applyToAllFunnels}
              disabled={running}
              variant="secondary"
              size="sm"
            >
              Apply to All Funnels
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default UniversalVideoProducer;

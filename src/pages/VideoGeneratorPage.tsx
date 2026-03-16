import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Loader2,
  Play,
  Download,
  Copy,
  Youtube,
  Check,
  Upload,
  Image as ImageIcon,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Video,
  Wand2,
  X,
  RectangleHorizontal,
  Square,
  RectangleVertical,
  Clock,
  Film,
  ExternalLink,
  Calendar,
  Layers,
  Music,
  Plus,
  Trash2,
  Cpu,
  Type,
  Mic,
  CheckCircle,
  AlertCircle,
  User,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import { useIsMobile } from "@/hooks/use-mobile";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
declare const puter: any;

const DEFAULT_VIDEO_PROMPT = "Professional middle-aged bald African American male with glasses, business consultant, presenting in a modern corporate office, warm golden lighting, cinematic 4K, photorealistic";

type Engine = "replicate" | "shotstack" | "puter";
type Step = "prompt" | "source" | "settings" | "generating" | "result";
type ReplicateModel = "luma/ray-2-720p" | "minimax/video-01";

const REPLICATE_MODELS: { value: ReplicateModel; label: string; desc: string }[] = [
  { value: "luma/ray-2-720p", label: "Luma Dream Machine", desc: "Reliable, fast, cheap" },
  { value: "minimax/video-01", label: "Minimax Video-01", desc: "Alternative engine" },
];

const PUTER_MODELS: { value: string; label: string; desc: string }[] = [
  { value: "openai/sora-2", label: "Sora 2", desc: "OpenAI video gen" },
  { value: "google/veo-3.0-generate", label: "Veo 3", desc: "Google video gen" },
  { value: "Wan-AI/Wan2.2-T2V-A14B", label: "Wan 2.2", desc: "Open-source T2V" },
  { value: "ByteDance/Seedance-1.0-Lite", label: "Seedance Lite", desc: "ByteDance fast" },
];

const STEP_LABELS: Record<Step, string> = {
  prompt: "Describe",
  source: "Source Image",
  settings: "Settings",
  generating: "Creating",
  result: "Your Video",
};

const STEPS: Step[] = ["prompt", "source", "settings", "generating", "result"];

type AspectRatio = "16:9" | "9:16" | "1:1" | "4:3" | "3:4";
type Duration = "5" | "6";

const ASPECT_RATIOS: { value: AspectRatio; label: string; icon: typeof Square; desc: string }[] = [
  { value: "16:9", label: "16:9", icon: RectangleHorizontal, desc: "Landscape" },
  { value: "9:16", label: "9:16", icon: RectangleVertical, desc: "Portrait" },
  { value: "1:1", label: "1:1", icon: Square, desc: "Square" },
  { value: "4:3", label: "4:3", icon: RectangleHorizontal, desc: "Standard" },
  { value: "3:4", label: "3:4", icon: RectangleVertical, desc: "Tall" },
];

const DURATIONS: { value: Duration; label: string; desc: string }[] = [
  { value: "5", label: "5 sec", desc: "Quick clip" },
  { value: "6", label: "6 sec", desc: "Standard" },
];

interface VideoFile {
  name: string;
  url: string;
  created_at: string;
  size: number;
}

const VideoGeneratorPage = () => {
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<Step>("prompt");
  const [prompt, setPrompt] = useState(DEFAULT_VIDEO_PROMPT);
  const [sourceImageUrl, setSourceImageUrl] = useState("");
  const [sourcePreview, setSourcePreview] = useState<string | null>(null);
  const [sourceMethod, setSourceMethod] = useState<"upload" | "url" | "generate">("upload");
  const [loading, setLoading] = useState(false);
  const [scriptTopic, setScriptTopic] = useState("");
  const [scriptStyle, setScriptStyle] = useState("");
  const [scriptLoading, setScriptLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [progress, setProgress] = useState(0);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("16:9");
  const [duration, setDuration] = useState<Duration>("5");
  const [promptOptimizer, setPromptOptimizer] = useState(true);
  const [engine, setEngine] = useState<Engine>("replicate");
  const [replicateModel, setReplicateModel] = useState<ReplicateModel>("luma/ray-2-720p");
  const [lumaLoop, setLumaLoop] = useState(false);
  const [puterModel, setPuterModel] = useState("openai/sora-2");

  // Shotstack timeline state
  const [ssClips, setSsClips] = useState<{ src: string; duration: number }[]>([]);
  const [ssSoundtrack, setSsSoundtrack] = useState("");
  const [ssTransition, setSsTransition] = useState("fade");
  const [ssTextOverlays, setSsTextOverlays] = useState<{
    text: string;
    position: string;
    startTime: number;
    duration: number;
    size: string;
    color: string;
    font: string;
    animation: string;
  }[]>([]);

  // YouTube upload state
  const [ytUploading, setYtUploading] = useState(false);
  const [ytPlaylist, setYtPlaylist] = useState("");
  const [ytTitle, setYtTitle] = useState("");
  const [ytDescription, setYtDescription] = useState("");
  const [ytPrivacy, setYtPrivacy] = useState<"public" | "unlisted" | "private">("public");

  // Multi-clip compose mode state
  const [composeMode, setComposeMode] = useState(true);
  const [composeNarration, setComposeNarration] = useState("");
  const [composeClipCount, setComposeClipCount] = useState(3);
  const [composeRunning, setComposeRunning] = useState(false);
  const [composeFaceSwap, setComposeFaceSwap] = useState(true);
  const [composeStep, setComposeStep] = useState<"idle" | "narration" | "clips" | "faceswap" | "composing" | "done" | "error">("idle");
  const [composeProgress, setComposeProgress] = useState({ clipsGenerated: 0, totalClips: 3, audioUrl: "", clipUrls: [] as string[], finalUrl: "", error: "" });

  // Gallery state
  const [galleryVideos, setGalleryVideos] = useState<VideoFile[]>([]);
  const [galleryLoading, setGalleryLoading] = useState(true);

  const fetchGalleryVideos = useCallback(async () => {
    setGalleryLoading(true);
    try {
      const { data, error } = await supabase.storage.from("ai-images").list("", {
        sortBy: { column: "created_at", order: "desc" },
        limit: 100,
      });
      if (error) throw error;
      const videos = (data || [])
        .filter((f) => f.name.endsWith(".mp4"))
        .map((f) => {
          const { data: urlData } = supabase.storage.from("ai-images").getPublicUrl(f.name);
          return {
            name: f.name,
            url: urlData.publicUrl,
            created_at: f.created_at || "",
            size: (f.metadata as any)?.size || 0,
          };
        });
      setGalleryVideos(videos);
    } catch {
      // silently fail
    } finally {
      setGalleryLoading(false);
    }
  }, []);

  const deleteGalleryVideo = async (name: string) => {
    const { error } = await supabase.storage.from("ai-images").remove([name]);
    if (error) {
      toast({ title: "Delete failed", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Video deleted" });
    setGalleryVideos((prev) => prev.filter((v) => v.name !== name));
  };

  useEffect(() => {
    fetchGalleryVideos();
  }, [fetchGalleryVideos]);

  // Load Google Fonts dynamically for text overlay preview
  useEffect(() => {
    const fonts = ssTextOverlays.map((o) => o.font).filter(Boolean);
    [...new Set(fonts)].forEach((font) => {
      const id = `gf-${font.replace(/\s+/g, "-")}`;
      if (!document.getElementById(id)) {
        const link = document.createElement("link");
        link.id = id;
        link.rel = "stylesheet";
        link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(font)}:wght@400;700&display=swap`;
        document.head.appendChild(link);
      }
    });
  }, [ssTextOverlays]);

  // Pre-fill from query params (coming from Image Generator)
  useEffect(() => {
    const img = searchParams.get("image");
    if (img) {
      setSourceImageUrl(img);
      setSourcePreview(img);
      setStep("source");
    }
  }, [searchParams]);

  // Progress simulation during generation
  useEffect(() => {
    if (step !== "generating") {
      setProgress(0);
      return;
    }
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 95) return 95;
        // Slow down as it approaches 95%
        const increment = p < 30 ? 2 : p < 60 ? 1.5 : p < 80 ? 0.8 : 0.3;
        return Math.min(95, p + increment);
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [step]);

  const generate = async () => {
    setStep("generating");
    setLoading(true);
    setVideoUrl(null);

    try {
      let data: any;
      let error: any;

      if (engine === "shotstack") {
        // Shotstack: build timeline from clips or use source image
        const images = ssClips.length > 0
          ? ssClips.map((c) => c.src)
          : [sourceImageUrl.trim()];
        const clipDuration = ssClips.length > 0
          ? ssClips[0].duration
          : parseInt(duration);

        const res = await supabase.functions.invoke("render-shotstack", {
          body: {
            images,
            clip_duration: clipDuration,
            transition: ssTransition,
            soundtrack_url: ssSoundtrack || undefined,
            resolution: "hd",
            aspect_ratio: aspectRatio,
            text_overlays: ssTextOverlays.length > 0 ? ssTextOverlays.map((o) => ({
              text: o.text,
              position: o.position,
              start: o.startTime,
              length: o.duration,
              size: o.size,
              color: o.color,
              font: o.font,
              animation: o.animation,
            })) : undefined,
          },
        });
        data = res.data;
        error = res.error;
      } else if (engine === "puter") {
        // Puter.js client-side video generation (user-pays model)
        if (!prompt.trim()) return;
        try {
          const result = await puter.ai.txt2vid(prompt.trim(), {
            model: puterModel,
          });
          // result is a Blob or has a url
          const videoBlob = result instanceof Blob ? result : await fetch(result.url || result.src || result).then(r => r.blob());
          const videoObjUrl = URL.createObjectURL(videoBlob);

          // Upload to storage for persistence
          const fileName = `video-puter-${crypto.randomUUID()}.mp4`;
          const { error: uploadError } = await supabase.storage
            .from("ai-images")
            .upload(fileName, videoBlob, { contentType: "video/mp4" });

          if (!uploadError) {
            const { data: publicUrl } = supabase.storage.from("ai-images").getPublicUrl(fileName);
            data = { video_url: publicUrl.publicUrl };
          } else {
            data = { video_url: videoObjUrl };
          }
        } catch (puterErr: any) {
          throw new Error(puterErr?.message || "Puter video generation failed. Make sure you're signed in to Puter.");
        }
      } else {
        // Replicate (existing)
        if (!prompt.trim() || !sourceImageUrl.trim()) return;
        const res = await supabase.functions.invoke("generate-video", {
          body: {
            prompt: prompt.trim(),
            source_image_url: sourceImageUrl.trim(),
            aspect_ratio: aspectRatio,
            duration: parseInt(duration),
            prompt_optimizer: promptOptimizer,
            model: replicateModel,
            loop: replicateModel === "luma/ray-2-720p" ? lumaLoop : undefined,
          },
        });
        data = res.data;
        error = res.error;
      }

      if (error) throw new Error(error.message);
      if (data?.error) throw new Error(data.error);

      setProgress(100);
      setVideoUrl(data.video_url);
      setTimeout(() => setStep("result"), 600);
      toast({ title: "Video created successfully!" });
      fetchGalleryVideos();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
      setStep("settings");
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileName = `video-src-${crypto.randomUUID()}.${file.name.split(".").pop()}`;
    const { error } = await supabase.storage.from("ai-images").upload(fileName, file, {
      contentType: file.type,
    });

    if (error) {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
      return;
    }

    const { data: publicUrl } = supabase.storage.from("ai-images").getPublicUrl(fileName);
    setSourceImageUrl(publicUrl.publicUrl);
    setSourcePreview(URL.createObjectURL(file));
    toast({ title: "Image uploaded" });
  };

  const handleUrlPaste = () => {
    if (sourceImageUrl.trim()) {
      setSourcePreview(sourceImageUrl.trim());
    }
  };

  const clearSource = () => {
    setSourceImageUrl("");
    setSourcePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const copyUrl = () => {
    if (!videoUrl) return;
    navigator.clipboard.writeText(videoUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const uploadToYouTube = async () => {
    if (!videoUrl) return;
    setYtUploading(true);
    try {
      const { data, error } = await supabase.functions.invoke("upload-youtube", {
        body: {
          video_url: videoUrl,
          title: ytTitle || prompt.slice(0, 100) || "CoachLyman Video",
          description: ytDescription || prompt,
          tags: ["coachlyman", "coaching", "leadership"],
          playlist_key: ytPlaylist || undefined,
          privacy_status: ytPrivacy,
        },
      });
      if (error) throw new Error(error.message);
      if (data?.error) throw new Error(data.error);
      toast({
        title: "Uploaded to YouTube!",
        description: `Video ID: ${data.video_id}`,
      });
    } catch (err: any) {
      toast({
        title: "YouTube upload failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setYtUploading(false);
    }
  };

  const startOver = () => {
    setStep("prompt");
    setPrompt(DEFAULT_VIDEO_PROMPT);
    setSourceImageUrl("");
    setSourcePreview(null);
    setVideoUrl(null);
    setProgress(0);
  };

  const generateScript = async () => {
    if (!scriptTopic.trim()) return;
    setScriptLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-script", {
        body: { topic: scriptTopic.trim(), style: scriptStyle.trim() || undefined },
      });
      if (error) throw new Error(error.message);
      if (data?.error) throw new Error(data.error);
      if (data?.script) {
        setPrompt(data.script);
        toast({ title: "Script generated!" });
      }
    } catch (err: any) {
      toast({ title: "Script generation failed", description: err.message, variant: "destructive" });
    } finally {
      setScriptLoading(false);
    }
  };

  const generateComposedVideo = async () => {
    if (!prompt.trim()) return;
    setComposeRunning(true);
    setComposeStep("narration");
    setComposeProgress({ clipsGenerated: 0, totalClips: composeClipCount, audioUrl: "", clipUrls: [], finalUrl: "", error: "" });
    setStep("generating");

    let audioUrl = "";
    let audioDuration = 60;

    // Step 1: Generate narration if text provided
    if (composeNarration.trim()) {
      try {
        const slug = `compose-${Date.now()}`;
        const { data, error } = await supabase.functions.invoke("generate-vsl-narration", {
          body: { scriptText: composeNarration.trim(), funnelSlug: slug, voiceId: "gyXGf6WExgNvq2dyemv3" },
        });
        if (error) throw error;
        if (data?.error) throw new Error(data.error);
        audioUrl = data.audioUrl;

        // Get duration
        const tempAudio = new Audio(audioUrl);
        await new Promise<void>((resolve) => {
          tempAudio.addEventListener("loadedmetadata", () => { audioDuration = Math.ceil(tempAudio.duration); resolve(); });
          tempAudio.addEventListener("error", () => resolve());
          setTimeout(() => resolve(), 8000);
        });

        setComposeProgress((p) => ({ ...p, audioUrl }));
      } catch (err: any) {
        setComposeStep("error");
        setComposeProgress((p) => ({ ...p, error: `Narration: ${err.message}` }));
        setComposeRunning(false);
        setStep("settings");
        toast({ title: "Narration failed", description: err.message, variant: "destructive" });
        return;
      }
    }

    // Step 2: Generate AI video clips
    setComposeStep("clips");
    const clipUrls: string[] = [];
    const basePrompt = prompt.trim().includes("photorealistic") ? prompt.trim() : `${prompt.trim()}, photorealistic`;
    const noTextPrompt = basePrompt.includes("no text") ? basePrompt : `${basePrompt}, no text, no titles, no words, no captions, no watermarks`;
    const variations = [
      noTextPrompt,
      `${noTextPrompt}, different angle, smooth camera pan`,
      `${noTextPrompt}, close-up detail shot, shallow depth of field`,
      `${noTextPrompt}, wide establishing shot, cinematic movement`,
      `${noTextPrompt}, dramatic lighting change, slow dolly`,
    ];

    try {
      const clipPromises = Array.from({ length: composeClipCount }, (_, i) =>
        (async () => {
          const clipPrompt = variations[i % variations.length];
          const { data, error } = await supabase.functions.invoke("generate-video", {
            body: {
              prompt: clipPrompt,
              source_image_url: sourceImageUrl.trim() || "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1280",
              model: replicateModel,
              aspect_ratio: aspectRatio,
              duration: parseInt(duration),
              loop: true,
            },
          });
          if (error) throw error;
          if (data?.error) throw new Error(data.error);
          clipUrls.push(data.video_url);
          setComposeProgress((p) => ({ ...p, clipsGenerated: clipUrls.length, clipUrls: [...clipUrls] }));
          return data.video_url;
        })()
      );

      await Promise.all(clipPromises);
    } catch (err: any) {
      setComposeStep("error");
      setComposeProgress((p) => ({ ...p, error: `Clips: ${err.message}` }));
      setComposeRunning(false);
      setStep("settings");
      toast({ title: "Clip generation failed", description: err.message, variant: "destructive" });
      return;
    }

    // Step 2.5: Face-swap if enabled
    if (composeFaceSwap && clipUrls.length > 0) {
      setComposeStep("faceswap");
      const swappedUrls: string[] = [];
      for (let i = 0; i < clipUrls.length; i++) {
        try {
          const { data, error } = await supabase.functions.invoke("face-swap", {
            body: { video_url: clipUrls[i], funnel_slug: `compose-${Date.now()}` },
          });
          if (error) throw error;
          if (data?.error) throw new Error(data.error);
          swappedUrls.push(data.swapped_url || clipUrls[i]);
        } catch (err: any) {
          console.warn(`Face-swap failed for clip ${i}, using original:`, err.message);
          swappedUrls.push(clipUrls[i]); // fallback to original
        }
        setComposeProgress((p) => ({ ...p, clipsGenerated: i + 1 }));
      }
      // Replace clip URLs with face-swapped versions
      clipUrls.length = 0;
      clipUrls.push(...swappedUrls);
      setComposeProgress((p) => ({ ...p, clipUrls: [...clipUrls] }));
    }

    // Step 3: Compose via Shotstack
    setComposeStep("composing");
    try {
      const { data, error } = await supabase.functions.invoke("compose-vsl", {
        body: {
          audio_url: audioUrl || undefined,
          video_clips: clipUrls,
          funnel_slug: `composed-${Date.now()}`,
          audio_duration_seconds: audioUrl ? audioDuration : clipUrls.length * parseInt(duration),
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      setComposeStep("done");
      setComposeProgress((p) => ({ ...p, finalUrl: data.video_url }));
      setVideoUrl(data.video_url);
      setProgress(100);
      setTimeout(() => setStep("result"), 600);
      toast({ title: "Composed video ready!", description: `${clipUrls.length} clips stitched together.` });
      fetchGalleryVideos();
    } catch (err: any) {
      setComposeStep("error");
      setComposeProgress((p) => ({ ...p, error: `Compose: ${err.message}` }));
      setStep("settings");
      toast({ title: "Composition failed", description: err.message, variant: "destructive" });
    }

    setComposeRunning(false);
  };

  const currentStepIndex = STEPS.indexOf(step);

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Video Creator | CoachLyman</title>
        <meta name="description" content="Create cinematic AI-generated videos from images and prompts." />
      </Helmet>
      {isMobile && <Header />}

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Step indicator */}
        <div className="flex items-center justify-center gap-1 mb-10">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-1">
              <div
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  i <= currentStepIndex
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                <span className="w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold border border-current/30">
                  {i + 1}
                </span>
                {STEP_LABELS[s]}
              </div>
              {i < STEPS.length - 1 && (
                <div className={`w-6 h-px ${i < currentStepIndex ? "bg-primary" : "bg-border"}`} />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Prompt */}
        {step === "prompt" && (
          <div className="animate-fade-in space-y-8">
            <div className="text-center space-y-3">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-2">
                <Video className="w-4 h-4" /> AI Video Creator
              </div>
              <h1 className="text-4xl md:text-5xl font-heading font-bold leading-tight">
                Turn any idea into a{" "}
                <span className="text-primary">cinematic video</span>
              </h1>
              <p className="text-muted-foreground text-lg max-w-xl mx-auto">
                Describe what you want — motion, mood, camera movement — and we'll bring your image to life.
              </p>
            </div>

            <div className="max-w-2xl mx-auto">
              <div className="relative rounded-xl border-2 border-primary/20 bg-card shadow-lg overflow-hidden focus-within:border-primary/50 transition-colors">
                <Textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g. Slow cinematic zoom in, golden light shimmering on water, clouds drifting gently across the sky..."
                  className="border-0 bg-transparent text-base md:text-lg resize-none min-h-[140px] p-5 focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground/60"
                  rows={4}
                />
                <div className="flex items-center justify-between px-5 py-3 border-t bg-muted/30">
                  <p className="text-xs text-muted-foreground">
                    Tip: Be specific about camera movement, lighting, and mood
                  </p>
                  <Button
                    onClick={() => setStep("source")}
                    disabled={!prompt.trim()}
                    size="lg"
                    className="gap-2 px-6"
                  >
                    Continue <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Quick prompts */}
              <div className="mt-6 flex flex-wrap gap-2 justify-center">
                {[
                  "Slow zoom in with gentle motion",
                  "Cinematic pan with golden light",
                  "Dramatic clouds drifting overhead",
                  "Water ripples with sunset glow",
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setPrompt(suggestion)}
                    className="px-3 py-1.5 rounded-full text-xs border bg-card hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Sparkles className="w-3 h-3 inline mr-1" />
                    {suggestion}
                  </button>
                ))}
              </div>

              {/* AI Script Generator */}
              <div className="mt-6 rounded-xl border bg-card p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <Wand2 className="w-4 h-4 text-primary" />
                  <h3 className="text-sm font-semibold">Generate Script with AI</h3>
                </div>
                <p className="text-xs text-muted-foreground">
                  Describe your idea and AI will craft a cinematic video prompt for you.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <Input
                    value={scriptTopic}
                    onChange={(e) => setScriptTopic(e.target.value)}
                    placeholder="Topic or idea (e.g. sunrise over mountains)"
                    className="text-sm"
                    onKeyDown={(e) => e.key === "Enter" && generateScript()}
                  />
                  <Input
                    value={scriptStyle}
                    onChange={(e) => setScriptStyle(e.target.value)}
                    placeholder="Style (optional, e.g. dramatic, peaceful)"
                    className="text-sm"
                    onKeyDown={(e) => e.key === "Enter" && generateScript()}
                  />
                </div>
                <Button
                  onClick={generateScript}
                  disabled={!scriptTopic.trim() || scriptLoading}
                  size="sm"
                  className="gap-2"
                >
                  {scriptLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Wand2 className="w-4 h-4" />
                  )}
                  {scriptLoading ? "Generating..." : "Generate Script"}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Source Image */}
        {step === "source" && (
          <div className="animate-fade-in space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl md:text-3xl font-heading font-bold">
                {engine === "puter" ? "Source image (optional)" : "Choose your source image"}
              </h2>
              <p className="text-muted-foreground">
                {engine === "puter"
                  ? "Puter uses text-to-video — you can skip this step or provide a reference image"
                  : "This will be the starting frame of your video"}
              </p>
            </div>

            {/* Motion prompt preview */}
            <div className="max-w-2xl mx-auto bg-muted/50 rounded-lg p-4 flex items-start gap-3">
              <Wand2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground font-medium">Motion prompt</p>
                <p className="text-sm">{prompt}</p>
              </div>
              <button onClick={() => setStep("prompt")} className="ml-auto text-muted-foreground hover:text-foreground">
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>

            <div className="max-w-2xl mx-auto space-y-4">
              {/* Method tabs */}
              <div className="flex gap-2 justify-center">
                {([
                  { key: "upload" as const, label: "Upload", icon: Upload },
                  { key: "url" as const, label: "Paste URL", icon: ImageIcon },
                  { key: "generate" as const, label: "Generate with AI", icon: Sparkles },
                ]).map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => setSourceMethod(key)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
                      sourceMethod === key
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-card hover:bg-muted border-border"
                    }`}
                  >
                    <Icon className="w-4 h-4" /> {label}
                  </button>
                ))}
              </div>

              {/* Upload area */}
              {sourceMethod === "upload" && !sourcePreview && (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-border rounded-xl p-12 text-center cursor-pointer hover:border-primary/50 hover:bg-muted/30 transition-all"
                >
                  <Upload className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
                  <p className="text-sm font-medium">Click to upload an image</p>
                  <p className="text-xs text-muted-foreground mt-1">JPG, PNG, WEBP up to 10MB</p>
                </div>
              )}

              {/* URL input */}
              {sourceMethod === "url" && !sourcePreview && (
                <div className="flex gap-2">
                  <Input
                    value={sourceImageUrl}
                    onChange={(e) => setSourceImageUrl(e.target.value)}
                    placeholder="https://example.com/image.jpg"
                    className="flex-1"
                    onKeyDown={(e) => e.key === "Enter" && handleUrlPaste()}
                  />
                  <Button onClick={handleUrlPaste} disabled={!sourceImageUrl.trim()}>
                    Load
                  </Button>
                </div>
              )}

              {/* Generate AI prompt */}
              {sourceMethod === "generate" && !sourcePreview && (
                <div className="text-center p-8 bg-muted/30 rounded-xl border">
                  <Sparkles className="w-8 h-8 mx-auto mb-3 text-primary" />
                  <p className="text-sm font-medium mb-2">Generate a source image first</p>
                  <Button
                    variant="outline"
                    onClick={() => navigate("/image-generator")}
                    className="gap-2"
                  >
                    <ImageIcon className="w-4 h-4" /> Open Image Generator
                  </Button>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileUpload}
              />

              {/* Image preview */}
              {sourcePreview && (
                <div className="relative rounded-xl overflow-hidden border bg-card shadow-md">
                  <img
                    src={sourcePreview}
                    alt="Source"
                    className="w-full h-auto object-contain max-h-[350px]"
                  />
                  <button
                    onClick={clearSource}
                    className="absolute top-3 right-3 bg-foreground/80 text-background rounded-full p-1.5 hover:bg-foreground transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Action buttons */}
              <div className="flex justify-between pt-2">
                <Button variant="outline" onClick={() => setStep("prompt")} className="gap-2">
                  <ArrowLeft className="w-4 h-4" /> Back
                </Button>
                <Button
                  onClick={() => setStep("settings")}
                  disabled={(!sourcePreview && engine !== "puter") || !prompt.trim()}
                  size="lg"
                  className="gap-2 px-8"
                >
                  Continue <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Settings */}
        {step === "settings" && (
          <div className="animate-fade-in space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl md:text-3xl font-heading font-bold">
                Video settings
              </h2>
              <p className="text-muted-foreground">
                Configure aspect ratio, duration, and optimization
              </p>
            </div>

            <div className="max-w-2xl mx-auto space-y-6">
              {/* Preview strip */}
              <div className="flex items-center gap-4 p-4 rounded-xl bg-muted/30 border">
                {sourcePreview && (
                  <img src={sourcePreview} alt="Source" className="w-16 h-16 rounded-lg object-cover shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground font-medium">Motion prompt</p>
                  <p className="text-sm truncate">{prompt}</p>
                </div>
              </div>

              {/* Rendering Engine */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-primary" />
                  <label className="text-sm font-medium">Rendering Engine</label>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {([
                    { key: "replicate" as Engine, label: "AI Motion", desc: "AI-generated motion from your image", icon: Sparkles },
                    { key: "puter" as Engine, label: "Puter.com", desc: "Client-side · user-pays · Sora, Veo & more", icon: Video },
                    { key: "shotstack" as Engine, label: "Shotstack Studio", desc: "Timeline editing with clips & transitions", icon: Layers },
                  ]).map(({ key, label, desc, icon: Icon }) => (
                    <button
                      key={key}
                      onClick={() => setEngine(key)}
                      className={`flex flex-col items-center gap-1.5 p-4 rounded-xl border text-sm transition-all ${
                        engine === key
                          ? "bg-primary text-primary-foreground border-primary ring-2 ring-primary/20"
                          : "bg-card hover:bg-muted border-border"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{label}</span>
                      <span className={`text-[10px] text-center ${engine === key ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                        {desc}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Aspect Ratio */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <RectangleHorizontal className="w-4 h-4 text-primary" />
                  <label className="text-sm font-medium">Aspect Ratio</label>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {ASPECT_RATIOS.map(({ value, label, icon: Icon, desc }) => (
                    <button
                      key={value}
                      onClick={() => setAspectRatio(value)}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-sm transition-all ${
                        aspectRatio === value
                          ? "bg-primary text-primary-foreground border-primary ring-2 ring-primary/20"
                          : "bg-card hover:bg-muted border-border"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium text-xs">{label}</span>
                      <span className={`text-[10px] ${aspectRatio === value ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                        {desc}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Replicate-specific settings */}
              {engine === "replicate" && (
                <>
                  {/* Model Picker */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Cpu className="w-4 h-4 text-primary" />
                      <label className="text-sm font-medium">AI Model</label>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {REPLICATE_MODELS.map(({ value, label, desc }) => (
                        <button
                          key={value}
                          onClick={() => setReplicateModel(value)}
                          className={`flex flex-col items-center gap-1 p-3 rounded-xl border text-sm transition-all ${
                            replicateModel === value
                              ? "bg-primary text-primary-foreground border-primary ring-2 ring-primary/20"
                              : "bg-card hover:bg-muted border-border"
                          }`}
                        >
                          <span className="font-medium text-xs">{label}</span>
                          <span className={`text-[10px] ${replicateModel === value ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                            {desc}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Duration */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-primary" />
                      <label className="text-sm font-medium">Duration</label>
                    </div>
                    <div className="flex gap-2">
                      {DURATIONS.map(({ value, label, desc }) => (
                        <button
                          key={value}
                          onClick={() => setDuration(value)}
                          className={`flex-1 flex flex-col items-center gap-1 p-3 rounded-xl border text-sm transition-all ${
                            duration === value
                              ? "bg-primary text-primary-foreground border-primary ring-2 ring-primary/20"
                              : "bg-card hover:bg-muted border-border"
                          }`}
                        >
                          <span className="font-medium">{label}</span>
                          <span className={`text-[10px] ${duration === value ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                            {desc}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Prompt Optimizer */}
                  <div className="flex items-center justify-between p-4 rounded-xl border bg-card">
                    <div className="flex items-center gap-3">
                      <Sparkles className="w-4 h-4 text-primary" />
                      <div>
                        <p className="text-sm font-medium">Prompt Optimizer</p>
                        <p className="text-xs text-muted-foreground">AI enhances your prompt for better results</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setPromptOptimizer(!promptOptimizer)}
                      className={`w-11 h-6 rounded-full transition-colors relative ${
                        promptOptimizer ? "bg-primary" : "bg-muted"
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-full bg-card shadow-sm absolute top-0.5 transition-transform ${
                        promptOptimizer ? "translate-x-5" : "translate-x-0.5"
                      }`} />
                    </button>
                  </div>

                  {/* Luma Loop Toggle */}
                  {replicateModel === "luma/ray-2-720p" && (
                    <div className="flex items-center justify-between p-4 rounded-xl border bg-card">
                      <div className="flex items-center gap-3">
                        <Film className="w-4 h-4 text-primary" />
                        <div>
                          <p className="text-sm font-medium">Loop Video</p>
                          <p className="text-xs text-muted-foreground">Last frame matches first for seamless playback</p>
                        </div>
                      </div>
                      <button
                        onClick={() => setLumaLoop(!lumaLoop)}
                        className={`w-11 h-6 rounded-full transition-colors relative ${
                          lumaLoop ? "bg-primary" : "bg-muted"
                        }`}
                      >
                        <div className={`w-5 h-5 rounded-full bg-card shadow-sm absolute top-0.5 transition-transform ${
                          lumaLoop ? "translate-x-5" : "translate-x-0.5"
                        }`} />
                      </button>
                    </div>
                  )}
                </>
              )}

              {/* Puter.com settings */}
              {engine === "puter" && (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl border bg-accent/20 text-sm space-y-1">
                    <p className="font-medium flex items-center gap-2">
                      <ExternalLink className="w-4 h-4 text-primary" />
                      Puter.com — User-Pays Model
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Each user signs in with their own Puter.com account and uses their own credits. No source image needed — text-to-video only. Runs entirely in your browser.
                    </p>
                  </div>

                  {/* Model Picker */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Cpu className="w-4 h-4 text-primary" />
                      <label className="text-sm font-medium">AI Model</label>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {PUTER_MODELS.map(({ value, label, desc }) => (
                        <button
                          key={value}
                          onClick={() => setPuterModel(value)}
                          className={`flex flex-col items-center gap-1 p-3 rounded-xl border text-sm transition-all ${
                            puterModel === value
                              ? "bg-primary text-primary-foreground border-primary ring-2 ring-primary/20"
                              : "bg-card hover:bg-muted border-border"
                          }`}
                        >
                          <span className="font-medium text-xs">{label}</span>
                          <span className={`text-[10px] ${puterModel === value ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                            {desc}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Shotstack-specific settings */}
              {engine === "shotstack" && (
                <div className="space-y-4">
                  {/* Timeline clips */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Film className="w-4 h-4 text-primary" />
                        <label className="text-sm font-medium">Timeline Clips</label>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1 h-7 text-xs"
                        onClick={() => setSsClips([...ssClips, { src: "", duration: 3 }])}
                      >
                        <Plus className="w-3 h-3" /> Add Clip
                      </Button>
                    </div>

                    {ssClips.length === 0 && (
                      <div className="p-4 rounded-xl border border-dashed bg-muted/20 text-center">
                        <p className="text-sm text-muted-foreground">
                          No extra clips added. Your source image will be used as a single clip.
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Add clips to create a multi-scene video with transitions.
                        </p>
                      </div>
                    )}

                    {ssClips.map((clip, i) => (
                      <div key={i} className="flex items-center gap-2 p-3 rounded-lg border bg-card">
                        <div className="flex-1 space-y-2">
                          <Input
                            value={clip.src}
                            onChange={(e) => {
                              const next = [...ssClips];
                              next[i].src = e.target.value;
                              setSsClips(next);
                            }}
                            placeholder="Image URL (https://...)"
                            className="h-8 text-xs"
                          />
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">Duration:</span>
                            <Input
                              type="number"
                              value={clip.duration}
                              onChange={(e) => {
                                const next = [...ssClips];
                                next[i].duration = parseInt(e.target.value) || 3;
                                setSsClips(next);
                              }}
                              className="h-7 w-16 text-xs"
                              min={1}
                              max={30}
                            />
                            <span className="text-xs text-muted-foreground">sec</span>
                          </div>
                        </div>
                        <button
                          onClick={() => setSsClips(ssClips.filter((_, j) => j !== i))}
                          className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Transition */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-primary" />
                      <label className="text-sm font-medium">Transition</label>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {["fade", "reveal", "wipeLeft", "wipeRight", "slideLeft", "slideRight", "carouselLeft", "zoom"].map((t) => (
                        <button
                          key={t}
                          onClick={() => setSsTransition(t)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                            ssTransition === t
                              ? "bg-primary text-primary-foreground border-primary"
                              : "bg-card hover:bg-muted border-border"
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Text Overlays */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Type className="w-4 h-4 text-primary" />
                        <label className="text-sm font-medium">Text Overlays</label>
                        <span className="text-xs text-muted-foreground">(titles & lower-thirds)</span>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1 h-7 text-xs"
                        onClick={() =>
                          setSsTextOverlays([
                            ...ssTextOverlays,
                            { text: "", position: "center", startTime: 0, duration: 3, size: "medium", color: "#ffffff", font: "Montserrat", animation: "fade" },
                          ])
                        }
                      >
                        <Plus className="w-3 h-3" /> Add Text
                      </Button>
                    </div>

                    {ssTextOverlays.length === 0 && (
                      <div className="p-3 rounded-xl border border-dashed bg-muted/20 text-center">
                        <p className="text-xs text-muted-foreground">
                          No text overlays. Add titles, lower-thirds, or branded text.
                        </p>
                      </div>
                    )}

                    {ssTextOverlays.map((overlay, i) => (
                      <div key={i} className="p-3 rounded-lg border bg-card space-y-2">
                        <div className="flex items-start gap-2">
                          <Input
                            value={overlay.text}
                            onChange={(e) => {
                              const next = [...ssTextOverlays];
                              next[i].text = e.target.value;
                              setSsTextOverlays(next);
                            }}
                            placeholder="Enter text (e.g. Dr. Lyman Montgomery)"
                            className="h-8 text-xs flex-1"
                          />
                          <button
                            onClick={() => setSsTextOverlays(ssTextOverlays.filter((_, j) => j !== i))}
                            className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                          <div>
                            <span className="text-[10px] text-muted-foreground block mb-1">Position</span>
                            <select
                              value={overlay.position}
                              onChange={(e) => {
                                const next = [...ssTextOverlays];
                                next[i].position = e.target.value;
                                setSsTextOverlays(next);
                              }}
                              className="w-full h-7 rounded-md border bg-card text-xs px-2"
                            >
                              <option value="top">Top (Title)</option>
                              <option value="center">Center</option>
                              <option value="bottom">Bottom (Lower-third)</option>
                            </select>
                          </div>
                          <div>
                            <span className="text-[10px] text-muted-foreground block mb-1">Size</span>
                            <select
                              value={overlay.size}
                              onChange={(e) => {
                                const next = [...ssTextOverlays];
                                next[i].size = e.target.value;
                                setSsTextOverlays(next);
                              }}
                              className="w-full h-7 rounded-md border bg-card text-xs px-2"
                            >
                              <option value="small">Small</option>
                              <option value="medium">Medium</option>
                              <option value="large">Large</option>
                            </select>
                          </div>
                          <div>
                            <span className="text-[10px] text-muted-foreground block mb-1">Start (sec)</span>
                            <Input
                              type="number"
                              value={overlay.startTime}
                              onChange={(e) => {
                                const next = [...ssTextOverlays];
                                next[i].startTime = parseFloat(e.target.value) || 0;
                                setSsTextOverlays(next);
                              }}
                              className="h-7 text-xs"
                              min={0}
                              step={0.5}
                            />
                          </div>
                          <div>
                            <span className="text-[10px] text-muted-foreground block mb-1">Duration (sec)</span>
                            <Input
                              type="number"
                              value={overlay.duration}
                              onChange={(e) => {
                                const next = [...ssTextOverlays];
                                next[i].duration = parseFloat(e.target.value) || 1;
                                setSsTextOverlays(next);
                              }}
                              className="h-7 text-xs"
                              min={0.5}
                              step={0.5}
                            />
                          </div>
                        </div>
                        <div className="flex items-center gap-3 flex-wrap">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-muted-foreground">Color:</span>
                            <input
                              type="color"
                              value={overlay.color}
                              onChange={(e) => {
                                const next = [...ssTextOverlays];
                                next[i].color = e.target.value;
                                setSsTextOverlays(next);
                              }}
                              className="w-6 h-6 rounded border cursor-pointer"
                            />
                            <span className="text-[10px] text-muted-foreground">{overlay.color}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-muted-foreground">Font:</span>
                            <select
                              value={overlay.font}
                              onChange={(e) => {
                                const next = [...ssTextOverlays];
                                next[i].font = e.target.value;
                                setSsTextOverlays(next);
                              }}
                              className="h-7 rounded-md border bg-card text-xs px-2"
                            >
                              <option value="Montserrat">Montserrat</option>
                              <option value="Playfair Display">Playfair Display</option>
                              <option value="Oswald">Oswald</option>
                              <option value="Roboto">Roboto</option>
                              <option value="Lato">Lato</option>
                              <option value="Open Sans">Open Sans</option>
                              <option value="Raleway">Raleway</option>
                              <option value="Poppins">Poppins</option>
                            </select>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-muted-foreground">Animation:</span>
                            <select
                              value={overlay.animation}
                              onChange={(e) => {
                                const next = [...ssTextOverlays];
                                next[i].animation = e.target.value;
                                setSsTextOverlays(next);
                              }}
                              className="h-7 rounded-md border bg-card text-xs px-2"
                            >
                              <option value="fade">Fade In/Out</option>
                              <option value="slideUp">Slide Up</option>
                              <option value="slideDown">Slide Down</option>
                              <option value="slideLeft">Slide Left</option>
                              <option value="slideRight">Slide Right</option>
                              <option value="zoom">Zoom In</option>
                              <option value="typewriter">Typewriter</option>
                              <option value="none">None</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    ))}

                    {/* Live Text Preview */}
                    {ssTextOverlays.length > 0 && ssTextOverlays.some((o) => o.text.trim()) && (
                      <div className="space-y-2">
                        <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Live Preview</span>
                        <div
                          className="relative rounded-xl overflow-hidden border bg-foreground/90"
                          style={{ aspectRatio: aspectRatio.replace(":", "/"), maxHeight: 220 }}
                        >
                          {sourcePreview && (
                            <img src={sourcePreview} alt="" className="absolute inset-0 w-full h-full object-cover opacity-60" />
                          )}
                          {ssTextOverlays.filter((o) => o.text.trim()).map((overlay, i) => {
                            const sizeMap: Record<string, string> = { small: "14px", medium: "20px", large: "30px" };
                            const posMap: Record<string, React.CSSProperties> = {
                              top: { top: 12, left: 0, right: 0 },
                              center: { top: "50%", left: 0, right: 0, transform: "translateY(-50%)" },
                              bottom: { bottom: 12, left: 0, right: 0 },
                            };
                            const animMap: Record<string, string> = {
                              fade: "textPreviewFade 2s ease-in-out infinite",
                              slideUp: "textPreviewSlideUp 2s ease-in-out infinite",
                              slideDown: "textPreviewSlideDown 2s ease-in-out infinite",
                              slideLeft: "textPreviewSlideLeft 2s ease-in-out infinite",
                              slideRight: "textPreviewSlideRight 2s ease-in-out infinite",
                              zoom: "textPreviewZoom 2s ease-in-out infinite",
                              typewriter: "textPreviewTypewriter 3s steps(20) infinite",
                              none: "none",
                            };
                            return (
                              <div
                                key={`${i}-${overlay.animation}`}
                                className="absolute text-center px-4"
                                style={{
                                  ...posMap[overlay.position] || posMap.center,
                                  fontFamily: `'${overlay.font}', sans-serif`,
                                  fontSize: sizeMap[overlay.size] || "20px",
                                  color: overlay.color,
                                  textShadow: "1px 1px 6px rgba(0,0,0,0.8)",
                                  fontWeight: 700,
                                  animation: animMap[overlay.animation] || animMap.fade,
                                }}
                              >
                                {overlay.text}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Music className="w-4 h-4 text-primary" />
                      <label className="text-sm font-medium">Soundtrack URL</label>
                      <span className="text-xs text-muted-foreground">(optional)</span>
                    </div>
                    <Input
                      value={ssSoundtrack}
                      onChange={(e) => setSsSoundtrack(e.target.value)}
                      placeholder="https://example.com/music.mp3"
                      className="text-sm"
                    />
                  </div>
                </div>
              )}

              {/* Multi-Clip Compose Mode */}
              <div className="rounded-xl border bg-card p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Layers className="w-4 h-4 text-primary" />
                    <div>
                      <p className="text-sm font-medium">Multi-Clip Compose</p>
                      <p className="text-xs text-muted-foreground">Generate multiple clips & stitch with narration audio</p>
                    </div>
                  </div>
                  <Switch checked={composeMode} onCheckedChange={setComposeMode} />
                </div>

                {composeMode && (
                  <div className="space-y-4 pt-2 border-t">
                    {/* Clip count */}
                    <div className="space-y-2">
                      <Label className="text-xs">Number of AI clips</Label>
                      <div className="flex gap-2">
                        {[2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            onClick={() => setComposeClipCount(n)}
                            className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-all ${
                              composeClipCount === n
                                ? "bg-primary text-primary-foreground border-primary"
                                : "bg-card hover:bg-muted border-border"
                            }`}
                          >
                            {n} clips
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Narration text */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Mic className="w-4 h-4 text-primary" />
                        <Label className="text-xs">Narration Script (optional)</Label>
                      </div>
                      <Textarea
                        value={composeNarration}
                        onChange={(e) => setComposeNarration(e.target.value)}
                        placeholder="Paste your narration script here. ElevenLabs will generate the voiceover and clips will be stitched to match audio length..."
                        className="text-sm min-h-[100px]"
                        rows={4}
                      />
                      <p className="text-[10px] text-muted-foreground">
                        Leave empty for video-only compose (no narration). The prompt above will be used with variations for each clip.
                      </p>
                    </div>

                    {/* Face-swap toggle */}
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-primary" />
                        <div>
                          <p className="text-xs font-medium">Face-Swap My Likeness</p>
                          <p className="text-[10px] text-muted-foreground">Overlay your face onto AI clips via fal.ai</p>
                        </div>
                      </div>
                      <Switch checked={composeFaceSwap} onCheckedChange={setComposeFaceSwap} />
                    </div>

                    {/* Compose pipeline status */}
                    {composeRunning && (
                      <div className="space-y-2 p-3 rounded-lg bg-muted/50">
                        <Progress value={
                          composeStep === "narration" ? 10 :
                          composeStep === "clips" ? 15 + (composeProgress.clipsGenerated / composeProgress.totalClips) * 35 :
                          composeStep === "faceswap" ? 55 + (composeProgress.clipsGenerated / composeProgress.totalClips) * 20 :
                          composeStep === "composing" ? 80 :
                          composeStep === "done" ? 100 : 0
                        } className="h-2" />
                        <div className="flex items-center gap-2 text-xs">
                          {composeStep === "narration" && <><Loader2 className="w-3 h-3 animate-spin text-primary" /> Generating narration…</>}
                          {composeStep === "clips" && <><Loader2 className="w-3 h-3 animate-spin text-primary" /> Generating clips ({composeProgress.clipsGenerated}/{composeProgress.totalClips})…</>}
                          {composeStep === "faceswap" && <><Loader2 className="w-3 h-3 animate-spin text-primary" /> Face-swapping clips ({composeProgress.clipsGenerated}/{composeProgress.totalClips})…</>}
                          {composeStep === "composing" && <><Loader2 className="w-3 h-3 animate-spin text-primary" /> Composing final video via Shotstack…</>}
                          {composeStep === "done" && <><CheckCircle className="w-3 h-3 text-green-500" /> Complete</>}
                          {composeStep === "error" && <><AlertCircle className="w-3 h-3 text-destructive" /> {composeProgress.error}</>}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Action buttons */}
              <div className="flex justify-between pt-2">
                <Button variant="outline" onClick={() => setStep("source")} className="gap-2">
                  <ArrowLeft className="w-4 h-4" /> Back
                </Button>
                {composeMode ? (
                  <Button
                    onClick={generateComposedVideo}
                    disabled={composeRunning || !prompt.trim()}
                    size="lg"
                    className="gap-2 px-8"
                  >
                    {composeRunning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Layers className="w-4 h-4" />}
                    {composeRunning ? "Composing…" : `Compose ${composeClipCount}-Clip Video`}
                  </Button>
                ) : (
                  <Button
                    onClick={generate}
                    size="lg"
                    className="gap-2 px-8"
                  >
                    <Play className="w-4 h-4" /> Create Video
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Generating */}
        {step === "generating" && (
          <div className="animate-fade-in flex flex-col items-center justify-center py-16 space-y-8">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
              </div>
              <div className="absolute -bottom-2 -right-2 bg-primary text-primary-foreground text-xs font-bold rounded-full w-8 h-8 flex items-center justify-center">
                {Math.round(progress)}%
              </div>
            </div>

            <div className="text-center space-y-2">
              <h2 className="text-2xl font-heading font-bold">Creating your video</h2>
              <p className="text-muted-foreground max-w-md">
                Our AI is animating your image with cinematic motion. This usually takes 1–2 minutes.
              </p>
            </div>

            {/* Progress bar */}
            <div className="w-full max-w-md">
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-1000 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                <span>Processing</span>
                <span>{progress < 30 ? "Uploading..." : progress < 70 ? "Rendering frames..." : "Finalizing..."}</span>
              </div>
            </div>

            {/* Preview of what's being made */}
            <div className="flex items-center gap-4 p-4 rounded-xl bg-muted/30 border max-w-md w-full">
              {sourcePreview && (
                <img src={sourcePreview} alt="Source" className="w-16 h-16 rounded-lg object-cover" />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-xs text-muted-foreground font-medium">Motion</p>
                <p className="text-sm truncate">{prompt}</p>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Result */}
        {step === "result" && videoUrl && (
          <div className="animate-fade-in space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
                <Check className="w-4 h-4" /> Video Ready
              </div>
              <h2 className="text-2xl md:text-3xl font-heading font-bold">Your video is ready</h2>
            </div>

            <div className="max-w-2xl mx-auto">
              <div className="rounded-xl overflow-hidden border bg-card shadow-lg">
                <video
                  src={videoUrl}
                  controls
                  autoPlay
                  loop
                  muted
                  className="w-full h-auto max-h-[500px] bg-foreground/5"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 mt-4">
                <Button onClick={copyUrl} variant="outline" className="gap-2">
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? "Copied" : "Copy URL"}
                </Button>
                <Button variant="outline" className="gap-2" asChild>
                  <a href={videoUrl} download target="_blank" rel="noopener noreferrer">
                    <Download className="w-4 h-4" /> Download
                  </a>
                </Button>
                <div className="flex-1" />
                <Button onClick={startOver} variant="outline" className="gap-2">
                  <ArrowLeft className="w-4 h-4" /> Create Another
                </Button>
              </div>

              {/* YouTube Upload Panel */}
              <div className="mt-6 rounded-xl border bg-card p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <Youtube className="w-5 h-5 text-red-500" />
                  <h3 className="text-sm font-semibold">Publish to YouTube</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Title</label>
                    <Input
                      value={ytTitle}
                      onChange={(e) => setYtTitle(e.target.value)}
                      placeholder={prompt.slice(0, 60) || "Video title"}
                      className="text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Playlist</label>
                    <select
                      value={ytPlaylist}
                      onChange={(e) => setYtPlaylist(e.target.value)}
                      className="w-full h-9 rounded-md border bg-background px-3 text-sm"
                    >
                      <option value="">None</option>
                      <option value="bglo">Black Greek Letter Organizations</option>
                      <option value="sacred_greeks">Sacred Greeks Podcasts</option>
                      <option value="dodd">DODD Compliance</option>
                      <option value="personal_dev">Personal Development</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Description</label>
                  <Textarea
                    value={ytDescription}
                    onChange={(e) => setYtDescription(e.target.value)}
                    placeholder="Video description..."
                    className="text-sm min-h-[60px]"
                    rows={2}
                  />
                </div>

                <div className="flex items-center gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Privacy</label>
                    <select
                      value={ytPrivacy}
                      onChange={(e) => setYtPrivacy(e.target.value as "public" | "unlisted" | "private")}
                      className="h-9 rounded-md border bg-background px-3 text-sm"
                    >
                      <option value="public">Public</option>
                      <option value="unlisted">Unlisted</option>
                      <option value="private">Private</option>
                    </select>
                  </div>
                  <div className="flex-1" />
                  <Button
                    onClick={uploadToYouTube}
                    disabled={ytUploading}
                    className="gap-2 bg-red-600 hover:bg-red-700 text-white"
                  >
                    {ytUploading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Youtube className="w-4 h-4" />
                    )}
                    {ytUploading ? "Uploading..." : "Upload to YouTube"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Video Gallery */}
        {step !== "generating" && (
          <div className="mt-16 border-t pt-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Film className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-heading font-bold">Your Videos</h2>
                <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                  {galleryVideos.length}
                </span>
              </div>
              <Button variant="ghost" size="sm" onClick={fetchGalleryVideos} disabled={galleryLoading}>
                {galleryLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Refresh"}
              </Button>
            </div>

            {galleryLoading && galleryVideos.length === 0 ? (
              <div className="flex items-center justify-center py-12 text-muted-foreground">
                <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading videos…
              </div>
            ) : galleryVideos.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Video className="w-10 h-10 mx-auto mb-3 opacity-40" />
                <p className="text-sm">No videos yet. Create your first one above!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {galleryVideos.map((v) => (
                  <div key={v.name} className="group rounded-xl border bg-card overflow-hidden hover:shadow-md transition-shadow">
                    <div className="relative aspect-video bg-foreground/5">
                      <video
                        src={v.url}
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-cover"
                        onMouseEnter={(e) => (e.target as HTMLVideoElement).play()}
                        onMouseLeave={(e) => { const el = e.target as HTMLVideoElement; el.pause(); el.currentTime = 0; }}
                      />
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                        <div className="w-10 h-10 rounded-full bg-primary/80 flex items-center justify-center">
                          <Play className="w-4 h-4 text-primary-foreground ml-0.5" />
                        </div>
                      </div>
                    </div>
                    <div className="p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-muted-foreground truncate flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {v.created_at ? new Date(v.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Unknown date"}
                        </p>
                        {v.name.includes("-luma-") && (
                          <span className="text-[10px] font-medium bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">Luma</span>
                        )}
                        {v.name.includes("-minimax-") && (
                          <span className="text-[10px] font-medium bg-accent/50 text-accent-foreground px-1.5 py-0.5 rounded-full">Minimax</span>
                        )}
                        {v.name.includes("shotstack-") && (
                          <span className="text-[10px] font-medium bg-muted text-muted-foreground px-1.5 py-0.5 rounded-full">Shotstack</span>
                        )}
                        {v.name.includes("-puter-") && (
                          <span className="text-[10px] font-medium bg-secondary/30 text-secondary-foreground px-1.5 py-0.5 rounded-full">Puter</span>
                        )}
                      </div>
                      <div className="flex gap-1.5">
                        <Button variant="ghost" size="sm" className="h-7 text-xs gap-1 flex-1" asChild>
                          <a href={v.url} download target="_blank" rel="noopener noreferrer">
                            <Download className="w-3 h-3" /> Download
                          </a>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 text-xs gap-1"
                          onClick={() => { navigator.clipboard.writeText(v.url); toast({ title: "URL copied" }); }}
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" asChild>
                          <a href={v.url} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 text-xs gap-1 text-destructive hover:text-destructive"
                          onClick={() => deleteGalleryVideo(v.name)}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoGeneratorPage;

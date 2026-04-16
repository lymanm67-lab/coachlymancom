import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Loader2, Play, ArrowLeft, ArrowRight, Sparkles, Cpu, Video, Wand2,
  RectangleHorizontal, Clock, Film, ExternalLink, Layers, Music, Plus,
  Trash2, Type, Mic, User, CheckCircle, AlertCircle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import { useIsMobile } from "@/hooks/use-mobile";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

import StepIndicator from "@/components/video-generator/StepIndicator";
import PromptStep from "@/components/video-generator/PromptStep";
import SourceStep from "@/components/video-generator/SourceStep";
import GeneratingStep from "@/components/video-generator/GeneratingStep";
import ResultStep from "@/components/video-generator/ResultStep";
import VideoGallery from "@/components/video-generator/VideoGallery";
import { DEFAULT_VIDEO_PROMPT, REPLICATE_MODELS, PUTER_MODELS, ASPECT_RATIOS, DURATIONS } from "@/components/video-generator/constants";
import type { Engine, Step, ReplicateModel, AspectRatio, Duration, VideoFile, ComposeStep, ComposeProgress } from "@/components/video-generator/types";

declare const puter: any;

const VideoGeneratorPage = () => {
  const isMobile = useIsMobile();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();

  const [step, setStep] = useState<Step>("prompt");
  const [prompt, setPrompt] = useState(DEFAULT_VIDEO_PROMPT);
  const [sourceImageUrl, setSourceImageUrl] = useState("");
  const [sourcePreview, setSourcePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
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
    text: string; position: string; startTime: number; duration: number;
    size: string; color: string; font: string; animation: string;
  }[]>([]);

  // Multi-clip compose mode state
  const [composeMode, setComposeMode] = useState(true);
  const [composeNarration, setComposeNarration] = useState("");
  const [composeClipCount, setComposeClipCount] = useState(3);
  const [composeRunning, setComposeRunning] = useState(false);
  const [composeFaceSwap, setComposeFaceSwap] = useState(true);
  const [composeStep, setComposeStep] = useState<ComposeStep>("idle");
  const [composeProgress, setComposeProgress] = useState<ComposeProgress>({
    clipsGenerated: 0, totalClips: 3, audioUrl: "", clipUrls: [], finalUrl: "", error: "",
  });

  // Gallery state
  const [galleryVideos, setGalleryVideos] = useState<VideoFile[]>([]);
  const [galleryLoading, setGalleryLoading] = useState(true);

  const fetchGalleryVideos = useCallback(async () => {
    setGalleryLoading(true);
    try {
      const { data, error } = await supabase.storage.from("ai-images").list("", {
        sortBy: { column: "created_at", order: "desc" }, limit: 100,
      });
      if (error) throw error;
      const videos = (data || [])
        .filter((f) => f.name.endsWith(".mp4"))
        .map((f) => {
          const { data: urlData } = supabase.storage.from("ai-images").getPublicUrl(f.name);
          return { name: f.name, url: urlData.publicUrl, created_at: f.created_at || "", size: (f.metadata as any)?.size || 0 };
        });
      setGalleryVideos(videos);
    } catch { /* silent */ } finally { setGalleryLoading(false); }
  }, []);

  const deleteGalleryVideo = async (name: string) => {
    const { error } = await supabase.storage.from("ai-images").remove([name]);
    if (error) { toast({ title: "Delete failed", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Video deleted" });
    setGalleryVideos((prev) => prev.filter((v) => v.name !== name));
  };

  useEffect(() => { fetchGalleryVideos(); }, [fetchGalleryVideos]);

  // Load Google Fonts for text overlay preview
  useEffect(() => {
    const fonts = ssTextOverlays.map((o) => o.font).filter(Boolean);
    [...new Set(fonts)].forEach((font) => {
      const id = `gf-${font.replace(/\s+/g, "-")}`;
      if (!document.getElementById(id)) {
        const link = document.createElement("link");
        link.id = id; link.rel = "stylesheet";
        link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(font)}:wght@400;700&display=swap`;
        document.head.appendChild(link);
      }
    });
  }, [ssTextOverlays]);

  useEffect(() => {
    const img = searchParams.get("image");
    if (img) { setSourceImageUrl(img); setSourcePreview(img); setStep("source"); }
  }, [searchParams]);

  useEffect(() => {
    if (step !== "generating") { setProgress(0); return; }
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 95) return 95;
        const inc = p < 30 ? 2 : p < 60 ? 1.5 : p < 80 ? 0.8 : 0.3;
        return Math.min(95, p + inc);
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [step]);

  const generate = async () => {
    setStep("generating"); setLoading(true); setVideoUrl(null);
    try {
      let data: any, error: any;
      if (engine === "shotstack") {
        const images = ssClips.length > 0 ? ssClips.map((c) => c.src) : [sourceImageUrl.trim()];
        const clipDuration = ssClips.length > 0 ? ssClips[0].duration : parseInt(duration);
        const res = await supabase.functions.invoke("render-shotstack", {
          body: { images, clip_duration: clipDuration, transition: ssTransition, soundtrack_url: ssSoundtrack || undefined, resolution: "hd", aspect_ratio: aspectRatio,
            text_overlays: ssTextOverlays.length > 0 ? ssTextOverlays.map((o) => ({ text: o.text, position: o.position, start: o.startTime, length: o.duration, size: o.size, color: o.color, font: o.font, animation: o.animation })) : undefined },
        });
        data = res.data; error = res.error;
      } else if (engine === "puter") {
        if (!prompt.trim()) return;
        const result = await puter.ai.txt2vid(prompt.trim(), { model: puterModel });
        const videoBlob = result instanceof Blob ? result : await fetch(result.url || result.src || result).then(r => r.blob());
        const fileName = `video-puter-${crypto.randomUUID()}.mp4`;
        const { error: uploadError } = await supabase.storage.from("ai-images").upload(fileName, videoBlob, { contentType: "video/mp4" });
        if (!uploadError) { const { data: publicUrl } = supabase.storage.from("ai-images").getPublicUrl(fileName); data = { video_url: publicUrl.publicUrl }; }
        else { data = { video_url: URL.createObjectURL(videoBlob) }; }
      } else {
        if (!prompt.trim() || !sourceImageUrl.trim()) return;
        const res = await supabase.functions.invoke("generate-video", {
          body: { prompt: prompt.trim(), source_image_url: sourceImageUrl.trim(), aspect_ratio: aspectRatio, duration: parseInt(duration), prompt_optimizer: promptOptimizer, model: replicateModel, loop: replicateModel === "luma/ray-2-720p" ? lumaLoop : undefined },
        });
        data = res.data; error = res.error;
      }
      if (error) throw new Error(error.message);
      if (data?.error) throw new Error(data.error);
      setProgress(100); setVideoUrl(data.video_url);
      setTimeout(() => setStep("result"), 600);
      toast({ title: "Video created successfully!" }); fetchGalleryVideos();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" }); setStep("settings");
    } finally { setLoading(false); }
  };

  const generateComposedVideo = async () => {
    if (!prompt.trim()) return;
    setComposeRunning(true); setComposeStep("narration");
    setComposeProgress({ clipsGenerated: 0, totalClips: composeClipCount, audioUrl: "", clipUrls: [], finalUrl: "", error: "" });
    setStep("generating");
    let audioUrl = "", audioDuration = 60;

    if (composeNarration.trim()) {
      try {
        const slug = `compose-${Date.now()}`;
        const { data, error } = await supabase.functions.invoke("generate-vsl-narration", { body: { scriptText: composeNarration.trim(), funnelSlug: slug, voiceId: "gyXGf6WExgNvq2dyemv3" } });
        if (error) throw error; if (data?.error) throw new Error(data.error);
        audioUrl = data.audioUrl;
        const tempAudio = new Audio(audioUrl);
        await new Promise<void>((resolve) => {
          tempAudio.addEventListener("loadedmetadata", () => { audioDuration = Math.ceil(tempAudio.duration); resolve(); });
          tempAudio.addEventListener("error", () => resolve()); setTimeout(() => resolve(), 8000);
        });
        setComposeProgress((p) => ({ ...p, audioUrl }));
      } catch (err: any) {
        setComposeStep("error"); setComposeProgress((p) => ({ ...p, error: `Narration: ${err.message}` }));
        setComposeRunning(false); setStep("settings");
        toast({ title: "Narration failed", description: err.message, variant: "destructive" }); return;
      }
    }

    setComposeStep("clips");
    const clipUrls: string[] = [];
    const basePrompt = prompt.trim().includes("photorealistic") ? prompt.trim() : `${prompt.trim()}, photorealistic`;
    const noTextPrompt = basePrompt.includes("no text") ? basePrompt : `${basePrompt}, no text, no titles, no words, no captions, no watermarks`;
    const variations = [noTextPrompt, `${noTextPrompt}, different angle, smooth camera pan`, `${noTextPrompt}, close-up detail shot, shallow depth of field`, `${noTextPrompt}, wide establishing shot, cinematic movement`, `${noTextPrompt}, dramatic lighting change, slow dolly`];

    try {
      const clipPromises = Array.from({ length: composeClipCount }, (_, i) =>
        (async () => {
          const { data, error } = await supabase.functions.invoke("generate-video", {
            body: { prompt: variations[i % variations.length], source_image_url: sourceImageUrl.trim() || "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1280", model: replicateModel, aspect_ratio: aspectRatio, duration: parseInt(duration), loop: true },
          });
          if (error) throw error; if (data?.error) throw new Error(data.error);
          clipUrls.push(data.video_url);
          setComposeProgress((p) => ({ ...p, clipsGenerated: clipUrls.length, clipUrls: [...clipUrls] }));
          return data.video_url;
        })()
      );
      await Promise.all(clipPromises);
    } catch (err: any) {
      setComposeStep("error"); setComposeProgress((p) => ({ ...p, error: `Clips: ${err.message}` }));
      setComposeRunning(false); setStep("settings");
      toast({ title: "Clip generation failed", description: err.message, variant: "destructive" }); return;
    }

    if (composeFaceSwap && clipUrls.length > 0) {
      setComposeStep("faceswap");
      const swappedUrls: string[] = [];
      for (let i = 0; i < clipUrls.length; i++) {
        try {
          const { data, error } = await supabase.functions.invoke("face-swap", { body: { video_url: clipUrls[i], funnel_slug: `compose-${Date.now()}` } });
          if (error) throw error; if (data?.error) throw new Error(data.error);
          swappedUrls.push(data.swapped_url || clipUrls[i]);
        } catch { swappedUrls.push(clipUrls[i]); }
        setComposeProgress((p) => ({ ...p, clipsGenerated: i + 1 }));
      }
      clipUrls.length = 0; clipUrls.push(...swappedUrls);
      setComposeProgress((p) => ({ ...p, clipUrls: [...clipUrls] }));
    }

    setComposeStep("composing");
    try {
      const { data, error } = await supabase.functions.invoke("compose-vsl", {
        body: { audio_url: audioUrl || undefined, video_clips: clipUrls, funnel_slug: `composed-${Date.now()}`, audio_duration_seconds: audioUrl ? audioDuration : clipUrls.length * parseInt(duration) },
      });
      if (error) throw error; if (data?.error) throw new Error(data.error);
      setComposeStep("done"); setComposeProgress((p) => ({ ...p, finalUrl: data.video_url }));
      setVideoUrl(data.video_url); setProgress(100);
      setTimeout(() => setStep("result"), 600);
      toast({ title: "Composed video ready!", description: `${clipUrls.length} clips stitched together.` }); fetchGalleryVideos();
    } catch (err: any) {
      setComposeStep("error"); setComposeProgress((p) => ({ ...p, error: `Compose: ${err.message}` }));
      setStep("settings"); toast({ title: "Composition failed", description: err.message, variant: "destructive" });
    }
    setComposeRunning(false);
  };

  const startOver = () => {
    setStep("prompt"); setPrompt(DEFAULT_VIDEO_PROMPT); setSourceImageUrl(""); setSourcePreview(null); setVideoUrl(null); setProgress(0);
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Video Creator | CoachLyman</title>
        <meta name="description" content="Create cinematic AI-generated videos from images and prompts." />
      </Helmet>
      {isMobile && <Header />}

      <div className="max-w-4xl mx-auto px-4 py-8">
        <StepIndicator currentStep={step} />

        {step === "prompt" && (
          <PromptStep prompt={prompt} setPrompt={setPrompt} onNext={() => setStep("source")} />
        )}

        {step === "source" && (
          <SourceStep
            prompt={prompt} engine={engine}
            sourceImageUrl={sourceImageUrl} setSourceImageUrl={setSourceImageUrl}
            sourcePreview={sourcePreview} setSourcePreview={setSourcePreview}
            onBack={() => setStep("prompt")} onNext={() => setStep("settings")}
          />
        )}

        {step === "settings" && (
          <div className="animate-fade-in space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl md:text-3xl font-heading font-bold">Video settings</h2>
              <p className="text-muted-foreground">Configure aspect ratio, duration, and optimization</p>
            </div>

            <div className="max-w-2xl mx-auto space-y-6">
              {/* Preview strip */}
              <div className="flex items-center gap-4 p-4 rounded-xl bg-muted/30 border">
                {sourcePreview && <img src={sourcePreview} alt="Source" className="w-16 h-16 rounded-lg object-cover shrink-0" />}
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground font-medium">Motion prompt</p>
                  <p className="text-sm truncate">{prompt}</p>
                </div>
              </div>

              {/* Rendering Engine */}
              <div className="space-y-3">
                <div className="flex items-center gap-2"><Cpu className="w-4 h-4 text-primary" /><label className="text-sm font-medium">Rendering Engine</label></div>
                <div className="grid grid-cols-3 gap-2">
                  {([
                    { key: "replicate" as Engine, label: "AI Motion", desc: "AI-generated motion from your image", icon: Sparkles },
                    { key: "puter" as Engine, label: "Puter.com", desc: "Client-side, user-pays, Sora, Veo & more", icon: Video },
                    { key: "shotstack" as Engine, label: "Shotstack Studio", desc: "Timeline editing with clips & transitions", icon: Layers },
                  ]).map(({ key, label, desc, icon: Icon }) => (
                    <button key={key} onClick={() => setEngine(key)} className={`flex flex-col items-center gap-1.5 p-4 rounded-xl border text-sm transition-all ${engine === key ? "bg-primary text-primary-foreground border-primary ring-2 ring-primary/20" : "bg-card hover:bg-muted border-border"}`}>
                      <Icon className="w-5 h-5" /><span className="font-medium">{label}</span>
                      <span className={`text-[10px] text-center ${engine === key ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Aspect Ratio */}
              <div className="space-y-3">
                <div className="flex items-center gap-2"><RectangleHorizontal className="w-4 h-4 text-primary" /><label className="text-sm font-medium">Aspect Ratio</label></div>
                <div className="grid grid-cols-5 gap-2">
                  {ASPECT_RATIOS.map(({ value, label, icon: Icon, desc }) => (
                    <button key={value} onClick={() => setAspectRatio(value)} className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-sm transition-all ${aspectRatio === value ? "bg-primary text-primary-foreground border-primary ring-2 ring-primary/20" : "bg-card hover:bg-muted border-border"}`}>
                      <Icon className="w-5 h-5" /><span className="font-medium text-xs">{label}</span>
                      <span className={`text-[10px] ${aspectRatio === value ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Engine-specific settings */}
              {engine === "replicate" && (
                <>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2"><Cpu className="w-4 h-4 text-primary" /><label className="text-sm font-medium">AI Model</label></div>
                    <div className="grid grid-cols-2 gap-2">
                      {REPLICATE_MODELS.map(({ value, label, desc }) => (
                        <button key={value} onClick={() => setReplicateModel(value)} className={`flex flex-col items-center gap-1 p-3 rounded-xl border text-sm transition-all ${replicateModel === value ? "bg-primary text-primary-foreground border-primary ring-2 ring-primary/20" : "bg-card hover:bg-muted border-border"}`}>
                          <span className="font-medium text-xs">{label}</span>
                          <span className={`text-[10px] ${replicateModel === value ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-primary" /><label className="text-sm font-medium">Duration</label></div>
                    <div className="flex gap-2">
                      {DURATIONS.map(({ value, label, desc }) => (
                        <button key={value} onClick={() => setDuration(value)} className={`flex-1 flex flex-col items-center gap-1 p-3 rounded-xl border text-sm transition-all ${duration === value ? "bg-primary text-primary-foreground border-primary ring-2 ring-primary/20" : "bg-card hover:bg-muted border-border"}`}>
                          <span className="font-medium">{label}</span>
                          <span className={`text-[10px] ${duration === value ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-xl border bg-card">
                    <div className="flex items-center gap-3"><Sparkles className="w-4 h-4 text-primary" /><div><p className="text-sm font-medium">Prompt Optimizer</p><p className="text-xs text-muted-foreground">AI enhances your prompt for better results</p></div></div>
                    <button onClick={() => setPromptOptimizer(!promptOptimizer)} className={`w-11 h-6 rounded-full transition-colors relative ${promptOptimizer ? "bg-primary" : "bg-muted"}`}>
                      <div className={`w-5 h-5 rounded-full bg-card shadow-sm absolute top-0.5 transition-transform ${promptOptimizer ? "translate-x-5" : "translate-x-0.5"}`} />
                    </button>
                  </div>
                  {replicateModel === "luma/ray-2-720p" && (
                    <div className="flex items-center justify-between p-4 rounded-xl border bg-card">
                      <div className="flex items-center gap-3"><Film className="w-4 h-4 text-primary" /><div><p className="text-sm font-medium">Loop Video</p><p className="text-xs text-muted-foreground">Last frame matches first for seamless playback</p></div></div>
                      <button onClick={() => setLumaLoop(!lumaLoop)} className={`w-11 h-6 rounded-full transition-colors relative ${lumaLoop ? "bg-primary" : "bg-muted"}`}>
                        <div className={`w-5 h-5 rounded-full bg-card shadow-sm absolute top-0.5 transition-transform ${lumaLoop ? "translate-x-5" : "translate-x-0.5"}`} />
                      </button>
                    </div>
                  )}
                </>
              )}

              {engine === "puter" && (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl border bg-accent/20 text-sm space-y-1">
                    <p className="font-medium flex items-center gap-2"><ExternalLink className="w-4 h-4 text-primary" />Puter.com - User-Pays Model</p>
                    <p className="text-xs text-muted-foreground">Each user signs in with their own Puter.com account and uses their own credits. No source image needed. Text-to-video only. Runs entirely in your browser.</p>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2"><Cpu className="w-4 h-4 text-primary" /><label className="text-sm font-medium">AI Model</label></div>
                    <div className="grid grid-cols-2 gap-2">
                      {PUTER_MODELS.map(({ value, label, desc }) => (
                        <button key={value} onClick={() => setPuterModel(value)} className={`flex flex-col items-center gap-1 p-3 rounded-xl border text-sm transition-all ${puterModel === value ? "bg-primary text-primary-foreground border-primary ring-2 ring-primary/20" : "bg-card hover:bg-muted border-border"}`}>
                          <span className="font-medium text-xs">{label}</span>
                          <span className={`text-[10px] ${puterModel === value ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {engine === "shotstack" && (
                <div className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2"><Film className="w-4 h-4 text-primary" /><label className="text-sm font-medium">Timeline Clips</label></div>
                      <Button variant="outline" size="sm" className="gap-1 h-7 text-xs" onClick={() => setSsClips([...ssClips, { src: "", duration: 3 }])}><Plus className="w-3 h-3" /> Add Clip</Button>
                    </div>
                    {ssClips.length === 0 && (
                      <div className="p-4 rounded-xl border border-dashed bg-muted/20 text-center">
                        <p className="text-sm text-muted-foreground">No extra clips added. Your source image will be used as a single clip.</p>
                      </div>
                    )}
                    {ssClips.map((clip, i) => (
                      <div key={i} className="flex items-center gap-2 p-3 rounded-lg border bg-card">
                        <div className="flex-1 space-y-2">
                          <Input value={clip.src} onChange={(e) => { const next = [...ssClips]; next[i].src = e.target.value; setSsClips(next); }} placeholder="Image URL (https://...)" className="h-8 text-xs" />
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">Duration:</span>
                            <Input type="number" value={clip.duration} onChange={(e) => { const next = [...ssClips]; next[i].duration = parseInt(e.target.value) || 3; setSsClips(next); }} className="h-7 w-16 text-xs" min={1} max={30} />
                            <span className="text-xs text-muted-foreground">sec</span>
                          </div>
                        </div>
                        <button onClick={() => setSsClips(ssClips.filter((_, j) => j !== i))} className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2"><Layers className="w-4 h-4 text-primary" /><label className="text-sm font-medium">Transition</label></div>
                    <div className="flex gap-2 flex-wrap">
                      {["fade", "reveal", "wipeLeft", "wipeRight", "slideLeft", "slideRight", "carouselLeft", "zoom"].map((t) => (
                        <button key={t} onClick={() => setSsTransition(t)} className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${ssTransition === t ? "bg-primary text-primary-foreground border-primary" : "bg-card hover:bg-muted border-border"}`}>{t}</button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2"><Type className="w-4 h-4 text-primary" /><label className="text-sm font-medium">Text Overlays</label></div>
                      <Button variant="outline" size="sm" className="gap-1 h-7 text-xs" onClick={() => setSsTextOverlays([...ssTextOverlays, { text: "", position: "center", startTime: 0, duration: 3, size: "medium", color: "#ffffff", font: "Montserrat", animation: "fade" }])}><Plus className="w-3 h-3" /> Add Text</Button>
                    </div>
                    {ssTextOverlays.length === 0 && <div className="p-3 rounded-xl border border-dashed bg-muted/20 text-center"><p className="text-xs text-muted-foreground">No text overlays. Add titles, lower-thirds, or branded text.</p></div>}
                    {ssTextOverlays.map((overlay, i) => (
                      <div key={i} className="p-3 rounded-lg border bg-card space-y-2">
                        <div className="flex items-start gap-2">
                          <Input value={overlay.text} onChange={(e) => { const next = [...ssTextOverlays]; next[i].text = e.target.value; setSsTextOverlays(next); }} placeholder="Enter text" className="h-8 text-xs flex-1" />
                          <button onClick={() => setSsTextOverlays(ssTextOverlays.filter((_, j) => j !== i))} className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"><Trash2 className="w-4 h-4" /></button>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                          <div><span className="text-[10px] text-muted-foreground block mb-1">Position</span><select value={overlay.position} onChange={(e) => { const next = [...ssTextOverlays]; next[i].position = e.target.value; setSsTextOverlays(next); }} className="w-full h-7 rounded-md border bg-card text-xs px-2"><option value="top">Top</option><option value="center">Center</option><option value="bottom">Bottom</option></select></div>
                          <div><span className="text-[10px] text-muted-foreground block mb-1">Size</span><select value={overlay.size} onChange={(e) => { const next = [...ssTextOverlays]; next[i].size = e.target.value; setSsTextOverlays(next); }} className="w-full h-7 rounded-md border bg-card text-xs px-2"><option value="small">Small</option><option value="medium">Medium</option><option value="large">Large</option></select></div>
                          <div><span className="text-[10px] text-muted-foreground block mb-1">Start (sec)</span><Input type="number" value={overlay.startTime} onChange={(e) => { const next = [...ssTextOverlays]; next[i].startTime = parseFloat(e.target.value) || 0; setSsTextOverlays(next); }} className="h-7 text-xs" min={0} step={0.5} /></div>
                          <div><span className="text-[10px] text-muted-foreground block mb-1">Duration (sec)</span><Input type="number" value={overlay.duration} onChange={(e) => { const next = [...ssTextOverlays]; next[i].duration = parseFloat(e.target.value) || 1; setSsTextOverlays(next); }} className="h-7 text-xs" min={0.5} step={0.5} /></div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2"><Music className="w-4 h-4 text-primary" /><label className="text-sm font-medium">Soundtrack URL</label><span className="text-xs text-muted-foreground">(optional)</span></div>
                    <Input value={ssSoundtrack} onChange={(e) => setSsSoundtrack(e.target.value)} placeholder="https://example.com/music.mp3" className="text-sm" />
                  </div>
                </div>
              )}

              {/* Multi-Clip Compose Mode */}
              <div className="rounded-xl border bg-card p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3"><Layers className="w-4 h-4 text-primary" /><div><p className="text-sm font-medium">Multi-Clip Compose</p><p className="text-xs text-muted-foreground">Generate multiple clips & stitch with narration audio</p></div></div>
                  <Switch checked={composeMode} onCheckedChange={setComposeMode} />
                </div>
                {composeMode && (
                  <div className="space-y-4 pt-2 border-t">
                    <div className="space-y-2">
                      <Label className="text-xs">Number of AI clips</Label>
                      <div className="flex gap-2">
                        {[2, 3, 4, 5].map((n) => (
                          <button key={n} onClick={() => setComposeClipCount(n)} className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-all ${composeClipCount === n ? "bg-primary text-primary-foreground border-primary" : "bg-card hover:bg-muted border-border"}`}>{n} clips</button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2"><Mic className="w-4 h-4 text-primary" /><Label className="text-xs">Narration Script (optional)</Label></div>
                      <Textarea value={composeNarration} onChange={(e) => setComposeNarration(e.target.value)} placeholder="Paste your narration script here..." className="text-sm min-h-[100px]" rows={4} />
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-2"><User className="w-4 h-4 text-primary" /><div><p className="text-xs font-medium">Face-Swap My Likeness</p><p className="text-[10px] text-muted-foreground">Overlay your face onto AI clips via fal.ai</p></div></div>
                      <Switch checked={composeFaceSwap} onCheckedChange={setComposeFaceSwap} />
                    </div>
                    {composeRunning && (
                      <div className="space-y-2 p-3 rounded-lg bg-muted/50">
                        <Progress value={composeStep === "narration" ? 10 : composeStep === "clips" ? 15 + (composeProgress.clipsGenerated / composeProgress.totalClips) * 35 : composeStep === "faceswap" ? 55 + (composeProgress.clipsGenerated / composeProgress.totalClips) * 20 : composeStep === "composing" ? 80 : composeStep === "done" ? 100 : 0} className="h-2" />
                        <div className="flex items-center gap-2 text-xs">
                          {composeStep === "narration" && <><Loader2 className="w-3 h-3 animate-spin text-primary" /> Generating narration...</>}
                          {composeStep === "clips" && <><Loader2 className="w-3 h-3 animate-spin text-primary" /> Generating clips ({composeProgress.clipsGenerated}/{composeProgress.totalClips})...</>}
                          {composeStep === "faceswap" && <><Loader2 className="w-3 h-3 animate-spin text-primary" /> Face-swapping clips ({composeProgress.clipsGenerated}/{composeProgress.totalClips})...</>}
                          {composeStep === "composing" && <><Loader2 className="w-3 h-3 animate-spin text-primary" /> Composing final video via Shotstack...</>}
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
                <Button variant="outline" onClick={() => setStep("source")} className="gap-2"><ArrowLeft className="w-4 h-4" /> Back</Button>
                {composeMode ? (
                  <Button onClick={generateComposedVideo} disabled={composeRunning || !prompt.trim()} size="lg" className="gap-2 px-8">
                    {composeRunning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Layers className="w-4 h-4" />}
                    {composeRunning ? "Composing..." : `Compose ${composeClipCount}-Clip Video`}
                  </Button>
                ) : (
                  <Button onClick={generate} size="lg" className="gap-2 px-8"><Play className="w-4 h-4" /> Create Video</Button>
                )}
              </div>
            </div>
          </div>
        )}

        {step === "generating" && <GeneratingStep progress={progress} prompt={prompt} sourcePreview={sourcePreview} />}
        {step === "result" && videoUrl && <ResultStep videoUrl={videoUrl} prompt={prompt} onStartOver={startOver} />}
        {step !== "generating" && <VideoGallery videos={galleryVideos} loading={galleryLoading} onRefresh={fetchGalleryVideos} onDelete={deleteGalleryVideo} />}
      </div>
    </div>
  );
};

export default VideoGeneratorPage;

import { useState, useEffect } from "react";
import {
  Baby, Mic, Video, Image, Sparkles, Play, RefreshCw, Check,
  Clock, AlertCircle, Trash2, Eye, Plus, Wand2, Upload, ImagePlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const statusConfig: Record<string, { color: string; icon: any; label: string }> = {
  draft: { color: "bg-muted text-muted-foreground", icon: Clock, label: "Draft" },
  scripted: { color: "bg-amber-500/20 text-amber-300", icon: Sparkles, label: "Scripted" },
  audio_ready: { color: "bg-blue-500/20 text-blue-300", icon: Mic, label: "Audio Ready" },
  generating: { color: "bg-purple-500/20 text-purple-300 animate-pulse", icon: RefreshCw, label: "Generating" },
  ready: { color: "bg-green-500/20 text-green-300", icon: Check, label: "Ready" },
  published: { color: "bg-emerald-500/20 text-emerald-300", icon: Video, label: "Published" },
  failed: { color: "bg-red-500/20 text-red-300", icon: AlertCircle, label: "Failed" },
};

export const BabyPodcastPipeline = () => {
  const queryClient = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [showImageLibrary, setShowImageLibrary] = useState(false);
  const [pollingIds, setPollingIds] = useState<Set<string>>(new Set());
  const [form, setForm] = useState({
    title: "",
    topic: "",
    script: "",
    hook_text: "",
    baby_image_url: "",
    audio_track_id: "",
    aspect_ratio: "9:16",
  });
  const [motionSettings, setMotionSettings] = useState({
    motion_style: "natural",
    expression: "engaging",
    setting: "podcast_desk",
    character_note: "",
  });

  // Fetch episodes
  const { data: episodes = [], isLoading } = useQuery({
    queryKey: ["baby-podcast-episodes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("baby_podcast_episodes")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  // Fetch audio tracks for dropdown
  const { data: audioTracks = [] } = useQuery({
    queryKey: ["audio-tracks-for-baby"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("audio_tracks")
        .select("id, title, audio_url, duration_seconds")
        .eq("is_published", true)
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data;
    },
  });

  // Fetch baby images from storage
  const { data: babyImages = [], refetch: refetchImages } = useQuery({
    queryKey: ["baby-image-library"],
    queryFn: async () => {
      const { data, error } = await supabase.storage
        .from("ai-images")
        .list("baby-avatars", { limit: 50, sortBy: { column: "created_at", order: "desc" } });
      if (error) return [];
      return (data || []).filter(f => f.name && !f.name.startsWith(".")).map(f => {
        const { data: urlData } = supabase.storage.from("ai-images").getPublicUrl(`baby-avatars/${f.name}`);
        return { name: f.name, url: urlData.publicUrl };
      });
    },
  });

  // Hedra library state
  const [hedraAssets, setHedraAssets] = useState<Array<{ id: string; name: string; url: string | null }>>([]);
  const [importingAssets, setImportingAssets] = useState<Set<string>>(new Set());
  const [loadingHedra, setLoadingHedra] = useState(false);

  const fetchHedraLibrary = async () => {
    setLoadingHedra(true);
    try {
      const { data, error } = await supabase.functions.invoke("hedra-avatar", {
        body: { action: "list_assets", asset_type: "image" },
      });
      if (error) throw error;
      setHedraAssets(data?.assets || []);
      toast.success(`Found ${data?.assets?.length || 0} images in Hedra library`);
    } catch (e: any) {
      toast.error("Could not fetch Hedra library: " + e.message);
    } finally {
      setLoadingHedra(false);
    }
  };

  const importHedraAsset = async (asset: { id: string; name: string; url: string | null }) => {
    setImportingAssets(prev => new Set([...prev, asset.id]));
    try {
      const { data, error } = await supabase.functions.invoke("hedra-avatar", {
        body: { action: "import_asset", asset_id: asset.id, asset_url: asset.url, asset_name: asset.name },
      });
      if (error) throw error;
      if (data?.url) {
        setForm(f => ({ ...f, baby_image_url: data.url }));
        toast.success(`Imported "${asset.name}" to your library!`);
        refetchImages();
      }
    } catch (e: any) {
      toast.error("Import failed: " + e.message);
    } finally {
      setImportingAssets(prev => { const n = new Set(prev); n.delete(asset.id); return n; });
    }
  };

  // Upload baby image to library
  const uploadImage = useMutation({
    mutationFn: async (file: File) => {
      const ext = file.name.split(".").pop();
      const fileName = `baby-${Date.now()}.${ext}`;
      const { error } = await supabase.storage
        .from("ai-images")
        .upload(`baby-avatars/${fileName}`, file, { contentType: file.type });
      if (error) throw error;
      const { data: urlData } = supabase.storage.from("ai-images").getPublicUrl(`baby-avatars/${fileName}`);
      return urlData.publicUrl;
    },
    onSuccess: (url) => {
      setForm(f => ({ ...f, baby_image_url: url }));
      toast.success("Baby image uploaded to library!");
      refetchImages();
    },
    onError: (e) => toast.error("Upload failed: " + (e as Error).message),
  });

  // AI Generate Everything (title, topic, hook, script) - Sacred Greeks focused
  const generateAll = useMutation({
    mutationFn: async () => {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
      const res = await fetch(`${supabaseUrl}/functions/v1/engagement-ai`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${supabaseKey}`,
          apikey: supabaseKey,
        },
        body: JSON.stringify({
          type: "marketing-agent",
          agentName: "Baby Podcast Creator",
          agentRole: "Sacred Greeks Baby Podcast Producer",
          agentTitle: "Content Strategist",
          prompt: `You are a viral baby podcast content creator for Sacred Greeks™ - a brand that dispels myths about Greek life (fraternities & sororities) and promotes leadership, brotherhood/sisterhood, and positive impact.

Generate a COMPLETE baby podcast episode concept. The baby character delivers wisdom about Greek life, busting common myths and stereotypes. The tone is funny, unexpectedly wise, and shareable.

MYTH-BUSTING TOPIC IDEAS (pick one or create a new one):
- "Greek life is just partying" (truth: community service, leadership development)
- "You're paying for friends" (truth: networking, mentorship, lifelong bonds)
- "Hazing is part of the culture" (truth: real organizations build each other up)
- "Greek life doesn't matter after college" (truth: career networks, alumni support)
- "It's exclusive and elitist" (truth: diverse chapters, scholarship programs)
- "Greeks only care about social status" (truth: philanthropy, academic excellence)
- "Pledging means losing yourself" (truth: finding your purpose and discipline)
- "Greek orgs are outdated" (truth: modern leadership pipelines)

Return EXACTLY in this format (no extra text):
TITLE: [catchy episode title, 5-8 words]
TOPIC: [the myth being busted, 3-6 words]
HOOK: [scroll-stopping overlay text, under 12 words]
---
[Baby script, 30-60 seconds spoken, under 150 words. Sound like a wise baby using simple words but deep meaning. Start with a strong attention-grabbing line. End with a mic-drop closer. No stage directions.]`,
        }),
      });

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let full = "";
      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split("\n");
          for (const line of lines) {
            if (line.startsWith("data: ") && line !== "data: [DONE]") {
              try {
                const json = JSON.parse(line.slice(6));
                const delta = json.choices?.[0]?.delta?.content;
                if (delta) full += delta;
              } catch {}
            }
          }
        }
      }
      return full;
    },
    onSuccess: (text) => {
      const titleMatch = text.match(/TITLE:\s*(.+?)(?:\n|$)/);
      const topicMatch = text.match(/TOPIC:\s*(.+?)(?:\n|$)/);
      const hookMatch = text.match(/HOOK:\s*(.+?)(?:\n|---)/);
      const scriptParts = text.split("---");
      const title = titleMatch?.[1]?.trim() || "";
      const topic = topicMatch?.[1]?.trim() || "";
      const hook = hookMatch?.[1]?.trim() || "";
      const script = scriptParts.length > 1 ? scriptParts.slice(1).join("---").trim() : "";
      setForm(f => ({ ...f, title, topic, hook_text: hook, script }));
      toast.success("AI generated complete episode concept!");
    },
    onError: () => toast.error("AI generation failed"),
  });

  // AI Script generation (topic only)
  const generateScript = useMutation({
    mutationFn: async (topic: string) => {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
      const res = await fetch(`${supabaseUrl}/functions/v1/engagement-ai`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${supabaseKey}`,
          apikey: supabaseKey,
        },
        body: JSON.stringify({
          type: "marketing-agent",
          agentName: "Baby Podcast Writer",
          agentRole: "Sacred Greeks Baby Script Creator",
          agentTitle: "Content Producer",
          prompt: `Write a short, viral baby podcast script (30-60 seconds) for Sacred Greeks™ about: "${topic}".

The Sacred Greeks brand dispels myths about Greek life (fraternities & sororities) and promotes leadership, brotherhood/sisterhood, and positive impact.

The script should sound like a wise baby giving advice. Make it:
- Funny and unexpectedly insightful about Greek life
- Use simple words a baby might say (but with deep meaning)
- Include a strong hook in the first line
- End with a mic-drop moment
- Keep it under 150 words
- Format: Just the spoken words, no stage directions

Also provide a catchy hook text (under 12 words) for the video overlay.

Return in this format:
HOOK: [hook text here]
---
[script here]`,
        }),
      });

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let full = "";
      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split("\n");
          for (const line of lines) {
            if (line.startsWith("data: ") && line !== "data: [DONE]") {
              try {
                const json = JSON.parse(line.slice(6));
                const delta = json.choices?.[0]?.delta?.content;
                if (delta) full += delta;
              } catch {}
            }
          }
        }
      }
      return full;
    },
    onSuccess: (text) => {
      const hookMatch = text.match(/HOOK:\s*(.+?)(?:\n|---)/);
      const scriptMatch = text.split("---");
      const hook = hookMatch?.[1]?.trim() || "";
      const script = scriptMatch.length > 1 ? scriptMatch.slice(1).join("---").trim() : text;
      setForm(f => ({ ...f, script, hook_text: hook }));
      toast.success("Baby podcast script generated!");
    },
    onError: () => toast.error("Script generation failed"),
  });

  // Create episode
  const createEpisode = useMutation({
    mutationFn: async () => {
      const selectedTrack = audioTracks.find((t: any) => t.id === form.audio_track_id);
      const { data, error } = await supabase.from("baby_podcast_episodes").insert({
        title: form.title,
        topic: form.topic,
        script: form.script,
        hook_text: form.hook_text,
        baby_image_url: form.baby_image_url,
        audio_track_id: form.audio_track_id || null,
        audio_url: selectedTrack?.audio_url || null,
        aspect_ratio: form.aspect_ratio,
        status: form.script ? "scripted" : "draft",
        duration_seconds: selectedTrack?.duration_seconds || null,
      } as any).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast.success("Episode created!");
      setShowCreate(false);
      setForm({ title: "", topic: "", script: "", hook_text: "", baby_image_url: "", audio_track_id: "", aspect_ratio: "9:16" });
      queryClient.invalidateQueries({ queryKey: ["baby-podcast-episodes"] });
    },
    onError: (e) => toast.error("Create failed: " + (e as Error).message),
  });

  // Generate TTS audio for episode
  const generateAudio = useMutation({
    mutationFn: async (episode: any) => {
      const { data, error } = await supabase.functions.invoke("generate-vsl-narration", {
        body: {
          scriptText: episode.script,
          funnelSlug: `baby-podcast-${episode.id.slice(0, 8)}`,
        },
      });
      if (error) throw error;
      await supabase.from("baby_podcast_episodes").update({
        audio_url: data.audioUrl,
        status: "audio_ready",
      } as any).eq("id", episode.id);
      return data;
    },
    onSuccess: () => {
      toast.success("Audio narration generated!");
      queryClient.invalidateQueries({ queryKey: ["baby-podcast-episodes"] });
    },
    onError: (e) => toast.error("Audio failed: " + (e as Error).message),
  });

  // Generate Hedra baby avatar video
  const generateVideo = useMutation({
    mutationFn: async (episode: any) => {
      if (!episode.audio_url || !episode.baby_image_url) {
        throw new Error("Audio and baby image are required");
      }
      const { data, error } = await supabase.functions.invoke("hedra-avatar", {
        body: {
          action: "generate",
          episode_id: episode.id,
          audio_url: episode.audio_url,
          image_url: episode.baby_image_url,
          aspect_ratio: episode.aspect_ratio || "9:16",
          resolution: "720p",
          motion_style: motionSettings.motion_style,
          expression: motionSettings.expression,
          setting: motionSettings.setting,
          character_note: motionSettings.character_note,
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setPollingIds(prev => new Set([...prev, episode.id]));
      return data;
    },
    onSuccess: () => {
      toast.success("Baby avatar video started with lip-sync and motion!");
      queryClient.invalidateQueries({ queryKey: ["baby-podcast-episodes"] });
    },
    onError: (e) => toast.error("Video generation failed: " + (e as Error).message),
  });

  // Poll for video completion
  useEffect(() => {
    if (pollingIds.size === 0) return;
    const interval = setInterval(async () => {
      for (const epId of pollingIds) {
        try {
          const { data } = await supabase.functions.invoke("hedra-avatar", {
            body: { action: "check_status", episode_id: epId },
          });
          if (data?.status === "complete" || data?.status === "failed") {
            setPollingIds(prev => {
              const next = new Set(prev);
              next.delete(epId);
              return next;
            });
            toast[data.status === "complete" ? "success" : "error"](
              data.status === "complete" ? "Baby podcast video is ready!" : "Video generation failed"
            );
            queryClient.invalidateQueries({ queryKey: ["baby-podcast-episodes"] });
          }
        } catch (e) {
          console.error("Poll error:", e);
        }
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [pollingIds, queryClient]);

  // Delete episode
  const deleteEpisode = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("baby_podcast_episodes").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Episode deleted");
      queryClient.invalidateQueries({ queryKey: ["baby-podcast-episodes"] });
    },
  });

  // 🚀 Fully automatic pipeline: AI Script → TTS Audio → Hedra Video
  const autoCreateFull = useMutation({
    mutationFn: async () => {
      // Step 1: AI Generate script/title/topic/hook
      toast.info("Step 1/4: AI writing script...");
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
      const res = await fetch(`${supabaseUrl}/functions/v1/engagement-ai`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${supabaseKey}`,
          apikey: supabaseKey,
        },
        body: JSON.stringify({
          type: "marketing-agent",
          agentName: "Baby Podcast Creator",
          agentRole: "Sacred Greeks Baby Podcast Producer",
          agentTitle: "Content Strategist",
          prompt: `You are a viral baby podcast content creator for Sacred Greeks™ - a brand that dispels myths about Greek life (fraternities & sororities) and promotes leadership, brotherhood/sisterhood, and positive impact.

Generate a COMPLETE baby podcast episode concept. The baby character delivers wisdom about Greek life, busting common myths and stereotypes. The tone is funny, unexpectedly wise, and shareable.

Pick a random myth-busting topic. Return EXACTLY in this format (no extra text):
TITLE: [catchy episode title, 5-8 words]
TOPIC: [the myth being busted, 3-6 words]
HOOK: [scroll-stopping overlay text, under 12 words]
---
[Baby script, 30-60 seconds spoken, under 150 words. Sound like a wise baby using simple words but deep meaning. Start with a strong attention-grabbing line. End with a mic-drop closer. No stage directions.]`,
        }),
      });

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let full = "";
      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          for (const line of chunk.split("\n")) {
            if (line.startsWith("data: ") && line !== "data: [DONE]") {
              try {
                const json = JSON.parse(line.slice(6));
                const delta = json.choices?.[0]?.delta?.content;
                if (delta) full += delta;
              } catch {}
            }
          }
        }
      }

      const titleMatch = full.match(/TITLE:\s*(.+?)(?:\n|$)/);
      const topicMatch = full.match(/TOPIC:\s*(.+?)(?:\n|$)/);
      const hookMatch = full.match(/HOOK:\s*(.+?)(?:\n|---)/);
      const scriptParts = full.split("---");
      const title = titleMatch?.[1]?.trim() || "Baby Podcast Episode";
      const topic = topicMatch?.[1]?.trim() || "";
      const hook = hookMatch?.[1]?.trim() || "";
      const script = scriptParts.length > 1 ? scriptParts.slice(1).join("---").trim() : "";

      if (!script) throw new Error("AI did not generate a script");

      // Auto-select baby image from library
      let babyImageUrl = babyImages.length > 0 ? babyImages[0].url : "";

      // Step 2: Create episode record
      toast.info("Step 2/4: Creating episode...");
      const { data: episode, error: insertErr } = await supabase
        .from("baby_podcast_episodes")
        .insert({
          title, topic, script, hook_text: hook,
          baby_image_url: babyImageUrl,
          aspect_ratio: "9:16",
          status: "scripted",
        } as any).select().single();
      if (insertErr) throw insertErr;

      // Step 3: Generate TTS audio
      toast.info("Step 3/4: Generating voice narration...");
      const { data: audioData, error: audioErr } = await supabase.functions.invoke("generate-vsl-narration", {
        body: { scriptText: script, funnelSlug: `baby-podcast-${episode.id.slice(0, 8)}` },
      });
      if (audioErr) throw audioErr;

      await supabase.from("baby_podcast_episodes").update({
        audio_url: audioData.audioUrl,
        status: "audio_ready",
      } as any).eq("id", episode.id);

      // Step 4: Generate Hedra avatar video (lip-sync + motion)
      if (!babyImageUrl) {
        toast.warning("No baby image available - upload one to generate video");
        queryClient.invalidateQueries({ queryKey: ["baby-podcast-episodes"] });
        return { episode, skippedVideo: true };
      }

      toast.info("Step 4/4: Creating lip-synced baby avatar video...");
      const { data: videoData, error: videoErr } = await supabase.functions.invoke("hedra-avatar", {
        body: {
          action: "generate",
          episode_id: episode.id,
          audio_url: audioData.audioUrl,
          image_url: babyImageUrl,
          aspect_ratio: "9:16",
          resolution: "720p",
          motion_style: motionSettings.motion_style,
          expression: motionSettings.expression,
          setting: motionSettings.setting,
          character_note: motionSettings.character_note,
        },
      });
      if (videoErr) throw videoErr;
      if (videoData?.error) throw new Error(videoData.error);

      setPollingIds(prev => new Set([...prev, episode.id]));
      return { episode, skippedVideo: false };
    },
    onSuccess: (result) => {
      if (result?.skippedVideo) {
        toast.success("Episode created with audio! Upload a baby image to generate video.");
      } else {
        toast.success("🎬 Full pipeline started! Baby avatar video generating with lip-sync & motion...");
      }
      queryClient.invalidateQueries({ queryKey: ["baby-podcast-episodes"] });
    },
    onError: (e) => toast.error("Auto-create failed: " + (e as Error).message),
  });

  const stats = {
    total: episodes.length,
    ready: episodes.filter((e: any) => e.status === "ready" || e.status === "published").length,
    generating: episodes.filter((e: any) => e.status === "generating").length,
  };

  return (
    <section className="py-6">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-pink-500/20 flex items-center justify-center">
                <Baby className="w-5 h-5 text-pink-400" />
              </div>
              <div>
                <h2 className="text-lg font-bold">Baby Podcast Studio</h2>
                <p className="text-xs text-muted-foreground">Sacred Greeks™ myth-busting baby avatar videos</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                className="gap-1.5 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700"
                disabled={autoCreateFull.isPending}
                onClick={() => autoCreateFull.mutate()}
              >
                {autoCreateFull.isPending ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                {autoCreateFull.isPending ? "Creating..." : "🚀 Auto-Create Full Video"}
              </Button>
              <Dialog open={showImageLibrary} onOpenChange={setShowImageLibrary}>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline" className="gap-1.5">
                    <ImagePlus className="w-4 h-4" /> Baby Images
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <Image className="w-5 h-5 text-pink-400" /> Baby Avatar Library
                    </DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>Upload New Baby Image</Label>
                      <Input
                        type="file"
                        accept="image/*"
                        className="mt-1"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) uploadImage.mutate(file);
                        }}
                      />
                      <p className="text-[10px] text-muted-foreground mt-1">Upload baby avatar portraits for character consistency</p>
                    </div>
                    {/* Pull from Hedra Library */}
                    <div className="border-t pt-3">
                      <div className="flex items-center justify-between mb-2">
                        <Label className="text-xs font-semibold">Pull from Hedra Library</Label>
                        <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={fetchHedraLibrary} disabled={loadingHedra}>
                          {loadingHedra ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
                          {loadingHedra ? "Loading..." : "Fetch Images"}
                        </Button>
                      </div>
                      {hedraAssets.length > 0 && (
                        <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                          {hedraAssets.filter(a => a.url).map((asset) => (
                            <button
                              key={asset.id}
                              className="relative rounded-lg overflow-hidden border-2 border-transparent hover:border-pink-400 transition-all hover:scale-105"
                              disabled={importingAssets.has(asset.id)}
                              onClick={() => importHedraAsset(asset)}
                            >
                              <img src={asset.url!} alt={asset.name} className="w-full aspect-[3/4] object-cover" />
                              {importingAssets.has(asset.id) && (
                                <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                                  <RefreshCw className="w-4 h-4 animate-spin text-pink-400" />
                                </div>
                              )}
                              <p className="text-[8px] text-center truncate px-1 py-0.5 bg-background/80">{asset.name}</p>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    {babyImages.length > 0 ? (
                      <div className="grid grid-cols-3 gap-2">
                        {babyImages.map((img) => (
                          <button
                            key={img.name}
                            className={`relative rounded-lg overflow-hidden border-2 transition-all hover:scale-105 ${
                              form.baby_image_url === img.url ? "border-pink-400 ring-2 ring-pink-400/30" : "border-transparent"
                            }`}
                            onClick={() => {
                              setForm(f => ({ ...f, baby_image_url: img.url }));
                              toast.success("Baby image selected!");
                            }}
                          >
                            <img src={img.url} alt={img.name} className="w-full aspect-[3/4] object-cover" />
                            {form.baby_image_url === img.url && (
                              <div className="absolute inset-0 bg-pink-500/20 flex items-center justify-center">
                                <Check className="w-6 h-6 text-pink-300" />
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-4">No baby images yet. Upload your first one!</p>
                    )}
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog open={showCreate} onOpenChange={setShowCreate}>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-1.5">
                    <Plus className="w-4 h-4" /> New Episode
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <Baby className="w-5 h-5 text-pink-400" /> New Baby Podcast Episode
                    </DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    {/* AI Generate All Button */}
                    <Button
                      variant="outline"
                      className="w-full gap-2 border-pink-500/30 text-pink-300 hover:bg-pink-500/10"
                      disabled={generateAll.isPending}
                      onClick={() => generateAll.mutate()}
                    >
                      <Sparkles className="w-4 h-4" />
                      {generateAll.isPending ? "AI is creating your episode..." : "✨ AI Generate Everything (Sacred Greeks™)"}
                    </Button>

                    <div>
                      <Label>Title</Label>
                      <Input
                        placeholder="e.g. Baby Busts the 'Paying for Friends' Myth"
                        value={form.title}
                        onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label>Topic</Label>
                      <Input
                        placeholder="e.g. Greek life is just partying"
                        value={form.topic}
                        onChange={e => setForm(f => ({ ...f, topic: e.target.value }))}
                      />
                      <Button
                        size="sm" variant="outline" className="mt-2 gap-1.5"
                        disabled={!form.topic || generateScript.isPending}
                        onClick={() => generateScript.mutate(form.topic)}
                      >
                        <Wand2 className="w-3.5 h-3.5" />
                        {generateScript.isPending ? "Writing..." : "AI Write Script Only"}
                      </Button>
                    </div>
                    <div>
                      <Label>Hook Text (video overlay)</Label>
                      <Input
                        placeholder="e.g. This baby knows more about Greek life than you..."
                        value={form.hook_text}
                        onChange={e => setForm(f => ({ ...f, hook_text: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label>Script</Label>
                      <Textarea
                        placeholder="The baby's spoken words..."
                        rows={6}
                        value={form.script}
                        onChange={e => setForm(f => ({ ...f, script: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label>Audio Source</Label>
                      <Select value={form.audio_track_id} onValueChange={v => setForm(f => ({ ...f, audio_track_id: v }))}>
                        <SelectTrigger><SelectValue placeholder="Select audio track (or generate later)" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="generate-new">🔊 Generate from script (TTS)</SelectItem>
                          {audioTracks.map((t: any) => (
                            <SelectItem key={t.id} value={t.id}>
                              🎵 {t.title} ({Math.round((t.duration_seconds || 0) / 60)}m)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Baby Image</Label>
                      {form.baby_image_url ? (
                        <div className="flex items-center gap-3 mt-1">
                          <img src={form.baby_image_url} alt="Selected baby" className="w-16 h-20 rounded-lg object-cover" />
                          <div className="flex-1">
                            <p className="text-xs text-muted-foreground truncate">{form.baby_image_url.split("/").pop()}</p>
                            <Button size="sm" variant="outline" className="mt-1 h-7 text-xs" onClick={() => setShowImageLibrary(true)}>
                              Change Image
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2 mt-1">
                          <Button size="sm" variant="outline" className="w-full gap-1.5" onClick={() => setShowImageLibrary(true)}>
                            <ImagePlus className="w-3.5 h-3.5" /> Choose from Library
                          </Button>
                          <Input
                            placeholder="Or paste image URL..."
                            onChange={e => setForm(f => ({ ...f, baby_image_url: e.target.value }))}
                          />
                        </div>
                      )}
                    </div>
                    <div>
                      <Label>Aspect Ratio</Label>
                      <Select value={form.aspect_ratio} onValueChange={v => setForm(f => ({ ...f, aspect_ratio: v }))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="9:16">9:16 (Reels/TikTok/Shorts)</SelectItem>
                          <SelectItem value="16:9">16:9 (YouTube)</SelectItem>
                          <SelectItem value="1:1">1:1 (Square)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Lip-Sync & Motion Controls */}
                    <div className="border-t pt-3 space-y-3">
                      <p className="text-xs font-semibold text-pink-300 flex items-center gap-1.5">
                        <Video className="w-3.5 h-3.5" /> Lip-Sync and Motion Settings
                      </p>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs">Motion Style</Label>
                          <Select value={motionSettings.motion_style} onValueChange={v => setMotionSettings(s => ({ ...s, motion_style: v }))}>
                            <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="natural">Natural (fluid, realistic)</SelectItem>
                              <SelectItem value="energetic">Energetic (animated, bouncy)</SelectItem>
                              <SelectItem value="calm">Calm (gentle, serene)</SelectItem>
                              <SelectItem value="dramatic">Dramatic (cinematic, bold)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-xs">Expression</Label>
                          <Select value={motionSettings.expression} onValueChange={v => setMotionSettings(s => ({ ...s, expression: v }))}>
                            <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="engaging">Engaging (smiles, blinks)</SelectItem>
                              <SelectItem value="playful">Playful (giggly, cheeky)</SelectItem>
                              <SelectItem value="serious">Serious (focused, wise)</SelectItem>
                              <SelectItem value="emotional">Emotional (full range)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div>
                        <Label className="text-xs">Setting / Background</Label>
                        <Select value={motionSettings.setting} onValueChange={v => setMotionSettings(s => ({ ...s, setting: v }))}>
                          <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="podcast_desk">Podcast Desk (studio mic)</SelectItem>
                            <SelectItem value="greek_house">Greek Chapter Room</SelectItem>
                            <SelectItem value="living_room">Cozy Living Room</SelectItem>
                            <SelectItem value="studio">Professional Studio</SelectItem>
                            <SelectItem value="outdoor">Outdoor / Natural</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs">Character Note (optional)</Label>
                        <Input
                          placeholder="e.g. Baby wearing blue polo shirt, smiling..."
                          className="h-8 text-xs"
                          value={motionSettings.character_note}
                          onChange={e => setMotionSettings(s => ({ ...s, character_note: e.target.value }))}
                        />
                        <p className="text-[10px] text-muted-foreground mt-0.5">Helps maintain character consistency across episodes</p>
                      </div>
                    </div>

                    <Button
                      className="w-full gap-2"
                      disabled={!form.title || createEpisode.isPending}
                      onClick={() => createEpisode.mutate()}
                    >
                      <Baby className="w-4 h-4" />
                      {createEpisode.isPending ? "Creating..." : "Create Episode"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Total Episodes", value: stats.total, color: "text-pink-400" },
              { label: "Ready to Post", value: stats.ready, color: "text-green-400" },
              { label: "Generating", value: stats.generating, color: "text-purple-400" },
            ].map(s => (
              <Card key={s.label} className="bg-card/50">
                <CardContent className="pt-4 pb-3 text-center">
                  <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-[10px] text-muted-foreground">{s.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Pipeline */}
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {["Script", "Audio", "Avatar Video", "Distribute"].map((step, i) => (
              <div key={step} className="flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary">{i + 1}</span>
                <span>{step}</span>
                {i < 3 && <span className="text-muted-foreground/50">→</span>}
              </div>
            ))}
          </div>

          {/* Episodes List */}
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading episodes...</div>
          ) : episodes.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-12 text-center">
                <Baby className="w-12 h-12 mx-auto mb-3 text-pink-400/50" />
                <p className="text-muted-foreground">No baby podcast episodes yet</p>
                <p className="text-xs text-muted-foreground mt-1">Click "New Episode" to create your first Sacred Greeks™ baby video</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {episodes.map((ep: any) => {
                const sc = statusConfig[ep.status] || statusConfig.draft;
                const StatusIcon = sc.icon;
                const isPolling = pollingIds.has(ep.id);

                return (
                  <Card key={ep.id} className="overflow-hidden">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        {/* Thumbnail / Baby Image */}
                        <div className="w-20 h-28 rounded-lg bg-muted/50 overflow-hidden flex-shrink-0 flex items-center justify-center">
                          {ep.video_url ? (
                            <video src={ep.video_url} className="w-full h-full object-cover" muted />
                          ) : ep.baby_image_url ? (
                            <img src={ep.baby_image_url} className="w-full h-full object-cover" alt="Baby" />
                          ) : (
                            <Baby className="w-8 h-8 text-pink-400/40" />
                          )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-sm truncate">{ep.title}</h3>
                            <Badge className={`text-[10px] gap-1 ${sc.color}`}>
                              <StatusIcon className="w-3 h-3" /> {sc.label}
                            </Badge>
                            {isPolling && (
                              <Badge variant="outline" className="text-[10px] gap-1 animate-pulse">
                                <RefreshCw className="w-3 h-3 animate-spin" /> Polling...
                              </Badge>
                            )}
                          </div>

                          {ep.hook_text && (
                            <p className="text-xs text-accent italic">"{ep.hook_text}"</p>
                          )}

                          {ep.script && (
                            <p className="text-[11px] text-muted-foreground line-clamp-2">{ep.script}</p>
                          )}

                          {/* Action buttons based on pipeline stage */}
                          <div className="flex items-center gap-2 flex-wrap">
                            {!ep.script && (
                              <Button size="sm" variant="outline" className="h-7 text-xs gap-1"
                                onClick={() => {
                                  setForm(f => ({ ...f, topic: ep.topic || ep.title }));
                                  generateScript.mutate(ep.topic || ep.title);
                                }}
                              >
                                <Wand2 className="w-3 h-3" /> Write Script
                              </Button>
                            )}

                            {ep.script && !ep.audio_url && (
                              <Button size="sm" variant="outline" className="h-7 text-xs gap-1"
                                disabled={generateAudio.isPending}
                                onClick={() => generateAudio.mutate(ep)}
                              >
                                <Mic className="w-3 h-3" /> Generate Audio
                              </Button>
                            )}

                            {ep.audio_url && ep.baby_image_url && !ep.video_url && ep.status !== "generating" && (
                              <Button size="sm" className="h-7 text-xs gap-1 bg-pink-600 hover:bg-pink-700"
                                disabled={generateVideo.isPending}
                                onClick={() => generateVideo.mutate(ep)}
                              >
                                <Video className="w-3 h-3" /> Generate Baby Video
                              </Button>
                            )}

                            {ep.video_url && (
                              <a href={ep.video_url} target="_blank" rel="noopener noreferrer">
                                <Button size="sm" variant="outline" className="h-7 text-xs gap-1">
                                  <Eye className="w-3 h-3" /> Watch
                                </Button>
                              </a>
                            )}

                            <Button size="sm" variant="ghost" className="h-7 text-xs gap-1 text-red-400 hover:text-red-300"
                              onClick={() => {
                                if (confirm("Delete this episode?")) deleteEpisode.mutate(ep.id);
                              }}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>

                        <Badge variant="outline" className="text-[10px] flex-shrink-0">
                          {ep.aspect_ratio || "9:16"}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default BabyPodcastPipeline;

import { useEffect, useRef, useState } from "react";
import {
  Video, Film, Wand2, RefreshCw, Trash2, Download, Eye,
  CheckSquare, Layers, Smartphone, Sparkles, Play,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const platformColors: Record<string, string> = {
  all: "bg-purple-500/20 text-purple-300",
  instagram: "bg-pink-500/20 text-pink-300",
  youtube: "bg-red-500/20 text-red-300",
  tiktok: "bg-cyan-500/20 text-cyan-300",
};

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500/20 text-yellow-300",
  processing: "bg-blue-500/20 text-blue-300",
  ready: "bg-green-500/20 text-green-300",
  failed: "bg-red-500/20 text-red-300",
};

export const VideoReelsSection = () => {
  const queryClient = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [showBatch, setShowBatch] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGeneratingHook, setIsGeneratingHook] = useState(false);
  const [selectedTracks, setSelectedTracks] = useState<string[]>([]);
  const repairAttemptsRef = useRef<Set<string>>(new Set());

  const [form, setForm] = useState({
    track_id: "",
    title: "",
    description: "",
    platform: "all",
    visual_style: "hybrid",
    duration: "30",
  });

  const [batchOptions, setBatchOptions] = useState({
    platform: "all",
    visual_style: "hybrid",
  });

  const { data: reels, refetch: refetchReels } = useQuery({
    queryKey: ["video-reels"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("video_reels")
        .select("*, audio_tracks(title, audio_url)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: tracks } = useQuery({
    queryKey: ["audio-tracks-for-reels"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("audio_tracks")
        .select("id, title, description, audio_url, duration_seconds, content_type")
        .eq("is_published", true)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    const needsPolling = reels?.some((reel: any) => !reel.video_url && reel.status !== "failed");
    if (!needsPolling) return;

    const intervalId = window.setInterval(() => {
      queryClient.invalidateQueries({ queryKey: ["video-reels"] });
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [queryClient, reels]);

  useEffect(() => {
    const staleReels = reels?.filter(
      (reel: any) =>
        reel.status === "ready" &&
        !reel.video_url &&
        reel.audio_track_id &&
        !repairAttemptsRef.current.has(reel.id)
    ) || [];

    if (staleReels.length === 0) return;

    let cancelled = false;

    const repairStaleReels = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session || cancelled) return;

      await Promise.allSettled(
        staleReels.map(async (reel: any) => {
          repairAttemptsRef.current.add(reel.id);

          const response = await fetch(
            `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-video-reel`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${session.access_token}`,
              },
              body: JSON.stringify({
                reel_id: reel.id,
                track_id: reel.audio_track_id,
                title: reel.title,
                description: reel.description,
                visual_style: reel.visual_style,
                platform: reel.platform,
              }),
            }
          );

          if (!response.ok) {
            repairAttemptsRef.current.delete(reel.id);
          }
        })
      );

      if (!cancelled) {
        queryClient.invalidateQueries({ queryKey: ["video-reels"] });
      }
    };

    repairStaleReels();

    return () => {
      cancelled = true;
    };
  }, [queryClient, reels]);

  const generateHookText = async (trackTitle: string, trackDescription?: string) => {
    setIsGeneratingHook(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/engagement-ai`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          },
          body: JSON.stringify({
            type: "marketing-agent",
            agentName: "Hook Writer",
            agentRole: "social media copywriter",
            agentTitle: "viral short-form video hooks",
            prompt: `Generate 1 short, punchy hook/caption for a video reel based on this audio track:

Title: "${trackTitle}"
${trackDescription ? `Description: "${trackDescription}"` : ""}

Rules:
- Max 2 sentences
- Start with a pattern interrupt or bold statement
- Use action words, create urgency
- No em-dashes or en-dashes
- End with a call to curiosity (not a CTA button)
- Target entrepreneurs and business owners
- Tone: motivating, direct, confident

Return ONLY the hook text, nothing else.`,
          }),
        }
      );

      if (!response.ok) throw new Error("AI request failed");

      // Parse SSE stream
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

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
                if (delta) fullText += delta;
              } catch {}
            }
          }
        }
      }

      if (fullText.trim()) {
        setForm((prev) => ({ ...prev, description: fullText.trim() }));
        toast.success("Hook generated!");
      } else {
        toast.error("No hook text generated");
      }
    } catch (err: any) {
      console.error("Hook generation failed:", err);
      toast.error("Could not generate hook text");
    } finally {
      setIsGeneratingHook(false);
    }
  };

  const handleCreateReel = async () => {
    if (!form.track_id || !form.title) {
      toast.error("Select a track and enter a title");
      return;
    }
    setIsGenerating(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Not authenticated");

      // Insert the reel record first
      const { data: reel, error: insertErr } = await supabase
        .from("video_reels")
        .insert({
          audio_track_id: form.track_id,
          title: form.title,
          description: form.description,
          platform: form.platform,
          visual_style: form.visual_style,
          duration_seconds: parseInt(form.duration),
          status: "pending",
        })
        .select("id")
        .single();

      if (insertErr) throw insertErr;

      // Trigger generation
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-video-reel`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            reel_id: reel.id,
            track_id: form.track_id,
            title: form.title,
            description: form.description,
            visual_style: form.visual_style,
            platform: form.platform,
          }),
        }
      );

      const result = await res.json();
      if (!res.ok) throw new Error(result.error);

      toast.success("Reel generation started!");
      setShowCreate(false);
      setForm({ track_id: "", title: "", description: "", platform: "all", visual_style: "hybrid", duration: "30" });
      refetchReels();
    } catch (err: any) {
      toast.error(err.message || "Failed to create reel");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleBatchGenerate = async () => {
    if (selectedTracks.length === 0) {
      toast.error("Select at least one track");
      return;
    }
    setIsGenerating(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Not authenticated");

      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-video-reel`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            mode: "batch",
            track_ids: selectedTracks,
            platform: batchOptions.platform,
            visual_style: batchOptions.visual_style,
          }),
        }
      );

      const result = await res.json();
      if (!res.ok) throw new Error(result.error);

      toast.success(`Batch started for ${selectedTracks.length} tracks!`);
      setShowBatch(false);
      setSelectedTracks([]);
      refetchReels();
    } catch (err: any) {
      toast.error(err.message || "Batch generation failed");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDeleteReel = async (id: string) => {
    if (!confirm("Delete this reel?")) return;
    await supabase.from("video_reels").delete().eq("id", id);
    toast.success("Reel deleted");
    refetchReels();
  };

  const toggleTrackSelection = (trackId: string) => {
    setSelectedTracks((prev) =>
      prev.includes(trackId) ? prev.filter((id) => id !== trackId) : [...prev, trackId]
    );
  };

  const readyCount = reels?.filter((r: any) => r.status === "ready" && r.video_url).length || 0;
  const processingCount = reels?.filter((r: any) => !r.video_url && r.status !== "failed").length || 0;

  return (
    <section className="py-6">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Film className="w-6 h-6 text-accent" />
            <div>
              <h2 className="text-xl font-display font-bold">Video Reels Generator</h2>
              <p className="text-sm text-muted-foreground">
                Turn audio tracks into video reels for IG, YouTube Shorts & TikTok
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Dialog open={showBatch} onOpenChange={setShowBatch}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Layers className="w-4 h-4 mr-2" />Batch Generate
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Batch Generate Reels</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Platform</Label>
                      <Select value={batchOptions.platform} onValueChange={(v) => setBatchOptions({ ...batchOptions, platform: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Platforms</SelectItem>
                          <SelectItem value="instagram">Instagram Reels</SelectItem>
                          <SelectItem value="youtube">YouTube Shorts</SelectItem>
                          <SelectItem value="tiktok">TikTok</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Visual Style</Label>
                      <Select value={batchOptions.visual_style} onValueChange={(v) => setBatchOptions({ ...batchOptions, visual_style: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="hybrid">Hybrid (Images + Motion Graphics)</SelectItem>
                          <SelectItem value="ai_images">AI-Generated Images</SelectItem>
                          <SelectItem value="motion_graphics">Branded Motion Graphics</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label className="mb-2 block">Select Audio Tracks ({selectedTracks.length} selected)</Label>
                    <div className="space-y-2 max-h-64 overflow-y-auto border rounded-lg p-3">
                      {tracks?.map((track) => (
                        <div
                          key={track.id}
                          className="flex items-center gap-3 p-2 rounded hover:bg-muted/30 cursor-pointer"
                          onClick={() => toggleTrackSelection(track.id)}
                        >
                          <Checkbox checked={selectedTracks.includes(track.id)} />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{track.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {track.content_type?.replace("_", " ")}
                              {track.duration_seconds && ` · ${Math.floor(track.duration_seconds / 60)}:${String(track.duration_seconds % 60).padStart(2, "0")}`}
                            </p>
                          </div>
                          {track.audio_url ? (
                            <Badge variant="outline" className="text-xs text-green-400">Has Audio</Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs text-yellow-400">No Audio</Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <Button onClick={handleBatchGenerate} disabled={isGenerating || selectedTracks.length === 0} className="w-full bg-accent text-accent-foreground">
                    {isGenerating ? (
                      <><RefreshCw className="w-4 h-4 mr-2 animate-spin" />Generating...</>
                    ) : (
                      <><Wand2 className="w-4 h-4 mr-2" />Generate {selectedTracks.length} Reels</>
                    )}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog open={showCreate} onOpenChange={setShowCreate}>
              <DialogTrigger asChild>
                <Button size="sm" className="bg-accent text-accent-foreground">
                  <Video className="w-4 h-4 mr-2" />Create Reel
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Create Video Reel</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>Audio Track</Label>
                    <Select value={form.track_id} onValueChange={(v) => {
                      const t = tracks?.find((t) => t.id === v);
                      const newTitle = t ? `${t.title} - Reel` : form.title;
                      setForm({
                        ...form,
                        track_id: v,
                        title: newTitle,
                      });
                      // Auto-generate hook text
                      if (t) generateHookText(t.title, t.description ?? undefined);
                    }}>
                      <SelectTrigger><SelectValue placeholder="Select a track" /></SelectTrigger>
                      <SelectContent>
                        {tracks?.map((t) => (
                          <SelectItem key={t.id} value={t.id}>{t.title}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Title</Label>
                    <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <Label>Description / Hook Text</Label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs gap-1"
                        disabled={isGeneratingHook || !form.track_id}
                        onClick={() => {
                          const t = tracks?.find((t) => t.id === form.track_id);
                          if (t) generateHookText(t.title, t.description ?? undefined);
                        }}
                      >
                        {isGeneratingHook ? (
                          <><RefreshCw className="w-3 h-3 animate-spin" />Generating...</>
                        ) : (
                          <><Sparkles className="w-3 h-3" />AI Hook</>
                        )}
                      </Button>
                    </div>
                    <Textarea
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      rows={3}
                      placeholder={isGeneratingHook ? "Generating hook text..." : "Brief hook or caption for the reel..."}
                      className={isGeneratingHook ? "animate-pulse" : ""}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Platform</Label>
                      <Select value={form.platform} onValueChange={(v) => setForm({ ...form, platform: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Platforms</SelectItem>
                          <SelectItem value="instagram">Instagram Reels</SelectItem>
                          <SelectItem value="youtube">YouTube Shorts</SelectItem>
                          <SelectItem value="tiktok">TikTok</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Visual Style</Label>
                      <Select value={form.visual_style} onValueChange={(v) => setForm({ ...form, visual_style: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="hybrid">Hybrid</SelectItem>
                          <SelectItem value="ai_images">AI Images</SelectItem>
                          <SelectItem value="motion_graphics">Motion Graphics</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label>Duration (seconds)</Label>
                    <Select value={form.duration} onValueChange={(v) => setForm({ ...form, duration: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="15">15s (Quick Hook)</SelectItem>
                        <SelectItem value="30">30s (Standard)</SelectItem>
                        <SelectItem value="60">60s (Extended)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={handleCreateReel} disabled={isGenerating} className="w-full bg-accent text-accent-foreground">
                    {isGenerating ? (
                      <><RefreshCw className="w-4 h-4 mr-2 animate-spin" />Generating...</>
                    ) : (
                      <><Wand2 className="w-4 h-4 mr-2" />Generate Video Reel</>
                    )}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <Film className="w-8 h-8 text-accent" />
              <div>
                <p className="text-2xl font-bold">{reels?.length || 0}</p>
                <p className="text-sm text-muted-foreground">Total Reels</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <CheckSquare className="w-8 h-8 text-green-400" />
              <div>
                <p className="text-2xl font-bold">{readyCount}</p>
                <p className="text-sm text-muted-foreground">Ready to Post</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <RefreshCw className="w-8 h-8 text-blue-400" />
              <div>
                <p className="text-2xl font-bold">{processingCount}</p>
                <p className="text-sm text-muted-foreground">Processing</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Reels List */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Smartphone className="w-5 h-5" />
              Video Reels
            </CardTitle>
          </CardHeader>
          <CardContent>
            {(!reels || reels.length === 0) ? (
              <div className="text-center py-12 text-muted-foreground">
                <Film className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No reels yet. Create your first reel from an audio track!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {reels.map((reel: any) => {
                  const isMediaPending = !reel.video_url && reel.status !== "failed";
                  const displayStatus = reel.status === "ready" && !reel.video_url ? "processing" : reel.status;

                  return (
                  <div key={reel.id} className="flex items-center gap-4 p-3 rounded-lg border border-border hover:bg-muted/20">
                    {/* Thumbnail */}
                    <div className="relative w-16 h-28 rounded-lg bg-muted/30 overflow-hidden shrink-0 flex items-center justify-center">
                      {reel.thumbnail_url ? (
                        <img src={reel.thumbnail_url} alt={reel.title} className="w-full h-full object-cover" />
                      ) : (
                        <Video className="w-6 h-6 text-muted-foreground/50" />
                      )}

                      {isMediaPending && (
                        <div className="absolute inset-0 flex items-center justify-center bg-background/60">
                          <RefreshCw className="w-4 h-4 animate-spin text-accent" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{reel.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {(reel as any).audio_tracks?.title && `From: ${(reel as any).audio_tracks.title}`}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge className={`text-xs ${platformColors[reel.platform] || ""}`}>
                          {reel.platform === "all" ? "All Platforms" : reel.platform}
                        </Badge>
                        <Badge className={`text-xs ${statusColors[displayStatus] || ""}`}>
                          {displayStatus}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{reel.duration_seconds}s · {reel.visual_style}</span>
                      </div>
                      {reel.error_message && (
                        <p className="text-xs text-red-400 mt-1">{reel.error_message}</p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1">
                      {isMediaPending && (
                        <Button variant="ghost" size="icon" disabled title="Generating video">
                          <RefreshCw className="w-4 h-4 animate-spin text-accent" />
                        </Button>
                      )}
                      {reel.video_url && (
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="icon" title="Play video">
                              <Play className="w-4 h-4 text-green-400" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-md p-2">
                            <video src={reel.video_url} controls autoPlay className="w-full rounded-lg" />
                          </DialogContent>
                        </Dialog>
                      )}
                      {reel.video_url && (
                        <Button variant="ghost" size="icon" asChild title="Download">
                          <a href={reel.video_url} target="_blank" rel="noopener noreferrer">
                            <Download className="w-4 h-4" />
                          </a>
                        </Button>
                      )}
                      {reel.thumbnail_url && (
                        <Button variant="ghost" size="icon" asChild title="View thumbnail">
                          <a href={reel.thumbnail_url} target="_blank" rel="noopener noreferrer">
                            <Eye className="w-4 h-4" />
                          </a>
                        </Button>
                      )}
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteReel(reel.id)} className="text-destructive hover:text-destructive" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )})}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default VideoReelsSection;

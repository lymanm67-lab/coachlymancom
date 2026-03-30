import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Loader2, Podcast, Play, RefreshCw, Send, Clock, CheckCircle, XCircle, Mic } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PodcastItem {
  id: string;
  name: string;
  description?: string;
}

interface EpisodeItem {
  id: string;
  title: string;
  status: string;
  created_at?: string;
  audio_url?: string;
  duration_seconds?: number;
}

export default function PodcastAdmin() {
  const { toast } = useToast();
  const [podcasts, setPodcasts] = useState<PodcastItem[]>([]);
  const [episodes, setEpisodes] = useState<EpisodeItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [publishing, setPublishing] = useState<string | null>(null);
  const [selectedPodcast, setSelectedPodcast] = useState("");
  const [prompt, setPrompt] = useState("");
  const [title, setTitle] = useState("");

  const callJellypod = async (body: Record<string, unknown>) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error("Not authenticated");

    const res = await supabase.functions.invoke("jellypod-manage", { body });
    if (res.error) throw new Error(res.error.message);
    if (!res.data?.success) throw new Error(res.data?.error || "Unknown error");
    return res.data;
  };

  const fetchPodcasts = async () => {
    setLoading(true);
    try {
      const data = await callJellypod({ action: "list_podcasts" });
      setPodcasts(data.podcasts || []);
      if (data.podcasts?.length && !selectedPodcast) {
        setSelectedPodcast(data.podcasts[0].id);
      }
    } catch (err: any) {
      toast({ title: "Failed to load podcasts", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const fetchEpisodes = async () => {
    if (!selectedPodcast) return;
    setLoading(true);
    try {
      const data = await callJellypod({ action: "list_episodes", podcast_id: selectedPodcast, limit: 20 });
      setEpisodes(data.episodes || []);
    } catch (err: any) {
      toast({ title: "Failed to load episodes", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const generateEpisode = async () => {
    if (!selectedPodcast || !prompt.trim()) return;
    setGenerating(true);
    try {
      const body: Record<string, unknown> = { action: "generate", podcast_id: selectedPodcast, prompt: prompt.trim() };
      if (title.trim()) body.title = title.trim();
      const data = await callJellypod(body);
      toast({ title: "Episode generation started!", description: `ID: ${data.episode?.id}` });
      setPrompt("");
      setTitle("");
      setTimeout(fetchEpisodes, 3000);
    } catch (err: any) {
      toast({ title: "Generation failed", description: err.message, variant: "destructive" });
    } finally {
      setGenerating(false);
    }
  };

  const publishEpisode = async (episodeId: string) => {
    setPublishing(episodeId);
    try {
      await callJellypod({ action: "publish", episode_id: episodeId });
      toast({ title: "Episode published!" });
      fetchEpisodes();
    } catch (err: any) {
      toast({ title: "Publish failed", description: err.message, variant: "destructive" });
    } finally {
      setPublishing(null);
    }
  };

  useEffect(() => { fetchPodcasts(); }, []);
  useEffect(() => { if (selectedPodcast) fetchEpisodes(); }, [selectedPodcast]);

  const statusBadge = (status: string) => {
    const map: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; icon: typeof CheckCircle }> = {
      completed: { variant: "default", icon: CheckCircle },
      published: { variant: "default", icon: CheckCircle },
      processing: { variant: "secondary", icon: Clock },
      generating: { variant: "secondary", icon: Clock },
      failed: { variant: "destructive", icon: XCircle },
    };
    const cfg = map[status] || { variant: "outline" as const, icon: Clock };
    const Icon = cfg.icon;
    return <Badge variant={cfg.variant} className="gap-1"><Icon className="w-3 h-3" />{status}</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Generate Episode */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><Mic className="w-5 h-5" /> Generate Episode</CardTitle>
          <CardDescription>Create a new podcast episode using AI via Jellypod</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {podcasts.length > 1 && (
            <select
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={selectedPodcast}
              onChange={(e) => setSelectedPodcast(e.target.value)}
            >
              {podcasts.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          )}
          <Input
            placeholder="Episode title (optional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Textarea
            placeholder="Episode prompt — describe the topic, talking points, angle..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={4}
          />
          <Button onClick={generateEpisode} disabled={generating || !prompt.trim()}>
            {generating ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Podcast className="w-4 h-4 mr-1" />}
            {generating ? "Generating..." : "Generate Episode"}
          </Button>
        </CardContent>
      </Card>

      {/* Episodes List */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Episodes</CardTitle>
            <CardDescription>Manage your Jellypod episodes</CardDescription>
          </div>
          <Button variant="ghost" size="icon" onClick={fetchEpisodes} disabled={loading}>
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </CardHeader>
        <CardContent>
          {loading && episodes.length === 0 ? (
            <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
          ) : episodes.length === 0 ? (
            <p className="text-muted-foreground text-sm">No episodes found.</p>
          ) : (
            <div className="space-y-3">
              {episodes.map((ep) => (
                <div key={ep.id} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                  <div className="flex-1 min-w-0 mr-3">
                    <p className="font-medium text-sm truncate">{ep.title || ep.id}</p>
                    <div className="flex items-center gap-2 mt-1">
                      {statusBadge(ep.status)}
                      {ep.duration_seconds && (
                        <span className="text-xs text-muted-foreground">
                          {Math.floor(ep.duration_seconds / 60)}m {ep.duration_seconds % 60}s
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {ep.audio_url && (
                      <Button variant="ghost" size="sm" asChild>
                        <a href={ep.audio_url} target="_blank" rel="noopener noreferrer">
                          <Play className="w-4 h-4" />
                        </a>
                      </Button>
                    )}
                    {(ep.status === "completed" || ep.status === "ready") && (
                      <Button
                        size="sm"
                        onClick={() => publishEpisode(ep.id)}
                        disabled={publishing === ep.id}
                      >
                        {publishing === ep.id ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Send className="w-4 h-4 mr-1" />}
                        Publish
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

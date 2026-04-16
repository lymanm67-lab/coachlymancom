import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Youtube, Plus, Loader2, CheckCircle, Clock, AlertTriangle, Trash2, RotateCcw, Upload, Calendar } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const PLAYLIST_OPTIONS = [
  { value: "", label: "No Playlist" },
  { value: "bglo", label: "Black Greek Letter Organizations" },
  { value: "sacred_greeks", label: "Sacred Greeks Podcasts" },
  { value: "dodd", label: "DODD Compliance" },
  { value: "personal_dev", label: "Personal Development" },
];

const PILLAR_OPTIONS = [
  { value: "", label: "General" },
  { value: "sacred-greeks", label: "Sacred Greeks" },
  { value: "dodd-compliance", label: "DODD Compliance" },
  { value: "leadership", label: "Leadership & Focus" },
  { value: "hr-management", label: "HR & Management" },
  { value: "finance", label: "Money & Finance" },
];

const STATUS_CONFIG: Record<string, { color: string; icon: typeof CheckCircle; label: string }> = {
  queued: { color: "bg-blue-500/10 text-blue-400 border-blue-500/30", icon: Clock, label: "Queued" },
  uploading: { color: "bg-amber-500/10 text-amber-400 border-amber-500/30", icon: Upload, label: "Uploading" },
  published: { color: "bg-green-500/10 text-green-400 border-green-500/30", icon: CheckCircle, label: "Published" },
  failed: { color: "bg-red-500/10 text-red-400 border-red-500/30", icon: AlertTriangle, label: "Failed" },
};

export function YouTubePublishQueue() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    video_url: "",
    title: "",
    description: "",
    tags: "",
    playlist_key: "",
    pillar: "",
    privacy_status: "public",
    scheduled_at: "",
  });

  const { data: queue = [], isLoading } = useQuery({
    queryKey: ["youtube-queue"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("youtube_publish_queue")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data || [];
    },
  });

  const addToQueue = useMutation({
    mutationFn: async () => {
      if (!form.video_url || !form.title) throw new Error("Video URL and title are required");
      const { data: { user } } = await supabase.auth.getUser();
      const { error } = await supabase.from("youtube_publish_queue").insert({
        video_url: form.video_url,
        title: form.title,
        description: form.description,
        tags: form.tags ? form.tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
        playlist_key: form.playlist_key || null,
        pillar: form.pillar || null,
        privacy_status: form.privacy_status,
        scheduled_at: form.scheduled_at || new Date().toISOString(),
        source_type: "manual",
        created_by: user?.id,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "Added to YouTube queue!" });
      setForm({ video_url: "", title: "", description: "", tags: "", playlist_key: "", pillar: "", privacy_status: "public", scheduled_at: "" });
      setShowForm(false);
      queryClient.invalidateQueries({ queryKey: ["youtube-queue"] });
    },
    onError: (err) => toast({ title: "Error", description: (err as Error).message, variant: "destructive" }),
  });

  const retryItem = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("youtube_publish_queue")
        .update({ status: "queued", retry_count: 0, error_message: null })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "Retrying upload" });
      queryClient.invalidateQueries({ queryKey: ["youtube-queue"] });
    },
  });

  const deleteItem = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("youtube_publish_queue").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["youtube-queue"] });
    },
  });

  const queued = queue.filter((q: any) => q.status === "queued");
  const published = queue.filter((q: any) => q.status === "published");
  const failed = queue.filter((q: any) => q.status === "failed");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Youtube className="w-5 h-5 text-red-500" /> YouTube Auto-Publish
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Queue videos for automatic publishing to your YouTube channels every 15 minutes.
          </p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="gap-2 bg-red-600 hover:bg-red-700 text-white">
          <Plus className="w-4 h-4" /> Schedule Video
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="border-blue-500/20">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-blue-400">{queued.length}</p>
            <p className="text-xs text-muted-foreground">Queued</p>
          </CardContent>
        </Card>
        <Card className="border-green-500/20">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-green-400">{published.length}</p>
            <p className="text-xs text-muted-foreground">Published</p>
          </CardContent>
        </Card>
        <Card className="border-red-500/20">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-red-400">{failed.length}</p>
            <p className="text-xs text-muted-foreground">Failed</p>
          </CardContent>
        </Card>
      </div>

      {/* Add Form */}
      {showForm && (
        <Card className="border-red-500/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Schedule New Video</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Video URL *</Label>
                <Input value={form.video_url} onChange={(e) => setForm({ ...form, video_url: e.target.value })} placeholder="https://... (public video file URL)" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Title *</Label>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Video title for YouTube" maxLength={200} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Video description..." rows={3} maxLength={5000} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Tags (comma-separated)</Label>
                <Input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="coaching, leadership, faith" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Playlist</Label>
                <Select value={form.playlist_key} onValueChange={(v) => setForm({ ...form, playlist_key: v })}>
                  <SelectTrigger><SelectValue placeholder="Select playlist..." /></SelectTrigger>
                  <SelectContent>
                    {PLAYLIST_OPTIONS.map((p) => (
                      <SelectItem key={p.value} value={p.value || "none"}>{p.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Pillar</Label>
                <Select value={form.pillar} onValueChange={(v) => setForm({ ...form, pillar: v })}>
                  <SelectTrigger><SelectValue placeholder="Select pillar..." /></SelectTrigger>
                  <SelectContent>
                    {PILLAR_OPTIONS.map((p) => (
                      <SelectItem key={p.value} value={p.value || "none"}>{p.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Privacy</Label>
                <Select value={form.privacy_status} onValueChange={(v) => setForm({ ...form, privacy_status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public</SelectItem>
                    <SelectItem value="unlisted">Unlisted</SelectItem>
                    <SelectItem value="private">Private</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Schedule For</Label>
                <Input type="datetime-local" value={form.scheduled_at} onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button onClick={() => addToQueue.mutate()} disabled={addToQueue.isPending || !form.video_url || !form.title} className="gap-2 bg-red-600 hover:bg-red-700 text-white">
                {addToQueue.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Calendar className="w-4 h-4" />}
                Add to Queue
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Queue List */}
      <Card className="border-border/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Upload Queue</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
          ) : queue.length === 0 ? (
            <div className="text-center py-8 space-y-2">
              <Youtube className="w-10 h-10 text-muted-foreground/30 mx-auto" />
              <p className="text-sm text-muted-foreground">No videos queued. Schedule your first upload!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {queue.map((item: any) => {
                const statusCfg = STATUS_CONFIG[item.status] || STATUS_CONFIG.queued;
                const StatusIcon = statusCfg.icon;
                return (
                  <div key={item.id} className="flex items-center gap-3 p-3 border rounded-lg hover:bg-muted/20 transition-colors">
                    <StatusIcon className="w-5 h-5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-sm font-medium truncate">{item.title}</p>
                        <Badge className={`text-[10px] ${statusCfg.color}`}>{statusCfg.label}</Badge>
                        {item.playlist_key && (
                          <Badge variant="outline" className="text-[10px]">
                            {PLAYLIST_OPTIONS.find((p) => p.value === item.playlist_key)?.label || item.playlist_key}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        {item.scheduled_at && <span>Scheduled: {formatDistanceToNow(new Date(item.scheduled_at), { addSuffix: true })}</span>}
                        {item.youtube_url && (
                          <a href={item.youtube_url} target="_blank" rel="noopener noreferrer" className="text-red-400 hover:underline">
                            Watch on YouTube →
                          </a>
                        )}
                        {item.error_message && <span className="text-red-400 truncate max-w-[200px]">{item.error_message}</span>}
                      </div>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      {item.status === "failed" && (
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => retryItem.mutate(item.id)} title="Retry">
                          <RotateCcw className="w-3.5 h-3.5" />
                        </Button>
                      )}
                      {(item.status === "queued" || item.status === "failed") && (
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => deleteItem.mutate(item.id)} title="Delete">
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

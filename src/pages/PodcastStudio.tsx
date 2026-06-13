import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Plus, Rss, Copy, Mic, Sparkles, Wand2, Upload, Trash2, Play, Loader2 } from "lucide-react";

const RSS_BASE = "https://vbslhjddwpnditniodwh.supabase.co/functions/v1/podcast-rss";

type Show = any;
type Episode = any;

const EMPTY_SHOW: Partial<Show> = {
  slug: "", title: "", description: "", cover_url: "",
  author: "Dr. Lyman Montgomery", category: "Business", subcategory: "Entrepreneurship",
  language: "en-us", explicit: false, copyright: "",
  owner_name: "Dr. Lyman Montgomery", owner_email: "lymanm67@gmail.com",
  default_voice_id: "gyXGf6WExgNvq2dyemv3", cohost_voice_id: "EXAVITQu4vr4xnSDxMaL",
  intro_audio_url: "", outro_audio_url: "", itunes_type: "episodic",
};

const EMPTY_EP: Partial<Episode> = {
  slug: "", episode_number: null, season: 1, title: "", description: "",
  status: "draft", source_type: "ai_solo", source_input: { topic: "", urls: "", extra: "" },
  audio_url: "", duration_seconds: null, show_notes_md: "", transcript: "",
  itunes_episode_type: "full", explicit: false,
};

export default function PodcastStudio() {
  useRequireAdmin();
  const { toast } = useToast();
  const [shows, setShows] = useState<Show[]>([]);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [activeShowId, setActiveShowId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [showDialog, setShowDialog] = useState(false);
  const [editingShow, setEditingShow] = useState<Partial<Show> | null>(null);

  const [epDialog, setEpDialog] = useState(false);
  const [editingEp, setEditingEp] = useState<Partial<Episode> | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    const { data: s } = await (supabase as any).from("podcast_shows").select("*").order("created_at", { ascending: false });
    setShows(s ?? []);
    if (s?.length && !activeShowId) setActiveShowId(s[0].id);
    setLoading(false);
  }, [activeShowId]);

  const loadEpisodes = useCallback(async (showId: string) => {
    const { data } = await (supabase as any)
      .from("podcast_episodes")
      .select("*")
      .eq("show_id", showId)
      .order("created_at", { ascending: false });
    setEpisodes(data ?? []);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => { if (activeShowId) loadEpisodes(activeShowId); }, [activeShowId, loadEpisodes]);

  const activeShow = shows.find(s => s.id === activeShowId);

  /* ---------- SHOW CRUD ---------- */
  const saveShow = async () => {
    if (!editingShow) return;
    const { id, created_at, updated_at, ...patch } = editingShow as any;
    if (!patch.slug || !patch.title) {
      toast({ title: "Slug and title required", variant: "destructive" }); return;
    }
    if (id) {
      const { error } = await (supabase as any).from("podcast_shows").update(patch).eq("id", id);
      if (error) return toast({ title: "Save failed", description: error.message, variant: "destructive" });
    } else {
      const { error, data } = await (supabase as any).from("podcast_shows").insert(patch).select().single();
      if (error) return toast({ title: "Create failed", description: error.message, variant: "destructive" });
      setActiveShowId(data.id);
    }
    setShowDialog(false); setEditingShow(null);
    await refresh();
    toast({ title: "Show saved" });
  };

  const deleteShow = async (id: string) => {
    if (!confirm("Delete show and all its episodes?")) return;
    const { error } = await (supabase as any).from("podcast_shows").delete().eq("id", id);
    if (error) return toast({ title: "Delete failed", description: error.message, variant: "destructive" });
    setActiveShowId(null);
    await refresh();
  };

  /* ---------- EPISODE CRUD ---------- */
  const saveEpisode = async () => {
    if (!editingEp || !activeShowId) return;
    const { id, created_at, updated_at, podcast_shows, ...patch } = editingEp as any;
    if (!patch.slug || !patch.title) {
      toast({ title: "Slug and title required", variant: "destructive" }); return;
    }
    patch.show_id = activeShowId;
    if (patch.status === "published" && !patch.published_at) patch.published_at = new Date().toISOString();
    if (id) {
      const { error } = await (supabase as any).from("podcast_episodes").update(patch).eq("id", id);
      if (error) return toast({ title: "Save failed", description: error.message, variant: "destructive" });
    } else {
      const { error } = await (supabase as any).from("podcast_episodes").insert(patch);
      if (error) return toast({ title: "Create failed", description: error.message, variant: "destructive" });
    }
    setEpDialog(false); setEditingEp(null);
    await loadEpisodes(activeShowId);
    toast({ title: "Episode saved" });
  };

  const deleteEpisode = async (id: string) => {
    if (!confirm("Delete this episode?")) return;
    const { error } = await (supabase as any).from("podcast_episodes").delete().eq("id", id);
    if (error) return toast({ title: "Delete failed", description: error.message, variant: "destructive" });
    if (activeShowId) await loadEpisodes(activeShowId);
  };

  const togglePublish = async (ep: Episode) => {
    const next = ep.status === "published" ? "draft" : "published";
    const patch: any = { status: next };
    if (next === "published" && !ep.published_at) patch.published_at = new Date().toISOString();
    const { error } = await (supabase as any).from("podcast_episodes").update(patch).eq("id", ep.id);
    if (error) return toast({ title: "Update failed", description: error.message, variant: "destructive" });
    if (activeShowId) await loadEpisodes(activeShowId);
  };

  /* ---------- AI actions ---------- */
  const generateScript = async (ep: Episode) => {
    if (!confirm("Generate script using AI? This uses 1 of your 100 daily AI requests.")) return;
    setBusy(ep.id + ":script");
    try {
      const input = ep.source_input || {};
      const urls = (input.urls || "").split(/[\s,]+/).filter(Boolean);
      const { data, error } = await supabase.functions.invoke("podcast-generate-script", {
        body: {
          topic: input.topic || ep.title,
          urls,
          extra: input.extra || "",
          host_name: activeShow?.author || "Dr. Lyman Montgomery",
          show_title: activeShow?.title || "",
          style: ep.source_type === "ai_dialogue" ? "dialogue" : "solo",
          target_minutes: input.target_minutes || 8,
        },
      });
      if (error) throw error;
      const script = (data as any).script;
      const patch: any = { script };
      if (script.title && !ep.title) patch.title = script.title;
      if (script.description && !ep.description) patch.description = script.description;
      if (script.show_notes_md) patch.show_notes_md = script.show_notes_md;
      await (supabase as any).from("podcast_episodes").update(patch).eq("id", ep.id);
      if (activeShowId) await loadEpisodes(activeShowId);
      toast({ title: (data as any).cached ? "Script loaded from cache" : "Script generated" });
    } catch (e: any) {
      toast({ title: "Generation failed", description: e.message, variant: "destructive" });
    } finally { setBusy(null); }
  };

  const renderAudio = async (ep: Episode) => {
    if (!ep.script) { toast({ title: "Generate the script first", variant: "destructive" }); return; }
    const segs = (ep.script as any)?.segments?.length || 0;
    if (!confirm(`Render audio with ElevenLabs? ${segs} segments will be synthesized. This consumes ElevenLabs credits.`)) return;
    setBusy(ep.id + ":audio");
    try {
      const { data, error } = await supabase.functions.invoke("podcast-render-audio", { body: { episode_id: ep.id } });
      if (error) throw error;
      toast({ title: "Audio rendered", description: `${Math.round((data as any).duration_seconds / 60)} min` });
      if (activeShowId) await loadEpisodes(activeShowId);
    } catch (e: any) {
      toast({ title: "Render failed", description: e.message, variant: "destructive" });
    } finally { setBusy(null); }
  };

  const uploadAudio = async (ep: Episode, file: File) => {
    setBusy(ep.id + ":upload");
    try {
      const path = `podcast/${activeShow?.slug || "show"}/${ep.slug}-${Date.now()}.mp3`;
      const { error: upErr } = await supabase.storage.from("ai-images").upload(path, file, { contentType: "audio/mpeg", upsert: true });
      if (upErr) throw upErr;
      const { data: pub } = supabase.storage.from("ai-images").getPublicUrl(path);
      await (supabase as any).from("podcast_episodes").update({
        audio_url: pub.publicUrl,
        file_size_bytes: file.size,
        source_type: "upload",
      }).eq("id", ep.id);
      if (activeShowId) await loadEpisodes(activeShowId);
      toast({ title: "Audio uploaded" });
    } catch (e: any) {
      toast({ title: "Upload failed", description: e.message, variant: "destructive" });
    } finally { setBusy(null); }
  };

  const uploadCover = async (file: File, target: "show" | "episode", id: string) => {
    setBusy(id + ":cover");
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `podcast/covers/${target}-${id}-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("ai-images").upload(path, file, { contentType: file.type, upsert: true });
      if (upErr) throw upErr;
      const { data: pub } = supabase.storage.from("ai-images").getPublicUrl(path);
      const table = target === "show" ? "podcast_shows" : "podcast_episodes";
      await (supabase as any).from(table).update({ cover_url: pub.publicUrl }).eq("id", id);
      if (target === "show") await refresh(); else if (activeShowId) await loadEpisodes(activeShowId);
      toast({ title: "Cover uploaded" });
    } catch (e: any) {
      toast({ title: "Upload failed", description: e.message, variant: "destructive" });
    } finally { setBusy(null); }
  };

  const copyRss = (slug: string) => {
    const url = `${RSS_BASE}?slug=${slug}`;
    navigator.clipboard.writeText(url);
    toast({ title: "RSS URL copied", description: url });
  };

  /* ---------- RENDER ---------- */
  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2"><Mic className="w-7 h-7" /> Podcast Studio</h1>
            <p className="text-muted-foreground mt-1">Create shows, write AI scripts, render audio, publish RSS.</p>
          </div>
          <Button onClick={() => { setEditingShow({ ...EMPTY_SHOW }); setShowDialog(true); }}>
            <Plus className="w-4 h-4 mr-1" /> New Show
          </Button>
        </div>

        {loading ? <div>Loading...</div> : shows.length === 0 ? (
          <Card><CardContent className="p-10 text-center">
            <Mic className="w-10 h-10 mx-auto mb-4 text-muted-foreground" />
            <p className="text-lg">No shows yet. Create your first one.</p>
          </CardContent></Card>
        ) : (
          <Tabs value={activeShowId || ""} onValueChange={setActiveShowId}>
            <TabsList className="flex-wrap h-auto">
              {shows.map(s => (
                <TabsTrigger key={s.id} value={s.id}>{s.title}</TabsTrigger>
              ))}
            </TabsList>

            {shows.map(show => (
              <TabsContent key={show.id} value={show.id} className="mt-6 space-y-6">
                {/* Show header card */}
                <Card>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      <div className="flex gap-4">
                        {show.cover_url && <img src={show.cover_url} alt="" className="w-20 h-20 rounded-lg object-cover" />}
                        <div>
                          <CardTitle>{show.title}</CardTitle>
                          <CardDescription className="mt-1 max-w-xl">{show.description}</CardDescription>
                          <div className="flex gap-2 mt-2 text-xs">
                            <Badge variant="outline">{show.category}</Badge>
                            <Badge variant="outline">/{show.slug}</Badge>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => copyRss(show.slug)}>
                          <Rss className="w-4 h-4 mr-1" /> RSS URL
                        </Button>
                        <label className="cursor-pointer">
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadCover(e.target.files[0], "show", show.id)} />
                          <span className="inline-flex items-center px-3 h-9 rounded-md border text-sm hover:bg-accent">
                            <Upload className="w-4 h-4 mr-1" /> Cover
                          </span>
                        </label>
                        <Button size="sm" variant="outline" onClick={() => { setEditingShow(show); setShowDialog(true); }}>Edit</Button>
                        <Button size="sm" variant="outline" onClick={() => deleteShow(show.id)}><Trash2 className="w-4 h-4" /></Button>
                      </div>
                    </div>
                  </CardHeader>
                </Card>

                {/* Episodes */}
                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <CardTitle>Episodes ({episodes.length})</CardTitle>
                      <Button onClick={() => { setEditingEp({ ...EMPTY_EP, season: 1, episode_number: episodes.length + 1 }); setEpDialog(true); }}>
                        <Plus className="w-4 h-4 mr-1" /> New Episode
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {episodes.length === 0 ? (
                      <p className="text-muted-foreground text-sm">No episodes yet.</p>
                    ) : episodes.map(ep => (
                      <div key={ep.id} className="border rounded-lg p-4 space-y-3">
                        <div className="flex items-start justify-between gap-3 flex-wrap">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant={ep.status === "published" ? "default" : "secondary"}>{ep.status}</Badge>
                              <Badge variant="outline">{ep.source_type}</Badge>
                              {ep.episode_number != null && <span className="text-xs text-muted-foreground">Ep {ep.episode_number}</span>}
                            </div>
                            <h3 className="font-semibold truncate">{ep.title}</h3>
                            <p className="text-sm text-muted-foreground line-clamp-2">{ep.description}</p>
                            {ep.audio_url && (
                              <audio controls className="mt-2 max-w-md w-full h-9">
                                <source src={ep.audio_url} type="audio/mpeg" />
                              </audio>
                            )}
                          </div>
                          <div className="flex flex-col gap-2 items-end shrink-0">
                            <div className="flex items-center gap-2 text-xs">
                              <span>Publish</span>
                              <Switch checked={ep.status === "published"} onCheckedChange={() => togglePublish(ep)} />
                            </div>
                            <div className="flex gap-1 flex-wrap justify-end">
                              {ep.source_type !== "upload" && (
                                <>
                                  <Button size="sm" variant="outline" disabled={!!busy} onClick={() => generateScript(ep)}>
                                    {busy === ep.id + ":script" ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                                    <span className="ml-1">Script</span>
                                  </Button>
                                  <Button size="sm" variant="outline" disabled={!!busy || !ep.script} onClick={() => renderAudio(ep)}>
                                    {busy === ep.id + ":audio" ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
                                    <span className="ml-1">Render</span>
                                  </Button>
                                </>
                              )}
                              <label className="cursor-pointer">
                                <input type="file" accept="audio/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadAudio(ep, e.target.files[0])} />
                                <span className="inline-flex items-center px-2 h-8 rounded-md border text-xs hover:bg-accent">
                                  {busy === ep.id + ":upload" ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
                                  <span className="ml-1">MP3</span>
                                </span>
                              </label>
                              <Button size="sm" variant="outline" onClick={() => { setEditingEp(ep); setEpDialog(true); }}>Edit</Button>
                              <Button size="sm" variant="outline" onClick={() => deleteEpisode(ep.id)}><Trash2 className="w-3 h-3" /></Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>
            ))}
          </Tabs>
        )}
      </div>

      {/* SHOW DIALOG */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editingShow?.id ? "Edit Show" : "New Show"}</DialogTitle></DialogHeader>
          {editingShow && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Slug *</Label><Input value={editingShow.slug || ""} onChange={(e) => setEditingShow({ ...editingShow, slug: e.target.value })} /></div>
                <div><Label>Title *</Label><Input value={editingShow.title || ""} onChange={(e) => setEditingShow({ ...editingShow, title: e.target.value })} /></div>
              </div>
              <div><Label>Description</Label><Textarea rows={3} value={editingShow.description || ""} onChange={(e) => setEditingShow({ ...editingShow, description: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Author</Label><Input value={editingShow.author || ""} onChange={(e) => setEditingShow({ ...editingShow, author: e.target.value })} /></div>
                <div><Label>Owner Email</Label><Input value={editingShow.owner_email || ""} onChange={(e) => setEditingShow({ ...editingShow, owner_email: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Category</Label><Input value={editingShow.category || ""} onChange={(e) => setEditingShow({ ...editingShow, category: e.target.value })} /></div>
                <div><Label>Subcategory</Label><Input value={editingShow.subcategory || ""} onChange={(e) => setEditingShow({ ...editingShow, subcategory: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Host Voice ID</Label><Input value={editingShow.default_voice_id || ""} onChange={(e) => setEditingShow({ ...editingShow, default_voice_id: e.target.value })} /></div>
                <div><Label>Co-host Voice ID</Label><Input value={editingShow.cohost_voice_id || ""} onChange={(e) => setEditingShow({ ...editingShow, cohost_voice_id: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Intro Audio URL</Label><Input value={editingShow.intro_audio_url || ""} onChange={(e) => setEditingShow({ ...editingShow, intro_audio_url: e.target.value })} /></div>
                <div><Label>Outro Audio URL</Label><Input value={editingShow.outro_audio_url || ""} onChange={(e) => setEditingShow({ ...editingShow, outro_audio_url: e.target.value })} /></div>
              </div>
              <div><Label>Cover URL</Label><Input value={editingShow.cover_url || ""} onChange={(e) => setEditingShow({ ...editingShow, cover_url: e.target.value })} /></div>
              <div className="flex items-center gap-3"><Switch checked={!!editingShow.explicit} onCheckedChange={(v) => setEditingShow({ ...editingShow, explicit: v })} /><Label>Explicit</Label></div>
            </div>
          )}
          <DialogFooter><Button onClick={saveShow}>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* EPISODE DIALOG */}
      <Dialog open={epDialog} onOpenChange={setEpDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editingEp?.id ? "Edit Episode" : "New Episode"}</DialogTitle></DialogHeader>
          {editingEp && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div><Label>Slug *</Label><Input value={editingEp.slug || ""} onChange={(e) => setEditingEp({ ...editingEp, slug: e.target.value })} /></div>
                <div><Label>Episode #</Label><Input type="number" value={editingEp.episode_number ?? ""} onChange={(e) => setEditingEp({ ...editingEp, episode_number: e.target.value ? Number(e.target.value) : null })} /></div>
                <div><Label>Season</Label><Input type="number" value={editingEp.season ?? 1} onChange={(e) => setEditingEp({ ...editingEp, season: Number(e.target.value) })} /></div>
              </div>
              <div><Label>Title *</Label><Input value={editingEp.title || ""} onChange={(e) => setEditingEp({ ...editingEp, title: e.target.value })} /></div>
              <div><Label>Description</Label><Textarea rows={3} value={editingEp.description || ""} onChange={(e) => setEditingEp({ ...editingEp, description: e.target.value })} /></div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Source Type</Label>
                  <Select value={editingEp.source_type || "ai_solo"} onValueChange={(v) => setEditingEp({ ...editingEp, source_type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ai_solo">AI solo (one voice)</SelectItem>
                      <SelectItem value="ai_dialogue">AI dialogue (two voices)</SelectItem>
                      <SelectItem value="upload">Upload finished MP3</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Status</Label>
                  <Select value={editingEp.status || "draft"} onValueChange={(v) => setEditingEp({ ...editingEp, status: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="published">Published</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {editingEp.source_type !== "upload" && (
                <>
                  <div><Label>AI Topic / Brief</Label><Textarea rows={2} value={editingEp.source_input?.topic || ""} onChange={(e) => setEditingEp({ ...editingEp, source_input: { ...(editingEp.source_input || {}), topic: e.target.value } })} placeholder="What's the episode about?" /></div>
                  <div><Label>Source URLs (comma separated)</Label><Input value={editingEp.source_input?.urls || ""} onChange={(e) => setEditingEp({ ...editingEp, source_input: { ...(editingEp.source_input || {}), urls: e.target.value } })} placeholder="https://..., https://..." /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>Target minutes</Label><Input type="number" value={editingEp.source_input?.target_minutes || 8} onChange={(e) => setEditingEp({ ...editingEp, source_input: { ...(editingEp.source_input || {}), target_minutes: Number(e.target.value) } })} /></div>
                    <div><Label>Extra context</Label><Input value={editingEp.source_input?.extra || ""} onChange={(e) => setEditingEp({ ...editingEp, source_input: { ...(editingEp.source_input || {}), extra: e.target.value } })} /></div>
                  </div>
                </>
              )}

              <div><Label>Audio URL</Label><Input value={editingEp.audio_url || ""} onChange={(e) => setEditingEp({ ...editingEp, audio_url: e.target.value })} placeholder="Auto-filled after render/upload" /></div>
              <div><Label>Show Notes (Markdown)</Label><Textarea rows={4} value={editingEp.show_notes_md || ""} onChange={(e) => setEditingEp({ ...editingEp, show_notes_md: e.target.value })} /></div>
            </div>
          )}
          <DialogFooter><Button onClick={saveEpisode}>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}

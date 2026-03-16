import { useState } from "react";
import { Helmet } from "react-helmet-async";
import {
  Plus, Headphones, Wand2, Upload, Trash2, RefreshCw,
  AudioLines, BookOpen, Settings, FileText, Library,
  Play, Pencil,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import Breadcrumbs from "@/components/Breadcrumbs";
import AudiobookCreator from "@/components/audio-library/AudiobookCreator";
import { useAudioCategories, useAudioTracks, useAudioSeries } from "@/hooks/useAudioLibrary";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";

const AudioLibraryAdmin = () => {
  useRequireAdmin();

  const { data: categories } = useAudioCategories();
  const { data: allTracks, refetch: refetchTracks } = useAudioTracks();
  const { data: allSeries, refetch: refetchSeries } = useAudioSeries();
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAddTrack, setShowAddTrack] = useState(false);
  const [showAddSeries, setShowAddSeries] = useState(false);

  // Track form
  const [trackForm, setTrackForm] = useState({
    title: "",
    description: "",
    content_type: "lesson",
    access_tier: "free",
    category_id: "",
    series_id: "",
    text_for_narration: "",
    is_daily_wisdom: false,
    daily_wisdom_date: "",
  });

  // Series form
  const [seriesForm, setSeriesForm] = useState({
    title: "",
    description: "",
    category_id: "",
    access_tier: "free",
  });

  const handleGenerateAudio = async () => {
    if (!trackForm.title || !trackForm.text_for_narration) {
      toast.error("Title and narration text are required");
      return;
    }

    setIsGenerating(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Not authenticated");

      // Create the track record first
      const slug = trackForm.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      const { data: track, error: insertError } = await supabase
        .from("audio_tracks")
        .insert({
          title: trackForm.title,
          slug,
          description: trackForm.description,
          content_type: trackForm.content_type as any,
          access_tier: trackForm.access_tier as any,
          category_id: trackForm.category_id || null,
          series_id: trackForm.series_id || null,
          is_daily_wisdom: trackForm.is_daily_wisdom,
          daily_wisdom_date: trackForm.daily_wisdom_date || null,
          is_published: true,
          transcript: trackForm.text_for_narration,
        })
        .select("id")
        .single();

      if (insertError) throw insertError;

      // Generate audio
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-audio-track`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            text: trackForm.text_for_narration,
            title: trackForm.title,
            track_id: track.id,
          }),
        }
      );

      const result = await res.json();
      if (!res.ok) throw new Error(result.error);

      toast.success(`Audio generated: ${trackForm.title}`);
      setShowAddTrack(false);
      setTrackForm({
        title: "", description: "", content_type: "lesson", access_tier: "free",
        category_id: "", series_id: "", text_for_narration: "", is_daily_wisdom: false, daily_wisdom_date: "",
      });
      refetchTracks();
    } catch (err: any) {
      toast.error(err.message || "Failed to generate audio");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCreateSeries = async () => {
    if (!seriesForm.title) { toast.error("Title required"); return; }

    const slug = seriesForm.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const { error } = await supabase
      .from("audio_series")
      .insert({
        title: seriesForm.title,
        slug,
        description: seriesForm.description,
        category_id: seriesForm.category_id || null,
        access_tier: seriesForm.access_tier as any,
        is_published: true,
      });

    if (error) { toast.error(error.message); return; }
    toast.success("Series created");
    setShowAddSeries(false);
    setSeriesForm({ title: "", description: "", category_id: "", access_tier: "free" });
    refetchSeries();
  };

  const handleDeleteTrack = async (id: string) => {
    if (!confirm("Delete this track?")) return;
    await supabase.from("audio_tracks").delete().eq("id", id);
    toast.success("Track deleted");
    refetchTracks();
  };

  const handleAutoGenerate = async () => {
    // Get recent blog posts without audio
    const { data: posts } = await supabase
      .from("blog_posts")
      .select("id, title")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(5);

    if (!posts || posts.length === 0) {
      toast.info("No new blog posts to convert");
      return;
    }

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { toast.error("Not authenticated"); return; }

    toast.info(`Converting ${posts.length} blog posts to audio...`);

    for (const post of posts) {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/auto-generate-audio`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${session.access_token}`,
            },
            body: JSON.stringify({ blog_post_id: post.id }),
          }
        );
        const result = await res.json();
        if (result.success) {
          toast.success(`Audio created for: ${post.title}`);
        }
      } catch (err) {
        console.error(err);
      }
    }

    refetchTracks();
  };

  return (
    <>
      <Helmet><title>Audio Library Admin | Coach Lyman</title></Helmet>

      <div className="min-h-screen bg-background p-4 md:p-8">
        <Breadcrumbs items={[
          { label: "Admin", href: "/admin" },
          { label: "Audio Library Admin" },
        ]} />

        <div className="flex items-center justify-between mt-6 mb-8">
          <div className="flex items-center gap-3">
            <AudioLines className="w-8 h-8 text-accent" />
            <h1 className="text-2xl font-display font-bold">Audio Library Admin</h1>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleAutoGenerate}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Auto-Generate from Blog
            </Button>
            <Dialog open={showAddSeries} onOpenChange={setShowAddSeries}>
              <DialogTrigger asChild>
                <Button variant="outline"><BookOpen className="w-4 h-4 mr-2" />Add Series</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Create Audio Series</DialogTitle></DialogHeader>
                <div className="space-y-4">
                  <div><Label>Title</Label><Input value={seriesForm.title} onChange={(e) => setSeriesForm({ ...seriesForm, title: e.target.value })} /></div>
                  <div><Label>Description</Label><Textarea value={seriesForm.description} onChange={(e) => setSeriesForm({ ...seriesForm, description: e.target.value })} /></div>
                  <div><Label>Category</Label>
                    <Select value={seriesForm.category_id} onValueChange={(v) => setSeriesForm({ ...seriesForm, category_id: v })}>
                      <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                      <SelectContent>{categories?.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div><Label>Access Tier</Label>
                    <Select value={seriesForm.access_tier} onValueChange={(v) => setSeriesForm({ ...seriesForm, access_tier: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="free">Free</SelectItem>
                        <SelectItem value="standard">Standard</SelectItem>
                        <SelectItem value="premium">Premium</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={handleCreateSeries} className="w-full">Create Series</Button>
                </div>
              </DialogContent>
            </Dialog>
            <Dialog open={showAddTrack} onOpenChange={setShowAddTrack}>
              <DialogTrigger asChild>
                <Button className="bg-accent text-accent-foreground"><Plus className="w-4 h-4 mr-2" />Add Track</Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader><DialogTitle>Create Audio Track</DialogTitle></DialogHeader>
                <div className="space-y-4">
                  <div><Label>Title</Label><Input value={trackForm.title} onChange={(e) => setTrackForm({ ...trackForm, title: e.target.value })} /></div>
                  <div><Label>Description</Label><Textarea value={trackForm.description} onChange={(e) => setTrackForm({ ...trackForm, description: e.target.value })} rows={2} /></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><Label>Content Type</Label>
                      <Select value={trackForm.content_type} onValueChange={(v) => setTrackForm({ ...trackForm, content_type: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="audiobook_chapter">Audiobook Chapter</SelectItem>
                          <SelectItem value="podcast">Podcast Episode</SelectItem>
                          <SelectItem value="daily_wisdom">Daily Wisdom</SelectItem>
                          <SelectItem value="lesson">Leadership Lesson</SelectItem>
                          <SelectItem value="devotional">Devotional Reading</SelectItem>
                          <SelectItem value="compliance">Compliance Training</SelectItem>
                          <SelectItem value="course_module">Course Module</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div><Label>Access Tier</Label>
                      <Select value={trackForm.access_tier} onValueChange={(v) => setTrackForm({ ...trackForm, access_tier: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="free">Free</SelectItem>
                          <SelectItem value="standard">Standard</SelectItem>
                          <SelectItem value="premium">Premium</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><Label>Category</Label>
                      <Select value={trackForm.category_id} onValueChange={(v) => setTrackForm({ ...trackForm, category_id: v })}>
                        <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                        <SelectContent>{categories?.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div><Label>Series (optional)</Label>
                      <Select value={trackForm.series_id} onValueChange={(v) => setTrackForm({ ...trackForm, series_id: v })}>
                        <SelectTrigger><SelectValue placeholder="None" /></SelectTrigger>
                        <SelectContent>{allSeries?.map((s) => <SelectItem key={s.id} value={s.id}>{s.title}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Switch checked={trackForm.is_daily_wisdom} onCheckedChange={(v) => setTrackForm({ ...trackForm, is_daily_wisdom: v })} />
                      <Label>Daily Wisdom</Label>
                    </div>
                    {trackForm.is_daily_wisdom && (
                      <Input type="date" value={trackForm.daily_wisdom_date} onChange={(e) => setTrackForm({ ...trackForm, daily_wisdom_date: e.target.value })} className="w-44" />
                    )}
                  </div>
                  <div>
                    <Label>Narration Text (will be converted to audio using Dr. Lyman's voice)</Label>
                    <Textarea
                      value={trackForm.text_for_narration}
                      onChange={(e) => setTrackForm({ ...trackForm, text_for_narration: e.target.value })}
                      rows={8}
                      placeholder="Paste or type the text to be narrated..."
                    />
                    <p className="text-xs text-muted-foreground mt-1">{trackForm.text_for_narration.length} / 5,000 characters</p>
                  </div>
                  <Button onClick={handleGenerateAudio} disabled={isGenerating} className="w-full bg-accent text-accent-foreground">
                    {isGenerating ? (
                      <><RefreshCw className="w-4 h-4 mr-2 animate-spin" />Generating Audio...</>
                    ) : (
                      <><Wand2 className="w-4 h-4 mr-2" />Generate Audio & Create Track</>
                    )}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <Tabs defaultValue="tracks" className="space-y-6">
          <TabsList>
            <TabsTrigger value="tracks">Tracks</TabsTrigger>
            <TabsTrigger value="audiobooks">
              <Library className="w-3.5 h-3.5 mr-1.5" />
              Create Audiobook
            </TabsTrigger>
          </TabsList>

          <TabsContent value="tracks">
            <div className="grid grid-cols-3 gap-4 mb-8">
              <Card>
                <CardContent className="p-4 flex items-center gap-3">
                  <AudioLines className="w-8 h-8 text-accent" />
                  <div>
                    <p className="text-2xl font-bold">{allTracks?.length || 0}</p>
                    <p className="text-sm text-muted-foreground">Total Tracks</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 flex items-center gap-3">
                  <BookOpen className="w-8 h-8 text-accent" />
                  <div>
                    <p className="text-2xl font-bold">{allSeries?.length || 0}</p>
                    <p className="text-sm text-muted-foreground">Series</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 flex items-center gap-3">
                  <Headphones className="w-8 h-8 text-accent" />
                  <div>
                    <p className="text-2xl font-bold">{categories?.length || 0}</p>
                    <p className="text-sm text-muted-foreground">Categories</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Tracks list */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Audio Tracks</CardTitle>
              </CardHeader>
              <CardContent>
                {(!allTracks || allTracks.length === 0) ? (
                  <p className="text-muted-foreground text-center py-8">No tracks yet. Click "Add Track" to create your first audio.</p>
                ) : (
                  <div className="space-y-2">
                    {allTracks.map((track) => (
                      <div key={track.id} className="flex items-center gap-4 p-3 rounded-lg border border-border hover:bg-muted/30">
                        <div className="w-8 h-8 rounded bg-accent/10 flex items-center justify-center shrink-0">
                          <Headphones className="w-4 h-4 text-accent" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-sm truncate">{track.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {track.content_type.replace("_", " ")} · {track.access_tier} · {track.play_count} plays
                          </p>
                        </div>
                        <Badge variant="outline" className="text-xs capitalize">{track.access_tier}</Badge>
                        <Badge variant={track.is_published ? "default" : "secondary"} className="text-xs">
                          {track.is_published ? "Published" : "Draft"}
                        </Badge>
                        {track.audio_url && (
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => {
                            const audio = new Audio(track.audio_url!);
                            audio.play();
                          }}>
                            <Play className="w-4 h-4" />
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => {
                          setTrackForm({
                            title: track.title,
                            description: track.description || "",
                            content_type: track.content_type || "lesson",
                            access_tier: track.access_tier || "free",
                            category_id: track.category_id || "",
                            series_id: track.series_id || "",
                            text_for_narration: track.transcript || "",
                            is_daily_wisdom: track.is_daily_wisdom || false,
                            daily_wisdom_date: track.daily_wisdom_date || "",
                          });
                          setShowAddTrack(true);
                        }}>
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDeleteTrack(track.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="audiobooks">
            <AudiobookCreator
              categories={categories || []}
              onComplete={() => {
                refetchTracks();
                refetchSeries();
              }}
            />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
};

export default AudioLibraryAdmin;

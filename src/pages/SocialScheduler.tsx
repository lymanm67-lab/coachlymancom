import { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Plus, Send, Trash2, Calendar as CalIcon, List, AlertCircle, CheckCircle2, Clock, ExternalLink } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

type Connection = {
  id: string;
  platform: string;
  platform_username: string | null;
  page_id: string | null;
  is_active: boolean;
  metadata_json: Record<string, unknown> | null;
};

type Post = {
  id: string;
  connection_id: string | null;
  platform: string;
  content: string;
  media_urls: string[] | null;
  status: string;
  scheduled_for: string | null;
  published_at: string | null;
  platform_post_id: string | null;
  error_message: string | null;
};

const PLATFORM_META: Record<string, { label: string; supported: boolean; note?: string }> = {
  facebook: { label: "Facebook Page", supported: true },
  instagram: { label: "Instagram", supported: true, note: "Image required" },
  linkedin: { label: "LinkedIn", supported: true },
  twitter: { label: "X / Twitter", supported: false, note: "Coming soon" },
  tiktok: { label: "TikTok", supported: false, note: "Coming soon" },
  youtube_short: { label: "YouTube Short", supported: false, note: "Coming soon" },
  threads: { label: "Threads", supported: false, note: "Coming soon" },
};

function fmtLocalInputValue(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const SocialScheduler = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const [loading, setLoading] = useState(true);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Post | null>(null);

  // form
  const defaultWhen = useMemo(() => {
    const d = new Date(Date.now() + 30 * 60 * 1000);
    d.setSeconds(0, 0);
    return fmtLocalInputValue(d);
  }, []);
  const [content, setContent] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [whenLocal, setWhenLocal] = useState(defaultWhen);
  const [pickedConnIds, setPickedConnIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    const [{ data: c }, { data: p }] = await Promise.all([
      supabase.from("social_connections").select("id,platform,platform_username,page_id,is_active,metadata_json").eq("is_active", true).order("platform"),
      supabase.from("social_posts").select("id,connection_id,platform,content,media_urls,status,scheduled_for,published_at,platform_post_id,error_message").order("scheduled_for", { ascending: false, nullsFirst: false }).limit(200),
    ]);
    setConnections((c ?? []) as Connection[]);
    setPosts((p ?? []) as Post[]);
    setLoading(false);
  };

  useEffect(() => { if (isAdmin) loadAll(); }, [isAdmin]);

  // Pick up prefill handoff from Viral Lab
  useEffect(() => {
    if (!isAdmin) return;
    const raw = sessionStorage.getItem("scheduler_prefill");
    if (!raw) return;
    try {
      const { content: c, platform: pf } = JSON.parse(raw);
      if (c) setContent(c);
      sessionStorage.removeItem("scheduler_prefill");
      // Auto-pick first matching connection if available
      setTimeout(() => {
        if (pf) {
          const match = connections.find(x => x.platform === pf);
          if (match) setPickedConnIds([match.id]);
        }
        setOpen(true);
      }, 300);
    } catch { /* ignore */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, connections.length]);

  if (checking || !isAdmin) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  const resetForm = () => {
    setEditing(null);
    setContent("");
    setMediaUrl("");
    setPickedConnIds([]);
    setWhenLocal(defaultWhen);
  };

  const openNew = () => { resetForm(); setOpen(true); };
  const openEdit = (p: Post) => {
    setEditing(p);
    setContent(p.content);
    setMediaUrl(p.media_urls?.[0] ?? "");
    setPickedConnIds(p.connection_id ? [p.connection_id] : []);
    setWhenLocal(p.scheduled_for ? fmtLocalInputValue(new Date(p.scheduled_for)) : defaultWhen);
    setOpen(true);
  };

  const save = async (asDraft = false) => {
    if (!content.trim()) return toast({ title: "Add some content", variant: "destructive" });
    if (!asDraft && pickedConnIds.length === 0) return toast({ title: "Pick at least one account", variant: "destructive" });
    const scheduledFor = new Date(whenLocal);
    if (!asDraft && scheduledFor.getTime() < Date.now() - 60_000) {
      return toast({ title: "Pick a future time", variant: "destructive" });
    }
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("not authed");

      if (editing) {
        // Update single existing row
        const conn = connections.find(c => c.id === pickedConnIds[0]);
        const { error } = await supabase.from("social_posts").update({
          content,
          media_urls: mediaUrl ? [mediaUrl] : [],
          connection_id: pickedConnIds[0] ?? null,
          platform: conn?.platform ?? editing.platform,
          scheduled_for: asDraft ? null : scheduledFor.toISOString(),
          status: asDraft ? "draft" : "scheduled",
          error_message: null,
        }).eq("id", editing.id);
        if (error) throw error;
      } else {
        // Fan out: one row per selected connection
        const rows = pickedConnIds.map(cid => {
          const conn = connections.find(c => c.id === cid);
          return {
            user_id: user.id,
            connection_id: cid,
            platform: conn?.platform ?? "unknown",
            content,
            media_urls: mediaUrl ? [mediaUrl] : [],
            scheduled_for: asDraft ? null : scheduledFor.toISOString(),
            status: asDraft ? "draft" : "scheduled",
          };
        });
        const { error } = await supabase.from("social_posts").insert(rows);
        if (error) throw error;
      }
      toast({ title: editing ? "Post updated" : asDraft ? "Saved as draft" : "Scheduled" });
      setOpen(false);
      resetForm();
      await loadAll();
    } catch (e) {
      toast({ title: "Save failed", description: e instanceof Error ? e.message : "Unknown", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const cancelPost = async (id: string) => {
    if (!confirm("Cancel this scheduled post?")) return;
    await supabase.from("social_posts").update({ status: "draft", scheduled_for: null }).eq("id", id);
    toast({ title: "Moved to drafts" });
    loadAll();
  };

  const deletePost = async (id: string) => {
    if (!confirm("Delete this post?")) return;
    await supabase.from("social_posts").delete().eq("id", id);
    toast({ title: "Deleted" });
    loadAll();
  };

  const postNow = async (id: string) => {
    if (!confirm("Publish this post now?")) return;
    // Mark scheduled with now() so the worker (or our manual call) picks it up
    await supabase.from("social_posts").update({ status: "scheduled", scheduled_for: new Date().toISOString() }).eq("id", id);
    const { data, error } = await supabase.functions.invoke("social-scheduler-tick", { body: { post_id: id } });
    if (error) return toast({ title: "Publish failed", description: error.message, variant: "destructive" });
    const ok = (data?.results?.[0]?.ok) === true;
    toast({ title: ok ? "Published" : "Publish failed", description: ok ? undefined : data?.results?.[0]?.error });
    loadAll();
  };

  const groupedByDay = useMemo(() => {
    const map = new Map<string, Post[]>();
    for (const p of posts) {
      const d = p.scheduled_for ?? p.published_at;
      if (!d) continue;
      const key = new Date(d).toDateString();
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(p);
    }
    return Array.from(map.entries()).sort((a, b) => +new Date(b[0]) - +new Date(a[0]));
  }, [posts]);

  const drafts = posts.filter(p => p.status === "draft");
  const scheduled = posts.filter(p => p.status === "scheduled");
  const sent = posts.filter(p => p.status === "published");
  const failed = posts.filter(p => p.status === "failed");

  const StatusPill = ({ s }: { s: string }) => {
    const map: Record<string, { c: string; icon: React.ReactNode; label: string }> = {
      draft: { c: "bg-muted text-muted-foreground", icon: <Clock className="w-3 h-3" />, label: "Draft" },
      scheduled: { c: "bg-blue-500/15 text-blue-600 dark:text-blue-400", icon: <Clock className="w-3 h-3" />, label: "Scheduled" },
      publishing: { c: "bg-amber-500/15 text-amber-600", icon: <Loader2 className="w-3 h-3 animate-spin" />, label: "Publishing" },
      published: { c: "bg-green-500/15 text-green-600", icon: <CheckCircle2 className="w-3 h-3" />, label: "Published" },
      failed: { c: "bg-red-500/15 text-red-600", icon: <AlertCircle className="w-3 h-3" />, label: "Failed" },
    };
    const m = map[s] ?? map.draft;
    return <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${m.c}`}>{m.icon}{m.label}</span>;
  };

  const PostRow = ({ p }: { p: Post }) => {
    const conn = connections.find(c => c.id === p.connection_id);
    const meta = PLATFORM_META[p.platform];
    const platformUrl = p.platform_post_id && p.platform === "linkedin"
      ? `https://www.linkedin.com/feed/update/${p.platform_post_id}`
      : p.platform_post_id && p.platform === "facebook"
        ? `https://facebook.com/${p.platform_post_id}`
        : null;
    return (
      <Card className="p-4 mb-3">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline">{meta?.label ?? p.platform}</Badge>
            {conn?.platform_username && <span className="text-xs text-muted-foreground">@{conn.platform_username}</span>}
            <StatusPill s={p.status} />
            {p.scheduled_for && <span className="text-xs text-muted-foreground">{new Date(p.scheduled_for).toLocaleString()}</span>}
          </div>
          <div className="flex gap-1 flex-shrink-0">
            {platformUrl && <Button size="sm" variant="ghost" asChild><a href={platformUrl} target="_blank" rel="noreferrer"><ExternalLink className="w-3.5 h-3.5" /></a></Button>}
            {(p.status === "draft" || p.status === "scheduled" || p.status === "failed") && (
              <Button size="sm" variant="ghost" onClick={() => openEdit(p)}>Edit</Button>
            )}
            {(p.status === "draft" || p.status === "scheduled") && (
              <Button size="sm" variant="ghost" onClick={() => postNow(p.id)}><Send className="w-3.5 h-3.5" /></Button>
            )}
            {p.status === "scheduled" && (
              <Button size="sm" variant="ghost" onClick={() => cancelPost(p.id)}>Cancel</Button>
            )}
            <Button size="sm" variant="ghost" onClick={() => deletePost(p.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
          </div>
        </div>
        <p className="text-sm whitespace-pre-wrap">{p.content}</p>
        {p.media_urls?.[0] && (
          <img src={p.media_urls[0]} alt="" className="mt-2 rounded max-h-40 object-cover" />
        )}
        {p.error_message && (
          <p className="text-xs text-red-600 mt-2"><AlertCircle className="w-3 h-3 inline mr-1" />{p.error_message}</p>
        )}
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <Helmet>
        <title>Social Scheduler | Coach Lyman</title>
        <meta name="description" content="Schedule posts to Facebook, Instagram, and LinkedIn from one calendar." />
      </Helmet>

      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <CalIcon className="w-7 h-7 text-primary" />
            <div>
              <h1 className="font-heading text-2xl md:text-3xl font-bold">Social Scheduler</h1>
              <p className="text-sm text-muted-foreground">Schedule posts across Facebook, Instagram, and LinkedIn.</p>
            </div>
          </div>
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
            <DialogTrigger asChild><Button onClick={openNew}><Plus className="w-4 h-4 mr-1" /> New Post</Button></DialogTrigger>
            <DialogContent className="max-w-xl">
              <DialogHeader><DialogTitle>{editing ? "Edit Post" : "Schedule Post"}</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-semibold mb-1.5 block">Accounts</Label>
                  {connections.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No accounts connected. Connect Facebook, Instagram, or LinkedIn from Integrations.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {connections.map(c => {
                        const meta = PLATFORM_META[c.platform];
                        const picked = pickedConnIds.includes(c.id);
                        return (
                          <Badge
                            key={c.id}
                            variant={picked ? "default" : "outline"}
                            className="cursor-pointer px-3 py-1.5"
                            onClick={() => setPickedConnIds(s => s.includes(c.id) ? s.filter(x => x !== c.id) : (editing ? [c.id] : [...s, c.id]))}
                          >
                            {meta?.label ?? c.platform}{c.platform_username ? ` · @${c.platform_username}` : ""}
                          </Badge>
                        );
                      })}
                    </div>
                  )}
                  {editing && <p className="text-xs text-muted-foreground mt-1">Editing one post — pick a single account.</p>}
                </div>
                <div>
                  <Label className="text-sm font-semibold mb-1.5 block">Content</Label>
                  <Textarea value={content} onChange={e => setContent(e.target.value)} rows={6} placeholder="What do you want to post?" />
                  <div className="text-xs text-muted-foreground mt-1">{content.length} chars</div>
                </div>
                <div>
                  <Label className="text-sm font-semibold mb-1.5 block">Image URL (optional, required for Instagram)</Label>
                  <Input value={mediaUrl} onChange={e => setMediaUrl(e.target.value)} placeholder="https://..." />
                </div>
                <div>
                  <Label className="text-sm font-semibold mb-1.5 block">Schedule for</Label>
                  <Input type="datetime-local" value={whenLocal} onChange={e => setWhenLocal(e.target.value)} />
                </div>
              </div>
              <DialogFooter className="gap-2 flex-col sm:flex-row">
                <Button variant="outline" onClick={() => save(true)} disabled={saving}>Save Draft</Button>
                <Button onClick={() => save(false)} disabled={saving}>
                  {saving ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <CalIcon className="w-4 h-4 mr-1" />}
                  {editing ? "Update" : "Schedule"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Coming soon platforms note */}
        <Card className="p-3 mb-4 bg-muted/30">
          <p className="text-xs text-muted-foreground">
            <strong>Coming soon:</strong>{" "}
            {Object.entries(PLATFORM_META).filter(([, m]) => !m.supported).map(([, m]) => m.label).join(", ")}.
            For now use the Content Studio copy-to-clipboard flow for those platforms.
          </p>
        </Card>

        <Tabs defaultValue="upcoming">
          <TabsList>
            <TabsTrigger value="upcoming"><Clock className="w-4 h-4 mr-1" /> Upcoming ({scheduled.length})</TabsTrigger>
            <TabsTrigger value="drafts">Drafts ({drafts.length})</TabsTrigger>
            <TabsTrigger value="sent"><CheckCircle2 className="w-4 h-4 mr-1" /> Sent ({sent.length})</TabsTrigger>
            <TabsTrigger value="failed"><AlertCircle className="w-4 h-4 mr-1" /> Failed ({failed.length})</TabsTrigger>
            <TabsTrigger value="all"><List className="w-4 h-4 mr-1" /> All</TabsTrigger>
          </TabsList>
          <TabsContent value="upcoming" className="mt-4">
            {loading ? <Loader2 className="w-6 h-6 animate-spin mx-auto" /> :
              scheduled.length === 0 ? <p className="text-sm text-muted-foreground py-8 text-center">Nothing scheduled. Click "New Post" to start.</p> :
              scheduled.sort((a, b) => +new Date(a.scheduled_for!) - +new Date(b.scheduled_for!)).map(p => <PostRow key={p.id} p={p} />)}
          </TabsContent>
          <TabsContent value="drafts" className="mt-4">
            {drafts.length === 0 ? <p className="text-sm text-muted-foreground py-8 text-center">No drafts.</p> : drafts.map(p => <PostRow key={p.id} p={p} />)}
          </TabsContent>
          <TabsContent value="sent" className="mt-4">
            {sent.length === 0 ? <p className="text-sm text-muted-foreground py-8 text-center">Nothing published yet.</p> : sent.map(p => <PostRow key={p.id} p={p} />)}
          </TabsContent>
          <TabsContent value="failed" className="mt-4">
            {failed.length === 0 ? <p className="text-sm text-muted-foreground py-8 text-center">No failures.</p> : failed.map(p => <PostRow key={p.id} p={p} />)}
          </TabsContent>
          <TabsContent value="all" className="mt-4">
            {groupedByDay.length === 0 ? <p className="text-sm text-muted-foreground py-8 text-center">No posts yet.</p> :
              groupedByDay.map(([day, list]) => (
                <div key={day} className="mb-6">
                  <h3 className="font-heading font-bold text-sm text-muted-foreground mb-2">{day}</h3>
                  {list.map(p => <PostRow key={p.id} p={p} />)}
                </div>
              ))}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default SocialScheduler;

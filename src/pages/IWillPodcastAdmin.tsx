import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Sparkles, Mail, Pencil, Trash2, ExternalLink, Rss, Copy, Settings, Search, ListChecks, ChevronDown, ChevronUp, CalendarCheck } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import PodcastRemindersTab from "@/components/admin/PodcastRemindersTab";


const CHECKLIST_TEMPLATE: { key: string; phase: string; label: string }[] = [
  { phase: "Pre-show", key: "research_done", label: "Run guest research (website + AI)" },
  { phase: "Pre-show", key: "approval_sent", label: "Send approval email" },
  { phase: "Pre-show", key: "studio_link_sent", label: "Send Riverside studio link" },
  { phase: "Pre-show", key: "calendar_invite", label: "Send calendar invite (Tue 5 AM ET preferred)" },
  { phase: "Pre-show", key: "headshot_received", label: "Receive guest headshot and bio" },
  { phase: "Week of", key: "reminder_24h", label: "Send 24h reminder email" },
  { phase: "Week of", key: "questions_finalized", label: "Finalize 8 interview questions" },
  { phase: "Week of", key: "tech_check", label: "Test mic, camera, lighting, Riverside" },
  { phase: "Recording", key: "intro_recorded", label: "Record intro and outro" },
  { phase: "Recording", key: "transformation_story", label: "Capture I CANT to I WILL transformation story" },
  { phase: "Recording", key: "cta_recorded", label: "Capture guest CTA (offer/site/handle)" },
  { phase: "Post", key: "audio_uploaded", label: "Upload audio + video to episode" },
  { phase: "Post", key: "transcript_added", label: "Add transcript" },
  { phase: "Post", key: "show_notes_generated", label: "Generate show notes + chapters" },
  { phase: "Post", key: "thumbnail_created", label: "Create episode cover/thumbnail" },
  { phase: "Post", key: "scheduled_published", label: "Schedule episode (Tue 5 AM ET)" },
  { phase: "Post", key: "guest_notified", label: "Email guest the live links + share assets" },
  { phase: "Post", key: "promo_posted", label: "Post promo clips on social + Mastodon" },
];
import { Switch } from "@/components/ui/switch";

const RSS_URL = "https://vbslhjddwpnditniodwh.supabase.co/functions/v1/podcast-rss";

const EMPTY_EP = {
  slug: "", episode_number: null as number | null, title: "", description: "",
  guest_name: "", guest_bio: "", guest_company: "", guest_headshot_url: "",
  recorded_at: "", published_at: "", status: "draft",
  audio_url: "", video_url: "", duration_seconds: null as number | null,
  show_notes_md: "", transcript: "",
  spotify_embed_url: "", apple_embed_url: "", youtube_embed_url: "",
  cover_image_url: "", seo_title: "", seo_description: "",
};

export default function IWillPodcastAdmin() {
  useRequireAdmin();
  const { toast } = useToast();
  const [apps, setApps] = useState<any[]>([]);
  const [eps, setEps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any | null>(null);
  const [open, setOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [researchingId, setResearchingId] = useState<string | null>(null);
  const [expandedApp, setExpandedApp] = useState<string | null>(null);
  const [checklists, setChecklists] = useState<Record<string, any[]>>({});
  const [settings, setSettings] = useState<any>(null);
  const [savingSettings, setSavingSettings] = useState(false);

  const refresh = async () => {
    setLoading(true);
    const [a, e, s] = await Promise.all([
      (supabase as any).from("iwill_guest_applications").select("*").order("created_at", { ascending: false }),
      (supabase as any).from("iwill_episodes").select("*").order("created_at", { ascending: false }),
      (supabase as any).from("podcast_settings").select("*").eq("id", 1).maybeSingle(),
    ]);
    setApps(a.data ?? []);
    setEps(e.data ?? []);
    setSettings(s.data ?? null);
    setLoading(false);
  };
  useEffect(() => { refresh(); }, []);

  const saveSettings = async () => {
    if (!settings) return;
    setSavingSettings(true);
    const { id, updated_at, ...patch } = settings;
    const { error } = await (supabase as any).from("podcast_settings").update(patch).eq("id", 1);
    setSavingSettings(false);
    if (error) toast({ title: "Save failed", description: error.message, variant: "destructive" });
    else toast({ title: "Podcast settings saved", description: "RSS feed updated. Apple/Spotify will pick up changes on next poll." });
  };

  const copyRss = () => {
    navigator.clipboard.writeText(RSS_URL);
    toast({ title: "RSS URL copied" });
  };

  const updateAppStatus = async (id: string, status: string, studio_url?: string) => {
    const patch: any = { status };
    if (studio_url !== undefined) patch.riverside_studio_url = studio_url;
    const { error } = await (supabase as any).from("iwill_guest_applications").update(patch).eq("id", id);
    if (error) toast({ title: "Update failed", description: error.message, variant: "destructive" });
    else refresh();
  };

  const sendLetter = async (app: any, kind: "received" | "approved" | "declined" | "scheduled" | "reminder", decline_reason?: string) => {
    if ((kind === "scheduled" || kind === "reminder") && !app.riverside_studio_url && !settings?.default_riverside_studio_url) {
      toast({ title: "Paste Riverside studio URL first (or set a default in Settings)", variant: "destructive" });
      return;
    }
    const { error } = await supabase.functions.invoke("podcast-notify-guest", {
      body: { application_id: app.id, kind, decline_reason },
    });
    if (error) {
      toast({ title: "Email failed", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: `${kind.charAt(0).toUpperCase() + kind.slice(1)} email sent`, description: `Sent to ${app.email}` });
    refresh();
  };

  const notifyGuest = (app: any) => sendLetter(app, "scheduled");

  const sendDecline = async (app: any) => {
    const reason = window.prompt("Optional decline reason (added to the email, or leave blank):") || "";
    await sendLetter(app, "declined", reason.trim() || undefined);
  };

  const saveEpisode = async () => {
    if (!editing) return;
    const payload = { ...editing };
    Object.keys(payload).forEach((k) => { if (payload[k] === "") payload[k] = null; });
    if (!payload.slug || !payload.title) {
      toast({ title: "Slug and title required", variant: "destructive" });
      return;
    }
    const { error } = editing.id
      ? await (supabase as any).from("iwill_episodes").update(payload).eq("id", editing.id)
      : await (supabase as any).from("iwill_episodes").insert(payload);
    if (error) { toast({ title: "Save failed", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Episode saved" });
    setOpen(false);
    setEditing(null);
    refresh();
  };

  const deleteEpisode = async (id: string) => {
    if (!confirm("Delete this episode?")) return;
    const { error } = await (supabase as any).from("iwill_episodes").delete().eq("id", id);
    if (error) toast({ title: "Delete failed", description: error.message, variant: "destructive" });
    else refresh();
  };

  const generateNotes = async () => {
    if (!editing?.transcript && !editing?.description) {
      toast({ title: "Add a transcript or description first", variant: "destructive" });
      return;
    }
    setGenerating(true);
    const { data, error } = await supabase.functions.invoke("podcast-generate-notes", {
      body: { transcript: editing.transcript, title: editing.title, guest: editing.guest_name, description: editing.description },
    });
    setGenerating(false);
    if (error) { toast({ title: "Generation failed", description: error.message, variant: "destructive" }); return; }
    setEditing({
      ...editing,
      show_notes_md: data.show_notes_md ?? editing.show_notes_md,
      chapters: data.chapters ?? editing.chapters,
      seo_title: data.seo_title ?? editing.seo_title,
      seo_description: data.seo_description ?? editing.seo_description,
    });
    toast({ title: "Notes generated" });
  };

  const researchGuest = async (app: any) => {
    if (!confirm(`Run AI research on ${app.name}? This uses 1 AI credit (cached for 24h).`)) return;
    setResearchingId(app.id);
    const { data, error } = await supabase.functions.invoke("podcast-research-guest", {
      body: { application_id: app.id },
    });
    setResearchingId(null);
    if (error) { toast({ title: "Research failed", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Research ready", description: `${data?.suggested_questions?.length || 0} questions generated.` });
    setExpandedApp(app.id);
    refresh();
  };

  const loadChecklist = async (appId: string) => {
    const { data } = await (supabase as any).from("iwill_episode_checklist").select("*").eq("application_id", appId);
    const byKey = new Map((data || []).map((r: any) => [r.item_key, r]));
    const merged = CHECKLIST_TEMPLATE.map((t) => ({
      ...t,
      done: (byKey.get(t.key) as any)?.done ?? false,
      id: (byKey.get(t.key) as any)?.id,
    }));
    setChecklists((c) => ({ ...c, [appId]: merged }));
  };

  const toggleChecklistItem = async (appId: string, item: any, done: boolean) => {
    setChecklists((c) => ({
      ...c,
      [appId]: (c[appId] || []).map((i) => i.key === item.key ? { ...i, done } : i),
    }));
    await (supabase as any).from("iwill_episode_checklist").upsert({
      application_id: appId,
      item_key: item.key,
      phase: item.phase,
      done,
      done_at: done ? new Date().toISOString() : null,
    }, { onConflict: "application_id,item_key" });
  };

  const toggleExpand = (appId: string) => {
    if (expandedApp === appId) { setExpandedApp(null); return; }
    setExpandedApp(appId);
    if (!checklists[appId]) loadChecklist(appId);
  };


  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-heading text-3xl font-black">From I CANT to I WILL Podcast</h1>
          <p className="text-muted-foreground">Manage guest applications and episodes.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/podcast/i-cant-to-i-will" target="_blank">
            <Button variant="outline"><ExternalLink className="w-4 h-4 mr-1" /> View site</Button>
          </Link>
          <Button variant="outline" onClick={async () => {
            if (!window.confirm("Send launch invitations to Plinny (Aug 6), Keith (Aug 13), and Jamie (Aug 20)? CC: partner@coachlyman.com")) return;
            const { data, error } = await supabase.functions.invoke("send-iwill-guest-invites", { body: {} });
            if (error) { toast({ title: "Send failed", description: error.message, variant: "destructive" }); return; }
            const results = (data as any)?.results || [];
            const ok = results.filter((r: any) => r.ok).length;
            toast({ title: `Sent ${ok}/${results.length} launch invites`, description: results.map((r: any) => `${r.email}: ${r.ok ? "✓" : r.error}`).join(" · ") });
          }}>
            <Mail className="w-4 h-4 mr-1" /> Send Launch Invites
          </Button>
          <Button onClick={() => { setEditing({ ...EMPTY_EP }); setOpen(true); }}>
            <Plus className="w-4 h-4 mr-1" /> New Episode
          </Button>
        </div>
      </div>

      <Tabs defaultValue="applications">
        <TabsList className="flex-wrap h-auto gap-y-1">
          <TabsTrigger value="applications">Applications ({apps.filter(a => a.status === "pending").length})</TabsTrigger>
          <TabsTrigger value="episodes">Episodes ({eps.length})</TabsTrigger>
          <TabsTrigger value="reminders"><CalendarCheck className="w-3 h-3 mr-1" />Calendar & Reminders</TabsTrigger>
          <TabsTrigger value="letters"><Mail className="w-3 h-3 mr-1" />Letters</TabsTrigger>
          <TabsTrigger value="distribution"><Rss className="w-3 h-3 mr-1" />Distribution</TabsTrigger>
          <TabsTrigger value="settings"><Settings className="w-3 h-3 mr-1" />Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="reminders" className="mt-4">
          <PodcastRemindersTab />
        </TabsContent>

        <TabsContent value="letters" className="mt-4">
          <LettersTab apps={apps} />
        </TabsContent>


        <TabsContent value="distribution" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle>RSS Feed</CardTitle>
              <CardDescription>Submit this URL to Apple Podcasts, Spotify, and any other directory. They re-poll automatically.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input readOnly value={RSS_URL} className="font-mono text-xs" />
                <Button onClick={copyRss} variant="outline"><Copy className="w-4 h-4 mr-1" />Copy</Button>
                <a href={RSS_URL} target="_blank" rel="noopener"><Button variant="outline"><ExternalLink className="w-4 h-4 mr-1" />Open</Button></a>
              </div>
              <div className="grid md:grid-cols-2 gap-3 pt-2">
                <a href="https://podcastsconnect.apple.com" target="_blank" rel="noopener" className="block">
                  <Card className="hover:border-primary transition-colors h-full">
                    <CardContent className="p-4">
                      <h4 className="font-bold mb-1">1. Apple Podcasts Connect</h4>
                      <p className="text-xs text-muted-foreground mb-2">Sign in with Apple ID → "+" → New Show → Add via RSS → paste URL above. Approval: 1 to 5 days.</p>
                      <Badge variant="secondary">Submit →</Badge>
                    </CardContent>
                  </Card>
                </a>
                <a href="https://podcasters.spotify.com" target="_blank" rel="noopener" className="block">
                  <Card className="hover:border-primary transition-colors h-full">
                    <CardContent className="p-4">
                      <h4 className="font-bold mb-1">2. Spotify for Podcasters</h4>
                      <p className="text-xs text-muted-foreground mb-2">Sign up → Add your podcast → paste RSS URL. Approval: usually a few hours.</p>
                      <Badge variant="secondary">Submit →</Badge>
                    </CardContent>
                  </Card>
                </a>
              </div>
              <div className="bg-muted rounded-md p-4 text-sm space-y-2">
                <p className="font-semibold">Before submitting, confirm:</p>
                <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                  <li>At least 1 episode with status "published" and a real MP3 audio URL ({eps.filter(e => e.status === "published" && e.audio_url).length} ready)</li>
                  <li>Cover art is square and at least 1400x1400 px</li>
                  <li>Owner email below is valid and monitored (Apple sends verification)</li>
                </ul>
              </div>
              {settings && (
                <p className="text-xs text-muted-foreground">After Apple/Spotify approve, paste your show URLs in the Settings tab so the "Listen on" buttons work.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4 mt-4">
          {!settings ? <p>Loading...</p> : (
            <Card>
              <CardHeader>
                <CardTitle>Podcast Settings</CardTitle>
                <CardDescription>Powers the RSS feed and "Listen on" buttons. No code changes needed.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div><Label>Title</Label><Input value={settings.title || ""} onChange={(e) => setSettings({ ...settings, title: e.target.value })} /></div>
                <div><Label>Description / summary</Label><Textarea rows={3} value={settings.description || ""} onChange={(e) => setSettings({ ...settings, description: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Author</Label><Input value={settings.author || ""} onChange={(e) => setSettings({ ...settings, author: e.target.value })} /></div>
                  <div><Label>Copyright</Label><Input value={settings.copyright || ""} onChange={(e) => setSettings({ ...settings, copyright: e.target.value })} /></div>
                  <div><Label>Owner name</Label><Input value={settings.owner_name || ""} onChange={(e) => setSettings({ ...settings, owner_name: e.target.value })} /></div>
                  <div><Label>Owner email (Apple verification)</Label><Input type="email" value={settings.owner_email || ""} onChange={(e) => setSettings({ ...settings, owner_email: e.target.value })} /></div>
                  <div><Label>Language</Label><Input value={settings.language || "en-us"} onChange={(e) => setSettings({ ...settings, language: e.target.value })} /></div>
                  <div className="flex items-end gap-2">
                    <div className="flex-1"><Label>Explicit content</Label><p className="text-xs text-muted-foreground">Mark true if any episode has explicit language.</p></div>
                    <Switch checked={!!settings.explicit} onCheckedChange={(v) => setSettings({ ...settings, explicit: v })} />
                  </div>
                  <div><Label>Primary category</Label><Input value={settings.category || ""} onChange={(e) => setSettings({ ...settings, category: e.target.value })} placeholder="Business" /></div>
                  <div><Label>Subcategory</Label><Input value={settings.subcategory || ""} onChange={(e) => setSettings({ ...settings, subcategory: e.target.value })} placeholder="Entrepreneurship" /></div>
                </div>
                <div><Label>Cover art URL (≥ 1400x1400)</Label><Input value={settings.cover_url || ""} onChange={(e) => setSettings({ ...settings, cover_url: e.target.value })} /></div>
                <div><Label>Default Riverside studio URL</Label><Input value={settings.default_riverside_studio_url || ""} onChange={(e) => setSettings({ ...settings, default_riverside_studio_url: e.target.value })} placeholder="https://riverside.com/studio/..." /></div>
                <div className="border-t pt-3 space-y-3">
                  <p className="text-sm font-semibold">Recording schedule</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>Day of week</Label>
                      <select
                        className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                        value={settings.recording_day_of_week ?? 4}
                        onChange={(e) => setSettings({ ...settings, recording_day_of_week: Number(e.target.value) })}
                      >
                        {["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"].map((d, i) => (
                          <option key={i} value={i}>{d}</option>
                        ))}
                      </select>
                    </div>
                    <div><Label>Timezone</Label><Input value={settings.recording_timezone || "America/New_York"} onChange={(e) => setSettings({ ...settings, recording_timezone: e.target.value })} placeholder="America/New_York" /></div>
                    <div><Label>Start time</Label><Input type="time" value={(settings.recording_start_time || "19:30").slice(0,5)} onChange={(e) => setSettings({ ...settings, recording_start_time: e.target.value })} /></div>
                    <div><Label>End time</Label><Input type="time" value={(settings.recording_end_time || "20:15").slice(0,5)} onChange={(e) => setSettings({ ...settings, recording_end_time: e.target.value })} /></div>
                  </div>
                  <p className="text-xs text-muted-foreground">Used for Riverside scheduling and calendar invites. Default: Thursdays 7:30–8:15 PM ET.</p>
                </div>
                <div className="border-t pt-3 space-y-3">
                  <p className="text-sm font-semibold">"Listen on" links (fill after directories approve)</p>
                  <div><Label>Apple Podcasts show URL</Label><Input value={settings.apple_show_url || ""} onChange={(e) => setSettings({ ...settings, apple_show_url: e.target.value })} placeholder="https://podcasts.apple.com/..." /></div>
                  <div><Label>Spotify show URL</Label><Input value={settings.spotify_show_url || ""} onChange={(e) => setSettings({ ...settings, spotify_show_url: e.target.value })} placeholder="https://open.spotify.com/show/..." /></div>
                  <div><Label>YouTube channel URL</Label><Input value={settings.youtube_channel_url || ""} onChange={(e) => setSettings({ ...settings, youtube_channel_url: e.target.value })} /></div>
                </div>
                <div className="flex justify-end pt-2">
                  <Button onClick={saveSettings} disabled={savingSettings}>{savingSettings ? "Saving..." : "Save settings"}</Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="applications" className="space-y-4 mt-4">
          <div className="flex justify-end">
            <ManualGuestButton onCreated={refresh} />
          </div>
          {loading ? <p>Loading...</p> : apps.length === 0 ? (
            <Card><CardContent className="p-8 text-center text-muted-foreground">No applications yet.</CardContent></Card>
          ) : apps.map((a) => (
            <Card key={a.id}>
              <CardContent className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold">{a.name}</h3>
                      <Badge variant={a.status === "pending" ? "secondary" : a.status === "declined" ? "destructive" : "default"}>{a.status}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{a.email} {a.company && `• ${a.company}`}</p>
                    {a.website && <a href={a.website} target="_blank" rel="noopener" className="text-sm text-primary hover:underline">{a.website}</a>}
                  </div>
                  <p className="text-xs text-muted-foreground">{new Date(a.created_at).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">Pitch</p>
                  <p className="text-sm whitespace-pre-wrap">{a.topic_pitch}</p>
                </div>
                {a.bio && <div><p className="text-xs font-semibold uppercase text-muted-foreground">Bio</p><p className="text-sm">{a.bio}</p></div>}
                {a.why_you && <div><p className="text-xs font-semibold uppercase text-muted-foreground">Why now</p><p className="text-sm">{a.why_you}</p></div>}

                <div className="flex flex-wrap gap-2 items-end pt-2 border-t">
                  <div className="flex-1 min-w-[280px]">
                    <Label className="text-xs">Riverside studio URL</Label>
                    <Input
                      key={`${a.id}-${a.riverside_studio_url || settings?.default_riverside_studio_url || ""}`}
                      defaultValue={a.riverside_studio_url || settings?.default_riverside_studio_url || ""}
                      onBlur={(e) => e.target.value !== (a.riverside_studio_url || "") && updateAppStatus(a.id, a.status, e.target.value)}
                      placeholder={settings?.default_riverside_studio_url || "https://riverside.fm/studio/..."}
                    />
                  </div>
                  <Select value={a.status} onValueChange={(v) => updateAppStatus(a.id, v)}>
                    <SelectTrigger className="w-[150px]"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="scheduled">Scheduled</SelectItem>
                      <SelectItem value="recorded">Recorded</SelectItem>
                      <SelectItem value="declined">Declined</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button size="sm" onClick={() => notifyGuest(a)}>
                    <Mail className="w-4 h-4 mr-1" /> Send Studio Link
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  <Button size="sm" variant="outline" onClick={() => sendLetter(a, "received")}>
                    <Mail className="w-4 h-4 mr-1" /> Send Received
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => sendLetter(a, "approved")}>
                    <Mail className="w-4 h-4 mr-1" /> Send Approval
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => sendDecline(a)}>
                    <Mail className="w-4 h-4 mr-1" /> Send Decline
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => sendLetter(a, "reminder")}>
                    <Mail className="w-4 h-4 mr-1" /> Send 24h Reminder
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => researchGuest(a)} disabled={researchingId === a.id}>
                    <Search className="w-4 h-4 mr-1" /> {researchingId === a.id ? "Researching..." : a.researched_at ? "Re-run research" : "Research guest"}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => toggleExpand(a.id)}>
                    <ListChecks className="w-4 h-4 mr-1" /> Checklist {expandedApp === a.id ? <ChevronUp className="w-3 h-3 ml-1" /> : <ChevronDown className="w-3 h-3 ml-1" />}
                  </Button>
                </div>

                {expandedApp === a.id && (
                  <div className="border-t pt-3 mt-2 space-y-4">
                    {a.research_summary && (
                      <div className="bg-muted/50 rounded p-3 space-y-2">
                        <p className="text-xs font-semibold uppercase text-muted-foreground">AI Research {a.researched_at && `• ${new Date(a.researched_at).toLocaleDateString()}`}</p>
                        <div className="text-sm whitespace-pre-wrap">{a.research_summary}</div>
                        {Array.isArray(a.suggested_questions) && a.suggested_questions.length > 0 && (
                          <div className="pt-2">
                            <p className="text-xs font-semibold uppercase text-muted-foreground mb-1">Suggested questions</p>
                            <ol className="list-decimal pl-5 space-y-1 text-sm">
                              {a.suggested_questions.map((q: string, i: number) => <li key={i}>{q}</li>)}
                            </ol>
                          </div>
                        )}
                      </div>
                    )}
                    {!a.research_summary && (
                      <p className="text-sm text-muted-foreground">No research yet. Click "Research guest" to scrape their site and generate tailored I CANT to I WILL questions.</p>
                    )}

                    <div>
                      <p className="text-xs font-semibold uppercase text-muted-foreground mb-2">Production checklist</p>
                      {!checklists[a.id] ? <p className="text-sm text-muted-foreground">Loading...</p> : (
                        <div className="space-y-3">
                          {["Pre-show", "Week of", "Recording", "Post"].map((phase) => (
                            <div key={phase}>
                              <p className="text-xs font-bold text-muted-foreground mb-1">{phase}</p>
                              <div className="space-y-1">
                                {checklists[a.id].filter((i) => i.phase === phase).map((item) => (
                                  <label key={item.key} className="flex items-center gap-2 text-sm cursor-pointer">
                                    <Checkbox checked={item.done} onCheckedChange={(v) => toggleChecklistItem(a.id, item, !!v)} />
                                    <span className={item.done ? "line-through text-muted-foreground" : ""}>{item.label}</span>
                                  </label>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="episodes" className="space-y-3 mt-4">
          {loading ? <p>Loading...</p> : eps.length === 0 ? (
            <Card><CardContent className="p-8 text-center text-muted-foreground">No episodes yet. Click "New Episode" to add one.</CardContent></Card>
          ) : eps.map((ep) => (
            <Card key={ep.id}>
              <CardContent className="p-4 flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {ep.episode_number != null && <span className="text-xs text-muted-foreground">#{ep.episode_number}</span>}
                    <h3 className="font-semibold truncate">{ep.title}</h3>
                    <Badge variant={ep.status === "published" ? "default" : "secondary"}>{ep.status}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">{ep.guest_name} {ep.slug && `• /${ep.slug}`}</p>
                </div>
                <div className="flex gap-2">
                  <Button size="icon" variant="ghost" onClick={() => { setEditing({ ...ep }); setOpen(true); }}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => deleteEpisode(ep.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing?.id ? "Edit Episode" : "New Episode"}</DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Episode #</Label><Input type="number" value={editing.episode_number ?? ""} onChange={(e) => setEditing({ ...editing, episode_number: e.target.value ? Number(e.target.value) : null })} /></div>
                <div><Label>Status</Label>
                  <Select value={editing.status} onValueChange={(v) => setEditing({ ...editing, status: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="scheduled">Scheduled</SelectItem>
                      <SelectItem value="published">Published</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div><Label>Slug *</Label><Input value={editing.slug || ""} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} placeholder="ep-01-guest-name" /></div>
              <div><Label>Title *</Label><Input value={editing.title || ""} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></div>
              <div><Label>Description</Label><Textarea rows={3} value={editing.description || ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></div>

              <div className="grid grid-cols-2 gap-3">
                <div><Label>Guest name</Label><Input value={editing.guest_name || ""} onChange={(e) => setEditing({ ...editing, guest_name: e.target.value })} /></div>
                <div><Label>Guest company / title</Label><Input value={editing.guest_company || ""} onChange={(e) => setEditing({ ...editing, guest_company: e.target.value })} /></div>
              </div>
              <div><Label>Guest bio</Label><Textarea rows={2} value={editing.guest_bio || ""} onChange={(e) => setEditing({ ...editing, guest_bio: e.target.value })} /></div>
              <div><Label>Guest headshot URL</Label><Input value={editing.guest_headshot_url || ""} onChange={(e) => setEditing({ ...editing, guest_headshot_url: e.target.value })} /></div>
              <div><Label>Cover image URL (optional, uses default if blank)</Label><Input value={editing.cover_image_url || ""} onChange={(e) => setEditing({ ...editing, cover_image_url: e.target.value })} /></div>

              <div className="grid grid-cols-2 gap-3">
                <div><Label>Audio URL (mp3)</Label><Input value={editing.audio_url || ""} onChange={(e) => setEditing({ ...editing, audio_url: e.target.value })} /></div>
                <div><Label>Video URL (mp4)</Label><Input value={editing.video_url || ""} onChange={(e) => setEditing({ ...editing, video_url: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><Label>Duration (sec)</Label><Input type="number" value={editing.duration_seconds ?? ""} onChange={(e) => setEditing({ ...editing, duration_seconds: e.target.value ? Number(e.target.value) : null })} /></div>
                <div><Label>Recorded at</Label><Input type="datetime-local" value={editing.recorded_at?.slice(0, 16) || ""} onChange={(e) => setEditing({ ...editing, recorded_at: e.target.value })} /></div>
                <div><Label>Published at</Label><Input type="datetime-local" value={editing.published_at?.slice(0, 16) || ""} onChange={(e) => setEditing({ ...editing, published_at: e.target.value })} /></div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div><Label>Spotify URL</Label><Input value={editing.spotify_embed_url || ""} onChange={(e) => setEditing({ ...editing, spotify_embed_url: e.target.value })} /></div>
                <div><Label>Apple URL</Label><Input value={editing.apple_embed_url || ""} onChange={(e) => setEditing({ ...editing, apple_embed_url: e.target.value })} /></div>
                <div><Label>YouTube embed</Label><Input value={editing.youtube_embed_url || ""} onChange={(e) => setEditing({ ...editing, youtube_embed_url: e.target.value })} /></div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <Label>Transcript</Label>
                  <Button size="sm" variant="outline" onClick={generateNotes} disabled={generating}>
                    <Sparkles className="w-3 h-3 mr-1" /> {generating ? "Generating..." : "Generate notes from transcript"}
                  </Button>
                </div>
                <Textarea rows={6} value={editing.transcript || ""} onChange={(e) => setEditing({ ...editing, transcript: e.target.value })} placeholder="Paste full transcript here" />
              </div>
              <div><Label>Show notes (markdown)</Label><Textarea rows={8} value={editing.show_notes_md || ""} onChange={(e) => setEditing({ ...editing, show_notes_md: e.target.value })} /></div>
              <div>
                <Label>Guest resources (links mentioned in the episode)</Label>
                <Textarea
                  rows={3}
                  value={editing.guest_resources || ""}
                  onChange={(e) => setEditing({ ...editing, guest_resources: e.target.value })}
                  placeholder={"One per line, e.g.\nFree guide - https://gift.example.com/lyman\nWebsite - https://example.com"}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div><Label>SEO title</Label><Input value={editing.seo_title || ""} onChange={(e) => setEditing({ ...editing, seo_title: e.target.value })} /></div>
                <div><Label>SEO description</Label><Input value={editing.seo_description || ""} onChange={(e) => setEditing({ ...editing, seo_description: e.target.value })} /></div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={saveEpisode}>Save Episode</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function LettersTab({ apps }: { apps: any[] }) {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [kindFilter, setKindFilter] = useState<string>("all");

  const load = async () => {
    setLoading(true);
    const { data } = await (supabase as any)
      .from("iwill_application_emails")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);
    setRows(data ?? []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const appById = new Map(apps.map(a => [a.id, a]));
  const filtered = kindFilter === "all" ? rows : rows.filter(r => r.kind === kindFilter);

  const totalSent = rows.filter(r => !r.error).length;
  const totalOpened = rows.filter(r => r.opened_at).length;
  const totalFailed = rows.filter(r => r.error).length;
  const openRate = totalSent > 0 ? Math.round((totalOpened / totalSent) * 100) : 0;

  const kindColor: Record<string, string> = {
    received: "bg-slate-100 text-slate-700",
    approved: "bg-green-100 text-green-700",
    declined: "bg-red-100 text-red-700",
    scheduled: "bg-blue-100 text-blue-700",
    reminder: "bg-amber-100 text-amber-700",
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="pt-6"><p className="text-xs text-muted-foreground">Sent</p><p className="text-2xl font-bold">{totalSent}</p></CardContent></Card>
        <Card><CardContent className="pt-6"><p className="text-xs text-muted-foreground">Opened</p><p className="text-2xl font-bold">{totalOpened}</p></CardContent></Card>
        <Card><CardContent className="pt-6"><p className="text-xs text-muted-foreground">Open Rate</p><p className="text-2xl font-bold">{openRate}%</p></CardContent></Card>
        <Card><CardContent className="pt-6"><p className="text-xs text-muted-foreground">Failed</p><p className={`text-2xl font-bold ${totalFailed > 0 ? "text-red-600" : ""}`}>{totalFailed}</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Sent letters</CardTitle>
            <CardDescription>Every email sent to a guest, with delivery + open status. You're BCC'd on all outgoing letters.</CardDescription>
          </div>
          <Select value={kindFilter} onValueChange={setKindFilter}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All kinds</SelectItem>
              <SelectItem value="received">Received</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="declined">Declined</SelectItem>
              <SelectItem value="scheduled">Scheduled</SelectItem>
              <SelectItem value="reminder">Reminder</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground">No letters sent yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-xs text-muted-foreground border-b">
                  <tr>
                    <th className="text-left py-2 pr-3">Sent</th>
                    <th className="text-left py-2 pr-3">Guest</th>
                    <th className="text-left py-2 pr-3">Recipient</th>
                    <th className="text-left py-2 pr-3">Kind</th>
                    <th className="text-left py-2 pr-3">Status</th>
                    <th className="text-left py-2 pr-3">Opens</th>
                    <th className="text-left py-2 pr-3">Last opened</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(r => {
                    const app = appById.get(r.application_id);
                    return (
                      <tr key={r.id} className="border-b last:border-0">
                        <td className="py-2 pr-3 whitespace-nowrap">{r.created_at ? new Date(r.created_at).toLocaleString() : "—"}</td>
                        <td className="py-2 pr-3">{app?.name || "—"}</td>
                        <td className="py-2 pr-3">{r.recipient_email}</td>
                        <td className="py-2 pr-3"><span className={`px-2 py-0.5 rounded text-xs ${kindColor[r.kind] || "bg-slate-100"}`}>{r.kind}</span></td>
                        <td className="py-2 pr-3">
                          {r.error ? <Badge variant="destructive">Failed</Badge>
                            : r.opened_at ? <Badge className="bg-green-600">Opened</Badge>
                            : <Badge variant="secondary">Delivered</Badge>}
                        </td>
                        <td className="py-2 pr-3">{r.open_count ?? 0}</td>
                        <td className="py-2 pr-3 whitespace-nowrap">{r.last_opened_at ? new Date(r.last_opened_at).toLocaleString() : "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ManualGuestButton({ onCreated }: { onCreated: () => void }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", company: "", topic_pitch: "", status: "approved" });

  const submit = async () => {
    if (!form.name.trim() || !form.email.trim()) {
      toast({ title: "Name and email required", variant: "destructive" });
      return;
    }
    setSaving(true);
    const { error } = await (supabase as any).from("iwill_guest_applications").insert({
      name: form.name.trim(),
      email: form.email.trim(),
      company: form.company.trim() || null,
      topic_pitch: form.topic_pitch.trim() || "Manually added by admin.",
      status: form.status,
      source: "manual_admin",
    });
    setSaving(false);
    if (error) { toast({ title: "Failed to add guest", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Guest added", description: `${form.name} marked as ${form.status}.` });
    setForm({ name: "", email: "", company: "", topic_pitch: "", status: "approved" });
    setOpen(false);
    onCreated();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline"><Plus className="w-4 h-4 mr-1" /> Add Guest Manually</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add guest without an application</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div><Label>Full name *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Hazel June" /></div>
          <div><Label>Email *</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="itshazeljune@gmail.com" /></div>
          <div><Label>Company / role</Label><Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} /></div>
          <div><Label>Topic / pitch (optional)</Label><Textarea rows={3} value={form.topic_pitch} onChange={(e) => setForm({ ...form, topic_pitch: e.target.value })} placeholder="Leave blank to use a placeholder." /></div>
          <div>
            <Label>Status</Label>
            <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={submit} disabled={saving}>{saving ? "Adding..." : "Add guest"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


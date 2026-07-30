import { useEffect, useState } from "react";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { supabase } from "@/integrations/supabase/client";
import { Recorder, type RecorderResult } from "@/components/quick-send/Recorder";
import QuickSendActivity from "@/components/quick-send/QuickSendActivity";
import QuickSendVideoAnalytics from "@/components/quick-send/QuickSendVideoAnalytics";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Copy, ExternalLink, Trash2, Sparkles, Linkedin, Twitter, Bell, Lock, Calendar, Captions, BarChart3, LayoutTemplate } from "lucide-react";
import PageBuilderPanel from "@/components/quick-send/PageBuilderPanel";
import GettingStartedGuide from "@/components/quick-send/GettingStartedGuide";

import { toast } from "sonner";
import { Helmet } from "react-helmet-async";

interface Video {
  id: string;
  slug: string;
  title: string;
  video_url: string | null;
  thumbnail_url: string | null;
  gif_preview_url: string | null;
  processing_status: string | null;
  cta_label: string;
  cta_url: string;
  recipient_hint: string | null;
  view_count: number;
  unique_view_count: number;
  created_at: string;
  expires_at: string | null;
  password_hash: string | null;
  transcript_text: string | null;
}

const SLUG_LEN = 8;
const SLUG_CHARS = "abcdefghijkmnpqrstuvwxyz23456789";
const makeSlug = () =>
  Array.from({ length: SLUG_LEN }, () => SLUG_CHARS[Math.floor(Math.random() * SLUG_CHARS.length)]).join("");

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

const QuickSendStudio = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const [tab, setTab] = useState("record");
  const [title, setTitle] = useState("");
  const [ctaLabel, setCtaLabel] = useState("Book a Clarity Call");
  const [ctaUrl, setCtaUrl] = useState("/book");
  const [recipient, setRecipient] = useState("");
  const [expiresIn, setExpiresIn] = useState("never"); // never | 1d | 7d | 30d
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState<RecorderResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [videos, setVideos] = useState<Video[]>([]);
  const [loadingVideos, setLoadingVideos] = useState(false);
  const [lastCreated, setLastCreated] = useState<{ slug: string; recipientUrl: string; baseUrl: string } | null>(null);
  const [notifyThreshold, setNotifyThreshold] = useState("cta_only");
  const [analyticsFor, setAnalyticsFor] = useState<{ id: string; title: string } | null>(null);
  const [pageFor, setPageFor] = useState<Video | null>(null);

  const loadVideos = async () => {
    setLoadingVideos(true);
    const { data, error } = await supabase
      .from("quick_send_videos")
      .select("id, slug, title, video_url, thumbnail_url, gif_preview_url, processing_status, cta_label, cta_url, recipient_hint, view_count, unique_view_count, created_at, expires_at, password_hash, transcript_text")
      .eq("is_archived", false)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) toast.error(error.message);
    else setVideos((data ?? []) as Video[]);
    setLoadingVideos(false);
  };

  const loadProfile = async () => {
    const { data: sess } = await supabase.auth.getSession();
    const uid = sess.session?.user.id;
    if (!uid) return;
    const { data } = await supabase.from("profiles").select("qsv_notify_threshold").eq("user_id", uid).maybeSingle();
    if (data?.qsv_notify_threshold) setNotifyThreshold(data.qsv_notify_threshold);
  };

  useEffect(() => { if (isAdmin) { loadVideos(); loadProfile(); } }, [isAdmin]);

  const updateNotifyThreshold = async (val: string) => {
    setNotifyThreshold(val);
    const { data: sess } = await supabase.auth.getSession();
    const uid = sess.session?.user.id;
    if (!uid) return;
    const { error } = await supabase.from("profiles").update({ qsv_notify_threshold: val }).eq("user_id", uid);
    if (error) toast.error(error.message);
    else toast.success("Notification preference saved");
  };

  const computeExpiresAt = (): string | null => {
    if (expiresIn === "never") return null;
    const days = expiresIn === "1d" ? 1 : expiresIn === "7d" ? 7 : 30;
    return new Date(Date.now() + days * 86400_000).toISOString();
  };

  const save = async () => {
    if (!pending) return;
    if (!title.trim()) { toast.error("Add a title"); return; }
    setSaving(true);
    try {
      const { data: sess } = await supabase.auth.getSession();
      const userId = sess.session?.user.id;
      if (!userId) throw new Error("Not signed in");

      const slug = makeSlug();
      const folder = `${userId}/${slug}`;

      const upload = async (path: string, blob: Blob, type: string) => {
        const { error } = await supabase.storage.from("quick-send").upload(path, blob, {
          contentType: type, cacheControl: "3600", upsert: false,
        });
        if (error) throw error;
        const { data } = supabase.storage.from("quick-send").getPublicUrl(path);
        return data.publicUrl;
      };

      const ext = pending.blob.type.includes("mp4") ? "mp4" : "webm";
      const videoUrl = await upload(`${folder}/video.${ext}`, pending.blob, pending.blob.type || "video/webm");
      const thumbUrl = await upload(`${folder}/thumb.jpg`, pending.thumbnailBlob, "image/jpeg");

      const passwordHash = password ? await sha256(password) : null;

      const { data: inserted, error: insErr } = await supabase.from("quick_send_videos").insert({
        slug,
        owner_id: userId,
        title: title.trim(),
        video_url: videoUrl,
        mp4_url: ext === "mp4" ? videoUrl : null,
        thumbnail_url: thumbUrl,
        gif_preview_url: thumbUrl,
        duration_sec: pending.durationSec,
        cta_label: ctaLabel.trim() || "Book a Clarity Call",
        cta_url: ctaUrl.trim() || "/book",
        recipient_hint: recipient.trim() || null,
        expires_at: computeExpiresAt(),
        password_hash: passwordHash,
        processing_status: "gif_processing",
      }).select("id").maybeSingle();
      if (insErr) throw insErr;

      // Fire-and-forget animated GIF preview generation
      if (inserted?.id) {
        supabase.functions.invoke("qsv-postprocess", { body: { video_id: inserted.id } })
          .catch((e) => console.warn("qsv-postprocess failed", e));
        // Fire-and-forget Whisper transcription + captions
        supabase.functions.invoke("qsv-transcribe", { body: { video_id: inserted.id } })
          .catch((e) => console.warn("qsv-transcribe failed", e));
      }

      const baseUrl = `${window.location.origin}/v/${slug}`;
      const recipientUrl = recipient.trim()
        ? `${baseUrl}?r=${btoa(recipient.trim()).replace(/=+$/, "")}`
        : baseUrl;

      setLastCreated({ slug, baseUrl, recipientUrl });
      setPending(null); setTitle(""); setRecipient(""); setPassword(""); setExpiresIn("never");
      toast.success("Video published");
      loadVideos();
    } catch (err: any) {
      toast.error(err.message || "Save failed");
    } finally { setSaving(false); }
  };

  const copy = async (text: string) => { await navigator.clipboard.writeText(text); toast.success("Copied"); };

  const archive = async (id: string) => {
    if (!confirm("Archive this video? The link will stop working.")) return;
    const { error } = await supabase.from("quick_send_videos").update({ is_archived: true }).eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Archived"); loadVideos(); }
  };

  const [retranscribing, setRetranscribing] = useState<string | null>(null);
  const retranscribe = async (id: string, hasExisting: boolean) => {
    if (hasExisting && !confirm("Re-run Whisper transcription? This will overwrite the current transcript and captions.")) return;
    setRetranscribing(id);
    const t = toast.loading("Re-transcribing video…");
    const { error } = await supabase.functions.invoke("qsv-transcribe", { body: { video_id: id } });
    setRetranscribing(null);
    toast.dismiss(t);
    if (error) toast.error(error.message || "Transcription failed");
    else { toast.success("Transcript regenerated"); loadVideos(); }
  };
  const shareLinkedIn = (url: string, title: string) => {
    const u = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
    window.open(u, "_blank", "noopener,width=600,height=600");
  };
  const shareTwitter = (url: string, title: string) => {
    const u = `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`;
    window.open(u, "_blank", "noopener,width=600,height=600");
  };

  if (checking) return <div className="p-8 text-muted-foreground">Loading…</div>;
  if (!isAdmin) return null;

  return (
    <>
      <Helmet><title>ScreenDrop Studio | Coach Lyman</title></Helmet>
      <div className="container max-w-5xl py-8 px-4 space-y-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-heading text-3xl font-bold flex items-center gap-2">
              <Sparkles className="w-7 h-7 text-accent" />
              ScreenDrop Studio
            </h1>
            <p className="text-muted-foreground mt-1">Record a webcam or screen video, get a branded shareable link with your CTA.</p>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const w = window.open(
                  "/admin/screendrop/popout",
                  "screendrop_popup",
                  "popup=yes,width=520,height=720,left=120,top=80,alwaysRaised=yes"
                );
                if (!w) toast.error("Popup blocked. Allow popups for this site, then try again.");
              }}
              title="Open recorder in a floating window you can drag over any app"
            >
              <ExternalLink className="w-4 h-4 mr-2" /> Floating Window
            </Button>
            <Bell className="w-4 h-4 text-muted-foreground" />
            <Select value={notifyThreshold} onValueChange={updateNotifyThreshold}>
              <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="off">No notifications</SelectItem>
                <SelectItem value="any">Any view</SelectItem>
                <SelectItem value="half">Watched 50%+</SelectItem>
                <SelectItem value="cta_only">Clicked CTA only</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </header>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="record">Record</TabsTrigger>
            <TabsTrigger value="inbox">My Videos ({videos.length})</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
          </TabsList>

          <TabsContent value="record" className="space-y-6 pt-6">
            {!pending && (
              <GettingStartedGuide
                onStartRecording={() =>
                  document.getElementById("screendrop-recorder")?.scrollIntoView({ behavior: "smooth", block: "center" })
                }
              />
            )}
            {!pending ? (
              <div id="screendrop-recorder">
                <Recorder onComplete={(r) => setPending(r)} disabled={saving} />
              </div>
            ) : (

              <Card>
                <CardContent className="p-6 space-y-4">
                  <p className="font-semibold">Recording captured ({pending.durationSec}s). Add details and publish.</p>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Title</Label>
                      <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Quick note for Sarah" />
                    </div>
                    <div>
                      <Label>Recipient (optional, for tracking)</Label>
                      <Input value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder="sarah@acme.com" />
                    </div>
                    <div>
                      <Label>CTA label</Label>
                      <Input value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} />
                    </div>
                    <div>
                      <Label>CTA URL</Label>
                      <Input value={ctaUrl} onChange={(e) => setCtaUrl(e.target.value)} />
                    </div>
                    <div>
                      <Label className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Expires</Label>
                      <Select value={expiresIn} onValueChange={setExpiresIn}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="never">Never</SelectItem>
                          <SelectItem value="1d">In 24 hours</SelectItem>
                          <SelectItem value="7d">In 7 days</SelectItem>
                          <SelectItem value="30d">In 30 days</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="flex items-center gap-1"><Lock className="w-3.5 h-3.5" /> Password (optional)</Label>
                      <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Leave blank for no password" />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={save} disabled={saving}>
                      {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                      Publish & Get Link
                    </Button>
                    <Button variant="outline" onClick={() => setPending(null)} disabled={saving}>Discard</Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {lastCreated && (
              <Card className="border-accent">
                <CardContent className="p-6 space-y-3">
                  <p className="font-semibold text-accent">Your shareable link is ready</p>
                  <div className="flex gap-2 items-center">
                    <Input readOnly value={lastCreated.recipientUrl} className="font-mono text-sm" />
                    <Button size="sm" onClick={() => copy(lastCreated.recipientUrl)}>
                      <Copy className="w-4 h-4 mr-2" /> Copy
                    </Button>
                    <Button size="sm" variant="outline" asChild>
                      <a href={lastCreated.recipientUrl} target="_blank" rel="noreferrer">
                        <ExternalLink className="w-4 h-4 mr-2" /> Open
                      </a>
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Paste the link into Gmail, LinkedIn, SMS — anywhere. View tracking is recorded automatically.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="inbox" className="space-y-4 pt-6">
            {loadingVideos ? (
              <p className="text-muted-foreground">Loading…</p>
            ) : videos.length === 0 ? (
              <p className="text-muted-foreground">No videos yet. Record one!</p>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {videos.map((v) => {
                  const url = `${window.location.origin}/v/${v.slug}`;
                  const isExpired = v.expires_at && new Date(v.expires_at) < new Date();
                  return (
                    <Card key={v.id}>
                      <CardContent className="p-4 space-y-3">
                        {v.thumbnail_url && (
                          <a href={url} target="_blank" rel="noreferrer" className="block relative group">
                            <img
                              src={v.thumbnail_url}
                              alt={v.title}
                              className="w-full aspect-video object-cover rounded-md border border-border group-hover:opacity-0 transition-opacity"
                            />
                            {v.gif_preview_url && v.gif_preview_url !== v.thumbnail_url && (
                              <img
                                src={v.gif_preview_url}
                                alt=""
                                aria-hidden
                                className="absolute inset-0 w-full aspect-video object-cover rounded-md border border-border opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                              />
                            )}
                            {v.processing_status === "gif_processing" && (
                              <span className="absolute top-2 right-2 text-[10px] uppercase tracking-wide bg-background/80 text-muted-foreground px-2 py-0.5 rounded">
                                GIF rendering…
                              </span>
                            )}
                          </a>
                        )}
                        <div>
                          <p className="font-semibold truncate flex items-center gap-2">
                            {v.title}
                            {v.password_hash && <Lock className="w-3.5 h-3.5 text-muted-foreground" />}
                            {isExpired && <span className="text-xs text-destructive">Expired</span>}
                          </p>
                          {v.recipient_hint && <p className="text-xs text-muted-foreground truncate">To: {v.recipient_hint}</p>}
                          <p className="text-xs text-muted-foreground mt-1">
                            {v.view_count} views · {v.unique_view_count} unique · {new Date(v.created_at).toLocaleDateString()}
                            {v.expires_at && !isExpired && ` · expires ${new Date(v.expires_at).toLocaleDateString()}`}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Button size="sm" variant="outline" onClick={() => copy(url)}><Copy className="w-3.5 h-3.5 mr-1" /> Copy</Button>
                          <Button size="sm" variant="outline" onClick={() => shareLinkedIn(url, v.title)} title="Share to LinkedIn">
                            <Linkedin className="w-3.5 h-3.5" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => shareTwitter(url, v.title)} title="Share to X">
                            <Twitter className="w-3.5 h-3.5" />
                          </Button>
                          <Button size="sm" variant="ghost" asChild><a href={url} target="_blank" rel="noreferrer"><ExternalLink className="w-3.5 h-3.5" /></a></Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setPageFor(v)}
                            title="Build the landing page shown when they click"
                          >
                            <LayoutTemplate className="w-3.5 h-3.5" />
                            <span className="ml-1 hidden sm:inline">Page</span>
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setAnalyticsFor({ id: v.id, title: v.title })}
                            title="View per-viewer analytics"
                            className="ml-auto"
                          >
                            <BarChart3 className="w-3.5 h-3.5" />
                            <span className="ml-1 hidden sm:inline">Analytics</span>
                          </Button>

                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => retranscribe(v.id, !!v.transcript_text)}
                            disabled={retranscribing === v.id}
                            title={v.transcript_text ? "Re-run Whisper transcription" : "Generate transcript with Whisper"}
                          >
                            {retranscribing === v.id
                              ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              : <Captions className="w-3.5 h-3.5" />}
                            <span className="ml-1 hidden sm:inline">{v.transcript_text ? "Re-transcribe" : "Transcribe"}</span>
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => archive(v.id)} className="text-destructive"><Trash2 className="w-3.5 h-3.5" /></Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="activity" className="space-y-4 pt-6">
            <p className="text-sm text-muted-foreground">
              Real-time view + click events on your shared videos. Use the recipient field when generating a link to attribute views to a contact.
            </p>
            <QuickSendActivity limit={50} />
          </TabsContent>
        </Tabs>
      </div>
      <QuickSendVideoAnalytics
        videoId={analyticsFor?.id ?? null}
        videoTitle={analyticsFor?.title}
        open={!!analyticsFor}
        onOpenChange={(o) => !o && setAnalyticsFor(null)}
      />
      <PageBuilderPanel
        video={pageFor}
        open={!!pageFor}
        onOpenChange={(o) => !o && setPageFor(null)}
        onSaved={loadVideos}
      />

    </>
  );
};

export default QuickSendStudio;

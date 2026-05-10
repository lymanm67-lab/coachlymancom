import { useEffect, useState } from "react";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { supabase } from "@/integrations/supabase/client";
import { Recorder, type RecorderResult } from "@/components/quick-send/Recorder";
import QuickSendActivity from "@/components/quick-send/QuickSendActivity";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Copy, ExternalLink, Trash2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Helmet } from "react-helmet-async";

interface Video {
  id: string;
  slug: string;
  title: string;
  video_url: string | null;
  thumbnail_url: string | null;
  cta_label: string;
  cta_url: string;
  recipient_hint: string | null;
  view_count: number;
  unique_view_count: number;
  created_at: string;
}

const SLUG_LEN = 8;
const SLUG_CHARS = "abcdefghijkmnpqrstuvwxyz23456789";
const makeSlug = () =>
  Array.from({ length: SLUG_LEN }, () => SLUG_CHARS[Math.floor(Math.random() * SLUG_CHARS.length)]).join("");

const QuickSendStudio = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const [tab, setTab] = useState("record");
  const [title, setTitle] = useState("");
  const [ctaLabel, setCtaLabel] = useState("Book a Clarity Call");
  const [ctaUrl, setCtaUrl] = useState("/book");
  const [recipient, setRecipient] = useState("");
  const [pending, setPending] = useState<RecorderResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [videos, setVideos] = useState<Video[]>([]);
  const [loadingVideos, setLoadingVideos] = useState(false);
  const [lastCreated, setLastCreated] = useState<{ slug: string; recipientUrl: string; baseUrl: string } | null>(null);

  const loadVideos = async () => {
    setLoadingVideos(true);
    const { data, error } = await supabase
      .from("quick_send_videos")
      .select("id, slug, title, video_url, thumbnail_url, cta_label, cta_url, recipient_hint, view_count, unique_view_count, created_at")
      .eq("is_archived", false)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) toast.error(error.message);
    else setVideos((data ?? []) as Video[]);
    setLoadingVideos(false);
  };

  useEffect(() => { if (isAdmin) loadVideos(); }, [isAdmin]);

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
          contentType: type,
          cacheControl: "3600",
          upsert: false,
        });
        if (error) throw error;
        const { data } = supabase.storage.from("quick-send").getPublicUrl(path);
        return data.publicUrl;
      };

      const videoUrl = await upload(`${folder}/video.webm`, pending.blob, "video/webm");
      const thumbUrl = await upload(`${folder}/thumb.jpg`, pending.thumbnailBlob, "image/jpeg");

      const { error: insErr } = await supabase.from("quick_send_videos").insert({
        slug,
        owner_id: userId,
        title: title.trim(),
        video_url: videoUrl,
        thumbnail_url: thumbUrl,
        gif_preview_url: thumbUrl,
        duration_sec: pending.durationSec,
        cta_label: ctaLabel.trim() || "Book a Clarity Call",
        cta_url: ctaUrl.trim() || "/book",
        recipient_hint: recipient.trim() || null,
      });
      if (insErr) throw insErr;

      const baseUrl = `${window.location.origin}/v/${slug}`;
      const recipientUrl = recipient.trim()
        ? `${baseUrl}?r=${btoa(recipient.trim()).replace(/=+$/, "")}`
        : baseUrl;

      setLastCreated({ slug, baseUrl, recipientUrl });
      setPending(null);
      setTitle("");
      setRecipient("");
      toast.success("Video published");
      loadVideos();
    } catch (err: any) {
      toast.error(err.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const copy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    toast.success("Copied");
  };

  const archive = async (id: string) => {
    if (!confirm("Archive this video? The link will stop working.")) return;
    const { error } = await supabase.from("quick_send_videos").update({ is_archived: true }).eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Archived"); loadVideos(); }
  };

  if (checking) return <div className="p-8 text-muted-foreground">Loading…</div>;
  if (!isAdmin) return null;

  return (
    <>
      <Helmet><title>Quick Send Video Studio | Coach Lyman</title></Helmet>
      <div className="container max-w-5xl py-8 px-4 space-y-6">
        <header>
          <h1 className="font-heading text-3xl font-bold flex items-center gap-2">
            <Sparkles className="w-7 h-7 text-accent" />
            Quick Send Video
          </h1>
          <p className="text-muted-foreground mt-1">Record a webcam or screen video, get a branded shareable link with your CTA.</p>
        </header>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="record">Record</TabsTrigger>
            <TabsTrigger value="inbox">My Videos ({videos.length})</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
          </TabsList>

          <TabsContent value="record" className="space-y-6 pt-6">
            {!pending ? (
              <Recorder onComplete={(r) => setPending(r)} disabled={saving} />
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
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={save} disabled={saving}>
                      {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                      Publish & Get Link
                    </Button>
                    <Button variant="outline" onClick={() => setPending(null)} disabled={saving}>
                      Discard
                    </Button>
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
                  return (
                    <Card key={v.id}>
                      <CardContent className="p-4 space-y-3">
                        {v.thumbnail_url && (
                          <a href={url} target="_blank" rel="noreferrer">
                            <img src={v.thumbnail_url} alt={v.title} className="w-full aspect-video object-cover rounded-md border border-border" />
                          </a>
                        )}
                        <div>
                          <p className="font-semibold truncate">{v.title}</p>
                          {v.recipient_hint && <p className="text-xs text-muted-foreground truncate">To: {v.recipient_hint}</p>}
                          <p className="text-xs text-muted-foreground mt-1">
                            {v.view_count} views · {v.unique_view_count} unique · {new Date(v.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => copy(url)}><Copy className="w-3.5 h-3.5 mr-1" /> Copy link</Button>
                          <Button size="sm" variant="ghost" asChild><a href={url} target="_blank" rel="noreferrer"><ExternalLink className="w-3.5 h-3.5" /></a></Button>
                          <Button size="sm" variant="ghost" onClick={() => archive(v.id)} className="ml-auto text-destructive"><Trash2 className="w-3.5 h-3.5" /></Button>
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
    </>
  );
};

export default QuickSendStudio;

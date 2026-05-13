import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { supabase } from "@/integrations/supabase/client";
import { Recorder, type RecorderResult } from "@/components/quick-send/Recorder";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Copy, ExternalLink, Sparkles } from "lucide-react";
import { toast } from "sonner";

const SLUG_LEN = 8;
const SLUG_CHARS = "abcdefghijkmnpqrstuvwxyz23456789";
const makeSlug = () =>
  Array.from({ length: SLUG_LEN }, () => SLUG_CHARS[Math.floor(Math.random() * SLUG_CHARS.length)]).join("");

const ScreenDropPopout = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const [pending, setPending] = useState<RecorderResult | null>(null);
  const [title, setTitle] = useState("");
  const [ctaLabel, setCtaLabel] = useState("Book a Clarity Call");
  const [ctaUrl, setCtaUrl] = useState("/book");
  const [saving, setSaving] = useState(false);
  const [lastUrl, setLastUrl] = useState<string | null>(null);

  // Mark popout window so styles/layout stay tight
  useEffect(() => {
    document.body.classList.add("sd-popout");
    return () => document.body.classList.remove("sd-popout");
  }, []);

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

      const { data: inserted, error: insErr } = await supabase.from("quick_send_videos").insert({
        slug, owner_id: userId, title: title.trim(),
        video_url: videoUrl,
        mp4_url: ext === "mp4" ? videoUrl : null,
        thumbnail_url: thumbUrl, gif_preview_url: thumbUrl,
        duration_sec: pending.durationSec,
        cta_label: ctaLabel.trim() || "Book a Clarity Call",
        cta_url: ctaUrl.trim() || "/book",
        processing_status: "gif_processing",
      }).select("id").maybeSingle();
      if (insErr) throw insErr;

      if (inserted?.id) {
        supabase.functions.invoke("qsv-postprocess", { body: { video_id: inserted.id } }).catch(() => {});
        supabase.functions.invoke("qsv-transcribe", { body: { video_id: inserted.id } }).catch(() => {});
      }

      const url = `${window.location.origin}/v/${slug}`;
      setLastUrl(url);
      setPending(null); setTitle("");
      toast.success("Published");
    } catch (err: any) {
      toast.error(err.message || "Save failed");
    } finally { setSaving(false); }
  };

  if (checking) return <div className="p-6 text-muted-foreground text-sm">Loading…</div>;
  if (!isAdmin) return null;

  return (
    <>
      <Helmet><title>ScreenDrop Floating Recorder</title></Helmet>
      <div className="min-h-screen bg-background p-3 space-y-3">
        <header className="flex items-center justify-between">
          <h1 className="font-heading text-base font-bold flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-accent" /> ScreenDrop
          </h1>
          <span className="text-[10px] uppercase tracking-wide text-muted-foreground">Floating window</span>
        </header>

        {!pending ? (
          <Recorder onComplete={(r) => setPending(r)} disabled={saving} />
        ) : (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">Captured {pending.durationSec}s. Publish to get a link.</p>
            <div>
              <Label className="text-xs">Title</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Quick note" className="h-8 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">CTA label</Label>
                <Input value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} className="h-8 text-sm" />
              </div>
              <div>
                <Label className="text-xs">CTA URL</Label>
                <Input value={ctaUrl} onChange={(e) => setCtaUrl(e.target.value)} className="h-8 text-sm" />
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={save} disabled={saving}>
                {saving ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : null}
                Publish
              </Button>
              <Button size="sm" variant="outline" onClick={() => setPending(null)} disabled={saving}>Discard</Button>
            </div>
          </div>
        )}

        {lastUrl && (
          <div className="border border-accent rounded-md p-2 space-y-1.5">
            <p className="text-xs font-semibold text-accent">Link ready</p>
            <div className="flex gap-1">
              <Input readOnly value={lastUrl} className="font-mono text-[11px] h-7" />
              <Button size="sm" className="h-7 px-2" onClick={() => { navigator.clipboard.writeText(lastUrl); toast.success("Copied"); }}>
                <Copy className="w-3 h-3" />
              </Button>
              <Button size="sm" variant="outline" className="h-7 px-2" asChild>
                <a href={lastUrl} target="_blank" rel="noreferrer"><ExternalLink className="w-3 h-3" /></a>
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default ScreenDropPopout;

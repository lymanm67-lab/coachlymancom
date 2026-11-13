import { useEffect, useState } from "react";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Search } from "lucide-react";
import { Helmet } from "react-helmet-async";

interface Video {
  id: string;
  slug: string;
  title: string;
  thumbnail_url: string | null;
  recipient_hint: string | null;
  view_count: number;
  created_at: string;
}

const QuickSendPicker = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [recipient, setRecipient] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const r = params.get("to");
    if (r) setRecipient(r);
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    (async () => {
      setLoading(true);
      const { data } = await supabase
        .from("quick_send_videos")
        .select("id, slug, title, thumbnail_url, recipient_hint, view_count, created_at")
        .eq("is_archived", false)
        .order("created_at", { ascending: false })
        .limit(40);
      setVideos((data as Video[]) ?? []);
      setLoading(false);
    })();
  }, [isAdmin]);

  const pick = (v: Video) => {
    const base = `${window.location.origin}/v/${v.slug}`;
    const url = recipient
      ? `${base}?r=${btoa(recipient).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}`
      : base;
    const payload = {
      type: "qs-pick",
      url,
      title: v.title,
      thumbnail: v.thumbnail_url,
      recipient: recipient || null,
    };
    if (window.opener) {
      // Only Gmail (where the extension opens this picker) may receive the choice.
      window.opener.postMessage(payload, "https://mail.google.com");
      window.close();
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(url);
      alert("Link copied. Paste it into your email.");
    }
  };

  if (checking) return <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>;
  if (!isAdmin) return null;

  const filtered = videos.filter((v) => v.title.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <Helmet><title>Pick a Quick Send Video</title><meta name="robots" content="noindex" /></Helmet>
      <div className="min-h-screen bg-background p-4 max-w-2xl mx-auto">
        <h1 className="font-heading text-xl font-bold mb-1">Insert a Quick Send Video</h1>
        <p className="text-xs text-muted-foreground mb-4">Pick a video to drop into your email as a clickable thumbnail.</p>

        <div className="space-y-2 mb-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search videos…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <Input
            placeholder="Recipient email (optional, for tracking)"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="py-12 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>
        ) : filtered.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            No videos. <a href="/admin/quick-send" target="_blank" className="text-accent underline">Record one</a>.
          </p>
        ) : (
          <ul className="space-y-2">
            {filtered.map((v) => (
              <li key={v.id} className="flex items-center gap-3 p-2 rounded-lg border border-border hover:border-accent transition">
                {v.thumbnail_url ? (
                  <img src={v.thumbnail_url} alt="" className="w-24 aspect-video object-cover rounded border border-border" />
                ) : (
                  <div className="w-24 aspect-video bg-muted rounded" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{v.title}</p>
                  <p className="text-xs text-muted-foreground">{v.view_count} views</p>
                </div>
                <Button size="sm" onClick={() => pick(v)}>Insert</Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
};

export default QuickSendPicker;

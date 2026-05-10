import { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Helmet } from "react-helmet-async";
import { Loader2, Play } from "lucide-react";

const VIEWER_TOKEN_KEY = "qsv_viewer_token";
function getViewerToken(): string {
  try {
    let t = localStorage.getItem(VIEWER_TOKEN_KEY);
    if (!t) {
      t = (crypto as any).randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now();
      localStorage.setItem(VIEWER_TOKEN_KEY, t);
    }
    return t;
  } catch {
    return Math.random().toString(36).slice(2) + Date.now();
  }
}

interface PublicVideo {
  id: string;
  slug: string;
  title: string;
  video_url: string | null;
  thumbnail_url: string | null;
  cta_label: string;
  cta_url: string;
}

const QuickSendView = () => {
  const { slug } = useParams<{ slug: string }>();
  const [params] = useSearchParams();
  const recipientHint = params.get("r") || null;

  const [video, setVideo] = useState<PublicVideo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("quick_send_videos")
        .select("id, slug, title, video_url, thumbnail_url, cta_label, cta_url")
        .eq("slug", slug)
        .eq("is_archived", false)
        .maybeSingle();
      if (cancelled) return;
      if (error || !data) {
        setError("Video not found.");
      } else {
        setVideo(data as PublicVideo);
      }
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [slug]);

  const decodedRecipient = (() => {
    if (!recipientHint) return null;
    try { return atob(recipientHint.replace(/-/g, "+").replace(/_/g, "/")); }
    catch { return null; }
  })();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastSentRef = useRef<{ secs: number; pct: number }>({ secs: 0, pct: 0 });

  const track = async (extra: { cta_clicked?: boolean } = {}) => {
    if (!slug) return;
    const v = videoRef.current;
    const watch_seconds = v ? Math.floor(v.currentTime) : 0;
    const watched_pct = v && v.duration ? (v.currentTime / v.duration) * 100 : 0;
    try {
      await supabase.functions.invoke("qsv-track", {
        body: {
          slug,
          viewer_token: getViewerToken(),
          email_hint: decodedRecipient,
          watch_seconds,
          watched_pct,
          cta_clicked: extra.cta_clicked ?? false,
        },
      });
    } catch (e) {
      console.warn("qsv-track failed", e);
    }
  };

  // Fire initial impression and a 10s heartbeat
  useEffect(() => {
    if (!video) return;
    track();
    const id = window.setInterval(() => {
      const v = videoRef.current;
      if (!v || v.paused) return;
      const secs = Math.floor(v.currentTime);
      const pct = v.duration ? (v.currentTime / v.duration) * 100 : 0;
      if (secs - lastSentRef.current.secs >= 10 || pct - lastSentRef.current.pct >= 10) {
        lastSentRef.current = { secs, pct };
        track();
      }
    }, 5000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [video?.id]);

  return (
    <>
      <Helmet>
        <title>{video?.title || "Quick Video"} | Coach Lyman</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <div className="min-h-screen bg-[hsl(var(--background))] text-foreground">
        <header className="border-b border-border/50 py-4">
          <div className="container max-w-4xl flex items-center justify-between px-4">
            <a href="https://www.coachlyman.com" className="font-heading text-lg font-bold tracking-tight">
              COACH LYMAN
            </a>
            {decodedRecipient && (
              <span className="text-xs text-muted-foreground hidden sm:inline">For {decodedRecipient}</span>
            )}
          </div>
        </header>

        <main className="container max-w-4xl px-4 py-8 md:py-12">
          {loading ? (
            <div className="flex items-center justify-center py-24">
              <Loader2 className="w-8 h-8 animate-spin text-accent" />
            </div>
          ) : error || !video ? (
            <div className="text-center py-24">
              <h1 className="text-2xl font-bold mb-2">Video not available</h1>
              <p className="text-muted-foreground">{error}</p>
            </div>
          ) : (
            <div className="space-y-6">
              {decodedRecipient && (
                <p className="text-accent font-semibold text-lg">Hi {decodedRecipient.split("@")[0]} —</p>
              )}
              <h1 className="font-heading text-3xl md:text-4xl font-bold leading-tight">{video.title}</h1>

              <div className="rounded-2xl overflow-hidden border border-border bg-black shadow-2xl">
                {video.video_url ? (
                  <video
                    ref={videoRef}
                    src={video.video_url}
                    poster={video.thumbnail_url ?? undefined}
                    controls
                    autoPlay
                    playsInline
                    className="w-full aspect-video"
                  />
                ) : (
                  <div className="aspect-video flex items-center justify-center text-muted-foreground">
                    <Play className="w-12 h-12" />
                  </div>
                )}
              </div>

              <div className="text-center pt-4">
                <p className="text-muted-foreground mb-4">Ready to take the next step?</p>
                <Button asChild size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold text-base px-8 py-6">
                  <a
                    href={video.cta_url}
                    target={video.cta_url.startsWith("http") ? "_blank" : "_self"}
                    rel="noreferrer"
                    onClick={() => track({ cta_clicked: true })}
                  >
                    {video.cta_label} →
                  </a>
                </Button>
              </div>
            </div>
          )}
        </main>

        <footer className="border-t border-border/50 mt-16 py-6">
          <div className="container max-w-4xl px-4 text-center text-xs text-muted-foreground">
            Sent with Quick Send · <a href="https://www.coachlyman.com" className="hover:text-accent">Powered by Coach Lyman</a>
          </div>
        </footer>
      </div>
    </>
  );
};

export default QuickSendView;

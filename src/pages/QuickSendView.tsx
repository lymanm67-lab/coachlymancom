import { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Helmet } from "react-helmet-async";
import { Loader2, Play, Lock, Search } from "lucide-react";
import VideoLandingBlocks from "@/components/quick-send/VideoLandingBlocks";
import { parsePageConfig, type QsvPageConfig } from "@/components/quick-send/pageConfig";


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

interface TranscriptSegment {
  start: number;
  end: number;
  text: string;
}

interface PublicVideo {
  id: string;
  slug: string;
  title: string;
  video_url: string | null;
  mp4_url: string | null;
  thumbnail_url: string | null;
  gif_preview_url: string | null;
  captions_url: string | null;
  transcript_text: string | null;
  transcript_segments: TranscriptSegment[] | null;
  transcript_summary: string | null;
  cta_label: string;
  cta_url: string;
  page_config?: unknown;
  expires_at?: string | null;

}

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function highlight(text: string, query: string) {
  if (!query.trim()) return text;
  const re = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig");
  const parts = text.split(re);
  return parts.map((p, i) =>
    re.test(p) ? <mark key={i} className="bg-accent/40 text-foreground rounded px-0.5">{p}</mark> : <span key={i}>{p}</span>
  );
}

function TranscriptPanel({
  segments,
  fullText,
  onJump,
}: {
  segments: TranscriptSegment[];
  fullText: string;
  onJump: (sec: number) => void;
}) {
  const [query, setQuery] = useState("");
  const hasSegments = segments && segments.length > 0;
  const filtered = hasSegments && query.trim()
    ? segments.filter((s) => s.text.toLowerCase().includes(query.toLowerCase()))
    : segments;

  return (
    <details className="mt-8 border border-border rounded-xl p-4 bg-card/40" open={!!query}>
      <summary className="cursor-pointer font-semibold text-sm text-muted-foreground hover:text-foreground transition-colors">
        Read transcript {hasSegments && "· search & jump to a moment"}
      </summary>

      {hasSegments && (
        <div className="relative mt-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search transcript…"
            className="pl-9"
          />
        </div>
      )}

      {hasSegments ? (
        <div className="mt-3 max-h-80 overflow-y-auto space-y-1 pr-2">
          {filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground italic py-4">No matches for "{query}".</p>
          ) : (
            filtered.map((s, i) => (
              <button
                key={i}
                type="button"
                onClick={() => onJump(s.start)}
                className="w-full text-left flex gap-3 items-start py-2 px-2 rounded-lg hover:bg-accent/10 transition-colors group"
              >
                <span className="text-xs font-mono text-accent shrink-0 mt-0.5 group-hover:underline">
                  {formatTime(s.start)}
                </span>
                <span className="text-sm leading-relaxed text-foreground/90">
                  {highlight(s.text, query)}
                </span>
              </button>
            ))
          )}
        </div>
      ) : (
        <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
          {fullText}
        </p>
      )}
    </details>
  );
}

const QuickSendView = () => {
  const { slug } = useParams<{ slug: string }>();
  const [params] = useSearchParams();
  const recipientHint = params.get("r") || null;

  const [video, setVideo] = useState<PublicVideo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [needsPassword, setNeedsPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [unlocking, setUnlocking] = useState(false);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("quick_send_videos")
        .select("id, slug, title, video_url, mp4_url, thumbnail_url, gif_preview_url, captions_url, transcript_text, transcript_segments, transcript_summary, cta_label, cta_url, page_config, expires_at")
        .eq("slug", slug)
        .eq("is_archived", false)
        .maybeSingle();
      if (cancelled) return;
      if (error || !data) {
        // RLS hides expired videos -> probe via unlock endpoint to distinguish
        const probe = await supabase.functions.invoke("qsv-unlock", { body: { slug, password: "__probe__" } });
        const errCode = (probe.data as any)?.error;
        if (errCode === "expired") setExpired(true);
        else if (errCode === "wrong_password") setNeedsPassword(true);
        else setError("Video not found.");
      } else {
        setVideo(data as unknown as PublicVideo);
      }
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [slug]);

  const tryUnlock = async () => {
    if (!slug) return;
    setUnlocking(true);
    const { data } = await supabase.functions.invoke("qsv-unlock", { body: { slug, password } });
    setUnlocking(false);
    const result = data as any;
    if (result?.video) { setVideo(result.video); setNeedsPassword(false); }
    else if (result?.error === "expired") setExpired(true);
    else setError("Wrong password — try again.");
  };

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
    } catch (e) { console.warn("qsv-track failed", e); }
  };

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

  const pageCfg: QsvPageConfig = parsePageConfig(video?.page_config);
  const ogImage = video?.gif_preview_url || video?.thumbnail_url || "https://www.coachlyman.com/og-image.jpg";
  const ogUrl = `https://www.coachlyman.com/v/${slug ?? ""}`;

  return (
    <>
      <Helmet>
        <title>{video?.title || "Quick Video"} | Coach Lyman</title>
        <meta name="robots" content="noindex,nofollow" />
        <meta property="og:type" content="video.other" />
        <meta property="og:title" content={video?.title || "Quick Video"} />
        <meta property="og:description" content="A personal video message from Coach Lyman." />
        <meta property="og:image" content={ogImage} />
        <meta property="og:url" content={ogUrl} />
        <meta name="twitter:card" content={video?.mp4_url ? "player" : "summary_large_image"} />
        <meta name="twitter:title" content={video?.title || "Quick Video"} />
        <meta name="twitter:image" content={ogImage} />
        {video?.mp4_url && <meta name="twitter:player" content={ogUrl} />}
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
          ) : expired ? (
            <div className="text-center py-24">
              <h1 className="text-2xl font-bold mb-2">This video has expired</h1>
              <p className="text-muted-foreground">The sender set a time limit on this link. Reach out for a fresh copy.</p>
            </div>
          ) : needsPassword ? (
            <div className="max-w-md mx-auto py-16 space-y-4 text-center">
              <Lock className="w-10 h-10 mx-auto text-accent" />
              <h1 className="text-2xl font-bold">Password protected</h1>
              <p className="text-muted-foreground text-sm">Enter the password the sender shared with you.</p>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && tryUnlock()}
                placeholder="Password"
              />
              <Button onClick={tryUnlock} disabled={unlocking || !password} className="w-full">
                {unlocking && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Unlock Video
              </Button>
              {error && <p className="text-sm text-destructive">{error}</p>}
            </div>
          ) : error || !video ? (
            <div className="text-center py-24">
              <h1 className="text-2xl font-bold mb-2">Video not available</h1>
              <p className="text-muted-foreground">{error}</p>
            </div>
          ) : (
            <div className="space-y-6">
              {decodedRecipient && (
                <p className="text-accent font-semibold text-lg">Hi {decodedRecipient.split("@")[0]},</p>
              )}
              {pageCfg.enabled && pageCfg.eyebrow && (
                <p className="text-xs uppercase tracking-[0.2em] text-accent font-semibold">{pageCfg.eyebrow}</p>
              )}
              <h1 className="font-heading text-3xl md:text-4xl font-bold leading-tight">
                {pageCfg.enabled && pageCfg.headline ? pageCfg.headline : video.title}
              </h1>


              <div className="rounded-2xl overflow-hidden border border-border bg-black shadow-2xl">
                {(video.mp4_url || video.video_url) ? (
                  <video
                    ref={videoRef}
                    poster={video.thumbnail_url ?? undefined}
                    controls
                    autoPlay
                    playsInline
                    className="w-full aspect-video"
                    crossOrigin="anonymous"
                  >
                    {video.mp4_url && <source src={video.mp4_url} type="video/mp4" />}
                    {video.video_url && <source src={video.video_url} />}
                    {video.captions_url && (
                      <track kind="captions" src={video.captions_url} srcLang="en" label="English" default />
                    )}
                  </video>
                ) : (
                  <div className="aspect-video flex items-center justify-center text-muted-foreground">
                    <Play className="w-12 h-12" />
                  </div>
                )}
              </div>

              {pageCfg.enabled ? (
                <div className="pt-6">
                  <VideoLandingBlocks
                    cfg={pageCfg}
                    videoId={video.id}
                    viewerToken={getViewerToken()}
                    recipientEmail={decodedRecipient}
                    onCtaClick={() => track({ cta_clicked: true })}
                  />
                </div>
              ) : (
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
              )}


              {video.transcript_summary && (
                <div className="mt-8 rounded-xl border border-accent/30 bg-accent/5 p-4">
                  <p className="text-xs uppercase tracking-wide text-accent font-semibold mb-2">AI summary</p>
                  <p className="text-sm leading-relaxed text-foreground/90 whitespace-pre-wrap">{video.transcript_summary}</p>
                </div>
              )}

              {video.transcript_text && (
                <TranscriptPanel
                  segments={video.transcript_segments ?? []}
                  fullText={video.transcript_text}
                  onJump={(t) => {
                    const v = videoRef.current;
                    if (!v) return;
                    v.currentTime = t;
                    v.play().catch(() => {});
                  }}
                />
              )}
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

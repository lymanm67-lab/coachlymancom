import { useEffect, useState } from "react";
import { slideImageUrl } from "@/lib/slides/schema";
import { useParams, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Loader2, Maximize } from "lucide-react";
import { ScaledSlide, SlideCanvas } from "@/components/slides/SlideRenderer";
import { useDeckNav } from "@/components/slides/useDeckNav";
import { parseSlides, type Slide } from "@/lib/slides/schema";
import { getTheme } from "@/lib/slides/themes";
import { publicImageUrls } from "@/lib/slides/api";

// View dedup rule: one view per browser tab session per deck (sessionStorage id).
function sessionId() {
  let s = sessionStorage.getItem("deck_view_session");
  if (!s) { s = crypto.randomUUID(); sessionStorage.setItem("deck_view_session", s); }
  return s;
}

export default function PublicDeck() {
  const { slug = "" } = useParams();
  const [sp] = useSearchParams();
  const [state, setState] = useState<"loading" | "missing" | "ok">("loading");
  const [deck, setDeck] = useState<{ title: string; theme: string; slides: Slide[] } | null>(null);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [idx, setIdx] = useState(Math.max(0, Number(sp.get("slide") || 1) - 1));

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase.rpc("get_public_deck" as any, { _slug: slug });
      if (error || !data) { setState("missing"); return; }
      const d = data as any;
      setDeck({ title: d.title, theme: d.theme, slides: parseSlides(d.slides).slides });
      setState("ok");
      supabase.rpc("record_deck_view" as any, { _slug: slug, _session_id: sessionId() }).then(() => {});
      setUrls(await publicImageUrls(slug));
    })();
  }, [slug]);

  const total = deck?.slides.length || 0;
  const go = (i: number) => setIdx(Math.max(0, Math.min(total - 1, i)));
  useDeckNav({ next: () => go(idx + 1), prev: () => go(idx - 1) });
  useEffect(() => {
    if (!deck) return;
    const u = new URL(window.location.href); u.searchParams.set("slide", String(idx + 1));
    window.history.replaceState(null, "", u.toString());
  }, [idx, deck]);

  if (state === "loading") return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin" /></div>;
  if (state === "missing" || !deck) return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <Helmet><title>Presentation unavailable</title><meta name="robots" content="noindex" /></Helmet>
      <h1 className="text-2xl font-bold mb-2">This presentation is not available</h1>
      <p className="text-muted-foreground">The link may be turned off or incorrect.</p>
    </div>
  );
  const s = deck.slides[idx];
  return (
    <div className="fixed inset-0 z-[100] bg-foreground flex flex-col">
      <Helmet><title>{`${deck.title}`}</title><meta name="robots" content="noindex" /></Helmet>
      <div className="flex-1 relative">{s && <ScaledSlide className="absolute inset-0"><SlideCanvas slide={s} theme={getTheme(deck.theme)} imageUrl={slideImageUrl(s, urls)} /></ScaledSlide>}</div>
      <div className="flex items-center justify-center gap-2 p-2 bg-background">
        <Button size="icon" variant="ghost" aria-label="Previous slide" onClick={() => go(idx - 1)} disabled={idx === 0}><ChevronLeft className="w-4 h-4" /></Button>
        <span className="text-sm tabular-nums">{idx + 1} / {total}</span>
        <Button size="icon" variant="ghost" aria-label="Next slide" onClick={() => go(idx + 1)} disabled={idx === total - 1}><ChevronRight className="w-4 h-4" /></Button>
        <Button size="icon" variant="ghost" aria-label="Fullscreen" onClick={() => document.documentElement.requestFullscreen?.().catch(() => {})}><Maximize className="w-4 h-4" /></Button>
      </div>
    </div>
  );
}

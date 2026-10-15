import { useEffect, useRef, useState } from "react";
import { slideImageUrl } from "@/lib/slides/schema";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Loader2, Maximize, MonitorSpeaker, X } from "lucide-react";
import { ScaledSlide, SlideCanvas } from "@/components/slides/SlideRenderer";
import { useDeckNav } from "@/components/slides/useDeckNav";
import { imagePaths, parseSlides, type Slide } from "@/lib/slides/schema";
import { getTheme } from "@/lib/slides/themes";
import { ownerImageUrls } from "@/lib/slides/api";
import { useToast } from "@/hooks/use-toast";

/** Audience view. Never renders speaker notes. */
export default function SlidePresent() {
  const { id = "" } = useParams();
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const { toast } = useToast();
  const { checking, isAdmin } = useRequireAdmin();
  const [deck, setDeck] = useState<{ title: string; theme: string; slides: Slide[] } | null>(null);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [idx, setIdx] = useState(Math.max(0, Number(sp.get("slide") || 1) - 1));
  const [chrome, setChrome] = useState(true);
  const chan = useRef<BroadcastChannel | null>(null);
  const presenter = useRef<Window | null>(null);

  useEffect(() => {
    if (!isAdmin) return;
    supabase.from("generated_decks").select("title,theme,slides").eq("id", id).maybeSingle().then(async ({ data }) => {
      if (!data) return;
      const { slides } = parseSlides(data.slides);
      setDeck({ title: data.title, theme: data.theme, slides });
      setUrls(await ownerImageUrls(imagePaths(slides)));
    });
  }, [id, isAdmin]);

  const total = deck?.slides.length || 0;
  const go = (i: number, broadcast = true) => {
    if (!total) return;
    const n = Math.max(0, Math.min(total - 1, i));
    setIdx(n);
    if (broadcast) chan.current?.postMessage({ type: "goto", index: n });
  };

  useEffect(() => {
    const c = new BroadcastChannel(`deck-${id}`);
    chan.current = c;
    c.onmessage = (e) => {
      if (e.data?.type === "goto") go(e.data.index, false);
      if (e.data?.type === "hello") c.postMessage({ type: "goto", index: idxRef.current });
    };
    return () => c.close();
  }, [id, total]); // eslint-disable-line react-hooks/exhaustive-deps
  const idxRef = useRef(idx); idxRef.current = idx;

  useEffect(() => {
    if (!deck) return;
    const url = new URL(window.location.href); url.searchParams.set("slide", String(idx + 1));
    window.history.replaceState(null, "", url.toString());
    document.title = `${idx + 1}/${total} | ${deck.title}`;
  }, [idx, deck, total]);

  // Hide cursor/controls after inactivity
  useEffect(() => {
    let t: number;
    const show = () => { setChrome(true); window.clearTimeout(t); t = window.setTimeout(() => setChrome(false), 2500); };
    show(); window.addEventListener("mousemove", show);
    return () => { window.removeEventListener("mousemove", show); window.clearTimeout(t); };
  }, []);

  const exit = () => { if (document.fullscreenElement) document.exitFullscreen(); else nav(`/admin/slides/${id}`); };
  useDeckNav({ next: () => go(idx + 1), prev: () => go(idx - 1), onEscape: exit });

  const fullscreen = () => document.documentElement.requestFullscreen?.().catch(() => toast({ title: "Fullscreen is not available in this browser" }));
  const openPresenter = () => {
    if (presenter.current && !presenter.current.closed) { presenter.current.focus(); return; }
    const w = window.open(`/admin/slides/${id}/presenter?slide=${idx + 1}`, `presenter-${id}`, "width=1200,height=800");
    if (!w) toast({ title: "Pop-up blocked", description: "Allow pop-ups for this site to open the presenter view.", variant: "destructive" });
    presenter.current = w;
  };

  if (checking || !deck) return <div className="fixed inset-0 bg-foreground flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-background" /></div>;
  if (!isAdmin) return null;
  const s = deck.slides[idx];
  const theme = getTheme(deck.theme);

  return (
    <div className="fixed inset-0 z-[100] bg-foreground" style={{ cursor: chrome ? "default" : "none" }}>
      {s && <ScaledSlide className="absolute inset-0"><SlideCanvas slide={s} theme={theme} imageUrl={slideImageUrl(s, urls)} /></ScaledSlide>}
      <div className={`absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1 rounded-full bg-background/90 px-2 py-1 shadow transition-opacity ${chrome ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
        <Button size="icon" variant="ghost" aria-label="Previous slide" onClick={() => go(idx - 1)} disabled={idx === 0}><ChevronLeft className="w-4 h-4" /></Button>
        <span className="text-sm tabular-nums px-2">{idx + 1} / {total}</span>
        <Button size="icon" variant="ghost" aria-label="Next slide" onClick={() => go(idx + 1)} disabled={idx === total - 1}><ChevronRight className="w-4 h-4" /></Button>
        <Button size="icon" variant="ghost" aria-label="Fullscreen" onClick={fullscreen}><Maximize className="w-4 h-4" /></Button>
        <Button size="icon" variant="ghost" aria-label="Open presenter view" onClick={openPresenter}><MonitorSpeaker className="w-4 h-4" /></Button>
        <Button size="icon" variant="ghost" aria-label="Exit presentation" onClick={() => nav(`/admin/slides/${id}`)}><X className="w-4 h-4" /></Button>
      </div>
    </div>
  );
}

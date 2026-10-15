import { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Loader2, RotateCcw } from "lucide-react";
import { ScaledSlide, SlideCanvas } from "@/components/slides/SlideRenderer";
import { useDeckNav } from "@/components/slides/useDeckNav";
import { imagePaths, parseSlides, type Slide } from "@/lib/slides/schema";
import { getTheme } from "@/lib/slides/themes";
import { ownerImageUrls } from "@/lib/slides/api";

/** Private presenter window: current + next slide, notes, timer, synced via BroadcastChannel. */
export default function SlidePresenter() {
  const { id = "" } = useParams();
  const [sp] = useSearchParams();
  const { checking, isAdmin } = useRequireAdmin();
  const [deck, setDeck] = useState<{ title: string; theme: string; slides: Slide[] } | null>(null);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [idx, setIdx] = useState(Math.max(0, Number(sp.get("slide") || 1) - 1));
  const [start, setStart] = useState(Date.now());
  const [now, setNow] = useState(Date.now());
  const chan = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    if (!isAdmin) return;
    supabase.from("generated_decks").select("title,theme,slides").eq("id", id).maybeSingle().then(async ({ data }) => {
      if (!data) return;
      const { slides } = parseSlides(data.slides);
      setDeck({ title: data.title, theme: data.theme, slides });
      setUrls(await ownerImageUrls(imagePaths(slides)));
    });
  }, [id, isAdmin]);

  useEffect(() => {
    const c = new BroadcastChannel(`deck-${id}`);
    chan.current = c;
    c.onmessage = (e) => { if (e.data?.type === "goto") setIdx(e.data.index); };
    c.postMessage({ type: "hello" });
    return () => c.close();
  }, [id]);
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(t); }, []);

  const total = deck?.slides.length || 0;
  const go = (i: number) => { const n = Math.max(0, Math.min(total - 1, i)); setIdx(n); chan.current?.postMessage({ type: "goto", index: n }); };
  useDeckNav({ next: () => go(idx + 1), prev: () => go(idx - 1) });

  if (checking || !deck) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin" /></div>;
  if (!isAdmin) return null;
  const theme = getTheme(deck.theme);
  const cur = deck.slides[idx], next = deck.slides[idx + 1];
  const secs = Math.floor((now - start) / 1000);
  const img = (s?: Slide) => (s && s.layout === "image_text" && s.image.path ? urls[s.image.path] : null);

  return (
    <div className="min-h-screen bg-background p-4 grid gap-4 lg:grid-cols-[2fr_1fr]">
      <title>{`Presenter | ${deck.title}`}</title>
      <section aria-label="Current slide">
        <ScaledSlide className="aspect-video rounded-lg border">{cur && <SlideCanvas slide={cur} theme={theme} imageUrl={img(cur)} />}</ScaledSlide>
        <div className="flex items-center gap-2 mt-3">
          <Button variant="outline" onClick={() => go(idx - 1)} disabled={idx === 0}><ChevronLeft className="w-4 h-4 mr-1" />Previous</Button>
          <Button onClick={() => go(idx + 1)} disabled={idx === total - 1}>Next<ChevronRight className="w-4 h-4 ml-1" /></Button>
          <span className="tabular-nums ml-2">{idx + 1} / {total}</span>
          <div className="flex-1" />
          <span className="text-2xl font-mono tabular-nums" aria-label="Elapsed time">{String(Math.floor(secs / 60)).padStart(2, "0")}:{String(secs % 60).padStart(2, "0")}</span>
          <Button size="icon" variant="ghost" aria-label="Reset timer" onClick={() => { setStart(Date.now()); setNow(Date.now()); }}><RotateCcw className="w-4 h-4" /></Button>
        </div>
      </section>
      <aside className="space-y-4">
        <div><p className="text-sm text-muted-foreground mb-1">Next</p>
          {next ? <ScaledSlide className="aspect-video rounded border"><SlideCanvas slide={next} theme={theme} imageUrl={img(next)} /></ScaledSlide> : <p className="text-muted-foreground">End of deck</p>}</div>
        <div><p className="text-sm text-muted-foreground mb-1">Speaker notes</p>
          <div className="rounded-lg border p-4 text-lg leading-relaxed whitespace-pre-wrap min-h-[200px]">{cur?.notes || <span className="text-muted-foreground">No notes for this slide.</span>}</div></div>
      </aside>
    </div>
  );
}

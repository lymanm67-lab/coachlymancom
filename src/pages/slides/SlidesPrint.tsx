import { useEffect, useState } from "react";
import { slideImageUrl } from "@/lib/slides/schema";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Button } from "@/components/ui/button";
import { Loader2, Printer } from "lucide-react";
import { SlideCanvas } from "@/components/slides/SlideRenderer";
import { imagePaths, parseSlides, safeFilename, type Slide } from "@/lib/slides/schema";
import { getTheme } from "@/lib/slides/themes";
import { ownerImageUrls } from "@/lib/slides/api";

/** One slide per landscape page. Speaker notes are excluded. Use the browser's Save as PDF. */
export default function SlidesPrint() {
  const { id = "" } = useParams();
  const { checking, isAdmin } = useRequireAdmin();
  const [deck, setDeck] = useState<{ title: string; theme: string; slides: Slide[] } | null>(null);
  const [urls, setUrls] = useState<Record<string, string> | null>(null);

  useEffect(() => {
    if (!isAdmin) return;
    supabase.from("generated_decks").select("title,theme,slides").eq("id", id).maybeSingle().then(async ({ data }) => {
      if (!data) return;
      const { slides } = parseSlides(data.slides);
      setDeck({ title: data.title, theme: data.theme, slides });
      document.title = safeFilename(data.title);
      setUrls(await ownerImageUrls(imagePaths(slides)));
    });
  }, [id, isAdmin]);

  useEffect(() => {
    if (!deck || !urls) return;
    const imgs = Array.from(document.querySelectorAll<HTMLImageElement>(".print-deck img"));
    Promise.all(imgs.map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; })))).then(() => setTimeout(() => window.print(), 300));
  }, [deck, urls]);

  if (checking || !deck || !urls) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin" /></div>;
  if (!isAdmin) return null;
  const theme = getTheme(deck.theme);
  return (
    <div className="print-deck">
      <style>{`@page { size: 1920px 1080px; margin: 0 } @media print { .no-print { display: none !important } body { margin: 0 } } .print-page { width: 1920px; height: 1080px; break-after: page; page-break-after: always; overflow: hidden }`}</style>
      <div className="no-print p-4 flex items-center gap-3 border-b"><Button onClick={() => window.print()}><Printer className="w-4 h-4 mr-2" />Save as PDF</Button><span className="text-sm text-muted-foreground">Choose "Save as PDF" as the printer. {deck.slides.length} pages.</span></div>
      {deck.slides.map((s) => (
        <div key={s.id} className="print-page"><SlideCanvas slide={s} theme={theme} imageUrl={slideImageUrl(s, urls)} /></div>
      ))}
    </div>
  );
}

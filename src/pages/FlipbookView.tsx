import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import HTMLFlipBook from "react-pageflip";
import { supabase } from "@/integrations/supabase/client";
import { signStorageUrl, signStorageUrls } from "@/lib/storageSign";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, Share2, Download } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface Flipbook {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  cover_image_url: string | null;
  source_pdf_url: string | null;
  page_image_urls: string[];
  page_count: number;
  published: boolean;
}

export default function FlipbookView() {
  const { slug } = useParams<{ slug: string }>();
  const [flipbook, setFlipbook] = useState<Flipbook | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [size, setSize] = useState({ width: 500, height: 700 });
  const containerRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<any>(null);
  const maxPageRef = useRef(1);
  const viewRecordedRef = useRef(false);

  useEffect(() => {
    if (!slug) return;
    (async () => {
      const { data, error } = await supabase
        .from("flipbooks")
        .select("id,slug,title,description,cover_image_url,source_pdf_url,page_image_urls,page_count,published")
        .eq("slug", slug)
        .eq("published", true)
        .maybeSingle();
      if (error) setError(error.message);
      else if (!data) setError("Flipbook not found");
      else {
        const [pages, pdf, cover] = await Promise.all([
          signStorageUrls("flipbooks", (data.page_image_urls as string[]) || [], 7200),
          signStorageUrl("flipbooks", data.source_pdf_url, 7200),
          signStorageUrl("flipbooks", data.cover_image_url, 7200),
        ]);
        setFlipbook({
          ...(data as Flipbook),
          page_image_urls: pages,
          source_pdf_url: pdf,
          cover_image_url: cover,
        });
      }
      setLoading(false);
    })();
  }, [slug]);


  // Responsive sizing
  useEffect(() => {
    const compute = () => {
      const cw = containerRef.current?.clientWidth ?? window.innerWidth;
      const vh = window.innerHeight;
      const isMobile = window.innerWidth < 768;
      // single page on mobile, double-spread on desktop
      const targetW = isMobile ? Math.min(cw - 32, 500) : Math.min((cw - 64) / 2, 600);
      const targetH = Math.min(vh - 180, targetW * 1.4);
      setSize({ width: Math.floor(targetW), height: Math.floor(targetH) });
    };
    compute();
    window.addEventListener("resize", compute);
    return () => window.removeEventListener("resize", compute);
  }, [flipbook]);

  // Fullscreen state sync
  useEffect(() => {
    const onChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  // Record view (debounced commit on unmount)
  useEffect(() => {
    return () => {
      if (!flipbook || !viewRecordedRef.current) return;
      // Fire-and-forget final update — opens already inserted on first flip
      // Use beacon-style fetch via supabase
      supabase
        .from("flipbook_views")
        .insert({
          flipbook_id: flipbook.id,
          pages_viewed: maxPageRef.current,
          max_page: maxPageRef.current,
          user_agent: navigator.userAgent.slice(0, 200),
          referrer: document.referrer.slice(0, 200) || null,
        })
        .then(() => {});
    };
  }, [flipbook]);

  const handleFlip = (e: any) => {
    const page = (e.data ?? 0) + 1;
    setCurrentPage(page);
    if (page > maxPageRef.current) maxPageRef.current = page;
    viewRecordedRef.current = true;
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await containerRef.current?.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: flipbook?.title, url });
      } catch {
        // user cancelled
      }
    } else {
      await navigator.clipboard.writeText(url);
      toast({ title: "Link copied" });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading flipbook...</div>
      </div>
    );
  }

  if (error || !flipbook) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center p-8">
          <h1 className="text-2xl font-semibold mb-2">Flipbook unavailable</h1>
          <p className="text-muted-foreground">{error || "Not found"}</p>
        </div>
      </div>
    );
  }

  const canonical = `https://www.coachlyman.com/flipbook/${flipbook.slug}`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      <Helmet>
        <title>{flipbook.title} | Coach Lyman</title>
        {flipbook.description && <meta name="description" content={flipbook.description.slice(0, 160)} />}
        <link rel="canonical" href={canonical} />
        <meta property="og:title" content={flipbook.title} />
        {flipbook.cover_image_url && <meta property="og:image" content={flipbook.cover_image_url} />}
        <meta property="og:type" content="article" />
      </Helmet>

      <div ref={containerRef} className="flex flex-col items-center justify-center min-h-screen py-6 px-4">
        <div className="w-full max-w-6xl mb-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-xl md:text-2xl font-bold truncate">{flipbook.title}</h1>
            <p className="text-xs text-white/60">
              Page {currentPage} of {flipbook.page_count}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button size="sm" variant="ghost" className="text-white hover:bg-white/10" onClick={share}>
              <Share2 className="w-4 h-4" />
            </Button>
            {flipbook.source_pdf_url && (
              <Button size="sm" variant="ghost" className="text-white hover:bg-white/10" asChild>
                <a href={flipbook.source_pdf_url} target="_blank" rel="noopener noreferrer" download>
                  <Download className="w-4 h-4" />
                </a>
              </Button>
            )}
            <Button size="sm" variant="ghost" className="text-white hover:bg-white/10" onClick={toggleFullscreen}>
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </Button>
          </div>
        </div>

        <div className="relative">
          {/* @ts-ignore react-pageflip types are loose */}
          <HTMLFlipBook
            ref={bookRef}
            width={size.width}
            height={size.height}
            size="stretch"
            minWidth={300}
            maxWidth={1200}
            minHeight={400}
            maxHeight={1600}
            showCover={true}
            mobileScrollSupport={true}
            onFlip={handleFlip}
            className="shadow-2xl"
            startPage={0}
            drawShadow={true}
            flippingTime={700}
            usePortrait={true}
            startZIndex={0}
            autoSize={false}
            maxShadowOpacity={0.5}
            clickEventForward={true}
            useMouseEvents={true}
            swipeDistance={30}
            showPageCorners={true}
            disableFlipByClick={false}
            style={{}}
          >
            {flipbook.page_image_urls.map((url, i) => (
              <div key={i} className="bg-white">
                <img
                  src={url}
                  alt={`Page ${i + 1}`}
                  className="w-full h-full object-contain"
                  loading={i < 4 ? "eager" : "lazy"}
                />
              </div>
            ))}
          </HTMLFlipBook>
        </div>

        <div className="mt-6 flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            className="bg-white/10 border-white/20 text-white hover:bg-white/20"
            onClick={() => bookRef.current?.pageFlip()?.flipPrev()}
          >
            <ChevronLeft className="w-4 h-4 mr-1" /> Prev
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="bg-white/10 border-white/20 text-white hover:bg-white/20"
            onClick={() => bookRef.current?.pageFlip()?.flipNext()}
          >
            Next <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>

        {flipbook.description && (
          <p className="mt-6 max-w-2xl text-center text-sm text-white/70">{flipbook.description}</p>
        )}
      </div>
    </div>
  );
}

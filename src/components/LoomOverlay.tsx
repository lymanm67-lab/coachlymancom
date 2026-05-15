import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX, Maximize2, Minimize2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoomOverlayProps {
  /** Background image (the product) the bubble overlays */
  productImage: string;
  productAlt?: string;
  /** Looping video shown inside the circular bubble */
  videoSrc: string;
  /** Bubble size in px (collapsed) */
  size?: number;
  /** Initial corner placement */
  initialCorner?: "bottom-right" | "bottom-left" | "top-right" | "top-left";
  className?: string;
}

/**
 * Loom-style draggable circular video bubble overlaid on a product image.
 * Auto-plays muted on loop. Click to unmute. Expand to a larger rounded card.
 */
export function LoomOverlay({
  productImage,
  productAlt = "Product",
  videoSrc,
  size = 160,
  initialCorner = "bottom-right",
  className,
}: LoomOverlayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const dragState = useRef<{ dx: number; dy: number; dragging: boolean }>({
    dx: 0,
    dy: 0,
    dragging: false,
  });

  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [muted, setMuted] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [moved, setMoved] = useState(false);

  // Place bubble in initial corner once container is measured
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const place = () => {
      const r = el.getBoundingClientRect();
      const pad = 16;
      const w = expanded ? Math.min(420, r.width - pad * 2) : size;
      const h = expanded ? (w * 9) / 16 : size;
      const map = {
        "bottom-right": { x: r.width - w - pad, y: r.height - h - pad },
        "bottom-left": { x: pad, y: r.height - h - pad },
        "top-right": { x: r.width - w - pad, y: pad },
        "top-left": { x: pad, y: pad },
      };
      setPos(map[initialCorner]);
    };
    place();
    const ro = new ResizeObserver(() => {
      if (!moved) place();
    });
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCorner, size, expanded]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (!pos) return;
    (e.target as Element).setPointerCapture(e.pointerId);
    dragState.current = {
      dx: e.clientX - pos.x,
      dy: e.clientY - pos.y,
      dragging: true,
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragState.current.dragging || !containerRef.current) return;
    const r = containerRef.current.getBoundingClientRect();
    const w = expanded ? Math.min(420, r.width - 32) : size;
    const h = expanded ? (w * 9) / 16 : size;
    const x = Math.max(0, Math.min(r.width - w, e.clientX - dragState.current.dx));
    const y = Math.max(0, Math.min(r.height - h, e.clientY - dragState.current.dy));
    setPos({ x, y });
    setMoved(true);
  };

  const onPointerUp = (e: React.PointerEvent) => {
    dragState.current.dragging = false;
    (e.target as Element).releasePointerCapture?.(e.pointerId);
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (!v.muted) v.play().catch(() => {});
  };

  const bubbleW = expanded ? 420 : size;
  const bubbleH = expanded ? (bubbleW * 9) / 16 : size;

  return (
    <div
      ref={containerRef}
      className={cn("relative w-full overflow-hidden rounded-xl", className)}
    >
      <img
        src={productImage}
        alt={productAlt}
        className="block w-full h-auto select-none"
        draggable={false}
      />

      {pos && (
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          style={{
            left: pos.x,
            top: pos.y,
            width: bubbleW,
            height: bubbleH,
            borderRadius: expanded ? 16 : "9999px",
          }}
          className="absolute touch-none cursor-grab active:cursor-grabbing shadow-2xl ring-4 ring-background overflow-hidden bg-black transition-[border-radius,width,height] duration-300"
        >
          <video
            ref={videoRef}
            src={videoSrc}
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover pointer-events-none"
          />

          {/* Controls */}
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 p-2 bg-gradient-to-t from-black/70 to-transparent opacity-0 hover:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleMute();
              }}
              className="rounded-full bg-white/90 hover:bg-white text-black p-1.5"
              aria-label={muted ? "Unmute" : "Mute"}
            >
              {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setExpanded((v) => !v);
              }}
              className="rounded-full bg-white/90 hover:bg-white text-black p-1.5"
              aria-label={expanded ? "Collapse" : "Expand"}
            >
              {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default LoomOverlay;

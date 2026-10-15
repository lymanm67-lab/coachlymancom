import { useEffect, useRef } from "react";

/** Keyboard + swipe navigation for single-slide views. */
export function useDeckNav(opts: { next: () => void; prev: () => void; onEscape?: () => void; enabled?: boolean }) {
  const ref = useRef(opts);
  ref.current = opts;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (ref.current.enabled === false) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key)) { e.preventDefault(); ref.current.next(); }
      else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); ref.current.prev(); }
      else if (e.key === "Escape") ref.current.onEscape?.();
    };
    let x0: number | null = null, y0 = 0;
    const ts = (e: TouchEvent) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; };
    const te = (e: TouchEvent) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) (dx < 0 ? ref.current.next : ref.current.prev)();
      x0 = null;
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", ts, { passive: true });
    window.addEventListener("touchend", te);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("touchstart", ts); window.removeEventListener("touchend", te); };
  }, []);
}

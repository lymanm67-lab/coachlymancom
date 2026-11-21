import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Search, X } from "lucide-react";
import { setEbnSearchOpen } from "@/lib/ebnPrint";

/**
 * Keyword search for any Bobcat Hub page. Typing opens every collapsed section,
 * highlights each match and jumps between them, so hidden details are found too.
 */
export default function EBNPageSearch() {
  const [q, setQ] = useState("");
  const [count, setCount] = useState(0);
  const [at, setAt] = useState(0);
  const ranges = useRef<Range[]>([]);

  useEffect(() => {
    const term = q.trim().toLowerCase();
    setEbnSearchOpen(term.length >= 2);
    const t = setTimeout(() => {
      const root = document.querySelector(".ebn-shell main");
      const found: Range[] = [];
      if (root && term.length >= 2) {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
          acceptNode: (n) => (n.parentElement?.closest("[data-ebn-search],script,style") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
        });
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const text = (n.textContent ?? "").toLowerCase();
          for (let i = text.indexOf(term); i >= 0; i = text.indexOf(term, i + term.length)) {
            const r = document.createRange();
            r.setStart(n, i); r.setEnd(n, i + term.length);
            found.push(r);
          }
        }
      }
      ranges.current = found;
      setCount(found.length);
      setAt(0);
      const hl = (CSS as any).highlights;
      if (hl) { hl.delete("ebn-search"); if (found.length) hl.set("ebn-search", new (window as any).Highlight(...found)); }
    }, 150);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const r = ranges.current[at];
    if (!r) return;
    const hl = (CSS as any).highlights;
    if (hl) { hl.delete("ebn-search-current"); hl.set("ebn-search-current", new (window as any).Highlight(r)); }
    const box = r.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + box.top - window.innerHeight / 3, behavior: "smooth" });
  }, [at, count]);

  useEffect(() => () => {
    setEbnSearchOpen(false);
    const hl = (CSS as any).highlights; hl?.delete("ebn-search"); hl?.delete("ebn-search-current");
  }, []);

  const step = (d: number) => count && setAt((a) => (a + d + count) % count);

  return (
    <div data-ebn-search className="ebn-no-print sticky top-16 z-20 mb-6 flex items-center gap-2 rounded-full border border-emerald-700 bg-black/60 px-4 py-2 backdrop-blur">
      <Search className="h-4 w-4 shrink-0 text-emerald-300" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); step(e.shiftKey ? -1 : 1); } if (e.key === "Escape") setQ(""); }}
        placeholder="Search this page: hotel, tickets, sponsor, committee..."
        aria-label="Search this page"
        className="min-w-0 flex-1 bg-transparent text-sm text-emerald-50 outline-none placeholder:text-emerald-400"
      />
      {q.trim().length >= 2 && (
        <>
          <span className="shrink-0 text-xs text-emerald-300" aria-live="polite">{count ? `${at + 1} of ${count}` : "No matches"}</span>
          <button type="button" onClick={() => step(-1)} aria-label="Previous match" className="rounded-full p-1 text-emerald-200 hover:bg-emerald-900"><ChevronUp className="h-4 w-4" /></button>
          <button type="button" onClick={() => step(1)} aria-label="Next match" className="rounded-full p-1 text-emerald-200 hover:bg-emerald-900"><ChevronDown className="h-4 w-4" /></button>
        </>
      )}
      {q && <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="rounded-full p-1 text-emerald-200 hover:bg-emerald-900"><X className="h-4 w-4" /></button>}
    </div>
  );
}

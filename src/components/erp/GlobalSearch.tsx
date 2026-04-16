import { useState, useEffect, useRef } from "react";
import { Search, X, Users, Receipt, FolderKanban, FileText, Star } from "lucide-react";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

interface SearchResult {
  type: "client" | "invoice" | "project" | "agreement" | "document";
  id: string;
  label: string;
  sublabel?: string;
}

const typeIcons: Record<string, React.ElementType> = {
  client: Users,
  invoice: Receipt,
  project: FolderKanban,
  agreement: FileText,
  document: FileText,
};

const typeColors: Record<string, string> = {
  client: "text-blue-400",
  invoice: "text-emerald-400",
  project: "text-amber-400",
  agreement: "text-purple-400",
  document: "text-cyan-400",
};

interface GlobalSearchProps {
  onNavigate?: (type: string, id: string) => void;
}

const GlobalSearch = ({ onNavigate }: GlobalSearchProps) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen(true);
        setTimeout(() => inputRef.current?.focus(), 50);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    if (!query.trim() || query.length < 2) { setResults([]); return; }
    const timer = setTimeout(() => searchAll(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const searchAll = async (q: string) => {
    setLoading(true);
    const pattern = `%${q}%`;
    const all: SearchResult[] = [];

    const [clients, invoices, agreements] = await Promise.all([
      supabase.from("clients").select("id, name, company, email").ilike("name", pattern).limit(5),
      supabase.from("invoices").select("id, customer_name, status, amount_cents").or(`customer_name.ilike.${pattern},customer_email.ilike.${pattern}`).limit(5),
      supabase.from("agreements").select("id, title, status").ilike("title", pattern).limit(5),
    ]);

    clients.data?.forEach(c => all.push({ type: "client", id: c.id, label: c.name || "Unnamed", sublabel: c.company || c.email }));
    invoices.data?.forEach(i => all.push({ type: "invoice", id: i.id, label: i.customer_name || i.id.slice(0, 8), sublabel: `${i.status} · $${((i.amount_cents || 0) / 100).toFixed(0)}` }));
    agreements.data?.forEach(a => all.push({ type: "agreement", id: a.id, label: a.title, sublabel: a.status }));

    setResults(all);
    setLoading(false);
  };

  if (!open) {
    return (
      <button
        onClick={() => { setOpen(true); setTimeout(() => inputRef.current?.focus(), 50); }}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border/50 bg-muted/30 text-muted-foreground text-xs hover:bg-muted/60 transition-colors"
      >
        <Search className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Search...</span>
        <kbd className="hidden sm:inline text-[10px] bg-muted px-1.5 py-0.5 rounded font-mono">⌘K</kbd>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]" onClick={() => setOpen(false)}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        ref={containerRef}
        onClick={e => e.stopPropagation()}
        className="relative w-full max-w-lg bg-card border border-border rounded-xl shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-2 px-4 py-3 border-b border-border/50">
          <Search className="w-4 h-4 text-muted-foreground shrink-0" />
          <Input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search clients, invoices, agreements..."
            className="border-0 bg-transparent focus-visible:ring-0 px-0 text-sm"
          />
          <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto">
          {loading && <p className="text-xs text-muted-foreground p-4 text-center">Searching...</p>}
          {!loading && query.length >= 2 && results.length === 0 && (
            <p className="text-xs text-muted-foreground p-4 text-center">No results found</p>
          )}
          {results.map(r => {
            const Icon = typeIcons[r.type] || FileText;
            return (
              <button
                key={`${r.type}-${r.id}`}
                onClick={() => { onNavigate?.(r.type, r.id); setOpen(false); setQuery(""); }}
                className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-muted/50 transition-colors text-left"
              >
                <Icon className={cn("w-4 h-4 shrink-0", typeColors[r.type])} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground truncate">{r.label}</p>
                  {r.sublabel && <p className="text-xs text-muted-foreground truncate">{r.sublabel}</p>}
                </div>
                <span className="text-[10px] text-muted-foreground/60 uppercase">{r.type}</span>
              </button>
            );
          })}
          {!query && (
            <div className="p-4 text-center">
              <p className="text-xs text-muted-foreground">Type to search across your business data</p>
              <p className="text-[10px] text-muted-foreground/50 mt-1">Clients · Invoices · Agreements</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GlobalSearch;

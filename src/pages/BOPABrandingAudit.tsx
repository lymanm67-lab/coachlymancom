import { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, ShieldCheck, AlertTriangle, CheckCircle2, FileText, Search, Loader2 } from "lucide-react";
import { BackToERPButton } from "@/components/bopa/BackToERPButton";

// Lazy-load each source file at runtime (no eager bundling — keeps chunk size small).
const SOURCE_LOADERS = import.meta.glob("/src/**/*.{ts,tsx}", { query: "?raw", import: "default" }) as Record<string, () => Promise<string>>;

type Hit = {
  file: string;
  line: number;
  context: "jsx-text" | "attribute" | "title-tag" | "string-literal";
  snippet: string;
};

// User-visible patterns to scan
const PATTERNS: { context: Hit["context"]; re: RegExp }[] = [
  { context: "jsx-text", re: />([^<>{}\n]*\bBOPA\b[^<>{}\n]*)</g },
  { context: "title-tag", re: /<title>([^<]*\bBOPA\b[^<]*)<\/title>/g },
  { context: "attribute", re: /(?:title|placeholder|aria-label|alt|label)\s*=\s*"([^"]*\bBOPA\b[^"]*)"/g },
  // Loose string literal (lower confidence — flag for review)
  { context: "string-literal", re: /"([^"\n]*\bBOPA\b[^"\n]*)"/g },
];

// Identifier-shaped tokens that are NOT user-facing (component names, table names, etc.)
const isIdentifierToken = (text: string) => {
  const trimmed = text.trim();
  // Only contains identifier chars adjacent to BOPA?
  if (/^[A-Za-z0-9_./-]+$/.test(trimmed)) return true;
  // Looks like component name reference or import path
  if (/BOPA[A-Z][a-zA-Z]+/.test(trimmed) && !/\s/.test(trimmed)) return true;
  // snake_case table/column
  if (/bopa_[a-z_]+/.test(trimmed) && !/\s/.test(trimmed)) return true;
  return false;
};

const scanFile = (file: string, source: string): Hit[] => {
  const hits: Hit[] = [];
  const lines = source.split("\n");
  for (const { context, re } of PATTERNS) {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(source)) !== null) {
      const captured = m[1] ?? m[0];
      if (isIdentifierToken(captured)) continue;
      const upToMatch = source.slice(0, m.index);
      const line = upToMatch.split("\n").length;
      const lineText = lines[line - 1]?.trim() ?? captured.trim();
      hits.push({ file, line, context, snippet: lineText.slice(0, 200) });
    }
  }
  return hits;
};

const CTX_LABEL: Record<Hit["context"], string> = {
  "jsx-text": "Visible text",
  "title-tag": "Page <title>",
  "attribute": "JSX attribute",
  "string-literal": "String literal (review)",
};

const CTX_COLOR: Record<Hit["context"], string> = {
  "jsx-text": "text-destructive border-destructive/40",
  "title-tag": "text-destructive border-destructive/40",
  "attribute": "text-amber-400 border-amber-400/40",
  "string-literal": "text-muted-foreground border-border/40",
};

const BOPABrandingAudit = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const [filter, setFilter] = useState("");
  const [allHits, setAllHits] = useState<Hit[]>([]);
  const [scanning, setScanning] = useState(true);
  const filesScanned = Object.keys(SOURCE_LOADERS).length;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setScanning(true);
      const out: Hit[] = [];
      const entries = Object.entries(SOURCE_LOADERS);
      for (const [file, loader] of entries) {
        if (file.endsWith("BOPABrandingAudit.tsx")) continue;
        try {
          const source = await loader();
          if (typeof source === "string") out.push(...scanFile(file, source));
        } catch {
          // skip unreadable files
        }
      }
      if (cancelled) return;
      const seen = new Set<string>();
      const deduped = out.filter((h) => {
        const k = `${h.file}:${h.line}:${h.snippet}`;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      });
      setAllHits(deduped);
      setScanning(false);
    })();
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return allHits;
    return allHits.filter((h) =>
      h.file.toLowerCase().includes(q) ||
      h.snippet.toLowerCase().includes(q) ||
      h.context.includes(q)
    );
  }, [allHits, filter]);

  const byContext = useMemo(() => {
    const counts: Record<Hit["context"], number> = { "jsx-text": 0, "title-tag": 0, "attribute": 0, "string-literal": 0 };
    for (const h of allHits) counts[h.context]++;
    return counts;
  }, [allHits]);

  const grouped = useMemo(() => {
    const map = new Map<string, Hit[]>();
    for (const h of filtered) {
      const arr = map.get(h.file) ?? [];
      arr.push(h);
      map.set(h.file, arr);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  if (checking || !isAdmin) return null;

  const allClean = !scanning && allHits.length === 0;

  return (
    <>
      <Helmet><title>PASS Branding Audit</title></Helmet>
      <div className="min-h-screen bg-dark-section text-foreground p-6 md:p-10">
        <div className="max-w-5xl mx-auto space-y-5">
          <Link to="/admin/pass" className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1">
            <ArrowLeft className="w-3 h-3" /> Back to PASS
          </Link>

          <header className="flex flex-col md:flex-row md:items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-primary text-sm font-semibold mb-1">
                <ShieldCheck className="w-4 h-4" /> Branding Consistency
              </div>
              <h1 className="text-3xl font-heading font-bold">PASS Branding Audit</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Scans every source file for user-facing "BOPA" strings that should now read "PASS". Internal identifiers (component names, database tables) are excluded automatically.
              </p>
            </div>
          </header>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Stat label="Files scanned" value={filesScanned} icon={<FileText className="w-4 h-4 text-muted-foreground" />} />
            <Stat label="Visible text" value={byContext["jsx-text"]} icon={<AlertTriangle className="w-4 h-4 text-destructive" />} />
            <Stat label="Page titles" value={byContext["title-tag"]} icon={<AlertTriangle className="w-4 h-4 text-destructive" />} />
            <Stat label="Attributes" value={byContext["attribute"]} icon={<AlertTriangle className="w-4 h-4 text-amber-400" />} />
          </div>

          {scanning ? (
            <section className="bg-card/30 border border-border/40 rounded-lg p-6 flex items-center gap-3">
              <Loader2 className="w-5 h-5 text-primary animate-spin" />
              <p className="text-sm text-muted-foreground">Scanning {filesScanned} source files...</p>
            </section>
          ) : allClean ? (
            <section className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-6 flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="font-heading text-xl font-bold text-emerald-400">All clean — no user-facing "BOPA" strings detected</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Scanned {filesScanned} source files. Internal identifiers like <code className="text-xs bg-background/40 px-1 rounded">BOPAHub</code> and <code className="text-xs bg-background/40 px-1 rounded">bopa_opportunities</code> are excluded by design.
                </p>
              </div>
            </section>
          ) : (
            <>
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                <Input
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder="Filter by file, snippet, or context..."
                  className="h-9 pl-7 text-xs"
                />
              </div>

              <p className="text-xs text-muted-foreground">
                Showing <strong className="text-foreground">{filtered.length}</strong> of <strong className="text-foreground">{allHits.length}</strong> findings across <strong className="text-foreground">{grouped.length}</strong> files.
              </p>

              <ul className="space-y-4">
                {grouped.map(([file, hits]) => (
                  <li key={file} className="bg-card/30 border border-border/40 rounded-lg p-4">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <code className="text-xs text-foreground break-all">{file.replace("/src/", "src/")}</code>
                      <span className="text-[10px] uppercase text-muted-foreground shrink-0">{hits.length} hit{hits.length === 1 ? "" : "s"}</span>
                    </div>
                    <ol className="space-y-2">
                      {hits.map((h, i) => (
                        <li key={i} className="flex gap-2 text-xs">
                          <span className="text-muted-foreground tabular-nums shrink-0 w-10">L{h.line}</span>
                          <span className={`shrink-0 px-1.5 py-0.5 rounded border text-[10px] uppercase tracking-wide ${CTX_COLOR[h.context]}`}>
                            {CTX_LABEL[h.context]}
                          </span>
                          <code className="flex-1 min-w-0 text-foreground/80 bg-background/40 px-2 py-1 rounded break-all">
                            {h.snippet}
                          </code>
                        </li>
                      ))}
                    </ol>
                  </li>
                ))}
                {grouped.length === 0 && (
                  <li className="text-xs text-muted-foreground text-center py-6">No findings match the current filter.</li>
                )}
              </ul>
            </>
          )}

          <div className="pt-4 border-t border-border/30">
            <Button variant="outline" size="sm" onClick={() => window.location.reload()}>Re-scan</Button>
          </div>
        </div>
      </div>
      <BackToERPButton />
    </>
  );
};

const Stat = ({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) => (
  <div className="bg-card/30 border border-border/40 rounded-lg p-3">
    <div className="flex items-center justify-between">
      <span className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</span>
      {icon}
    </div>
    <div className="text-2xl font-heading font-bold mt-1">{value}</div>
  </div>
);

export default BOPABrandingAudit;

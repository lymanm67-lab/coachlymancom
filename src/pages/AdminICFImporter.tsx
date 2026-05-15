import { useState, useEffect, useCallback } from "react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Download, CheckCircle2, XCircle, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { toast } from "sonner";

interface ImportResult {
  url: string;
  status: "ok" | "error";
  name?: string;
  error?: string;
}

interface Directory {
  label: string;
  searchUrl: string;
  hint: string;
  example?: string;
}

const DIRECTORIES: Record<string, Directory> = {
  "ICF Directory": {
    label: "ICF (International Coaching Federation)",
    searchUrl: "https://apps.coachingfederation.org/eweb/CCFDynamicPage.aspx?webcode=ccfcoachfinder",
    hint: "Search ICF, open each profile, copy URL.",
    example: "https://apps.coachingfederation.org/eweb/CCFDynamicPage.aspx?webcode=ccfcoachprofileview&coachcstkey=...",
  },
  "Noomii": {
    label: "Noomii",
    searchUrl: "https://www.noomii.com/coaches",
    hint: "Browse Noomii by city/specialty, copy each coach profile URL.",
    example: "https://www.noomii.com/coach/12345-coach-name",
  },
  "LifeCoachHub": {
    label: "LifeCoachHub",
    searchUrl: "https://www.lifecoachhub.com/coaches",
    hint: "Filter by location/niche, copy profile URLs.",
    example: "https://www.lifecoachhub.com/coach/coach-name",
  },
  "CoachFinder": {
    label: "CoachFinder",
    searchUrl: "https://www.coachfinder.com/find-a-coach",
    hint: "Find coaches by category, copy profile links.",
  },
  "ICA Coach Directory": {
    label: "ICA (International Coach Academy)",
    searchUrl: "https://coachcampus.com/coach-directory/",
    hint: "Browse ICA grads, copy each profile URL.",
  },
  "BetterUp Coaches": {
    label: "BetterUp Coaches",
    searchUrl: "https://www.betterup.com/coaches",
    hint: "BetterUp coach profile URLs.",
  },
  "CoachingFederation Coach.me": {
    label: "Coach.me",
    searchUrl: "https://www.coach.me/coaches",
    hint: "Coach.me profile URLs.",
  },
  "EMCC Global": {
    label: "EMCC Global",
    searchUrl: "https://www.emccglobal.org/leadership-development/find-a-mentor-coach/",
    hint: "European Mentoring & Coaching Council directory.",
  },
  "Other": {
    label: "Other directory",
    searchUrl: "https://www.google.com/search?q=top+life+coach+directories+united+states",
    hint: "Any other coaching directory profile URLs.",
  },
};

const ICF_DEFAULT = "https://apps.coachingfederation.org/eweb/CCFDynamicPage.aspx?webcode=ccfcoachprofileview&coachcstkey=C4E82541-D8DC-48FB-A821-A91E82496EA5";

const AdminICFImporter = () => {
  useRequireAdmin();
  const [source, setSource] = useState<string>("ICF Directory");
  const [urls, setUrls] = useState(ICF_DEFAULT);
  const [listingUrl, setListingUrl] = useState("");
  const [maxCount, setMaxCount] = useState(25);
  const [pastedText, setPastedText] = useState("");
  const [enrichEmail, setEnrichEmail] = useState(true);
  const [loading, setLoading] = useState(false);
  const [backfilling, setBackfilling] = useState(false);
  const [placeholderCount, setPlaceholderCount] = useState<number | null>(null);
  const [results, setResults] = useState<ImportResult[]>([]);

  const refreshPlaceholderCount = useCallback(async () => {
    const { count } = await supabase
      .from("clients")
      .select("id", { count: "exact", head: true })
      .eq("lead_source", source)
      .like("email", "%@no-email.directory");
    setPlaceholderCount(count ?? 0);
  }, [source]);

  useEffect(() => { refreshPlaceholderCount(); }, [refreshPlaceholderCount]);

  const runBackfill = async () => {
    setBackfilling(true);
    try {
      const { data, error } = await supabase.functions.invoke("import-icf-coaches", {
        body: { mode: "backfill", source, limit: 25 },
      });
      if (error) throw error;
      toast.success(`Backfill: ${data.enriched}/${data.scanned} got real emails from ${source} profiles`);
      setResults((data.results || []).map((r: any) => ({
        url: r.email || "—",
        name: r.name,
        status: r.status === "ok" ? "ok" as const : "error" as const,
        error: r.error || (r.status === "skip" ? "no email on profile" : undefined),
      })));
      await refreshPlaceholderCount();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Backfill failed");
    } finally {
      setBackfilling(false);
    }
  };

  const dir = DIRECTORIES[source];

  const runImport = async () => {
    const list = urls.split(/\s+/).map(u => u.trim()).filter(u => u.startsWith("http"));
    const hasListing = listingUrl.trim().startsWith("http");
    const hasPasted = pastedText.trim().length > 20;
    if (list.length === 0 && !hasListing && !hasPasted) { toast.error("Paste profile URLs, a listing URL, or raw card text"); return; }
    if (list.length > 100) { toast.error("Max 100 URLs per batch"); return; }

    setLoading(true); setResults([]);
    try {
      const { data, error } = await supabase.functions.invoke("import-icf-coaches", {
        body: {
          urls: list,
          source,
          enrichEmail,
          ...(hasListing ? { listingUrl: listingUrl.trim(), maxCount } : {}),
          ...(hasPasted ? { pastedText: pastedText.trim(), maxCount } : {}),
        },
      });
      if (error) throw error;
      setResults(data.results || []);
      const mode = data.mode ? ` [${data.mode}]` : "";
      const enriched = data.enriched ? ` · ${data.enriched} emails found` : "";
      toast.success(`Imported ${data.ok}/${data.total} from ${source}${mode}${enriched}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Import failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <Helmet><title>Coach Directory Importer | Coach Lyman</title></Helmet>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Coach Directory Importer</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Import coaches from ICF, Noomii, LifeCoachHub, CoachFinder, ICA, BetterUp, Coach.me, EMCC, or any other directory. Each URL is scraped, parsed by AI, and inserted into your Clients table.
          </p>
        </div>

        <Card className="p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Source directory</label>
              <Select value={source} onValueChange={setSource}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(DIRECTORIES).map(([key, d]) => (
                    <SelectItem key={key} value={key}>{d.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button asChild variant="outline" className="w-full">
                <a href={dir.searchUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Open {source}
                </a>
              </Button>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">{dir.hint}{dir.example && ` Example: ${dir.example}`}</p>

          <div className="rounded-md border border-border/60 bg-muted/30 p-3 space-y-2">
            <p className="text-xs font-semibold">Auto-discover from listing/search URL (optional)</p>
            <p className="text-xs text-muted-foreground">
              Paste a filtered ICF/Noomii/etc. search results URL. We'll scrape it, find profile links, and import the first N.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
              <Input
                className="md:col-span-3 text-xs"
                placeholder="https://apps.coachingfederation.org/eweb/...?webcode=ccfcoachfinder&..."
                value={listingUrl}
                onChange={e => setListingUrl(e.target.value)}
              />
              <Input
                type="number"
                min={1}
                max={100}
                value={maxCount}
                onChange={e => setMaxCount(Math.min(100, Math.max(1, parseInt(e.target.value) || 25)))}
                placeholder="Max coaches"
              />
            </div>
          </div>

          <Textarea
            value={urls}
            onChange={e => setUrls(e.target.value)}
            placeholder="OR paste profile URLs directly, one per line"
            rows={5}
            className="font-mono text-xs"
          />

          <div className="rounded-md border border-border/60 bg-muted/30 p-3 space-y-2">
            <p className="text-xs font-semibold">OR paste raw text from the directory page</p>
            <p className="text-xs text-muted-foreground">
              Select the coach cards on the page (Ctrl/Cmd+A on the results area) and paste below. AI extracts name, credential, rate, and location into Clients (no website scrape needed). Limit set by "Max coaches" above.
            </p>
            <Textarea
              value={pastedText}
              onChange={e => setPastedText(e.target.value)}
              placeholder={"James Abate, ACC\n$150-249 per hour\nHuntersville, NC UNITED STATES\n\nMr. Vito Abate\nLess than $150/hour\nwaltham, MA UNITED STATES\n..."}
              rows={8}
              className="text-xs"
            />
            <label className="flex items-center gap-2 text-xs cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={enrichEmail}
                onChange={e => setEnrichEmail(e.target.checked)}
                className="rounded border-border"
              />
              <span>Find email addresses via Apollo / Hunter (uses enrichment credits)</span>
            </label>
          </div>
          <div className="rounded-md border border-amber-500/40 bg-amber-500/5 p-3 space-y-2">
            <p className="text-xs font-semibold">Skip scraping — pull coaches from Apollo by title</p>
            <p className="text-xs text-muted-foreground">
              ICF's directory is a JavaScript app that often blocks scrapers. If the listing returns 0 coaches, use this instead. Searches Apollo for people in the <strong>United States</strong> whose title contains "ICF Coach", "Certified Coach", "Executive Coach", "Life Coach", or "Business Coach". Imports up to "Max coaches" results with verified emails.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                setLoading(true); setResults([]);
                try {
                  const { data, error } = await supabase.functions.invoke("import-icf-coaches", {
                    body: { mode: "apollo-title", source: "Apollo Coach Search", perPage: Math.min(maxCount, 100), limit: maxCount, locations: ["United States"] },
                  });
                  if (error) throw error;
                  if (data?.error) { toast.error(data.error); return; }
                  setResults(data.results || []);
                  toast.success(`Apollo: imported ${data.ok}/${data.total} coaches`);
                } catch (e) {
                  toast.error(e instanceof Error ? e.message : "Apollo search failed");
                } finally { setLoading(false); }
              }}
              disabled={loading || backfilling}
              title="Requires a paid Apollo plan (Basic or higher)"
            >
              Use Apollo title search instead (paid Apollo plan)
            </Button>
            </Button>
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap">
            <p className="text-xs text-muted-foreground">Max 100 URLs per batch. Tagged as "{source}".</p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={runBackfill} disabled={backfilling || loading} title="Visit each existing coach's ICF profile and pull their email">
                {backfilling ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Backfill emails ({placeholderCount ?? "…"} left)
              </Button>
              <Button onClick={runImport} disabled={loading || backfilling}>
                {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
                Import to Clients
              </Button>
            </div>
          </div>
        </Card>

        {results.length > 0 && (
          <Card className="p-4">
            <h2 className="font-semibold mb-3 text-sm">
              Results: {results.filter(r => r.status === "ok").length} / {results.length} imported
            </h2>
            <div className="space-y-1.5 max-h-96 overflow-y-auto">
              {results.map((r, i) => (
                <div key={i} className="flex items-start gap-2 text-xs border-b border-border/40 pb-1.5">
                  {r.status === "ok"
                    ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    : <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate">{r.name || r.url}</p>
                    {r.error && <p className="text-red-400 truncate">{r.error}</p>}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AdminICFImporter;

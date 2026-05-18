import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, Sparkles, Trash2, ExternalLink } from "lucide-react";
import { toast } from "sonner";

type Audit = {
  id: string;
  page_url: string;
  page_title: string | null;
  business_lane: string | null;
  seo_score: number | null;
  ai_score: number | null;
  trust_score: number | null;
  conversion_score: number | null;
  overall_score: number | null;
  strengths: any;
  recommendations: any;
  last_audited_at: string | null;
};

const sevColor = (s: string) => s === "red" ? "bg-destructive/15 text-destructive" : s === "yellow" ? "bg-amber-500/15 text-amber-700 dark:text-amber-400" : "bg-green-500/15 text-green-700 dark:text-green-400";
const scoreCol = (n: number | null) => n == null ? "text-muted-foreground" : n >= 80 ? "text-green-600" : n >= 60 ? "text-amber-600" : "text-destructive";

export default function PageAuditTab() {
  const [rows, setRows] = useState<Audit[]>([]);
  const [loading, setLoading] = useState(true);
  const [url, setUrl] = useState("https://www.coachlyman.com/");
  const [lane, setLane] = useState("shared");
  const [running, setRunning] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("seo_page_audits").select("*").order("last_audited_at", { ascending: false, nullsFirst: false });
    if (error) toast.error(error.message); else setRows((data as Audit[]) ?? []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const audit = async (pageUrl?: string, businessLane?: string) => {
    const u = (pageUrl ?? url).trim();
    if (!u.startsWith("http")) return toast.error("Full URL required (https://...)");
    setRunning(true);
    try {
      const { data, error } = await supabase.functions.invoke("seo-page-audit", {
        body: { page_url: u, business_lane: businessLane ?? lane },
      });
      if (error) throw error;
      toast.success(data?.cache_hit ? "Loaded from cache" : "Audit complete");
      load();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setRunning(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this audit?")) return;
    const { error } = await supabase.from("seo_page_audits").delete().eq("id", id);
    if (error) toast.error(error.message); else load();
  };

  return (
    <div className="space-y-4">
      <div className="rounded-lg border bg-muted/30 p-3">
        <div className="flex flex-col md:flex-row gap-2">
          <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://www.coachlyman.com/strategy-call" />
          <select value={lane} onChange={(e) => setLane(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
            <option value="shared">Shared</option>
            <option value="coaching">Coaching</option>
            <option value="compliance">Compliance</option>
            <option value="sacred_greeks">Sacred Greeks</option>
          </select>
          <Button onClick={() => audit()} disabled={running} className="gap-1">
            {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />} Audit Page
          </Button>
        </div>
        <p className="text-[11px] text-muted-foreground mt-2">Scores 4 dimensions: SEO, AI-search readiness, Trust (E-E-A-T), Conversion. 24h cached.</p>
      </div>

      {loading ? (
        <div className="py-10 grid place-items-center"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>
      ) : rows.length === 0 ? (
        <div className="py-10 text-center text-sm text-muted-foreground">No audits yet. Run one above.</div>
      ) : (
        <div className="space-y-2">
          {rows.map(r => (
            <div key={r.id} className="border rounded-lg overflow-hidden">
              <div className="p-3 flex items-center gap-3 hover:bg-muted/20 cursor-pointer" onClick={() => setExpanded(expanded === r.id ? null : r.id)}>
                <div className={`text-2xl font-bold w-12 text-center ${scoreCol(r.overall_score)}`}>{r.overall_score ?? "—"}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{r.page_title || r.page_url}</p>
                  <p className="text-[11px] text-muted-foreground truncate">{r.page_url}</p>
                </div>
                <div className="hidden md:flex gap-3 text-[11px]">
                  <span>SEO <b className={scoreCol(r.seo_score)}>{r.seo_score ?? "—"}</b></span>
                  <span>AI <b className={scoreCol(r.ai_score)}>{r.ai_score ?? "—"}</b></span>
                  <span>Trust <b className={scoreCol(r.trust_score)}>{r.trust_score ?? "—"}</b></span>
                  <span>Conv <b className={scoreCol(r.conversion_score)}>{r.conversion_score ?? "—"}</b></span>
                </div>
                <Badge variant="outline" className="text-[10px]">{r.business_lane}</Badge>
                <Button size="sm" variant="ghost" className="h-7 px-2" onClick={(e) => { e.stopPropagation(); audit(r.page_url, r.business_lane ?? "shared"); }} disabled={running}>
                  <Sparkles className="w-3 h-3" />
                </Button>
                <a href={r.page_url} target="_blank" rel="noopener" onClick={(e) => e.stopPropagation()} className="text-muted-foreground hover:text-foreground">
                  <ExternalLink className="w-3 h-3" />
                </a>
                <Button size="sm" variant="ghost" className="h-7 px-2 text-destructive" onClick={(e) => { e.stopPropagation(); remove(r.id); }}>
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
              {expanded === r.id && (
                <div className="p-3 border-t bg-muted/10 space-y-3">
                  {Array.isArray(r.strengths) && r.strengths.length > 0 && (
                    <div>
                      <p className="text-[11px] font-semibold text-green-600 mb-1">Strengths</p>
                      <ul className="text-xs space-y-1">{r.strengths.map((s: string, i: number) => <li key={i}>✓ {s}</li>)}</ul>
                    </div>
                  )}
                  {Array.isArray(r.recommendations) && r.recommendations.length > 0 && (
                    <div>
                      <p className="text-[11px] font-semibold text-muted-foreground mb-1">Recommendations</p>
                      <div className="space-y-1">
                        {r.recommendations.map((rec: any, i: number) => (
                          <div key={i} className="flex items-start gap-2 text-xs">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${sevColor(rec.severity)}`}>{rec.category}</span>
                            <span className="flex-1">{rec.action}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Loader2, Download, CheckCircle2, XCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { toast } from "sonner";

interface ImportResult {
  url: string;
  status: "ok" | "error";
  name?: string;
  error?: string;
}

const DEFAULT_URL = "https://apps.coachingfederation.org/eweb/CCFDynamicPage.aspx?webcode=ccfcoachprofileview&coachcstkey=C4E82541-D8DC-48FB-A821-A91E82496EA5";

const AdminICFImporter = () => {
  useRequireAdmin();
  const [urls, setUrls] = useState(DEFAULT_URL);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<ImportResult[]>([]);

  const runImport = async () => {
    const list = urls.split(/\s+/).map(u => u.trim()).filter(u => u.startsWith("http"));
    if (list.length === 0) { toast.error("Paste at least one ICF profile URL"); return; }
    if (list.length > 50) { toast.error("Max 50 URLs per batch"); return; }

    setLoading(true); setResults([]);
    try {
      const { data, error } = await supabase.functions.invoke("import-icf-coaches", { body: { urls: list } });
      if (error) throw error;
      setResults(data.results || []);
      toast.success(`Imported ${data.ok}/${data.total} coaches into clients`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Import failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <Helmet><title>ICF Coach Importer | Coach Lyman</title></Helmet>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">ICF Directory Importer</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Paste ICF coach profile URLs (one per line). Each will be scraped, parsed, and inserted into your Clients table with lead source "ICF Directory".
          </p>
        </div>

        <Card className="p-4 space-y-3">
          <Textarea
            value={urls}
            onChange={e => setUrls(e.target.value)}
            placeholder="https://apps.coachingfederation.org/eweb/CCFDynamicPage.aspx?..."
            rows={8}
            className="font-mono text-xs"
          />
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              Tip: Search the ICF directory in your browser, copy each profile URL, paste here. Max 50 per batch.
            </p>
            <Button onClick={runImport} disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
              Import to Clients
            </Button>
          </div>
        </Card>

        {results.length > 0 && (
          <Card className="p-4">
            <h2 className="font-semibold mb-3 text-sm">Results</h2>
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

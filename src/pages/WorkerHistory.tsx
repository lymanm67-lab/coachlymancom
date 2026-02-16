import { useEffect, useState } from "react";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Clock, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import { useIsMobile } from "@/hooks/use-mobile";

const WorkerHistory = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const [runs, setRuns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const isMobile = useIsMobile();

  useEffect(() => {
    const fetchHistory = async () => {
      const { data: session } = await supabase.auth.getSession();
      const uid = session?.session?.user?.id;
      if (!uid) { setLoading(false); return; }

      const { data } = await supabase
        .from("worker_runs")
        .select("*, workers(name, slug), worker_outputs(fields_json)")
        .eq("user_id", uid)
        .order("created_at", { ascending: false })
        .limit(50);

      setRuns(data || []);
      setLoading(false);
    };
    fetchHistory();
  }, []);

  const copyOutput = (id: string, json: any) => {
    navigator.clipboard.writeText(JSON.stringify(json, null, 2));
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (checking || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>History | Clarity Suite</title>
      </Helmet>
      {isMobile && <Header />}

      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8 flex items-center gap-2">
          <Clock className="w-7 h-7" /> History
        </h1>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin" /></div>
        ) : runs.length === 0 ? (
          <p className="text-muted-foreground">No saved outputs yet. Run a tool from the Clarity Suite to get started.</p>
        ) : (
          <div className="space-y-4">
            {runs.map((run) => {
              const output = run.worker_outputs?.[0]?.fields_json;
              return (
                <Card key={run.id}>
                  <CardHeader className="pb-2 flex flex-row items-center justify-between">
                    <div>
                      <CardTitle className="text-base">{run.workers?.name || "Worker"}</CardTitle>
                      <p className="text-xs text-muted-foreground">
                        {new Date(run.created_at).toLocaleDateString()} · {run.status}
                      </p>
                    </div>
                    {output && (
                      <Button variant="ghost" size="sm" onClick={() => copyOutput(run.id, output)}>
                        {copiedId === run.id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </Button>
                    )}
                  </CardHeader>
                  {output && (
                    <CardContent>
                      {Object.entries(output).slice(0, 3).map(([key, value]) => (
                        <div key={key} className="mb-2">
                          <span className="text-xs font-semibold text-muted-foreground">
                            {key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                          </span>
                          <p className="text-sm">{Array.isArray(value) ? (value as string[]).join(", ") : String(value)}</p>
                        </div>
                      ))}
                    </CardContent>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkerHistory;

import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, ArrowRight } from "lucide-react";

const STAGES = [
  { id: "lead", label: "Leads", color: "border-sky-500/40", headerColor: "text-sky-400" },
  { id: "prospect", label: "Prospects", color: "border-amber-500/40", headerColor: "text-amber-400" },
  { id: "proposal", label: "Proposal Sent", color: "border-violet-500/40", headerColor: "text-violet-400" },
  { id: "negotiation", label: "Negotiation", color: "border-orange-500/40", headerColor: "text-orange-400" },
  { id: "active", label: "Active Clients", color: "border-emerald-500/40", headerColor: "text-emerald-400" },
  { id: "churned", label: "Churned", color: "border-red-500/40", headerColor: "text-red-400" },
];

type Client = { id: string; name: string; email: string; company: string | null; pipeline_stage: string; created_at: string };

const CRMPipeline = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("clients")
      .select("id, name, email, company, pipeline_stage, created_at")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data) setClients(data as Client[]);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="flex justify-center py-10"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="mt-4">
      <div className="flex items-center gap-2 mb-4">
        {STAGES.map((s, i) => (
          <div key={s.id} className="flex items-center gap-1">
            <span className={`text-[10px] font-semibold ${s.headerColor}`}>{s.label}</span>
            <Badge variant="outline" className="text-[9px] h-4 px-1">{clients.filter((c) => c.pipeline_stage === s.id).length}</Badge>
            {i < STAGES.length - 1 && <ArrowRight className="w-3 h-3 text-muted-foreground/30 mx-1" />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {STAGES.map((stage) => {
          const stageClients = clients.filter((c) => c.pipeline_stage === stage.id);
          return (
            <div key={stage.id} className={`rounded-lg border ${stage.color} bg-card/40 p-3 min-h-[200px]`}>
              <h3 className={`text-xs font-bold ${stage.headerColor} mb-3`}>
                {stage.label} ({stageClients.length})
              </h3>
              <div className="space-y-2">
                {stageClients.length === 0 ? (
                  <p className="text-[10px] text-muted-foreground/50 text-center py-4">No contacts</p>
                ) : (
                  stageClients.slice(0, 10).map((c) => (
                    <Card key={c.id} className="bg-card/80 border-border/20">
                      <CardContent className="p-2">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                            <User className="w-3 h-3 text-primary" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] font-medium text-foreground truncate">{c.name}</p>
                            <p className="text-[9px] text-muted-foreground truncate">{c.company || c.email}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
                {stageClients.length > 10 && (
                  <p className="text-[9px] text-muted-foreground text-center">+{stageClients.length - 10} more</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CRMPipeline;

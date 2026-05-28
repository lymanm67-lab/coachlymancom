import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AgentCard, AgentRow } from "../shared/AgentCard";
import { Skeleton } from "@/components/ui/skeleton";

export function AgentsTab() {
  const [agents, setAgents] = useState<AgentRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("ai_agents").select("*").order("sort_order").then(({ data }) => {
      setAgents((data as AgentRow[]) || []);
      setLoading(false);
    });
  }, []);

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Treat each AI tool as a specialized partner. Copy the recommended prompt, then log when you assign or review the work.
      </p>
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-72" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {agents.map((a) => <AgentCard key={a.id} agent={a} />)}
        </div>
      )}
    </div>
  );
}

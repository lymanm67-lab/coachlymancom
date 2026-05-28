import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AgentCard, AgentRow } from "../shared/AgentCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ApprovalBadge } from "../shared/ApprovalBadge";
import { TaskRow } from "../shared/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Bot, Workflow, BookOpen, ShieldCheck } from "lucide-react";

export function DashboardTab({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const [agents, setAgents] = useState<AgentRow[]>([]);
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [a, t] = await Promise.all([
        supabase.from("ai_agents").select("*").order("sort_order"),
        supabase.from("ai_tasks").select("*").order("created_at", { ascending: false }).limit(5),
      ]);
      setAgents((a.data as AgentRow[]) || []);
      setTasks((t.data as TaskRow[]) || []);
      setLoading(false);
    })();
  }, []);

  const quick = [
    { label: "Open Task Router", icon: Bot, tab: "router" },
    { label: "Browse Workflows", icon: Workflow, tab: "workflows" },
    { label: "Prompt Library", icon: BookOpen, tab: "prompts" },
    { label: "Run Review Checklist", icon: ShieldCheck, tab: "review" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {quick.map((q) => (
          <button
            key={q.tab}
            onClick={() => onNavigate(q.tab)}
            className="flex items-center gap-2 p-3 rounded-lg border border-border/40 bg-card/60 hover:bg-card hover:border-amber-400/40 transition-colors text-left"
          >
            <q.icon className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="text-sm font-medium text-foreground">{q.label}</span>
          </button>
        ))}
      </div>

      <div>
        <h3 className="text-sm font-heading font-semibold text-foreground mb-3">Your 5 AI Agents</h3>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-40" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {agents.map((a) => <AgentCard key={a.id} agent={a} compact />)}
          </div>
        )}
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-heading">Recent Tasks</CardTitle>
        </CardHeader>
        <CardContent>
          {tasks.length === 0 ? (
            <p className="text-xs text-muted-foreground">No tasks logged yet. Assign one from an agent card or use the Task Router.</p>
          ) : (
            <ul className="divide-y divide-border/40">
              {tasks.map((t) => (
                <li key={t.id} className="py-2 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm text-foreground truncate">{t.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {t.recommended_agent || "—"} · {t.status}
                    </div>
                  </div>
                  <ApprovalBadge level={t.approval_level} short />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

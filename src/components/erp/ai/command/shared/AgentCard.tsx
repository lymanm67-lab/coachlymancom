import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Copy, CheckCircle2, ClipboardCheck } from "lucide-react";
import * as Icons from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";

export interface AgentRow {
  id: string;
  slug: string;
  agent_name: string;
  tool_name: string;
  role: string;
  best_tasks: string[];
  avoid_tasks: string[];
  default_prompt: string;
  approval_notes: string;
  workspace_tags: string[];
  icon: string;
  accent_color: string;
}

const accentMap: Record<string, string> = {
  gold: "text-amber-400 border-amber-400/30",
  teal: "text-teal-300 border-teal-400/30",
  sky: "text-sky-300 border-sky-400/30",
  amber: "text-amber-300 border-amber-400/30",
  rose: "text-rose-300 border-rose-400/30",
};

export function AgentCard({ agent, compact = false }: { agent: AgentRow; compact?: boolean }) {
  const [assigning, setAssigning] = useState(false);
  const Icon = ((Icons as unknown) as Record<string, React.ComponentType<{ className?: string }>>)[agent.icon] || Icons.Bot;
  const accent = accentMap[agent.accent_color] || accentMap.gold;

  const copyPrompt = async () => {
    await navigator.clipboard.writeText(agent.default_prompt);
    toast({ title: "Prompt copied", description: `${agent.tool_name} prompt is on your clipboard.` });
  };

  const markAssigned = async () => {
    setAssigning(true);
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) {
      toast({ title: "Sign in required", variant: "destructive" });
      setAssigning(false);
      return;
    }
    const { error } = await supabase.from("ai_tasks").insert({
      user_id: u.user.id,
      title: `Task assigned to ${agent.tool_name}`,
      description: agent.role,
      recommended_agent: agent.tool_name,
      approval_level: "yellow",
      status: "assigned",
    });
    setAssigning(false);
    if (error) toast({ title: "Could not assign", description: error.message, variant: "destructive" });
    else toast({ title: "Task assigned", description: `Logged a new task for ${agent.tool_name}.` });
  };

  const markReviewed = async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { error } = await supabase.from("ai_tasks").insert({
      user_id: u.user.id,
      title: `Reviewed ${agent.tool_name} output`,
      recommended_agent: agent.tool_name,
      approval_level: "green",
      status: "done",
      final_review_completed: true,
    });
    if (error) toast({ title: "Could not log review", description: error.message, variant: "destructive" });
    else toast({ title: "Review logged", description: "Marked as reviewed in your task log." });
  };

  return (
    <Card className={`border ${accent.includes("border") ? accent.split(" ").find((c) => c.startsWith("border-")) : ""} bg-card/60 hover:bg-card/80 transition-colors`}>
      <CardHeader className="pb-3">
        <div className="flex items-start gap-3">
          <div className={`w-10 h-10 rounded-lg bg-muted/40 flex items-center justify-center ${accent.split(" ")[0]}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base font-heading text-foreground leading-tight">
              {agent.agent_name}
            </CardTitle>
            <div className="text-xs text-muted-foreground mt-0.5">{agent.tool_name}</div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground leading-relaxed">{agent.role}</p>

        {!compact && (
          <>
            <div>
              <div className="text-xs font-semibold text-foreground mb-1.5">Best for</div>
              <div className="flex flex-wrap gap-1">
                {agent.best_tasks.slice(0, 5).map((t) => (
                  <Badge key={t} variant="secondary" className="text-[10px] font-normal">{t}</Badge>
                ))}
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold text-foreground mb-1.5">Not for</div>
              <div className="flex flex-wrap gap-1">
                {agent.avoid_tasks.slice(0, 3).map((t) => (
                  <Badge key={t} variant="outline" className="text-[10px] font-normal text-muted-foreground">{t}</Badge>
                ))}
              </div>
            </div>
            {agent.approval_notes && (
              <div className="text-xs text-amber-300/80 bg-amber-500/5 border border-amber-500/20 rounded p-2">
                {agent.approval_notes}
              </div>
            )}
          </>
        )}

        <div className="flex flex-wrap gap-2 pt-1">
          <Button size="sm" variant="outline" className="text-xs gap-1.5" onClick={copyPrompt}>
            <Copy className="w-3 h-3" /> Copy prompt
          </Button>
          <Button size="sm" variant="outline" className="text-xs gap-1.5" onClick={markAssigned} disabled={assigning}>
            <CheckCircle2 className="w-3 h-3" /> Assigned
          </Button>
          <Button size="sm" variant="outline" className="text-xs gap-1.5" onClick={markReviewed}>
            <ClipboardCheck className="w-3 h-3" /> Reviewed
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

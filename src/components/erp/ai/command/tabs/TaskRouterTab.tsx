import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ApprovalBadge, ApprovalLevel } from "../shared/ApprovalBadge";
import { toast } from "@/hooks/use-toast";
import { Loader2, Copy, AlertTriangle, Sparkles } from "lucide-react";

interface RouteResult {
  primary_agent: string;
  secondary_agent: string | null;
  approval_level: ApprovalLevel;
  workflow: string[];
  copy_prompt: string;
  risk_warning: string | null;
  rationale: string;
}

const AGENT_LABEL: Record<string, string> = {
  chatgpt: "ChatGPT",
  perplexity: "Perplexity",
  manus: "Manus.im",
  claude: "Claude",
  gamma: "Gamma.ai",
};

export function TaskRouterTab() {
  const [task, setTask] = useState("");
  const [workspace, setWorkspace] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RouteResult | null>(null);

  const route = async () => {
    if (task.trim().length < 5) {
      toast({ title: "Describe the task", description: "At least 5 characters.", variant: "destructive" });
      return;
    }
    setLoading(true);
    setResult(null);
    const { data, error } = await supabase.functions.invoke("ai-task-router", {
      body: { task, workspace: workspace || undefined },
    });
    setLoading(false);
    if (error || (data as { error?: string })?.error) {
      toast({ title: "Routing failed", description: error?.message || (data as { error?: string })?.error || "Try again.", variant: "destructive" });
      return;
    }
    setResult(data as RouteResult);
  };

  const copyPrompt = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result.copy_prompt);
    toast({ title: "Prompt copied" });
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-heading">Describe the task</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            placeholder="e.g. Draft a DODD compliance overview email for a new agency client, with current 2026 guidance."
            value={task}
            onChange={(e) => setTask(e.target.value)}
            rows={4}
          />
          <input
            type="text"
            placeholder="Optional workspace (fdca, fdl, sacred-greeks, speaking, ops)"
            value={workspace}
            onChange={(e) => setWorkspace(e.target.value)}
            className="w-full text-sm px-3 py-2 rounded-md border border-input bg-background"
          />
          <Button onClick={route} disabled={loading} className="gap-2">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            Route this task
          </Button>
        </CardContent>
      </Card>

      {result && (
        <Card className="border-amber-400/30 bg-card/60">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <CardTitle className="text-base font-heading">Recommendation</CardTitle>
              <ApprovalBadge level={result.approval_level} />
            </div>
            <p className="text-xs text-muted-foreground italic">{result.rationale}</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs text-muted-foreground">Primary agent</div>
                <div className="text-base font-semibold text-amber-300">{AGENT_LABEL[result.primary_agent] || result.primary_agent}</div>
              </div>
              {result.secondary_agent && (
                <div>
                  <div className="text-xs text-muted-foreground">Secondary agent</div>
                  <div className="text-base font-semibold text-sky-300">{AGENT_LABEL[result.secondary_agent] || result.secondary_agent}</div>
                </div>
              )}
            </div>

            {result.risk_warning && (
              <div className="flex gap-2 text-xs text-red-200 bg-red-500/10 border border-red-500/40 rounded p-3">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{result.risk_warning}</span>
              </div>
            )}

            <div>
              <div className="text-xs font-semibold text-foreground mb-2">Suggested workflow</div>
              <ol className="space-y-1.5 text-sm text-muted-foreground list-decimal list-inside">
                {result.workflow.map((s, i) => <li key={i}>{s}</li>)}
              </ol>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="text-xs font-semibold text-foreground">Copy-ready prompt</div>
                <Button size="sm" variant="outline" className="text-xs gap-1.5" onClick={copyPrompt}>
                  <Copy className="w-3 h-3" /> Copy
                </Button>
              </div>
              <pre className="whitespace-pre-wrap text-xs text-foreground bg-muted/40 rounded p-3 border border-border/40">
{result.copy_prompt}
              </pre>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

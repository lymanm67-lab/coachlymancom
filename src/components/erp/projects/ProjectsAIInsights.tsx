import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bot, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const ProjectsAIInsights = () => {
  const [insight, setInsight] = useState("");
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const [{ data: projects }, { data: tasks }] = await Promise.all([
        supabase.from("projects").select("name, status, priority, due_date, progress_pct, budget_cents"),
        supabase.from("project_tasks").select("title, status, priority, due_date"),
      ]);

      const overdue = (projects || []).filter(p => p.due_date && p.due_date < new Date().toISOString().split("T")[0] && p.status !== "completed");
      const openTasks = (tasks || []).filter(t => t.status !== "done");

      const prompt = `You are a Project Delivery Advisor for a solo founder. Analyze:
- ${(projects || []).length} projects (${overdue.length} overdue)
- ${(tasks || []).length} total tasks (${openTasks.length} open)
- Projects: ${JSON.stringify((projects || []).slice(0, 10))}
- Open tasks: ${JSON.stringify(openTasks.slice(0, 15))}

Give 3-4 actionable recommendations on prioritization, risk mitigation, and delivery velocity. Be concise, use bullet points.`;

      const { data } = await supabase.functions.invoke("engagement-ai", {
        body: { prompt, max_tokens: 600 },
      });

      setInsight(data?.generatedText || "Unable to generate insights.");
    } catch {
      setInsight("Error generating insights.");
    }
    setLoading(false);
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <Bot className="w-4 h-4 text-primary" /> Project Delivery Advisor
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button size="sm" onClick={generate} disabled={loading}>
          {loading ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Bot className="w-4 h-4 mr-1" />}
          Analyze Projects
        </Button>
        {insight && (
          <div className="bg-muted/50 rounded-lg p-4 text-sm whitespace-pre-wrap">{insight}</div>
        )}
      </CardContent>
    </Card>
  );
};

export default ProjectsAIInsights;

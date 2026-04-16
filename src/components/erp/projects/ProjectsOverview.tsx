import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { FolderKanban, CheckCircle2, Clock, AlertTriangle, ListTodo, Target } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const ProjectsOverview = () => {
  const [stats, setStats] = useState({ total: 0, active: 0, completed: 0, overdue: 0, totalTasks: 0, doneTasks: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: projects } = await supabase.from("projects").select("id, status, due_date, completed_at");
      const { data: tasks } = await supabase.from("project_tasks").select("id, status");

      const p = projects || [];
      const t = tasks || [];
      const today = new Date().toISOString().split("T")[0];

      setStats({
        total: p.length,
        active: p.filter(x => x.status === "active").length,
        completed: p.filter(x => x.status === "completed").length,
        overdue: p.filter(x => x.due_date && x.due_date < today && x.status !== "completed" && x.status !== "cancelled").length,
        totalTasks: t.length,
        doneTasks: t.filter(x => x.status === "done").length,
      });
      setLoading(false);
    })();
  }, []);

  if (loading) return <div className="text-center py-12 text-muted-foreground text-sm">Loading...</div>;

  const kpis = [
    { label: "Total Projects", value: stats.total, icon: FolderKanban, color: "text-primary" },
    { label: "Active", value: stats.active, icon: Clock, color: "text-blue-400" },
    { label: "Completed", value: stats.completed, icon: CheckCircle2, color: "text-emerald-400" },
    { label: "Overdue", value: stats.overdue, icon: AlertTriangle, color: "text-red-400" },
    { label: "Total Tasks", value: stats.totalTasks, icon: ListTodo, color: "text-amber-400" },
    { label: "Tasks Done", value: stats.doneTasks, icon: Target, color: "text-emerald-400" },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {kpis.map(k => (
        <Card key={k.label}>
          <CardContent className="pt-4 pb-3 flex items-center gap-3">
            <k.icon className={`w-8 h-8 ${k.color} shrink-0`} />
            <div>
              <p className="text-xs text-muted-foreground">{k.label}</p>
              <p className="text-2xl font-bold font-heading">{k.value}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default ProjectsOverview;

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle2, Circle, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Task {
  id: string;
  title: string;
  status: string;
  priority: string;
  due_date: string | null;
  project_id: string;
}

interface Project { id: string; name: string; }

const statusIcon: Record<string, React.ReactNode> = {
  todo: <Circle className="w-4 h-4 text-muted-foreground" />,
  in_progress: <Clock className="w-4 h-4 text-blue-400" />,
  done: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
};

const ProjectTasks = () => {
  const { toast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const [{ data: t }, { data: p }] = await Promise.all([
      supabase.from("project_tasks").select("id, title, status, priority, due_date, project_id").order("created_at", { ascending: false }),
      supabase.from("projects").select("id, name"),
    ]);
    setTasks((t as Task[]) || []);
    setProjects((p as Project[]) || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const toggleStatus = async (task: Task) => {
    const next = task.status === "todo" ? "in_progress" : task.status === "in_progress" ? "done" : "todo";
    await supabase.from("project_tasks").update({
      status: next,
      completed_at: next === "done" ? new Date().toISOString() : null,
    }).eq("id", task.id);
    toast({ title: `Task → ${next}` });
    load();
  };

  const projectName = (id: string) => projects.find(p => p.id === id)?.name || "—";

  const filtered = tasks.filter(t => filter === "all" || t.status === filter);

  if (loading) return <div className="text-center py-12 text-muted-foreground text-sm">Loading...</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Tasks</SelectItem>
            <SelectItem value="todo">To Do</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="done">Done</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground ml-auto">{filtered.length} tasks</p>
      </div>

      {filtered.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground text-sm">No tasks found. Add tasks from the Projects tab.</CardContent></Card>
      ) : (
        <div className="space-y-2">
          {filtered.map(t => (
            <Card key={t.id}>
              <CardContent className="py-3 flex items-center gap-3">
                <button onClick={() => toggleStatus(t)} className="shrink-0">{statusIcon[t.status]}</button>
                <div className="min-w-0 flex-1">
                  <p className={`text-sm font-medium truncate ${t.status === "done" ? "line-through text-muted-foreground" : ""}`}>{t.title}</p>
                  <p className="text-[10px] text-muted-foreground">{projectName(t.project_id)}</p>
                </div>
                <Badge variant="outline" className="text-[10px]">{t.priority}</Badge>
                {t.due_date && <span className="text-[10px] text-muted-foreground">{t.due_date}</span>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProjectTasks;

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Loader2, RefreshCw, ExternalLink, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";

interface CadenceTask {
  id: string;
  week_start: string;
  day_of_week: string;
  day_order: number;
  tier: number;
  feature_key: string;
  title: string;
  description: string | null;
  link: string | null;
  completed: boolean;
}

const DAY_LABEL: Record<string, string> = {
  MON: "Monday", TUE: "Tuesday", WED: "Wednesday", THU: "Thursday",
  FRI: "Friday", WKND: "Weekend",
};

const TIER_COLOR: Record<number, string> = {
  1: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30",
  2: "bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/30",
  3: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-300 border-yellow-500/30",
  4: "bg-muted text-muted-foreground border-border",
};

const TIER_LABEL: Record<number, string> = {
  1: "Daily / Always-On",
  2: "Weekly Authority",
  3: "Bi-weekly Trust",
  4: "Campaign-Triggered",
};

function getMondayOfThisWeek(): string {
  const d = new Date();
  const date = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dow = date.getUTCDay();
  const diff = dow === 0 ? -6 : 1 - dow;
  date.setUTCDate(date.getUTCDate() + diff);
  return date.toISOString().slice(0, 10);
}

export default function ContentCadenceWidget() {
  const { toast } = useToast();
  const [tasks, setTasks] = useState<CadenceTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const weekStart = useMemo(() => getMondayOfThisWeek(), []);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("content_cadence_tasks")
      .select("*")
      .eq("week_start", weekStart)
      .order("day_order", { ascending: true })
      .order("tier", { ascending: true });
    if (error) {
      toast({ title: "Failed to load cadence", description: error.message, variant: "destructive" });
    } else {
      setTasks((data || []) as CadenceTask[]);
    }
    setLoading(false);
  };

  const seedThisWeek = async () => {
    setSeeding(true);
    try {
      const { error } = await supabase.functions.invoke("seed-weekly-cadence");
      if (error) throw error;
      toast({ title: "Week seeded", description: "Your tasks for this week are ready." });
      await load();
    } catch (err: any) {
      toast({ title: "Seed failed", description: err.message, variant: "destructive" });
    } finally {
      setSeeding(false);
    }
  };

  const toggle = async (task: CadenceTask) => {
    const next = !task.completed;
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, completed: next } : t));
    const { error } = await supabase
      .from("content_cadence_tasks")
      .update({ completed: next, completed_at: next ? new Date().toISOString() : null })
      .eq("id", task.id);
    if (error) {
      toast({ title: "Update failed", description: error.message, variant: "destructive" });
      setTasks(prev => prev.map(t => t.id === task.id ? { ...t, completed: !next } : t));
    }
  };

  useEffect(() => {
    load();
    const channel = supabase
      .channel(`cadence-${weekStart}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "content_cadence_tasks", filter: `week_start=eq.${weekStart}` },
        (payload) => {
          setTasks(prev => {
            if (payload.eventType === "DELETE") {
              return prev.filter(t => t.id !== (payload.old as any).id);
            }
            const row = payload.new as CadenceTask;
            const exists = prev.some(t => t.id === row.id);
            if (exists) return prev.map(t => t.id === row.id ? { ...t, ...row } : t);
            return [...prev, row].sort((a, b) => a.day_order - b.day_order || a.tier - b.tier);
          });
        }
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [weekStart]);

  const grouped = useMemo(() => {
    const map: Record<string, CadenceTask[]> = {};
    for (const t of tasks) {
      (map[t.day_of_week] ||= []).push(t);
    }
    return map;
  }, [tasks]);

  const totals = useMemo(() => {
    const done = tasks.filter(t => t.completed).length;
    return { done, total: tasks.length, pct: tasks.length ? Math.round((done / tasks.length) * 100) : 0 };
  }, [tasks]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Calendar className="w-4 h-4" /> This Week's Content Cadence
            </CardTitle>
            <CardDescription>
              Week of {new Date(weekStart + "T00:00:00Z").toLocaleDateString(undefined, { month: "short", day: "numeric" })} · {totals.done}/{totals.total} shipped
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={load} disabled={loading}>
              <RefreshCw className={`w-3.5 h-3.5 mr-1 ${loading ? "animate-spin" : ""}`} /> Refresh
            </Button>
            <Button variant="default" size="sm" onClick={seedThisWeek} disabled={seeding}>
              {seeding ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : null}
              Seed week
            </Button>
          </div>
        </div>
        <Progress value={totals.pct} className="mt-3 h-2" />
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading...
          </div>
        ) : tasks.length === 0 ? (
          <div className="text-sm text-muted-foreground py-6 text-center">
            No tasks for this week yet. Click <span className="font-medium">Seed week</span> to generate them.
          </div>
        ) : (
          <div className="space-y-5">
            {Object.entries(grouped).map(([day, items]) => (
              <div key={day}>
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                  {DAY_LABEL[day] || day}
                </h4>
                <ul className="space-y-2">
                  {items.map(task => (
                    <li key={task.id} className="flex items-start gap-3 p-2 rounded-md border bg-card hover:bg-accent/30 transition">
                      <Checkbox
                        checked={task.completed}
                        onCheckedChange={() => toggle(task)}
                        className="mt-0.5"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-sm ${task.completed ? "line-through text-muted-foreground" : ""}`}>
                            {task.title}
                          </span>
                          <Badge variant="outline" className={`text-[10px] ${TIER_COLOR[task.tier]}`}>
                            T{task.tier} · {TIER_LABEL[task.tier]}
                          </Badge>
                        </div>
                        {task.description && (
                          <p className="text-xs text-muted-foreground mt-0.5">{task.description}</p>
                        )}
                      </div>
                      {task.link && (
                        <Button variant="ghost" size="sm" asChild className="h-7 px-2">
                          <Link to={task.link}>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        </Button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

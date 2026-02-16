import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Flame, Target, Plus, Check, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import { useIsMobile } from "@/hooks/use-mobile";

const PlansStreaks = () => {
  const [streaks, setStreaks] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newHabit, setNewHabit] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const { toast } = useToast();
  const isMobile = useIsMobile();

  useEffect(() => {
    const init = async () => {
      const { data: session } = await supabase.auth.getSession();
      const uid = session?.session?.user?.id;
      setUserId(uid || null);
      if (!uid) { setLoading(false); return; }

      const [streakRes, planRes] = await Promise.all([
        supabase.from("streaks").select("*").eq("user_id", uid).order("current_count", { ascending: false }),
        supabase.from("plans").select("*").eq("user_id", uid).order("week_start", { ascending: false }).limit(5),
      ]);

      setStreaks(streakRes.data || []);
      setPlans(planRes.data || []);
      setLoading(false);
    };
    init();
  }, []);

  const addHabit = async () => {
    if (!newHabit.trim() || !userId) return;
    const { data, error } = await supabase.from("streaks").insert({
      user_id: userId,
      habit_key: newHabit.trim(),
      current_count: 0,
      best_count: 0,
    }).select().single();

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else if (data) {
      setStreaks([data, ...streaks]);
      setNewHabit("");
      toast({ title: "Habit added!" });
    }
  };

  const checkIn = async (streak: any) => {
    const now = new Date();
    const last = streak.last_checkin ? new Date(streak.last_checkin) : null;
    const isToday = last && last.toDateString() === now.toDateString();
    if (isToday) {
      toast({ title: "Already checked in today!" });
      return;
    }

    const newCount = streak.current_count + 1;
    const newBest = Math.max(newCount, streak.best_count);

    const { error } = await supabase.from("streaks").update({
      current_count: newCount,
      best_count: newBest,
      last_checkin: now.toISOString(),
    }).eq("id", streak.id);

    if (!error) {
      setStreaks(streaks.map((s) => s.id === streak.id
        ? { ...s, current_count: newCount, best_count: newBest, last_checkin: now.toISOString() }
        : s
      ));
      toast({ title: `🔥 ${newCount} day streak!` });
    }
  };

  if (!userId && !loading) {
    return (
      <div className="min-h-screen bg-background">
        {isMobile && <Header />}
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <h1 className="text-3xl font-bold mb-4">Plans & Streaks</h1>
          <p className="text-muted-foreground">Sign in to track your habits and plans.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Plans & Streaks | CoachLyman</title>
      </Helmet>
      {isMobile && <Header />}

      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Plans & Streaks</h1>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        ) : (
          <>
            {/* Streaks */}
            <section className="mb-10">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Flame className="w-5 h-5 text-orange-500" /> Habit Streaks
              </h2>

              <div className="flex gap-2 mb-4">
                <Input
                  value={newHabit}
                  onChange={(e) => setNewHabit(e.target.value)}
                  placeholder="New habit to track..."
                  onKeyDown={(e) => e.key === "Enter" && addHabit()}
                />
                <Button onClick={addHabit} size="icon"><Plus className="w-4 h-4" /></Button>
              </div>

              {streaks.length === 0 ? (
                <p className="text-muted-foreground text-sm">No habits tracked yet. Add one above.</p>
              ) : (
                <div className="space-y-3">
                  {streaks.map((s) => {
                    const isToday = s.last_checkin && new Date(s.last_checkin).toDateString() === new Date().toDateString();
                    return (
                      <Card key={s.id}>
                        <CardContent className="flex items-center justify-between py-4">
                          <div>
                            <p className="font-medium">{s.habit_key}</p>
                            <p className="text-sm text-muted-foreground">
                              🔥 {s.current_count} days · Best: {s.best_count}
                            </p>
                          </div>
                          <Button
                            variant={isToday ? "secondary" : "default"}
                            size="sm"
                            onClick={() => checkIn(s)}
                            disabled={isToday}
                          >
                            {isToday ? <Check className="w-4 h-4 mr-1" /> : null}
                            {isToday ? "Done" : "Check In"}
                          </Button>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Plans */}
            <section>
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-primary" /> Weekly Plans
              </h2>

              {plans.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  No plans yet. Run a Discipline Builder or Session Prep worker to generate your first plan.
                </p>
              ) : (
                <div className="space-y-3">
                  {plans.map((p) => (
                    <Card key={p.id}>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base">Week of {p.week_start}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex flex-wrap gap-1 mb-2">
                          {(p.goals || []).map((g: string, i: number) => (
                            <span key={i} className="text-xs bg-muted px-2 py-1 rounded">{g}</span>
                          ))}
                        </div>
                        <p className="text-xs text-muted-foreground capitalize">Status: {p.status}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
};

export default PlansStreaks;

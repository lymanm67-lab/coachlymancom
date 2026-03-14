import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer } from "@/lib/motion";
import {
  FlaskConical, Plus, Trash2, Loader2, Trophy, BarChart3,
  Eye, MousePointerClick, Percent
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface ABTest {
  id: string;
  name: string;
  page_path: string;
  element: string;
  variant_a: string;
  variant_b: string;
  is_active: boolean;
  winner: string | null;
  created_at: string;
  ended_at: string | null;
}

interface TestStats {
  a_impressions: number;
  b_impressions: number;
  a_conversions: number;
  b_conversions: number;
}

const ELEMENTS = ["headline", "subheadline", "cta_text", "cta_color", "hero_image", "offer_text"];

const ABTestingDashboard = () => {
  const [tests, setTests] = useState<ABTest[]>([]);
  const [testStats, setTestStats] = useState<Record<string, TestStats>>({});
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    name: "", page_path: "/", element: "headline", variant_a: "", variant_b: "",
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: testsData } = await supabase
        .from("ab_tests" as any)
        .select("*")
        .order("created_at", { ascending: false });
      const allTests = (testsData || []) as unknown as ABTest[];
      setTests(allTests);

      // Fetch stats for each test
      const statsMap: Record<string, TestStats> = {};
      for (const test of allTests.slice(0, 20)) {
        const { data: events } = await supabase
          .from("ab_test_events" as any)
          .select("variant, event_type")
          .eq("test_id", test.id);
        
        const evts = (events || []) as any[];
        statsMap[test.id] = {
          a_impressions: evts.filter(e => e.variant === "a" && e.event_type === "impression").length,
          b_impressions: evts.filter(e => e.variant === "b" && e.event_type === "impression").length,
          a_conversions: evts.filter(e => e.variant === "a" && e.event_type === "conversion").length,
          b_conversions: evts.filter(e => e.variant === "b" && e.event_type === "conversion").length,
        };
      }
      setTestStats(statsMap);
    } catch (err: any) {
      toast({ title: "Failed to load", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreate = async () => {
    if (!form.name || !form.variant_a || !form.variant_b) return;
    try {
      await supabase.from("ab_tests" as any).insert({
        name: form.name,
        page_path: form.page_path,
        element: form.element,
        variant_a: form.variant_a,
        variant_b: form.variant_b,
        is_active: true,
      });
      toast({ title: "A/B test created" });
      setShowCreate(false);
      setForm({ name: "", page_path: "/", element: "headline", variant_a: "", variant_b: "" });
      fetchData();
    } catch (err: any) {
      toast({ title: "Failed", description: err.message, variant: "destructive" });
    }
  };

  const toggleActive = async (id: string, current: boolean) => {
    await supabase.from("ab_tests" as any).update({
      is_active: !current,
      ...(!current ? {} : { ended_at: new Date().toISOString() }),
    }).eq("id", id);
    fetchData();
  };

  const declareWinner = async (id: string, winner: string) => {
    await supabase.from("ab_tests" as any).update({
      winner,
      is_active: false,
      ended_at: new Date().toISOString(),
    }).eq("id", id);
    toast({ title: `Variant ${winner.toUpperCase()} declared winner` });
    fetchData();
  };

  const handleDelete = async (id: string) => {
    await supabase.from("ab_tests" as any).delete().eq("id", id);
    toast({ title: "Test deleted" });
    fetchData();
  };

  const convRate = (conversions: number, impressions: number) =>
    impressions > 0 ? ((conversions / impressions) * 100).toFixed(1) : "0.0";

  return (
    <>
      <Helmet>
        <title>A/B Testing | Coach Lyman Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl font-bold flex items-center gap-2">
              <FlaskConical className="w-6 h-6 text-accent" />
              A/B Testing
            </h1>
            <p className="text-sm text-muted-foreground">Test headlines, CTAs, and offers to optimize conversions</p>
          </div>
          <Dialog open={showCreate} onOpenChange={setShowCreate}>
            <DialogTrigger asChild>
              <Button size="sm"><Plus className="w-3 h-3 mr-1" /> New Test</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create A/B Test</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <Input placeholder="Test name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                <Input placeholder="Page path (e.g. /compliance-scorecard)" value={form.page_path} onChange={e => setForm(f => ({ ...f, page_path: e.target.value }))} />
                <Select value={form.element} onValueChange={v => setForm(f => ({ ...f, element: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ELEMENTS.map(e => <SelectItem key={e} value={e}>{e.replace("_", " ")}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Input placeholder="Variant A (control)" value={form.variant_a} onChange={e => setForm(f => ({ ...f, variant_a: e.target.value }))} />
                <Input placeholder="Variant B (challenger)" value={form.variant_b} onChange={e => setForm(f => ({ ...f, variant_b: e.target.value }))} />
                <Button className="w-full" onClick={handleCreate}>Create Test</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-accent" />
          </div>
        ) : (
          <motion.div variants={staggerContainer()} initial="hidden" animate="visible" className="space-y-6">
            {/* Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: "Total Tests", value: tests.length, icon: FlaskConical, color: "text-accent" },
                { label: "Active", value: tests.filter(t => t.is_active).length, icon: BarChart3, color: "text-emerald-500" },
                { label: "Completed", value: tests.filter(t => t.winner).length, icon: Trophy, color: "text-amber-500" },
                { label: "Total Events", value: Object.values(testStats).reduce((s, t) => s + t.a_impressions + t.b_impressions + t.a_conversions + t.b_conversions, 0), icon: Eye, color: "text-blue-500" },
              ].map(card => (
                <motion.div key={card.label} variants={fadeUp}>
                  <Card className="border-border/50">
                    <CardContent className="p-4 text-center">
                      <card.icon className={`w-5 h-5 mx-auto mb-1 ${card.color}`} />
                      <p className="text-2xl font-heading font-bold">{card.value}</p>
                      <p className="text-xs text-muted-foreground">{card.label}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Tests list */}
            {tests.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <FlaskConical className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">No A/B tests yet. Create one to start optimizing your funnels.</p>
                </CardContent>
              </Card>
            ) : (
              tests.map(test => {
                const stats = testStats[test.id] || { a_impressions: 0, b_impressions: 0, a_conversions: 0, b_conversions: 0 };
                const aRate = parseFloat(convRate(stats.a_conversions, stats.a_impressions));
                const bRate = parseFloat(convRate(stats.b_conversions, stats.b_impressions));
                const totalImpressions = stats.a_impressions + stats.b_impressions;

                return (
                  <motion.div key={test.id} variants={fadeUp}>
                    <Card className="border-border/50">
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle className="text-sm flex items-center gap-2">
                              {test.name}
                              <Badge variant={test.is_active ? "default" : test.winner ? "secondary" : "outline"} className="text-[10px]">
                                {test.is_active ? "Running" : test.winner ? `Winner: ${test.winner.toUpperCase()}` : "Paused"}
                              </Badge>
                            </CardTitle>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {test.page_path} · {test.element.replace("_", " ")}
                            </p>
                          </div>
                          <div className="flex items-center gap-1">
                            <Switch checked={test.is_active} onCheckedChange={() => toggleActive(test.id, test.is_active)} />
                            <Button size="icon" variant="ghost" className="text-destructive h-8 w-8" onClick={() => handleDelete(test.id)}>
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {/* Variant comparison */}
                        <div className="grid grid-cols-2 gap-4">
                          {/* Variant A */}
                          <div className={`p-3 rounded-lg border ${test.winner === "a" ? "border-emerald-500 bg-emerald-500/5" : "border-border/50"}`}>
                            <div className="flex items-center justify-between mb-2">
                              <Badge variant="outline" className="text-[10px]">A — Control</Badge>
                              {test.winner === "a" && <Trophy className="w-3 h-3 text-emerald-500" />}
                            </div>
                            <p className="text-sm font-medium truncate mb-2">{test.variant_a}</p>
                            <div className="space-y-1 text-xs">
                              <div className="flex justify-between">
                                <span className="flex items-center gap-1 text-muted-foreground"><Eye className="w-3 h-3" /> Impressions</span>
                                <span>{stats.a_impressions}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="flex items-center gap-1 text-muted-foreground"><MousePointerClick className="w-3 h-3" /> Conversions</span>
                                <span>{stats.a_conversions}</span>
                              </div>
                              <div className="flex justify-between font-medium">
                                <span className="flex items-center gap-1"><Percent className="w-3 h-3" /> Rate</span>
                                <span className={aRate > bRate ? "text-emerald-600" : ""}>{aRate}%</span>
                              </div>
                            </div>
                            <Progress value={aRate} className="h-1.5 mt-2" />
                          </div>

                          {/* Variant B */}
                          <div className={`p-3 rounded-lg border ${test.winner === "b" ? "border-emerald-500 bg-emerald-500/5" : "border-border/50"}`}>
                            <div className="flex items-center justify-between mb-2">
                              <Badge variant="outline" className="text-[10px]">B — Challenger</Badge>
                              {test.winner === "b" && <Trophy className="w-3 h-3 text-emerald-500" />}
                            </div>
                            <p className="text-sm font-medium truncate mb-2">{test.variant_b}</p>
                            <div className="space-y-1 text-xs">
                              <div className="flex justify-between">
                                <span className="flex items-center gap-1 text-muted-foreground"><Eye className="w-3 h-3" /> Impressions</span>
                                <span>{stats.b_impressions}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="flex items-center gap-1 text-muted-foreground"><MousePointerClick className="w-3 h-3" /> Conversions</span>
                                <span>{stats.b_conversions}</span>
                              </div>
                              <div className="flex justify-between font-medium">
                                <span className="flex items-center gap-1"><Percent className="w-3 h-3" /> Rate</span>
                                <span className={bRate > aRate ? "text-emerald-600" : ""}>{bRate}%</span>
                              </div>
                            </div>
                            <Progress value={bRate} className="h-1.5 mt-2" />
                          </div>
                        </div>

                        {/* Declare winner */}
                        {test.is_active && totalImpressions >= 10 && !test.winner && (
                          <div className="flex items-center justify-center gap-2 pt-2 border-t border-border/30">
                            <span className="text-xs text-muted-foreground">Declare winner:</span>
                            <Button size="sm" variant="outline" className="text-xs h-7" onClick={() => declareWinner(test.id, "a")}>
                              <Trophy className="w-3 h-3 mr-1" /> Variant A
                            </Button>
                            <Button size="sm" variant="outline" className="text-xs h-7" onClick={() => declareWinner(test.id, "b")}>
                              <Trophy className="w-3 h-3 mr-1" /> Variant B
                            </Button>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })
            )}
          </motion.div>
        )}
      </div>
    </>
  );
};

export default ABTestingDashboard;

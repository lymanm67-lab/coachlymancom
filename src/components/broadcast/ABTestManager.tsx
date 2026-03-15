import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { FlaskConical, Trophy, Plus, Loader2 } from "lucide-react";

interface ABTest {
  id: string;
  campaign_id: string;
  variable: string;
  variant_a: string;
  variant_b: string;
  variant_a_sends: number;
  variant_b_sends: number;
  variant_a_opens: number;
  variant_b_opens: number;
  variant_a_clicks: number;
  variant_b_clicks: number;
  winner: string | null;
  split_percentage: number;
  status: string;
  created_at: string;
}

interface Campaign {
  id: string;
  name: string;
  subject: string;
}

export default function ABTestManager() {
  const [tests, setTests] = useState<ABTest[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    campaign_id: "",
    variable: "subject",
    variant_a: "",
    variant_b: "",
    split_percentage: 50,
  });

  const fetchData = async () => {
    setLoading(true);
    const [testRes, campRes] = await Promise.all([
      supabase.from("email_ab_tests" as any).select("*").order("created_at", { ascending: false }),
      supabase.from("broadcast_campaigns").select("id, name, subject").eq("status", "draft").order("created_at", { ascending: false }),
    ]);
    setTests((testRes.data as any) || []);
    setCampaigns((campRes.data as any) || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreate = async () => {
    if (!form.campaign_id || !form.variant_a || !form.variant_b) {
      toast.error("Fill all fields"); return;
    }
    const { error } = await supabase.from("email_ab_tests" as any).insert(form);
    if (error) { toast.error(error.message); return; }
    toast.success("A/B test created");
    setShowForm(false);
    setForm({ campaign_id: "", variable: "subject", variant_a: "", variant_b: "", split_percentage: 50 });
    fetchData();
  };

  const declareWinner = async (testId: string, winner: string) => {
    await supabase.from("email_ab_tests" as any)
      .update({ winner, status: "completed", completed_at: new Date().toISOString() })
      .eq("id", testId);
    toast.success(`Variant ${winner} declared winner`);
    fetchData();
  };

  if (loading) {
    return <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <FlaskConical className="h-6 w-6" /> A/B Testing
          </h2>
          <p className="text-muted-foreground">Split test subject lines and content to maximize engagement</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-2" /> New Test
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader><CardTitle>Create A/B Test</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Campaign</Label>
              <Select value={form.campaign_id} onValueChange={v => setForm(f => ({ ...f, campaign_id: v }))}>
                <SelectTrigger><SelectValue placeholder="Select campaign..." /></SelectTrigger>
                <SelectContent>
                  {campaigns.map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Test Variable</Label>
              <Select value={form.variable} onValueChange={v => setForm(f => ({ ...f, variable: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="subject">Subject Line</SelectItem>
                  <SelectItem value="sender_name">Sender Name</SelectItem>
                  <SelectItem value="send_time">Send Time</SelectItem>
                  <SelectItem value="content">Email Content</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Variant A</Label>
                <Input value={form.variant_a} onChange={e => setForm(f => ({ ...f, variant_a: e.target.value }))} placeholder="Original version" />
              </div>
              <div>
                <Label>Variant B</Label>
                <Input value={form.variant_b} onChange={e => setForm(f => ({ ...f, variant_b: e.target.value }))} placeholder="Test version" />
              </div>
            </div>
            <div>
              <Label>Split: {form.split_percentage}% / {100 - form.split_percentage}%</Label>
              <input
                type="range"
                min={10}
                max={90}
                value={form.split_percentage}
                onChange={e => setForm(f => ({ ...f, split_percentage: parseInt(e.target.value) }))}
                className="w-full mt-1"
              />
            </div>
            <Button onClick={handleCreate}>Create Test</Button>
          </CardContent>
        </Card>
      )}

      {/* Test results */}
      {tests.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground">No A/B tests yet. Create one above!</CardContent></Card>
      ) : (
        <div className="space-y-4">
          {tests.map(test => {
            const aOpenRate = test.variant_a_sends > 0 ? (test.variant_a_opens / test.variant_a_sends) * 100 : 0;
            const bOpenRate = test.variant_b_sends > 0 ? (test.variant_b_opens / test.variant_b_sends) * 100 : 0;
            const aClickRate = test.variant_a_sends > 0 ? (test.variant_a_clicks / test.variant_a_sends) * 100 : 0;
            const bClickRate = test.variant_b_sends > 0 ? (test.variant_b_clicks / test.variant_b_sends) * 100 : 0;
            const leading = aOpenRate > bOpenRate ? "A" : bOpenRate > aOpenRate ? "B" : "tied";

            return (
              <Card key={test.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg capitalize">{test.variable} Test</CardTitle>
                      <CardDescription>Created {new Date(test.created_at).toLocaleDateString()}</CardDescription>
                    </div>
                    <Badge variant={test.status === "completed" ? "default" : test.status === "active" ? "secondary" : "outline"}>
                      {test.winner ? `🏆 Variant ${test.winner} wins` : test.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-6">
                    {/* Variant A */}
                    <div className={`p-4 rounded-lg border-2 ${leading === "A" ? "border-green-500 bg-green-500/5" : "border-border"}`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold">Variant A</span>
                        {leading === "A" && <Trophy className="h-4 w-4 text-green-500" />}
                      </div>
                      <p className="text-sm text-muted-foreground mb-3 italic">"{test.variant_a}"</p>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between"><span>Sends</span><span className="font-medium">{test.variant_a_sends}</span></div>
                        <div className="flex justify-between"><span>Open Rate</span><span className="font-medium">{aOpenRate.toFixed(1)}%</span></div>
                        <Progress value={aOpenRate} className="h-1.5" />
                        <div className="flex justify-between"><span>Click Rate</span><span className="font-medium">{aClickRate.toFixed(1)}%</span></div>
                        <Progress value={aClickRate} className="h-1.5" />
                      </div>
                    </div>
                    {/* Variant B */}
                    <div className={`p-4 rounded-lg border-2 ${leading === "B" ? "border-green-500 bg-green-500/5" : "border-border"}`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold">Variant B</span>
                        {leading === "B" && <Trophy className="h-4 w-4 text-green-500" />}
                      </div>
                      <p className="text-sm text-muted-foreground mb-3 italic">"{test.variant_b}"</p>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between"><span>Sends</span><span className="font-medium">{test.variant_b_sends}</span></div>
                        <div className="flex justify-between"><span>Open Rate</span><span className="font-medium">{bOpenRate.toFixed(1)}%</span></div>
                        <Progress value={bOpenRate} className="h-1.5" />
                        <div className="flex justify-between"><span>Click Rate</span><span className="font-medium">{bClickRate.toFixed(1)}%</span></div>
                        <Progress value={bClickRate} className="h-1.5" />
                      </div>
                    </div>
                  </div>
                  {!test.winner && test.status === "active" && (
                    <div className="flex gap-2 mt-4 justify-end">
                      <Button size="sm" variant="outline" onClick={() => declareWinner(test.id, "A")}>Declare A Winner</Button>
                      <Button size="sm" variant="outline" onClick={() => declareWinner(test.id, "B")}>Declare B Winner</Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

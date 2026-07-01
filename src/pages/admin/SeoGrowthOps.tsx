import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Copy, ExternalLink, Plus } from "lucide-react";

const HARO_TEMPLATE = `Subject: Expert source | Dr. Lyman Montgomery, Executive Coach & DODD Compliance Consultant

Hi [Journalist name],

Responding to your query on [topic].

Quote (attributable to Dr. Lyman Montgomery, Executive Coach and DODD Compliance Consultant, CoachLyman.com):

"[2-3 sentence quote directly answering the question. Include one concrete number, story, or framework reference. No fluff.]"

Bio (30 words): Dr. Lyman Montgomery is an executive coach and DODD compliance consultant helping Ohio CEOs and agency founders scale with clarity. He is the creator of the I WILL Framework: Intention, Worth, Integrity, Learning, Leverage.

Headshot: https://coachlyman.com/lyman-headshot.jpg
Website: https://coachlyman.com
Direct: 330-305-2639

Happy to expand on any angle before deadline.

Dr. Lyman Montgomery
`;

export default function SeoGrowthOps() {
  const { checking: authLoading } = useRequireAdmin();
  const [clusters, setClusters] = useState<any[]>([]);
  const [targets, setTargets] = useState<any[]>([]);
  const [subs, setSubs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [newCluster, setNewCluster] = useState({ pillar: "coaching", primary_keyword: "", geo_modifier: "", target_url: "", content_angle: "" });
  const [newTarget, setNewTarget] = useState({ name: "", url: "", outreach_type: "directory", domain_authority: 50, submission_url: "", contact_email: "", notes: "" });

  const load = async () => {
    setLoading(true);
    const [c, t, s] = await Promise.all([
      supabase.from("seo_keyword_clusters").select("*").order("priority", { ascending: false }),
      supabase.from("backlink_targets").select("*").order("domain_authority", { ascending: false }),
      supabase.from("backlink_submissions").select("*, backlink_targets(name, url)").order("created_at", { ascending: false }).limit(100),
    ]);
    setClusters(c.data || []);
    setTargets(t.data || []);
    setSubs(s.data || []);
    setLoading(false);
  };

  useEffect(() => { if (!authLoading) load(); }, [authLoading]);

  const addCluster = async () => {
    if (!newCluster.primary_keyword) return toast.error("Primary keyword required");
    const { error } = await supabase.from("seo_keyword_clusters").insert({ ...newCluster, supporting_keywords: [] });
    if (error) return toast.error(error.message);
    toast.success("Cluster added");
    setNewCluster({ pillar: "coaching", primary_keyword: "", geo_modifier: "", target_url: "", content_angle: "" });
    load();
  };

  const toggleCluster = async (id: string, active: boolean) => {
    await supabase.from("seo_keyword_clusters").update({ active: !active }).eq("id", id);
    load();
  };

  const addTarget = async () => {
    if (!newTarget.name || !newTarget.url) return toast.error("Name + URL required");
    const { error } = await supabase.from("backlink_targets").insert(newTarget);
    if (error) return toast.error(error.message);
    toast.success("Target added");
    setNewTarget({ name: "", url: "", outreach_type: "directory", domain_authority: 50, submission_url: "", contact_email: "", notes: "" });
    load();
  };

  const logSubmission = async (targetId: string, status: string) => {
    const { error } = await supabase.from("backlink_submissions").insert({
      target_id: targetId,
      status,
      submitted_at: new Date().toISOString(),
      outreach_date: new Date().toISOString(),
    });
    if (error) return toast.error(error.message);
    toast.success("Logged");
    load();
  };

  const updateSubStatus = async (id: string, status: string, live_url?: string) => {
    await supabase.from("backlink_submissions").update({
      status,
      live_url: live_url || null,
      verified_at: status === "live" ? new Date().toISOString() : null,
      response_received: status !== "pending",
    }).eq("id", id);
    load();
  };

  if (authLoading || loading) return <div className="p-8 text-white">Loading…</div>;

  const stats = {
    total: subs.length,
    live: subs.filter((s) => s.status === "live").length,
    pending: subs.filter((s) => s.status === "pending").length,
    declined: subs.filter((s) => s.status === "declined").length,
  };

  return (
    <div className="min-h-screen bg-dark-section text-white p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold">SEO Growth Ops</h1>
          <p className="text-white/70 mt-1">Approved keyword clusters (drives the AI content worker) + backlink outreach tracker.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Card className="p-4 bg-white/5 border-white/10"><div className="text-xs text-white/60">Active clusters</div><div className="text-2xl font-bold">{clusters.filter((c) => c.active).length}</div></Card>
          <Card className="p-4 bg-white/5 border-white/10"><div className="text-xs text-white/60">Backlink targets</div><div className="text-2xl font-bold">{targets.length}</div></Card>
          <Card className="p-4 bg-white/5 border-white/10"><div className="text-xs text-white/60">Live backlinks</div><div className="text-2xl font-bold text-green-400">{stats.live}</div></Card>
          <Card className="p-4 bg-white/5 border-white/10"><div className="text-xs text-white/60">Pending</div><div className="text-2xl font-bold text-amber-400">{stats.pending}</div></Card>
        </div>

        <Tabs defaultValue="clusters">
          <TabsList className="bg-white/5">
            <TabsTrigger value="clusters">Keyword Clusters</TabsTrigger>
            <TabsTrigger value="targets">Backlink Targets</TabsTrigger>
            <TabsTrigger value="submissions">Submissions</TabsTrigger>
            <TabsTrigger value="haro">HARO Template</TabsTrigger>
          </TabsList>

          <TabsContent value="clusters" className="space-y-4">
            <Card className="p-4 bg-white/5 border-white/10">
              <h3 className="font-semibold mb-3">Add cluster</h3>
              <div className="grid md:grid-cols-3 gap-2">
                <Select value={newCluster.pillar} onValueChange={(v) => setNewCluster({ ...newCluster, pillar: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="coaching">Coaching</SelectItem><SelectItem value="compliance">Compliance</SelectItem><SelectItem value="faith">Faith</SelectItem><SelectItem value="geo">Geo (Ohio)</SelectItem></SelectContent>
                </Select>
                <Input placeholder="Primary keyword" value={newCluster.primary_keyword} onChange={(e) => setNewCluster({ ...newCluster, primary_keyword: e.target.value })} />
                <Input placeholder="Geo modifier (optional)" value={newCluster.geo_modifier} onChange={(e) => setNewCluster({ ...newCluster, geo_modifier: e.target.value })} />
                <Input placeholder="Target URL (/l/...)" value={newCluster.target_url} onChange={(e) => setNewCluster({ ...newCluster, target_url: e.target.value })} className="md:col-span-2" />
                <Button onClick={addCluster}><Plus className="w-4 h-4 mr-1" />Add</Button>
              </div>
            </Card>
            <div className="space-y-2">
              {clusters.map((c) => (
                <Card key={c.id} className="p-4 bg-white/5 border-white/10 flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="outline" className="border-white/20">{c.pillar}</Badge>
                      <span className="font-semibold">{c.primary_keyword}</span>
                      {c.geo_modifier && <Badge className="bg-blue-500/20 text-blue-300">{c.geo_modifier}</Badge>}
                      <Badge className="bg-white/10">P{c.priority}</Badge>
                      <span className="text-xs text-white/50">used {c.use_count || 0}×</span>
                    </div>
                    {c.target_url && <div className="text-xs text-white/60 mt-1">→ {c.target_url}</div>}
                  </div>
                  <Button size="sm" variant={c.active ? "default" : "outline"} onClick={() => toggleCluster(c.id, c.active)}>{c.active ? "Active" : "Paused"}</Button>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="targets" className="space-y-4">
            <Card className="p-4 bg-white/5 border-white/10">
              <h3 className="font-semibold mb-3">Add backlink target</h3>
              <div className="grid md:grid-cols-3 gap-2">
                <Input placeholder="Name" value={newTarget.name} onChange={(e) => setNewTarget({ ...newTarget, name: e.target.value })} />
                <Input placeholder="URL" value={newTarget.url} onChange={(e) => setNewTarget({ ...newTarget, url: e.target.value })} />
                <Select value={newTarget.outreach_type} onValueChange={(v) => setNewTarget({ ...newTarget, outreach_type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="directory">Directory</SelectItem><SelectItem value="haro">HARO / Expert Source</SelectItem><SelectItem value="podcast">Podcast Guest</SelectItem><SelectItem value="guest-post">Guest Post</SelectItem></SelectContent>
                </Select>
                <Input type="number" placeholder="Domain Authority" value={newTarget.domain_authority} onChange={(e) => setNewTarget({ ...newTarget, domain_authority: parseInt(e.target.value) || 0 })} />
                <Input placeholder="Submission URL" value={newTarget.submission_url} onChange={(e) => setNewTarget({ ...newTarget, submission_url: e.target.value })} />
                <Input placeholder="Contact email" value={newTarget.contact_email} onChange={(e) => setNewTarget({ ...newTarget, contact_email: e.target.value })} />
                <Button onClick={addTarget} className="md:col-span-3"><Plus className="w-4 h-4 mr-1" />Add target</Button>
              </div>
            </Card>
            <div className="space-y-2">
              {targets.map((t) => (
                <Card key={t.id} className="p-4 bg-white/5 border-white/10">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold">{t.name}</span>
                        <Badge className="bg-white/10">DA {t.domain_authority}</Badge>
                        <Badge variant="outline" className="border-white/20 capitalize">{t.outreach_type}</Badge>
                      </div>
                      {t.notes && <div className="text-xs text-white/60 mt-1">{t.notes}</div>}
                    </div>
                    <div className="flex gap-2">
                      {t.submission_url && <a href={t.submission_url} target="_blank" rel="noreferrer"><Button size="sm" variant="outline"><ExternalLink className="w-3 h-3 mr-1" />Submit</Button></a>}
                      <Button size="sm" onClick={() => logSubmission(t.id, "pending")}>Log outreach</Button>
                      <Button size="sm" variant="outline" onClick={() => logSubmission(t.id, "live")}>Log live</Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="submissions" className="space-y-2">
            {subs.length === 0 && <div className="text-white/60 text-sm">No submissions logged yet.</div>}
            {subs.map((s) => (
              <Card key={s.id} className="p-4 bg-white/5 border-white/10 flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <div className="font-medium">{s.backlink_targets?.name || "—"}</div>
                  <div className="text-xs text-white/60">Logged {new Date(s.created_at).toLocaleDateString()}{s.live_url ? ` • ${s.live_url}` : ""}</div>
                </div>
                <div className="flex gap-2">
                  {["pending","submitted","declined","live"].map((st) => (
                    <Button key={st} size="sm" variant={s.status === st ? "default" : "outline"} onClick={() => {
                      const url = st === "live" ? (prompt("Live backlink URL?") || undefined) : undefined;
                      updateSubStatus(s.id, st, url);
                    }}>{st}</Button>
                  ))}
                </div>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="haro">
            <Card className="p-4 bg-white/5 border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">HARO / Featured / Qwoted pitch template</h3>
                <Button size="sm" onClick={() => { navigator.clipboard.writeText(HARO_TEMPLATE); toast.success("Copied"); }}><Copy className="w-3 h-3 mr-1" />Copy</Button>
              </div>
              <Textarea readOnly value={HARO_TEMPLATE} rows={22} className="font-mono text-xs bg-black/40" />
              <p className="text-xs text-white/60">Swap the [bracketed] fields per query. Keep quote under 100 words. Never pitch a query outside your lane (executive coaching, DODD compliance, faith-based leadership, mindset).</p>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

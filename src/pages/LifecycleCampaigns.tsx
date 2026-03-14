import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer } from "@/lib/motion";
import {
  Mail, Plus, Trash2, Play, Pause, Loader2, Send, Clock,
  ArrowRight, CheckCircle2, XCircle, BarChart3
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface Campaign {
  id: string;
  name: string;
  trigger_event: string;
  delay_hours: number;
  subject: string;
  html_body: string;
  is_active: boolean;
  audience_segment: string | null;
  sort_order: number;
  created_at: string;
}

interface Send {
  id: string;
  campaign_id: string;
  email: string;
  status: string;
  sent_at: string | null;
  error_message: string | null;
  created_at: string;
}

const TRIGGER_EVENTS = [
  { value: "assessment_completed", label: "Assessment Completed" },
  { value: "webinar_registered", label: "Webinar Registered" },
  { value: "application_submitted", label: "Application Submitted" },
  { value: "course_enrolled", label: "Course Enrolled" },
  { value: "funnel_lead_captured", label: "Funnel Lead Captured" },
  { value: "strategy_call_booked", label: "Strategy Call Booked" },
  { value: "purchase_completed", label: "Purchase Completed" },
  { value: "community_joined", label: "Community Joined" },
];

const LifecycleCampaigns = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [sends, setSends] = useState<Send[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    name: "",
    trigger_event: "assessment_completed",
    delay_hours: 0,
    subject: "",
    html_body: "",
    audience_segment: "",
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [{ data: camps }, { data: sendsData }] = await Promise.all([
        supabase.from("lifecycle_campaigns" as any).select("*").order("sort_order", { ascending: true }),
        supabase.from("lifecycle_sends" as any).select("*").order("created_at", { ascending: false }).limit(100),
      ]);
      setCampaigns((camps || []) as unknown as Campaign[]);
      setSends((sendsData || []) as unknown as Send[]);
    } catch (err: any) {
      toast({ title: "Failed to load", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreate = async () => {
    if (!form.name || !form.subject) return;
    try {
      await supabase.from("lifecycle_campaigns" as any).insert({
        name: form.name,
        trigger_event: form.trigger_event,
        delay_hours: form.delay_hours,
        subject: form.subject,
        html_body: form.html_body || `<p>Hello {{name}},</p><p>${form.subject}</p>`,
        audience_segment: form.audience_segment || null,
        sort_order: campaigns.length,
        is_active: true,
      });
      toast({ title: "Campaign created" });
      setShowCreate(false);
      setForm({ name: "", trigger_event: "assessment_completed", delay_hours: 0, subject: "", html_body: "", audience_segment: "" });
      fetchData();
    } catch (err: any) {
      toast({ title: "Failed", description: err.message, variant: "destructive" });
    }
  };

  const toggleActive = async (id: string, current: boolean) => {
    await supabase.from("lifecycle_campaigns" as any).update({ is_active: !current }).eq("id", id);
    fetchData();
  };

  const handleDelete = async (id: string) => {
    await supabase.from("lifecycle_campaigns" as any).delete().eq("id", id);
    toast({ title: "Campaign deleted" });
    fetchData();
  };

  const sendStats = (campaignId: string) => {
    const campSends = sends.filter(s => s.campaign_id === campaignId);
    return {
      total: campSends.length,
      sent: campSends.filter(s => s.status === "sent").length,
      failed: campSends.filter(s => s.status === "failed" || s.status === "dlq").length,
      pending: campSends.filter(s => s.status === "pending").length,
    };
  };

  const triggerLabel = (event: string) => TRIGGER_EVENTS.find(t => t.value === event)?.label || event;

  return (
    <>
      <Helmet>
        <title>Lifecycle Campaigns | Coach Lyman Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl font-bold flex items-center gap-2">
              <Mail className="w-6 h-6 text-accent" />
              Lifecycle Campaigns
            </h1>
            <p className="text-sm text-muted-foreground">Automated post-conversion nurture emails triggered by user actions</p>
          </div>
          <Dialog open={showCreate} onOpenChange={setShowCreate}>
            <DialogTrigger asChild>
              <Button size="sm"><Plus className="w-3 h-3 mr-1" /> New Campaign</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Create Lifecycle Campaign</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <Input placeholder="Campaign name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                <Select value={form.trigger_event} onValueChange={v => setForm(f => ({ ...f, trigger_event: v }))}>
                  <SelectTrigger><SelectValue placeholder="Trigger event" /></SelectTrigger>
                  <SelectContent>
                    {TRIGGER_EVENTS.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                  </SelectContent>
                </Select>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <Input type="number" placeholder="Delay (hours)" value={form.delay_hours} onChange={e => setForm(f => ({ ...f, delay_hours: parseInt(e.target.value) || 0 }))} className="w-32" />
                  <span className="text-sm text-muted-foreground">hours after trigger</span>
                </div>
                <Input placeholder="Email subject" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} />
                <Textarea placeholder="HTML body (supports {{name}}, {{email}}, {{agency}} placeholders)" value={form.html_body} onChange={e => setForm(f => ({ ...f, html_body: e.target.value }))} rows={6} />
                <Input placeholder="Audience segment filter (optional)" value={form.audience_segment} onChange={e => setForm(f => ({ ...f, audience_segment: e.target.value }))} />
                <Button className="w-full" onClick={handleCreate}>Create Campaign</Button>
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
            {/* Summary stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: "Total Campaigns", value: campaigns.length, icon: Mail, color: "text-accent" },
                { label: "Active", value: campaigns.filter(c => c.is_active).length, icon: Play, color: "text-emerald-500" },
                { label: "Emails Sent", value: sends.filter(s => s.status === "sent").length, icon: Send, color: "text-blue-500" },
                { label: "Failed", value: sends.filter(s => s.status === "failed" || s.status === "dlq").length, icon: XCircle, color: "text-destructive" },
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

            {/* Campaigns */}
            <motion.div variants={fadeUp}>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Campaign Pipeline</CardTitle>
                </CardHeader>
                <CardContent>
                  {campaigns.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-6">No lifecycle campaigns yet. Create one to automate post-conversion nurturing.</p>
                  ) : (
                    <div className="space-y-3">
                      {campaigns.map(camp => {
                        const stats = sendStats(camp.id);
                        return (
                          <div key={camp.id} className="p-4 rounded-lg border border-border/50 bg-muted/10">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="font-medium text-sm">{camp.name}</span>
                                  <Badge variant={camp.is_active ? "default" : "secondary"} className="text-[10px]">
                                    {camp.is_active ? "Active" : "Paused"}
                                  </Badge>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <Badge variant="outline" className="text-[10px]">{triggerLabel(camp.trigger_event)}</Badge>
                                  <ArrowRight className="w-3 h-3" />
                                  {camp.delay_hours > 0 && (
                                    <>
                                      <span className="flex items-center gap-0.5"><Clock className="w-3 h-3" /> {camp.delay_hours}h delay</span>
                                      <ArrowRight className="w-3 h-3" />
                                    </>
                                  )}
                                  <span className="truncate max-w-[200px]">"{camp.subject}"</span>
                                </div>
                                {camp.audience_segment && (
                                  <Badge variant="outline" className="text-[10px] mt-1">Segment: {camp.audience_segment}</Badge>
                                )}
                                <div className="flex items-center gap-3 mt-2 text-[11px]">
                                  <span className="flex items-center gap-1 text-emerald-600">
                                    <CheckCircle2 className="w-3 h-3" /> {stats.sent} sent
                                  </span>
                                  <span className="flex items-center gap-1 text-muted-foreground">
                                    <Clock className="w-3 h-3" /> {stats.pending} pending
                                  </span>
                                  {stats.failed > 0 && (
                                    <span className="flex items-center gap-1 text-destructive">
                                      <XCircle className="w-3 h-3" /> {stats.failed} failed
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center gap-1">
                                <Switch checked={camp.is_active} onCheckedChange={() => toggleActive(camp.id, camp.is_active)} />
                                <Button size="icon" variant="ghost" className="text-destructive h-8 w-8" onClick={() => handleDelete(camp.id)}>
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Recent Sends */}
            <motion.div variants={fadeUp}>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-accent" />
                    Recent Lifecycle Sends
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {sends.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">No sends yet</p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Campaign</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Date</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {sends.slice(0, 20).map(send => {
                          const camp = campaigns.find(c => c.id === send.campaign_id);
                          return (
                            <TableRow key={send.id}>
                              <TableCell className="text-sm">{camp?.name || "Unknown"}</TableCell>
                              <TableCell className="text-sm truncate max-w-[180px]">{send.email}</TableCell>
                              <TableCell>
                                <Badge
                                  className={`text-[10px] ${
                                    send.status === "sent" ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                                    : send.status === "pending" ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                                    : "bg-red-500/10 text-red-600 border-red-500/20"
                                  }`}
                                >
                                  {send.status}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-xs text-muted-foreground">
                                {new Date(send.created_at).toLocaleDateString()}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </div>
    </>
  );
};

export default LifecycleCampaigns;

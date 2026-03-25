import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Send, Phone, MessageSquare, Mail, Upload, Users, Zap, Search, Trash2, Loader2, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";

interface OutreachLead {
  id: string;
  email: string | null;
  phone: string | null;
  first_name: string | null;
  last_name: string | null;
  company: string | null;
  source: string;
  status: string;
  score: number;
  engagement_score: number;
  score_label: string;
  email_opens: number;
  email_clicks: number;
  sms_replies: number;
  calls_answered: number;
  created_at: string;
}

interface OutreachSequence {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
}

interface OutreachStep {
  id: string;
  sequence_id: string;
  step_order: number;
  channel: string;
  delay_days: number;
  subject: string | null;
  body: string | null;
}

interface OutreachEnrollment {
  id: string;
  lead_id: string;
  sequence_id: string;
  current_step: number;
  status: string;
  enrolled_at: string;
  next_step_at: string | null;
}

const SCORE_LABELS: Record<string, { label: string; className: string }> = {
  cold: { label: "Cold", className: "bg-blue-500/20 text-blue-400" },
  cool: { label: "Cool", className: "bg-cyan-500/20 text-cyan-400" },
  warm: { label: "Warm", className: "bg-yellow-500/20 text-yellow-400" },
  hot: { label: "Hot", className: "bg-orange-500/20 text-orange-400" },
  red_hot: { label: "Red Hot", className: "bg-red-500/20 text-red-400" },
};

const DEFAULT_7_TOUCH = [
  { step: 1, channel: "email", day: 0, label: "Initial Email" },
  { step: 2, channel: "sms", day: 1, label: "SMS Follow-up" },
  { step: 3, channel: "email", day: 3, label: "Educational Email" },
  { step: 4, channel: "call", day: 5, label: "Phone Call #1" },
  { step: 5, channel: "sms", day: 7, label: "SMS Check-in" },
  { step: 6, channel: "email", day: 10, label: "Final Offer Email" },
  { step: 7, channel: "call", day: 14, label: "Final Call" },
];

const OutreachPipeline = () => {
  const [leads, setLeads] = useState<OutreachLead[]>([]);
  const [sequences, setSequences] = useState<OutreachSequence[]>([]);
  const [enrollments, setEnrollments] = useState<OutreachEnrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddLead, setShowAddLead] = useState(false);
  const [showAddSequence, setShowAddSequence] = useState(false);
  const [showAddSteps, setShowAddSteps] = useState<string | null>(null);
  const [steps, setSteps] = useState<OutreachStep[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const [newLead, setNewLead] = useState({ email: "", phone: "", first_name: "", last_name: "", company: "" });
  const [newSequence, setNewSequence] = useState({ name: "", description: "" });
  const [newStep, setNewStep] = useState({ channel: "email", delay_days: 0, subject: "", body: "" });

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [leadsRes, seqRes, enrollRes] = await Promise.all([
      supabase.from("outreach_leads").select("*").order("created_at", { ascending: false }),
      supabase.from("outreach_sequences").select("*").order("created_at", { ascending: false }),
      supabase.from("outreach_enrollments").select("*").order("enrolled_at", { ascending: false }),
    ]);
    setLeads((leadsRes.data as unknown as OutreachLead[]) || []);
    setSequences((seqRes.data as unknown as OutreachSequence[]) || []);
    setEnrollments((enrollRes.data as unknown as OutreachEnrollment[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const fetchSteps = async (sequenceId: string) => {
    const { data } = await supabase.from("outreach_steps").select("*").eq("sequence_id", sequenceId).order("step_order", { ascending: true });
    setSteps((data as unknown as OutreachStep[]) || []);
  };

  const addLead = async () => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;
    const { error } = await supabase.from("outreach_leads").insert({ ...newLead, user_id: userData.user.id, source: "manual" } as never);
    if (error) { toast.error(error.message); return; }
    toast.success("Lead added");
    setShowAddLead(false);
    setNewLead({ email: "", phone: "", first_name: "", last_name: "", company: "" });
    fetchData();
  };

  const addSequence = async () => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;
    const { error } = await supabase.from("outreach_sequences").insert({ ...newSequence, user_id: userData.user.id } as never);
    if (error) { toast.error(error.message); return; }
    toast.success("Sequence created");
    setShowAddSequence(false);
    setNewSequence({ name: "", description: "" });
    fetchData();
  };

  const addStep = async () => {
    if (!showAddSteps) return;
    const maxOrder = steps.length > 0 ? Math.max(...steps.map(s => s.step_order)) : 0;
    const { error } = await supabase.from("outreach_steps").insert({
      sequence_id: showAddSteps, step_order: maxOrder + 1, channel: newStep.channel,
      delay_days: newStep.delay_days, subject: newStep.subject, body: newStep.body,
    } as never);
    if (error) { toast.error(error.message); return; }
    toast.success("Step added");
    setNewStep({ channel: "email", delay_days: 0, subject: "", body: "" });
    fetchSteps(showAddSteps);
  };

  const enrollLead = async (leadId: string, sequenceId: string) => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;
    const { error } = await supabase.from("outreach_enrollments").insert({
      user_id: userData.user.id, lead_id: leadId, sequence_id: sequenceId, next_step_at: new Date().toISOString(),
    } as never);
    if (error) { toast.error(error.message); return; }
    toast.success("Lead enrolled in sequence");
    fetchData();
  };

  const deleteLead = async (id: string) => {
    await supabase.from("outreach_leads").delete().eq("id", id);
    fetchData();
  };

  const handleCSVImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const lines = text.split("\n").filter(l => l.trim());
    if (lines.length < 2) return;
    const headers = lines[0].split(",").map(h => h.trim().toLowerCase());
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;
    const rows = lines.slice(1).map(line => {
      const values = line.split(",").map(v => v.trim().replace(/^"|"$/g, ""));
      const row: Record<string, string> = {};
      headers.forEach((h, i) => { row[h] = values[i] || ""; });
      return {
        user_id: userData.user!.id, email: row.email || null, phone: row.phone || null,
        first_name: row.first_name || row.firstname || null, last_name: row.last_name || row.lastname || null,
        company: row.company || null, source: "csv_import",
      };
    });
    const { error } = await supabase.from("outreach_leads").insert(rows as never[]);
    if (error) { toast.error(error.message); } else { toast.success(`${rows.length} leads imported`); fetchData(); }
    e.target.value = "";
  };

  const filteredLeads = leads.filter(l =>
    !searchQuery ||
    (l.first_name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (l.last_name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (l.email || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (l.company || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const statusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-emerald-500/20 text-emerald-400";
      case "completed": return "bg-blue-500/20 text-blue-400";
      case "paused": return "bg-yellow-500/20 text-yellow-400";
      default: return "bg-muted text-muted-foreground";
    }
  };

  if (loading) return <div className="flex items-center justify-center py-16"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
            <Send className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground">Outreach Pipeline</h2>
            <p className="text-sm text-muted-foreground">Automated multi-channel lead engagement</p>
          </div>
        </div>
        <label className="cursor-pointer">
          <input type="file" accept=".csv" className="hidden" onChange={handleCSVImport} />
          <Button variant="outline" size="sm" asChild><span><Upload className="h-4 w-4 mr-1" />Import CSV</span></Button>
        </label>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { icon: Users, label: "Total Leads", value: leads.length, color: "text-blue-500" },
          { icon: Zap, label: "Sequences", value: sequences.length, color: "text-amber-500" },
          { icon: Send, label: "Active", value: enrollments.filter(e => e.status === "active").length, color: "text-emerald-500" },
          { icon: CheckCircle2, label: "Completed", value: enrollments.filter(e => e.status === "completed").length, color: "text-purple-500" },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className="p-4 text-center">
              <s.icon className={`h-5 w-5 mx-auto mb-1 ${s.color}`} />
              <div className="text-2xl font-bold text-foreground">{s.value}</div>
              <div className="text-xs text-muted-foreground">{s.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="leads">
        <TabsList>
          <TabsTrigger value="leads"><Users className="h-4 w-4 mr-1" />Leads</TabsTrigger>
          <TabsTrigger value="sequences"><Zap className="h-4 w-4 mr-1" />Sequences</TabsTrigger>
          <TabsTrigger value="templates"><Mail className="h-4 w-4 mr-1" />Templates</TabsTrigger>
          <TabsTrigger value="enrollments"><Send className="h-4 w-4 mr-1" />Enrollments</TabsTrigger>
        </TabsList>

        {/* TEMPLATES TAB */}
        <TabsContent value="templates">
          <Card>
            <CardHeader><CardTitle className="text-sm">7-Touch Aggressive Sequence (Default)</CardTitle></CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 overflow-x-auto pb-2">
                {DEFAULT_7_TOUCH.map((t, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="flex flex-col items-center min-w-[90px] p-2.5 rounded-lg bg-muted text-center">
                      {t.channel === "email" && <Mail className="h-4 w-4 text-primary mb-1" />}
                      {t.channel === "sms" && <MessageSquare className="h-4 w-4 text-primary mb-1" />}
                      {t.channel === "call" && <Phone className="h-4 w-4 text-primary mb-1" />}
                      <span className="text-[11px] font-medium text-foreground">{t.label}</span>
                      <span className="text-[10px] text-muted-foreground">Day {t.day}</span>
                    </div>
                    {i < DEFAULT_7_TOUCH.length - 1 && <span className="text-muted-foreground">→</span>}
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-3">
                🔥 <strong>Hot leads (60+ score)</strong> get 50% faster pacing. Scoring: email opens (5pts), clicks (15pts), SMS replies (20pts), calls answered (25pts).
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* LEADS TAB */}
        <TabsContent value="leads" className="space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search leads..." className="pl-10" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            </div>
            <Dialog open={showAddLead} onOpenChange={setShowAddLead}>
              <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4 mr-1" />Add Lead</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Add New Lead</DialogTitle></DialogHeader>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>First Name</Label><Input value={newLead.first_name} onChange={e => setNewLead(p => ({ ...p, first_name: e.target.value }))} /></div>
                    <div><Label>Last Name</Label><Input value={newLead.last_name} onChange={e => setNewLead(p => ({ ...p, last_name: e.target.value }))} /></div>
                  </div>
                  <div><Label>Email</Label><Input type="email" value={newLead.email} onChange={e => setNewLead(p => ({ ...p, email: e.target.value }))} /></div>
                  <div><Label>Phone</Label><Input value={newLead.phone} onChange={e => setNewLead(p => ({ ...p, phone: e.target.value }))} placeholder="+1234567890" /></div>
                  <div><Label>Company</Label><Input value={newLead.company} onChange={e => setNewLead(p => ({ ...p, company: e.target.value }))} /></div>
                  <Button onClick={addLead} className="w-full">Add Lead</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLeads.map(lead => {
                  const sl = SCORE_LABELS[lead.score_label] || SCORE_LABELS.cold;
                  return (
                    <TableRow key={lead.id}>
                      <TableCell className="font-medium">{lead.first_name} {lead.last_name}</TableCell>
                      <TableCell className="text-muted-foreground">{lead.email}</TableCell>
                      <TableCell className="text-muted-foreground">{lead.company}</TableCell>
                      <TableCell>
                        <Badge className={sl.className}>{sl.label}</Badge>
                        <span className="text-xs text-muted-foreground ml-1">{lead.engagement_score}</span>
                      </TableCell>
                      <TableCell><Badge variant="outline">{lead.source}</Badge></TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {sequences.length > 0 && (
                            <Select onValueChange={(seqId) => enrollLead(lead.id, seqId)}>
                              <SelectTrigger className="w-[110px] h-7 text-xs"><SelectValue placeholder="Enroll..." /></SelectTrigger>
                              <SelectContent>
                                {sequences.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          )}
                          <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => deleteLead(lead.id)}>
                            <Trash2 className="h-3.5 w-3.5 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {filteredLeads.length === 0 && (
                  <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No leads yet. Add manually or import a CSV.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* SEQUENCES TAB */}
        <TabsContent value="sequences" className="space-y-4">
          <div className="flex justify-end">
            <Dialog open={showAddSequence} onOpenChange={setShowAddSequence}>
              <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4 mr-1" />New Sequence</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Create Outreach Sequence</DialogTitle></DialogHeader>
                <div className="space-y-3">
                  <div><Label>Name</Label><Input value={newSequence.name} onChange={e => setNewSequence(p => ({ ...p, name: e.target.value }))} placeholder="e.g. New Agency Outreach" /></div>
                  <div><Label>Description</Label><Textarea value={newSequence.description} onChange={e => setNewSequence(p => ({ ...p, description: e.target.value }))} /></div>
                  <Button onClick={addSequence} className="w-full">Create Sequence</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4">
            {sequences.map(seq => (
              <Card key={seq.id}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <div>
                    <CardTitle className="text-base">{seq.name}</CardTitle>
                    {seq.description && <p className="text-xs text-muted-foreground">{seq.description}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={seq.is_active ? "default" : "secondary"}>{seq.is_active ? "Active" : "Paused"}</Badge>
                    <Dialog open={showAddSteps === seq.id} onOpenChange={(open) => { setShowAddSteps(open ? seq.id : null); if (open) fetchSteps(seq.id); }}>
                      <DialogTrigger asChild><Button variant="outline" size="sm"><Plus className="h-4 w-4 mr-1" />Steps</Button></DialogTrigger>
                      <DialogContent className="max-w-lg">
                        <DialogHeader><DialogTitle>Steps: {seq.name}</DialogTitle></DialogHeader>
                        <div className="space-y-3">
                          {steps.map(step => (
                            <div key={step.id} className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                              {step.channel === "email" && <Mail className="h-5 w-5 text-primary" />}
                              {step.channel === "sms" && <MessageSquare className="h-5 w-5 text-emerald-500" />}
                              {step.channel === "call" && <Phone className="h-5 w-5 text-amber-500" />}
                              <div className="flex-1">
                                <div className="font-medium text-sm text-foreground">Step {step.step_order}: {step.channel.toUpperCase()}</div>
                                <div className="text-xs text-muted-foreground">
                                  {step.delay_days === 0 ? "Immediately" : `After ${step.delay_days} day${step.delay_days > 1 ? "s" : ""}`}
                                  {step.subject && ` — ${step.subject}`}
                                </div>
                              </div>
                            </div>
                          ))}
                          <div className="border-t border-border pt-3 space-y-2">
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <Label className="text-xs">Channel</Label>
                                <Select value={newStep.channel} onValueChange={v => setNewStep(p => ({ ...p, channel: v }))}>
                                  <SelectTrigger><SelectValue /></SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="email">Email</SelectItem>
                                    <SelectItem value="sms">SMS</SelectItem>
                                    <SelectItem value="call">Phone Call</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div>
                                <Label className="text-xs">Delay (days)</Label>
                                <Input type="number" min={0} value={newStep.delay_days} onChange={e => setNewStep(p => ({ ...p, delay_days: parseInt(e.target.value) || 0 }))} />
                              </div>
                            </div>
                            {newStep.channel === "email" && (
                              <div><Label className="text-xs">Subject</Label><Input value={newStep.subject} onChange={e => setNewStep(p => ({ ...p, subject: e.target.value }))} /></div>
                            )}
                            <div><Label className="text-xs">Body / Message</Label><Textarea value={newStep.body} onChange={e => setNewStep(p => ({ ...p, body: e.target.value }))} placeholder="Use {{first_name}}, {{company}} for merge tags" /></div>
                            <Button onClick={addStep} className="w-full" size="sm">Add Step</Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
              </Card>
            ))}
            {sequences.length === 0 && (
              <Card><CardContent className="text-center py-8 text-muted-foreground text-sm">No sequences yet. Create one to start automated outreach.</CardContent></Card>
            )}
          </div>
        </TabsContent>

        {/* ENROLLMENTS TAB */}
        <TabsContent value="enrollments">
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Lead</TableHead>
                  <TableHead>Sequence</TableHead>
                  <TableHead>Step</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Enrolled</TableHead>
                  <TableHead>Next Step</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {enrollments.map(enr => {
                  const lead = leads.find(l => l.id === enr.lead_id);
                  const seq = sequences.find(s => s.id === enr.sequence_id);
                  return (
                    <TableRow key={enr.id}>
                      <TableCell className="font-medium">{lead ? `${lead.first_name || ""} ${lead.last_name || ""}`.trim() || lead.email : "—"}</TableCell>
                      <TableCell>{seq?.name || "—"}</TableCell>
                      <TableCell>Step {enr.current_step}</TableCell>
                      <TableCell><Badge className={statusColor(enr.status)}>{enr.status}</Badge></TableCell>
                      <TableCell className="text-muted-foreground">{format(new Date(enr.enrolled_at), "MMM d, yyyy")}</TableCell>
                      <TableCell className="text-muted-foreground">{enr.next_step_at ? format(new Date(enr.next_step_at), "MMM d, h:mm a") : "—"}</TableCell>
                    </TableRow>
                  );
                })}
                {enrollments.length === 0 && (
                  <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No enrollments yet. Assign leads to sequences from the Leads tab.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default OutreachPipeline;

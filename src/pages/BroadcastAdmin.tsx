import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import TagDot from "@/components/broadcast/TagDot";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Helmet } from "react-helmet-async";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Upload, Send, Users, Mail, BarChart3, Clock, CheckCircle,
  XCircle, FileText, Loader2, Plus, Trash2, Play, Eye, Paintbrush,
  FlaskConical, FormInput, Filter, GitBranch, MessageSquare, MousePointerClick,
  CalendarClock,
  Target,
} from "lucide-react";
import EmailTemplateBuilder from "@/components/broadcast/EmailTemplateBuilder";
import SequenceStepEditor from "@/components/broadcast/SequenceStepEditor";
import SequenceWizard from "@/components/broadcast/SequenceWizard";
import EmailAnalyticsDashboard from "@/components/broadcast/EmailAnalyticsDashboard";
import ABTestManager from "@/components/broadcast/ABTestManager";
import SignupFormBuilder from "@/components/broadcast/SignupFormBuilder";
import AdvancedSegmentation from "@/components/broadcast/AdvancedSegmentation";
import AutomationWorkflowBuilder from "@/components/broadcast/AutomationWorkflowBuilder";
import AICloneCampaignPanel from "@/components/broadcast/AICloneCampaignPanel";
import PartnerFitScorecard from "@/components/broadcast/PartnerFitScorecard";
import WeeklyNewsletterTemplate from "@/components/broadcast/WeeklyNewsletterTemplate";
import EBNNewsletterTemplate from "@/components/broadcast/EBNNewsletterTemplate";

import SmsBroadcastPanel from "@/components/broadcast/SmsBroadcastPanel";
import EmailHeatmap from "@/components/broadcast/EmailHeatmap";
import BroadcastOverviewNarration from "@/components/broadcast/BroadcastOverviewNarration";
import RecipientPreviewDialog from "@/components/broadcast/RecipientPreviewDialog";
import CampaignTimeseriesChart from "@/components/broadcast/CampaignTimeseriesChart";
import ScheduleCampaignDialog from "@/components/broadcast/ScheduleCampaignDialog";
import SystemHealthCard from "@/components/broadcast/SystemHealthCard";
import { BRANDS } from "@/components/marketing/constants";
import QuickCampaignCreate from "@/components/broadcast/QuickCampaignCreate";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

type Contact = { id: string; email: string; name: string | null; agency_name: string | null; tags: string[]; status: string; source: string; created_at: string };
type Campaign = { id: string; name: string; subject: string; html_body: string; campaign_type: string; brand: string | null; segment_filter: any; status: string; sent_at: string | null; scheduled_at: string | null; created_at: string };
type Sequence = { id: string; name: string; trigger_type: string; is_active: boolean; created_at: string };
type SendLog = { id: string; email: string; subject: string; status: string; sent_at: string | null; error_message: string | null; created_at: string };

const NAV_GROUPS = [
  { label: "Audience", items: [
    { value: "contacts", label: "Contacts", icon: Users },
    { value: "import", label: "Import", icon: Upload },
    { value: "segments", label: "Segments", icon: Filter },
    { value: "forms", label: "Signup forms", icon: FormInput },
  ] },
  { label: "Create", items: [
    { value: "builder", label: "Builder", icon: Paintbrush },
    { value: "campaigns", label: "Campaigns", icon: Send },
    { value: "ab-tests", label: "A/B tests", icon: FlaskConical },
    { value: "sms", label: "SMS", icon: MessageSquare },
  ] },
  { label: "Automate", items: [
    { value: "sequences", label: "Sequences", icon: Clock },
    { value: "automations", label: "Automations", icon: GitBranch },
    { value: "partner-fit", label: "Partner fit", icon: Target },
  ] },
  { label: "Measure", items: [
    { value: "analytics", label: "Analytics", icon: BarChart3 },
    { value: "heatmap", label: "Heatmap", icon: MousePointerClick },
  ] },
];

export default function BroadcastAdmin({ embedded }: { embedded?: boolean }) {
  const { isAdmin, checking } = useRequireAdmin();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [sequences, setSequences] = useState<Sequence[]>([]);
  const [sendLogs, setSendLogs] = useState<SendLog[]>([]);
  const [stats, setStats] = useState({ total: 0, active: 0, sent: 0, failed: 0 });
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const deepLinkCampaignId = searchParams.get("campaign");
  const deepLinkTab = searchParams.get("tab");
  const [tab, setTab] = useState(deepLinkCampaignId || deepLinkTab === "campaigns" ? "campaigns" : "builder");

  // CSV Import state
  const [csvText, setCsvText] = useState("");
  const [importTags, setImportTags] = useState("dodd-provider");
  const [importing, setImporting] = useState(false);

  // Campaign form
  const [showCampaignForm, setShowCampaignForm] = useState(false);
  const [campaignForm, setCampaignForm] = useState({ name: "", subject: "", html_body: "", segment_tags: "", brand: "" });
  const [brandFilter, setBrandFilter] = useState<string>("all");
  const [sending, setSending] = useState(false);
  const [previewCampaign, setPreviewCampaign] = useState<Campaign | null>(null);
  const [viewCampaign, setViewCampaign] = useState<Campaign | null>(null);
  const [scheduleCampaign, setScheduleCampaign] = useState<Campaign | null>(null);

  // Sequence form
  const [showSeqForm, setShowSeqForm] = useState(false);
  const [seqForm, setSeqForm] = useState({ name: "", trigger_type: "webinar_registration" });
  const [editingSequence, setEditingSequence] = useState<{ id: string; name: string } | null>(null);

  const [totalContactCount, setTotalContactCount] = useState(0);
  const [activeContactCount, setActiveContactCount] = useState(0);
  const [contactSearch, setContactSearch] = useState("");
  const CONTACT_PAGE_SIZE = 1000;

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const [cRes, cCount, cActive, campRes, seqRes, logRes, sentCount, failedCount] = await Promise.all([
      supabase.from("broadcast_contacts").select("*").order("created_at", { ascending: false }).limit(CONTACT_PAGE_SIZE),
      supabase.from("broadcast_contacts").select("*", { count: "exact", head: true }),
      supabase.from("broadcast_contacts").select("*", { count: "exact", head: true }).eq("status", "active"),
      supabase.from("broadcast_campaigns").select("*").order("created_at", { ascending: false }),
      supabase.from("broadcast_sequences").select("*").order("created_at", { ascending: false }),
      supabase.from("broadcast_sends").select("id, email, subject, status, sent_at, error_message, created_at").order("created_at", { ascending: false }).limit(100),
      supabase.from("broadcast_sends").select("*", { count: "exact", head: true }).eq("status", "sent"),
      supabase.from("broadcast_sends").select("*", { count: "exact", head: true }).in("status", ["failed", "bounced", "complained"]),
    ]);

    if (cRes.data) setContacts(cRes.data as Contact[]);
    if (campRes.data) setCampaigns(campRes.data as Campaign[]);
    if (seqRes.data) setSequences(seqRes.data as Sequence[]);
    if (logRes.data) setSendLogs(logRes.data as SendLog[]);

    const total = cCount.count ?? 0;
    const active = cActive.count ?? 0;
    setTotalContactCount(total);
    setActiveContactCount(active);
    const sent = sentCount.count ?? 0;
    const failed = failedCount.count ?? 0;
    setStats({ total, active, sent, failed });
    setLoading(false);
  }, []);

  useEffect(() => { if (isAdmin) fetchAll(); }, [isAdmin, fetchAll]);

  // Deep link: /admin/broadcasts?campaign=<id> opens that campaign's preview
  const [deepLinkHandled, setDeepLinkHandled] = useState(false);
  useEffect(() => {
    if (deepLinkHandled || !deepLinkCampaignId || campaigns.length === 0) return;
    const found = campaigns.find((c) => c.id === deepLinkCampaignId);
    setDeepLinkHandled(true);
    if (found) {
      setBrandFilter("all");
      setTab("campaigns");
      setViewCampaign(found);
    } else {
      toast.error("That campaign could not be found");
    }
  }, [deepLinkCampaignId, campaigns, deepLinkHandled]);

  const handleCsvImport = async () => {
    if (!csvText.trim()) { toast.error("Paste CSV data first"); return; }
    setImporting(true);
    try {
      const { data, error } = await supabase.functions.invoke("broadcast-import", {
        body: { csv_text: csvText, tags: importTags.split(",").map(t => t.trim()).filter(Boolean), source: "csv_import" },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      toast.success(`Imported ${data.imported} of ${data.total_parsed} contacts`);
      setCsvText("");
      fetchAll();
    } catch (err: any) {
      toast.error(err.message || "Import failed");
    } finally {
      setImporting(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setCsvText(ev.target?.result as string || "");
    reader.readAsText(file);
  };

  const handleCreateCampaign = async () => {
    if (!campaignForm.name || !campaignForm.subject || !campaignForm.html_body) {
      toast.error("Fill in all campaign fields"); return;
    }
    const segFilter: any = {};
    if (campaignForm.segment_tags) segFilter.tags = campaignForm.segment_tags.split(",").map(t => t.trim());

    const { error } = await supabase.from("broadcast_campaigns").insert({
      name: campaignForm.name,
      subject: campaignForm.subject,
      html_body: campaignForm.html_body,
      segment_filter: segFilter,
      status: "draft",
      brand: campaignForm.brand || null,
    });
    if (error) { toast.error(error.message); return; }
    toast.success("Campaign created");
    setCampaignForm({ name: "", subject: "", html_body: "", segment_tags: "", brand: "" });
    setShowCampaignForm(false);
    fetchAll();
  };

  const handleSendCampaign = (campaign: Campaign) => {
    setPreviewCampaign(campaign);
  };

  const handleCreateSequence = async () => {
    if (!seqForm.name) { toast.error("Sequence name is required"); return; }
    const { error } = await supabase.from("broadcast_sequences").insert({
      name: seqForm.name,
      trigger_type: seqForm.trigger_type,
    });
    if (error) { toast.error(error.message); return; }
    toast.success("Sequence created");
    setSeqForm({ name: "", trigger_type: "webinar_registration" });
    setShowSeqForm(false);
    fetchAll();
  };

  const handleProcessSequences = async () => {
    try {
      const { data, error } = await supabase.functions.invoke("broadcast-send", {
        body: { action: "process_sequences" },
      });
      if (error) throw error;
      toast.success(`Processed ${data?.processed || 0} sequence emails`);
      fetchAll();
    } catch (err: any) {
      toast.error(err.message || "Processing failed");
    }
  };

  const deleteContact = async (id: string) => {
    await supabase.from("broadcast_contacts").delete().eq("id", id);
    toast.success("Contact removed");
    fetchAll();
  };

  if (checking || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <>
      <Helmet><title>Email Broadcasts | Admin</title></Helmet>
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold font-display text-foreground">Email Broadcast Center</h1>
            <p className="text-sm text-muted-foreground mt-1">Contacts, campaigns, and automated sequences in one place</p>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={handleProcessSequences} variant="ghost" size="sm">
              <Play className="h-4 w-4 mr-1" /> Process sequences
            </Button>
            <Button onClick={() => setTab("builder")} size="sm">
              <Plus className="h-4 w-4 mr-1" /> New campaign
            </Button>
          </div>
        </div>

        {/* Compact stat strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-border rounded-xl border border-border bg-card">
          {[
            { label: "Total contacts", value: stats.total, icon: Users, color: "text-blue-500" },
            { label: "Active", value: stats.active, icon: CheckCircle, color: "text-green-500" },
            { label: "Emails sent", value: stats.sent, icon: Mail, color: "text-accent" },
            { label: "Failed", value: stats.failed, icon: XCircle, color: "text-destructive" },
          ].map((s) => (
            <div key={s.label} className="flex items-center gap-3 px-4 py-3">
              <s.icon className={`h-5 w-5 shrink-0 ${s.color}`} />
              <div className="min-w-0">
                <p className="text-xl font-bold leading-tight">{s.value.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground truncate">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        <SystemHealthCard />

        <Tabs value={tab} onValueChange={setTab} className="space-y-4">
          {/* Grouped nav keeps 13 tools readable */}
          <TabsList className="h-auto w-full flex-col items-stretch gap-3 bg-transparent p-0">
            {NAV_GROUPS.map((group) => (
              <div key={group.label} className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground w-16 shrink-0">{group.label}</span>
                {group.items.map((item) => (
                  <TabsTrigger
                    key={item.value}
                    value={item.value}
                    className="rounded-full border border-border px-3 py-1.5 text-xs data-[state=active]:border-accent data-[state=active]:bg-accent/10 data-[state=active]:text-accent"
                  >
                    <item.icon className="h-3.5 w-3.5 mr-1 shrink-0" />{item.label}
                  </TabsTrigger>
                ))}
              </div>
            ))}
          </TabsList>


          {/* CONTACTS TAB */}
          <TabsContent value="contacts">
            <Card>
              <CardHeader>
                <CardTitle>Broadcast Contacts</CardTitle>
                <CardDescription>
                  {totalContactCount.toLocaleString()} total contacts ({activeContactCount.toLocaleString()} active) —
                  showing latest {Math.min(contacts.length, CONTACT_PAGE_SIZE).toLocaleString()}. Use search to find any address.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <input
                  type="text"
                  value={contactSearch}
                  onChange={(e) => setContactSearch(e.target.value)}
                  placeholder="Search email, name, agency, source, or tag…"
                  className="w-full mb-3 px-3 py-2 rounded-md border border-border bg-background text-sm"
                />
                {loading ? (
                  <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div>
                ) : contacts.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">No contacts yet. Import a CSV to get started.</p>
                ) : (
                  <div className="overflow-x-auto">
                     <table className="w-full text-sm table-fixed">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-2 w-[28%]">Email</th>
                          <th className="text-left p-2 w-[16%]">Name</th>
                          <th className="text-left p-2 w-[16%]">Agency</th>
                          <th className="text-left p-2 w-[24%]">Tags</th>
                          <th className="text-left p-2 w-[10%]">Source</th>
                          <th className="p-2 w-[6%]"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {contacts.filter((c) => {
                          if (!contactSearch.trim()) return true;
                          const q = contactSearch.toLowerCase();
                          return (
                            c.email?.toLowerCase().includes(q) ||
                            c.name?.toLowerCase().includes(q) ||
                            (c as any).agency_name?.toLowerCase().includes(q) ||
                            c.source?.toLowerCase().includes(q) ||
                            (c.tags || []).some((t) => t.toLowerCase().includes(q))
                          );
                        }).map((c) => (
                          <tr key={c.id} className="border-b hover:bg-muted/50">
                            <td className="p-2 font-mono text-xs truncate max-w-0">{c.email}</td>
                            <td className="p-2 truncate max-w-0">{c.name || "—"}</td>
                            <td className="p-2 truncate max-w-0">{c.agency_name || "—"}</td>
                            <td className="p-2">
                              <div className="flex flex-wrap gap-x-2.5 gap-y-1">
                                {(c.tags || []).map((t) => (
                                  <TagDot key={t} tag={t} />
                                ))}
                              </div>
                            </td>
                            <td className="p-2 text-muted-foreground text-xs truncate max-w-0">{c.source}</td>
                            <td className="p-2">
                              <Button size="icon" variant="ghost" onClick={() => deleteContact(c.id)}>
                                <Trash2 className="h-3 w-3 text-destructive" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* IMPORT TAB */}
          <TabsContent value="import">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Upload className="h-5 w-5" /> CSV Import</CardTitle>
                <CardDescription>Upload or paste a CSV with columns: email, name, agency/company</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Upload CSV File</Label>
                  <Input type="file" accept=".csv,.txt" onChange={handleFileUpload} className="mt-1" />
                </div>
                <div>
                  <Label>Or Paste CSV Data</Label>
                  <Textarea
                    placeholder={`email,name,agency\njohn@example.com,John Smith,ABC Agency\njane@example.com,Jane Doe,XYZ Services`}
                    value={csvText}
                    onChange={(e) => setCsvText(e.target.value)}
                    rows={8}
                    className="mt-1 font-mono text-xs"
                  />
                </div>
                <div>
                  <Label>Tags (comma-separated)</Label>
                  <Input
                    value={importTags}
                    onChange={(e) => setImportTags(e.target.value)}
                    placeholder="dodd-provider, webinar-lead"
                    className="mt-1"
                  />
                </div>
                <Button onClick={handleCsvImport} disabled={importing || !csvText.trim()}>
                  {importing ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Upload className="h-4 w-4 mr-1" />}
                  {importing ? "Importing..." : "Import Contacts"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* CAMPAIGNS TAB */}
          <TabsContent value="campaigns">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Campaigns</CardTitle>
                  <CardDescription>One-off email broadcasts</CardDescription>
                </div>
                <Button size="sm" onClick={() => setShowCampaignForm(!showCampaignForm)}>
                  <Plus className="h-4 w-4 mr-1" /> New Campaign
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {showCampaignForm && (
                  <Card className="border-accent/30 bg-accent/5">
                    <CardContent className="pt-4 space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label>Campaign Name</Label>
                          <Input value={campaignForm.name} onChange={(e) => setCampaignForm({ ...campaignForm, name: e.target.value })} placeholder="March DODD Update" />
                        </div>
                        <div>
                          <Label>Subject Line</Label>
                          <Input value={campaignForm.subject} onChange={(e) => setCampaignForm({ ...campaignForm, subject: e.target.value })} placeholder="Your compliance deadline is coming up..." />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label>Brand (optional)</Label>
                          <Select value={campaignForm.brand || "__none"} onValueChange={(v) => setCampaignForm({ ...campaignForm, brand: v === "__none" ? "" : v })}>
                            <SelectTrigger><SelectValue placeholder="No brand" /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="__none">No brand</SelectItem>
                              {BRANDS.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>Segment by Tags (optional, comma-separated)</Label>
                          <Input value={campaignForm.segment_tags} onChange={(e) => setCampaignForm({ ...campaignForm, segment_tags: e.target.value })} placeholder="dodd-provider" />
                        </div>
                      </div>
                      <div>
                        <Label>Email Body (HTML) — Use {"{{name}}"}, {"{{agency}}"}, {"{{email}}"} for personalization</Label>
                        <Textarea value={campaignForm.html_body} onChange={(e) => setCampaignForm({ ...campaignForm, html_body: e.target.value })} rows={10} className="font-mono text-xs" placeholder="<h1>Hey {{name}},</h1><p>Your agency {{agency}} needs to...</p>" />
                      </div>
                      <Button onClick={handleCreateCampaign}>Create Campaign</Button>
                    </CardContent>
                  </Card>
                )}

                {/* Brand filter chips */}
                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => setBrandFilter("all")}
                    className={`text-xs px-3 py-1 rounded-full border font-medium transition-all ${brandFilter === "all" ? "border-accent bg-accent/10 text-accent" : "border-border text-muted-foreground hover:border-accent/30"}`}
                  >All Brands</button>
                  {BRANDS.map((b) => (
                    <button
                      key={b}
                      onClick={() => setBrandFilter(b)}
                      className={`text-xs px-3 py-1 rounded-full border font-medium transition-all ${brandFilter === b ? "border-accent bg-accent/10 text-accent" : "border-border text-muted-foreground hover:border-accent/30"}`}
                    >{b}</button>
                  ))}
                  <button
                    onClick={() => setBrandFilter("__none")}
                    className={`text-xs px-3 py-1 rounded-full border font-medium transition-all ${brandFilter === "__none" ? "border-accent bg-accent/10 text-accent" : "border-border text-muted-foreground hover:border-accent/30"}`}
                  >Unassigned</button>
                </div>

                {(() => {
                  const visibleCampaigns = brandFilter === "all"
                    ? campaigns
                    : brandFilter === "__none"
                      ? campaigns.filter((c) => !c.brand)
                      : campaigns.filter((c) => c.brand === brandFilter);
                  return visibleCampaigns.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">No campaigns {brandFilter !== "all" ? `for ${brandFilter === "__none" ? "unassigned brand" : brandFilter}` : "yet"}</p>
                ) : (
                  <div className="space-y-3">
                    {visibleCampaigns.map((c) => {
                      const statusVariant: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
                        sent: "default",
                        scheduled: "outline",
                        sending: "secondary",
                        failed: "destructive",
                        draft: "secondary",
                      };
                      return (
                        <Card key={c.id}>
                          <CardContent className="pt-4 flex items-center justify-between gap-4">
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold truncate">{c.name}</p>
                              <p className="text-sm text-muted-foreground truncate">Subject: {c.subject}</p>
                              <div className="flex flex-wrap gap-2 mt-1 items-center">
                                <Badge variant={statusVariant[c.status] ?? "secondary"} className="capitalize">{c.status}</Badge>
                                {c.brand && <Badge variant="outline" className="text-[10px]">{c.brand}</Badge>}
                                {c.status === "scheduled" && c.scheduled_at && (
                                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                                    <CalendarClock className="h-3 w-3" />
                                    Sends {new Date(c.scheduled_at).toLocaleString()}
                                  </span>
                                )}
                                {c.sent_at && (
                                  <span className="text-xs text-muted-foreground">
                                    Sent {new Date(c.sent_at).toLocaleString()}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-2 shrink-0 justify-end">
                              <Button onClick={() => setViewCampaign(c)} size="sm" variant="outline">
                                <Eye className="h-4 w-4 mr-1" />
                                View
                              </Button>
                              {(c.status === "draft" || c.status === "scheduled") && (
                                <Button onClick={() => setScheduleCampaign(c)} size="sm" variant="outline">
                                  <CalendarClock className="h-4 w-4 mr-1" />
                                  {c.status === "scheduled" ? "Reschedule" : "Schedule"}
                                </Button>
                              )}
                              {c.status === "draft" && (
                                <Button onClick={() => handleSendCampaign(c)} disabled={sending} size="sm" variant="default">
                                  <Send className="h-4 w-4 mr-1" />
                                  Preview & Send
                                </Button>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                );
                })()}
              </CardContent>
            </Card>
          </TabsContent>

          {/* SEQUENCES TAB */}
          <TabsContent value="sequences">
            {editingSequence ? (
              <Card>
                <CardContent className="pt-6">
                  <SequenceStepEditor
                    sequenceId={editingSequence.id}
                    sequenceName={editingSequence.name}
                    onBack={() => setEditingSequence(null)}
                  />
                </CardContent>
              </Card>
            ) : (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Automated Sequences</CardTitle>
                  <CardDescription>Drip email sequences triggered by events</CardDescription>
                </div>
                <Button size="sm" onClick={() => setShowSeqForm(!showSeqForm)}>
                  <Plus className="h-4 w-4 mr-1" /> New Sequence
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {showSeqForm && (
                  <SequenceWizard
                    onCancel={() => setShowSeqForm(false)}
                    onDone={() => { setShowSeqForm(false); fetchAll(); }}
                  />
                )}


                {sequences.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">No sequences yet</p>
                ) : (
                  <div className="space-y-3">
                    {sequences.map((s) => (
                      <Card key={s.id}>
                        <CardContent className="pt-4 flex items-center justify-between gap-4">
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold truncate">{s.name}</p>
                            <div className="flex gap-2 mt-1">
                              <Badge variant={s.is_active ? "default" : "secondary"}>
                                {s.is_active ? "Active" : "Paused"}
                              </Badge>
                              <Badge variant="outline">{s.trigger_type.replace("_", " ")}</Badge>
                            </div>
                          </div>
                          <Button size="sm" variant="outline" onClick={() => setEditingSequence({ id: s.id, name: s.name })}>
                            <Eye className="h-4 w-4 mr-1" /> View & Edit Steps
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}

                {/* Send Log */}
                <div className="mt-6">
                  <h3 className="font-semibold mb-3 flex items-center gap-2"><BarChart3 className="h-4 w-4" /> Recent Send Log</h3>
                  {sendLogs.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No emails sent yet</p>
                  ) : (
                    <div className="overflow-x-auto">
                     <table className="w-full text-sm table-fixed">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left p-2 w-[30%]">Email</th>
                            <th className="text-left p-2 w-[35%]">Subject</th>
                            <th className="text-left p-2 w-[15%]">Status</th>
                            <th className="text-left p-2 w-[20%]">Sent</th>
                          </tr>
                        </thead>
                        <tbody>
                          {sendLogs.map((l) => (
                            <tr key={l.id} className="border-b">
                              <td className="p-2 font-mono text-xs truncate max-w-0">{l.email}</td>
                              <td className="p-2 text-xs truncate max-w-0">{l.subject}</td>
                              <td className="p-2">
                                <Badge variant={l.status === "sent" ? "default" : "destructive"} className="text-xs">
                                  {l.status}
                                </Badge>
                              </td>
                              <td className="p-2 text-xs text-muted-foreground">
                                {l.sent_at ? new Date(l.sent_at).toLocaleString() : "—"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
            )}
          </TabsContent>

          {/* PARTNER FIT TAB */}
          <TabsContent value="partner-fit" className="space-y-4">
            <PartnerFitScorecard />
          </TabsContent>

          {/* TEMPLATE BUILDER TAB */}

          <TabsContent value="builder" className="space-y-4">
            <QuickCampaignCreate onCreated={fetchAll} />

            <Accordion type="single" collapsible className="space-y-3">
              <AccordionItem value="clone" className="border border-border rounded-xl px-4">
                <AccordionTrigger className="text-sm font-semibold">Clone an existing campaign with AI</AccordionTrigger>
                <AccordionContent><AICloneCampaignPanel onCreated={fetchAll} /></AccordionContent>
              </AccordionItem>
              <AccordionItem value="weekly" className="border border-border rounded-xl px-4">
                <AccordionTrigger className="text-sm font-semibold">Monthly I WILL newsletter template</AccordionTrigger>
                <AccordionContent><WeeklyNewsletterTemplate onCreated={fetchAll} /></AccordionContent>
              </AccordionItem>
              <AccordionItem value="ebn" className="border border-border rounded-xl px-4">
                <AccordionTrigger className="text-sm font-semibold">EBN newsletter template</AccordionTrigger>
                <AccordionContent><EBNNewsletterTemplate onCreated={fetchAll} /></AccordionContent>
              </AccordionItem>
            </Accordion>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Paintbrush className="h-5 w-5" /> Advanced: drag-and-drop template builder</CardTitle>
                <CardDescription>Design branded emails block by block with live preview.</CardDescription>
              </CardHeader>
              <CardContent>
                <EmailTemplateBuilder
                  onCreateCampaign={async (name, subject, html) => {
                    const { error } = await supabase.from("broadcast_campaigns").insert({
                      name,
                      subject,
                      html_body: html,
                      segment_filter: {},
                      status: "draft",
                    });
                    if (error) { toast.error(error.message); return; }
                    fetchAll();
                  }}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* ANALYTICS TAB */}
          <TabsContent value="analytics" className="space-y-4">
            <CampaignTimeseriesChart />
            <EmailAnalyticsDashboard />
          </TabsContent>

          {/* A/B TESTS TAB */}
          <TabsContent value="ab-tests">
            <ABTestManager />
          </TabsContent>

          {/* FORMS TAB */}
          <TabsContent value="forms">
            <SignupFormBuilder />
          </TabsContent>

          {/* SEGMENTS TAB */}
          <TabsContent value="segments">
            <AdvancedSegmentation />
          </TabsContent>

          {/* AUTOMATIONS TAB */}
          <TabsContent value="automations">
            <AutomationWorkflowBuilder />
          </TabsContent>

          {/* SMS TAB */}
          <TabsContent value="sms">
            <SmsBroadcastPanel />
          </TabsContent>

          {/* HEATMAP TAB */}
          <TabsContent value="heatmap">
            <EmailHeatmap />
          </TabsContent>

        </Tabs>

        <BroadcastOverviewNarration
          contactCount={stats.total}
          campaignCount={campaigns.length}
          sequenceCount={sequences.length}
          sentCount={stats.sent}
        />
      </div>

      {previewCampaign && (
        <RecipientPreviewDialog
          open={!!previewCampaign}
          onOpenChange={(o) => !o && setPreviewCampaign(null)}
          campaignId={previewCampaign.id}
          campaignName={previewCampaign.name}
          initialTags={(previewCampaign.segment_filter?.tags as string[]) || []}
          onSent={fetchAll}
        />
      )}

      {scheduleCampaign && (
        <ScheduleCampaignDialog
          open={!!scheduleCampaign}
          onOpenChange={(o) => !o && setScheduleCampaign(null)}
          campaignId={scheduleCampaign.id}
          campaignName={scheduleCampaign.name}
          currentScheduledAt={scheduleCampaign.scheduled_at}
          onScheduled={fetchAll}
        />
      )}

      {viewCampaign && (
        <Dialog open={!!viewCampaign} onOpenChange={(o) => !o && setViewCampaign(null)}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle className="pr-8">{viewCampaign.name}</DialogTitle>
              <DialogDescription>
                Subject: {viewCampaign.subject} · Status: {viewCampaign.status}
              </DialogDescription>
            </DialogHeader>
            <div className="rounded-lg border bg-white overflow-hidden">
              <iframe
                title="Email preview"
                srcDoc={viewCampaign.html_body || "<p style='font-family:sans-serif;padding:24px'>This campaign has no email body yet.</p>"}
                className="w-full h-[65vh] bg-white"
                sandbox=""
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {viewCampaign.status === "draft" && (
                <Button
                  size="sm"
                  onClick={() => {
                    const c = viewCampaign;
                    setViewCampaign(null);
                    setPreviewCampaign(c);
                  }}
                >
                  <Send className="h-4 w-4 mr-1" /> Preview recipients & send
                </Button>
              )}
              {(viewCampaign.status === "draft" || viewCampaign.status === "scheduled") && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const c = viewCampaign;
                    setViewCampaign(null);
                    setScheduleCampaign(c);
                  }}
                >
                  <CalendarClock className="h-4 w-4 mr-1" /> Schedule
                </Button>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>

  );
}

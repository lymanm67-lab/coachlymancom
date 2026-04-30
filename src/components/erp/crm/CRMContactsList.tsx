import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Search, Plus, Mail, Phone, Building2, Calendar, Tag,
  ChevronRight, Filter, ArrowUpDown, User, Pencil,
} from "lucide-react";
import { toast } from "sonner";
import { useSearchParams } from "react-router-dom";
import { BusinessCardScanner } from "@/components/clients/BusinessCardScanner";

const STAGES = ["lead", "prospect", "proposal", "negotiation", "active", "churned"] as const;
const STAGE_COLORS: Record<string, string> = {
  lead: "bg-sky-500/15 text-sky-400 border-sky-500/30",
  prospect: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  proposal: "bg-violet-500/15 text-violet-400 border-violet-500/30",
  negotiation: "bg-orange-500/15 text-orange-400 border-orange-500/30",
  active: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  churned: "bg-red-500/15 text-red-400 border-red-500/30",
};

type Client = {
  id: string;
  name: string;
  email: string;
  company: string | null;
  job_title: string | null;
  phone: string | null;
  pipeline_stage: string;
  last_contact_at: string | null;
  next_followup_at: string | null;
  lead_source: string | null;
  tags: string[];
  service_type: string | null;
  created_at: string;
};

type EditState = {
  id: string;
  name: string;
  email: string;
  company: string;
  job_title: string;
  phone: string;
  pipeline_stage: string;
  lead_source: string;
  notes: string;
};

type Seniority = "Executive" | "Director" | "Manager" | "Coordinator" | "Staff" | "Unclassified";

const SENIORITY_COLORS: Record<Seniority, string> = {
  Executive: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  Director: "bg-teal-500/15 text-teal-400 border-teal-500/30",
  Manager: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  Coordinator: "bg-violet-500/15 text-violet-400 border-violet-500/30",
  Staff: "bg-slate-500/15 text-slate-400 border-slate-500/30",
  Unclassified: "bg-muted/30 text-muted-foreground border-border/30",
};

const SENIORITY_RANK: Record<Seniority, number> = {
  Executive: 1, Director: 2, Manager: 3, Coordinator: 4, Staff: 5, Unclassified: 6,
};

const classifySeniority = (jobTitle: string | null | undefined): Seniority => {
  if (!jobTitle) return "Unclassified";
  const t = jobTitle.toLowerCase();
  if (/\b(ceo|cfo|coo|cto|chro|cmo|ciso|cio|chief|founder|owner|partner|president|principal owner|evp|svp|vp|vice president)\b/.test(t)) return "Executive";
  if (/\b(director|head of|dean|chair)\b/.test(t)) return "Director";
  if (/\b(manager|mgr|lead|supervisor|principal|foreman)\b/.test(t)) return "Manager";
  if (/\b(coordinator|specialist|analyst|administrator|generalist|consultant|advisor|officer|recruiter|partner business|business partner)\b/.test(t)) return "Coordinator";
  return "Staff";
};

const getLastName = (name: string): string => {
  if (!name) return "";
  const cleaned = name.replace(/,?\s+(jr\.?|sr\.?|ii|iii|iv|phd|md|esq\.?)$/i, "").trim();
  const parts = cleaned.split(/\s+/);
  return parts.length > 1 ? parts[parts.length - 1] : cleaned;
};

type SortMode = "lastname_asc" | "lastname_desc" | "company_asc" | "jobtitle_asc" | "seniority" | "recent";
type SegmentMode = "all" | "decision_makers" | "Executive" | "Director" | "Manager" | "Coordinator" | "Staff" | "Unclassified" | "tag:HR26" | "tag:DODD Agency";


const CRMContactsList = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState<string>("all");
  const [showAdd, setShowAdd] = useState(false);
  const [newClient, setNewClient] = useState({ name: "", email: "", company: "", job_title: "", phone: "", pipeline_stage: "lead", lead_source: "", notes: "" });
  const [editing, setEditing] = useState<EditState | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>(() => (localStorage.getItem("crm_sort") as SortMode) || "lastname_asc");
  const [segment, setSegment] = useState<SegmentMode>(() => (localStorage.getItem("crm_segment") as SegmentMode) || "all");
  const [searchParams] = useSearchParams();

  useEffect(() => { loadClients(); }, []);
  useEffect(() => { localStorage.setItem("crm_sort", sortMode); }, [sortMode]);
  useEffect(() => { localStorage.setItem("crm_segment", segment); }, [segment]);

  const loadClients = async () => {
    const { data, error } = await supabase
      .from("clients")
      .select("id, name, email, company, job_title, phone, pipeline_stage, last_contact_at, next_followup_at, lead_source, tags, service_type, created_at")
      .order("created_at", { ascending: false });
    if (!error && data) setClients(data as Client[]);
    setLoading(false);
  };

  const handleAddClient = async () => {
    if (!newClient.name || !newClient.email) { toast.error("Name and email required"); return; }
    const { error } = await supabase.from("clients").insert({
      name: newClient.name,
      email: newClient.email,
      company: newClient.company || null,
      job_title: newClient.job_title || null,
      phone: newClient.phone || null,
      pipeline_stage: newClient.pipeline_stage,
      lead_source: newClient.lead_source || null,
      notes: newClient.notes || null,
    });
    if (error) { toast.error(error.message); return; }
    toast.success("Contact added!");
    setShowAdd(false);
    setNewClient({ name: "", email: "", company: "", job_title: "", phone: "", pipeline_stage: "lead", lead_source: "", notes: "" });
    loadClients();
  };

  const updateStage = async (id: string, stage: string) => {
    const { error } = await supabase.from("clients").update({ pipeline_stage: stage }).eq("id", id);
    if (!error) {
      setClients((prev) => prev.map((c) => (c.id === id ? { ...c, pipeline_stage: stage } : c)));
      toast.success("Stage updated");
    }
  };

  const openEdit = async (c: Client) => {
    // Fetch full notes (not in list query)
    const { data } = await supabase.from("clients").select("notes").eq("id", c.id).maybeSingle();
    setEditing({
      id: c.id,
      name: c.name || "",
      email: c.email || "",
      company: c.company || "",
      job_title: c.job_title || "",
      phone: c.phone || "",
      pipeline_stage: c.pipeline_stage || "lead",
      lead_source: c.lead_source || "",
      notes: data?.notes || "",
    });
  };

  const saveEdit = async () => {
    if (!editing) return;
    if (!editing.name || !editing.email) { toast.error("Name and email required"); return; }
    setSavingEdit(true);
    const { error } = await supabase.from("clients").update({
      name: editing.name,
      email: editing.email,
      company: editing.company || null,
      job_title: editing.job_title || null,
      phone: editing.phone || null,
      pipeline_stage: editing.pipeline_stage,
      lead_source: editing.lead_source || null,
      notes: editing.notes || null,
    }).eq("id", editing.id);
    setSavingEdit(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Contact updated");
    setEditing(null);
    loadClients();
  };

  const withSeniority = clients.map((c) => ({ ...c, _seniority: classifySeniority(c.job_title), _lastName: getLastName(c.name) }));

  const filtered = withSeniority.filter((c) => {
    const matchSearch = !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase()) || (c.company?.toLowerCase().includes(search.toLowerCase())) || (c.job_title?.toLowerCase().includes(search.toLowerCase()));
    const matchStage = stageFilter === "all" || c.pipeline_stage === stageFilter;
    const matchSegment =
      segment === "all" ||
      (segment === "decision_makers"
        ? (c._seniority === "Executive" || c._seniority === "Director")
        : segment.startsWith("tag:")
          ? (c.tags || []).includes(segment.slice(4))
          : c._seniority === segment);
    return matchSearch && matchStage && matchSegment;
  });

  const sorted = [...filtered].sort((a, b) => {
    switch (sortMode) {
      case "lastname_asc": return a._lastName.localeCompare(b._lastName);
      case "lastname_desc": return b._lastName.localeCompare(a._lastName);
      case "company_asc": return (a.company || "zzz").localeCompare(b.company || "zzz");
      case "jobtitle_asc": return (a.job_title || "zzz").localeCompare(b.job_title || "zzz");
      case "seniority": return SENIORITY_RANK[a._seniority] - SENIORITY_RANK[b._seniority] || a._lastName.localeCompare(b._lastName);
      case "recent": return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      default: return 0;
    }
  });

  const segmentCounts = withSeniority.reduce((acc, c) => {
    acc[c._seniority] = (acc[c._seniority] || 0) + 1;
    return acc;
  }, {} as Record<Seniority, number>);
  const decisionMakerCount = (segmentCounts.Executive || 0) + (segmentCounts.Director || 0);
  const hr26Count = withSeniority.filter((c) => (c.tags || []).includes("HR26")).length;
  const doddCount = withSeniority.filter((c) => (c.tags || []).includes("DODD Agency")).length;

  const daysAgo = (d: string | null) => {
    if (!d) return null;
    const diff = Math.floor((Date.now() - new Date(d).getTime()) / 86400000);
    return diff === 0 ? "Today" : `${diff}d ago`;
  };

  return (
    <div className="space-y-4 mt-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search contacts..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 text-xs h-9" />
        </div>
        <Select value={stageFilter} onValueChange={setStageFilter}>
          <SelectTrigger className="w-36 h-9 text-xs">
            <Filter className="w-3 h-3 mr-1" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All stages</SelectItem>
            {STAGES.map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={sortMode} onValueChange={(v) => setSortMode(v as SortMode)}>
          <SelectTrigger className="w-44 h-9 text-xs">
            <ArrowUpDown className="w-3 h-3 mr-1" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="lastname_asc">Last Name (A→Z)</SelectItem>
            <SelectItem value="lastname_desc">Last Name (Z→A)</SelectItem>
            <SelectItem value="company_asc">Company (A→Z)</SelectItem>
            <SelectItem value="jobtitle_asc">Job Title (A→Z)</SelectItem>
            <SelectItem value="seniority">Seniority (Exec→Staff)</SelectItem>
            <SelectItem value="recent">Recently Added</SelectItem>
          </SelectContent>
        </Select>
        <BusinessCardScanner onSaved={loadClients} autoOpen={searchParams.get("scan") === "1"} />
        <Dialog open={showAdd} onOpenChange={setShowAdd}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-2 text-xs h-9"><Plus className="w-3.5 h-3.5" /> Add Contact</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Add New Contact</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Name *</Label><Input value={newClient.name} onChange={(e) => setNewClient({ ...newClient, name: e.target.value })} className="text-xs h-9" /></div>
                <div><Label className="text-xs">Email *</Label><Input value={newClient.email} onChange={(e) => setNewClient({ ...newClient, email: e.target.value })} className="text-xs h-9" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Company</Label><Input value={newClient.company} onChange={(e) => setNewClient({ ...newClient, company: e.target.value })} className="text-xs h-9" /></div>
                <div><Label className="text-xs">Job Title</Label><Input value={newClient.job_title} onChange={(e) => setNewClient({ ...newClient, job_title: e.target.value })} className="text-xs h-9" placeholder="e.g. HR Director" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Phone</Label><Input value={newClient.phone} onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })} className="text-xs h-9" /></div>
                <div>
                  <Label className="text-xs">Pipeline Stage</Label>
                  <Select value={newClient.pipeline_stage} onValueChange={(v) => setNewClient({ ...newClient, pipeline_stage: v })}>
                    <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>{STAGES.map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div><Label className="text-xs">Lead Source</Label><Input value={newClient.lead_source} onChange={(e) => setNewClient({ ...newClient, lead_source: e.target.value })} className="text-xs h-9" placeholder="e.g. Referral, Funnel" /></div>
              </div>
              <div><Label className="text-xs">Notes</Label><Textarea value={newClient.notes} onChange={(e) => setNewClient({ ...newClient, notes: e.target.value })} className="text-xs" rows={2} /></div>
              <Button onClick={handleAddClient} className="w-full">Add Contact</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="flex gap-2 flex-wrap">
        {STAGES.map((s) => {
          const count = clients.filter((c) => c.pipeline_stage === s).length;
          return (
            <button key={s} onClick={() => setStageFilter(stageFilter === s ? "all" : s)} className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border transition-colors ${stageFilter === s ? STAGE_COLORS[s] : "border-border/30 text-muted-foreground hover:text-foreground"}`}>
              {s} ({count})
            </button>
          );
        })}
      </div>

      {/* Seniority segment dropdown with chips inside */}
      <div className="flex gap-2 flex-wrap items-center">
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground/70 mr-1">Segment:</span>
        <Select value={segment} onValueChange={(v) => setSegment(v as SegmentMode)}>
          <SelectTrigger className="w-56 h-9 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {([
              ["all", `All (${withSeniority.length})`, "border-border/30 text-muted-foreground"],
              ["decision_makers", `Decision Makers (${decisionMakerCount})`, "bg-primary/15 text-primary border-primary/30"],
              ["Executive", `Executive (${segmentCounts.Executive || 0})`, SENIORITY_COLORS.Executive],
              ["Director", `Director (${segmentCounts.Director || 0})`, SENIORITY_COLORS.Director],
              ["Manager", `Manager (${segmentCounts.Manager || 0})`, SENIORITY_COLORS.Manager],
              ["Coordinator", `Coordinator (${segmentCounts.Coordinator || 0})`, SENIORITY_COLORS.Coordinator],
              ["Staff", `Staff (${segmentCounts.Staff || 0})`, SENIORITY_COLORS.Staff],
              ["Unclassified", `Unclassified (${segmentCounts.Unclassified || 0})`, SENIORITY_COLORS.Unclassified],
              ["tag:HR26", `HR26 (${hr26Count})`, "bg-orange-500/15 text-orange-400 border-orange-500/30"],
              ["tag:DODD Agency", `DODD Agency (${doddCount})`, "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"],
            ] as Array<[SegmentMode, string, string]>).map(([key, label, chipCls]) => (
              <SelectItem key={key} value={key} className="text-xs">
                <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border ${chipCls}`}>
                  {label}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {segment !== "all" && (
          <button
            onClick={() => setSegment("all")}
            className="text-[10px] text-muted-foreground hover:text-foreground underline"
          >
            Clear
          </button>
        )}
      </div>

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-10"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : sorted.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-10">No contacts found</p>
      ) : (
        <div className="space-y-2">
          {sorted.map((c) => (
            <Card key={c.id} className="bg-card/70 border-border/30 hover:border-border/60 transition-colors">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-foreground truncate">{c.name}</p>
                    <Badge variant="outline" className={`text-[9px] px-1.5 ${STAGE_COLORS[c.pipeline_stage] || ""}`}>
                      {c.pipeline_stage}
                    </Badge>
                    <Badge variant="outline" className={`text-[9px] px-1.5 ${SENIORITY_COLORS[c._seniority]}`}>
                      {c._seniority}
                    </Badge>
                    {c.job_title && <span className="text-[10px] text-muted-foreground/80 truncate">{c.job_title}</span>}
                  </div>
                  <div className="flex items-center gap-3 mt-0.5 text-[11px] text-muted-foreground">
                    {c.email && <span className="flex items-center gap-1 truncate"><Mail className="w-3 h-3" />{c.email}</span>}
                    {c.company && <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{c.company}</span>}
                    {c.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{c.phone}</span>}
                  </div>
                </div>
                <div className="text-right shrink-0 space-y-1">
                  {c.last_contact_at && <p className="text-[10px] text-muted-foreground">Last contact: {daysAgo(c.last_contact_at)}</p>}
                  {c.next_followup_at && (
                    <p className={`text-[10px] flex items-center gap-1 justify-end ${new Date(c.next_followup_at) < new Date() ? "text-red-400" : "text-muted-foreground"}`}>
                      <Calendar className="w-3 h-3" /> Follow-up: {new Date(c.next_followup_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </p>
                  )}
                  {c.lead_source && <p className="text-[10px] text-muted-foreground/60 flex items-center gap-1 justify-end"><Tag className="w-3 h-3" />{c.lead_source}</p>}
                </div>
                <Select value={c.pipeline_stage} onValueChange={(v) => updateStage(c.id, v)}>
                  <SelectTrigger className="w-28 h-7 text-[10px]"><SelectValue /></SelectTrigger>
                  <SelectContent>{STAGES.map((s) => <SelectItem key={s} value={s} className="text-xs capitalize">{s}</SelectItem>)}</SelectContent>
                </Select>
                <Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" onClick={() => openEdit(c)} title="Edit contact">
                  <Pencil className="w-3.5 h-3.5" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Contact Dialog */}
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Edit Contact</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Name *</Label><Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="text-xs h-9" /></div>
                <div><Label className="text-xs">Email *</Label><Input value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} className="text-xs h-9" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Company</Label><Input value={editing.company} onChange={(e) => setEditing({ ...editing, company: e.target.value })} className="text-xs h-9" /></div>
                <div><Label className="text-xs">Job Title</Label><Input value={editing.job_title} onChange={(e) => setEditing({ ...editing, job_title: e.target.value })} className="text-xs h-9" placeholder="e.g. HR Director" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Phone</Label><Input value={editing.phone} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} className="text-xs h-9" /></div>
                <div /></div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Pipeline Stage</Label>
                  <Select value={editing.pipeline_stage} onValueChange={(v) => setEditing({ ...editing, pipeline_stage: v })}>
                    <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>{STAGES.map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div><Label className="text-xs">Lead Source</Label><Input value={editing.lead_source} onChange={(e) => setEditing({ ...editing, lead_source: e.target.value })} className="text-xs h-9" /></div>
              </div>
              <div><Label className="text-xs">Notes</Label><Textarea value={editing.notes} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} className="text-xs" rows={5} /></div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setEditing(null)} className="flex-1">Cancel</Button>
                <Button onClick={saveEdit} disabled={savingEdit} className="flex-1">{savingEdit ? "Saving..." : "Save Changes"}</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CRMContactsList;

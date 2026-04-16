import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Activity, Plus, Phone, Mail, Calendar, FileText, MessageSquare, DollarSign } from "lucide-react";
import { toast } from "sonner";

const ACTIVITY_TYPES = [
  { value: "call", label: "Call", icon: Phone },
  { value: "email", label: "Email", icon: Mail },
  { value: "meeting", label: "Meeting", icon: Calendar },
  { value: "note", label: "Note", icon: MessageSquare },
  { value: "proposal", label: "Proposal", icon: FileText },
  { value: "invoice", label: "Invoice", icon: DollarSign },
];

const ICON_MAP: Record<string, React.ElementType> = {
  call: Phone, email: Mail, meeting: Calendar, note: MessageSquare, proposal: FileText, invoice: DollarSign,
};

type ActivityItem = {
  id: string;
  client_id: string;
  activity_type: string;
  summary: string;
  details: string | null;
  created_at: string;
  clients?: { name: string } | null;
};

const CRMActivityFeed = () => {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [clients, setClients] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ client_id: "", activity_type: "note", summary: "", details: "" });

  useEffect(() => { load(); }, []);

  const load = async () => {
    const [{ data: acts }, { data: cls }] = await Promise.all([
      supabase.from("client_activities").select("*, clients(name)").order("created_at", { ascending: false }).limit(50),
      supabase.from("clients").select("id, name").order("name"),
    ]);
    if (acts) setActivities(acts as ActivityItem[]);
    if (cls) setClients(cls);
    setLoading(false);
  };

  const handleAdd = async () => {
    if (!form.client_id || !form.summary) { toast.error("Select a client and add a summary"); return; }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { toast.error("Not authenticated"); return; }
    const { error } = await supabase.from("client_activities").insert({
      client_id: form.client_id,
      user_id: user.id,
      activity_type: form.activity_type,
      summary: form.summary,
      details: form.details || null,
    });
    if (error) { toast.error(error.message); return; }
    toast.success("Activity logged!");
    setShowAdd(false);
    setForm({ client_id: "", activity_type: "note", summary: "", details: "" });
    load();
  };

  return (
    <div className="space-y-4 mt-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Activity className="w-4 h-4 text-muted-foreground" /> Activity Timeline
        </h3>
        <Dialog open={showAdd} onOpenChange={setShowAdd}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-2 text-xs h-8"><Plus className="w-3 h-3" /> Log Activity</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Log Activity</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div>
                <Label className="text-xs">Client</Label>
                <Select value={form.client_id} onValueChange={(v) => setForm({ ...form, client_id: v })}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Select client..." /></SelectTrigger>
                  <SelectContent>{clients.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Type</Label>
                <Select value={form.activity_type} onValueChange={(v) => setForm({ ...form, activity_type: v })}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>{ACTIVITY_TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label className="text-xs">Summary *</Label><Input value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} className="text-xs h-9" placeholder="e.g. Discovery call re: consulting package" /></div>
              <div><Label className="text-xs">Details</Label><Textarea value={form.details} onChange={(e) => setForm({ ...form, details: e.target.value })} className="text-xs" rows={2} /></div>
              <Button onClick={handleAdd} className="w-full">Log Activity</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="flex justify-center py-10"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : activities.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-10">No activities logged yet. Start by logging a call, email, or note.</p>
      ) : (
        <div className="space-y-1">
          {activities.map((a) => {
            const Icon = ICON_MAP[a.activity_type] || MessageSquare;
            return (
              <div key={a.id} className="flex gap-3 py-3 border-b border-border/20 last:border-0">
                <div className="w-8 h-8 rounded-full bg-muted/50 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-3.5 h-3.5 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-foreground capitalize">{a.activity_type}</span>
                    <span className="text-[10px] text-muted-foreground/60">·</span>
                    <span className="text-[10px] text-primary font-medium">{(a.clients as any)?.name || "Unknown"}</span>
                  </div>
                  <p className="text-xs text-foreground/80 mt-0.5">{a.summary}</p>
                  {a.details && <p className="text-[11px] text-muted-foreground mt-1">{a.details}</p>}
                  <p className="text-[10px] text-muted-foreground/50 mt-1">
                    {new Date(a.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CRMActivityFeed;

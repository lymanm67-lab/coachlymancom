import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Search, FileText, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface CompDoc {
  id: string;
  title: string;
  document_type: string;
  status: string;
  issued_date: string | null;
  expiration_date: string | null;
  notes: string | null;
  created_at: string;
}

const statusColors: Record<string, string> = {
  active: "bg-emerald-500/20 text-emerald-400",
  expiring_soon: "bg-amber-500/20 text-amber-400",
  expired: "bg-red-500/20 text-red-400",
  archived: "bg-muted text-muted-foreground",
};

const docTypes = ["contract", "license", "permit", "insurance", "policy", "certificate"];

const DocumentsVault = () => {
  const { toast } = useToast();
  const [docs, setDocs] = useState<CompDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", document_type: "contract", notes: "", issued_date: "", expiration_date: "" });

  const load = async () => {
    const { data } = await supabase.from("compliance_documents").select("*").order("created_at", { ascending: false });
    setDocs((data as CompDoc[]) || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const create = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Auto-detect status
    let status = "active";
    if (form.expiration_date) {
      const today = new Date().toISOString().split("T")[0];
      const soon = new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0];
      if (form.expiration_date < today) status = "expired";
      else if (form.expiration_date <= soon) status = "expiring_soon";
    }

    const { error } = await supabase.from("compliance_documents").insert({
      user_id: user.id,
      title: form.title,
      document_type: form.document_type,
      status,
      notes: form.notes || null,
      issued_date: form.issued_date || null,
      expiration_date: form.expiration_date || null,
    });

    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Document added" });
    setOpen(false);
    setForm({ title: "", document_type: "contract", notes: "", issued_date: "", expiration_date: "" });
    load();
  };

  const filtered = docs.filter(d => {
    if (filter !== "all" && d.status !== filter) return false;
    if (search && !d.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const isExpiringSoon = (d: CompDoc) => {
    if (!d.expiration_date) return false;
    const today = new Date().toISOString().split("T")[0];
    const soon = new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0];
    return d.expiration_date <= soon && d.expiration_date >= today;
  };

  if (loading) return <div className="text-center py-12 text-muted-foreground text-sm">Loading...</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search documents..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="expiring_soon">Expiring Soon</SelectItem>
            <SelectItem value="expired">Expired</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm"><Plus className="w-4 h-4 mr-1" /> Add Document</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Compliance Document</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Title</Label><Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></div>
              <div><Label>Type</Label>
                <Select value={form.document_type} onValueChange={v => setForm({ ...form, document_type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {docTypes.map(t => <SelectItem key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Issued Date</Label><Input type="date" value={form.issued_date} onChange={e => setForm({ ...form, issued_date: e.target.value })} /></div>
                <div><Label>Expiration Date</Label><Input type="date" value={form.expiration_date} onChange={e => setForm({ ...form, expiration_date: e.target.value })} /></div>
              </div>
              <div><Label>Notes</Label><Textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2} /></div>
              <Button onClick={create} disabled={!form.title} className="w-full">Add Document</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {filtered.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground text-sm">No documents found. Add one to start your compliance vault.</CardContent></Card>
      ) : (
        <div className="grid gap-3">
          {filtered.map(d => (
            <Card key={d.id} className={isExpiringSoon(d) ? "border-amber-500/40" : ""}>
              <CardContent className="py-4 flex items-center gap-4">
                <FileText className="w-8 h-8 text-muted-foreground/40 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-sm truncate">{d.title}</h3>
                    <Badge className={`text-[10px] ${statusColors[d.status] || ""}`}>{d.status.replace("_", " ")}</Badge>
                    <Badge variant="outline" className="text-[10px]">{d.document_type}</Badge>
                  </div>
                  {d.notes && <p className="text-xs text-muted-foreground mt-1 truncate">{d.notes}</p>}
                  <div className="flex gap-3 mt-1.5 text-[10px] text-muted-foreground">
                    {d.issued_date && <span>Issued: {d.issued_date}</span>}
                    {d.expiration_date && <span>Expires: {d.expiration_date}</span>}
                  </div>
                </div>
                {isExpiringSoon(d) && <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default DocumentsVault;

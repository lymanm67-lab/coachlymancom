import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Plus, ExternalLink, Send, Search } from "lucide-react";
import { toast } from "sonner";


const statusColors: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  sent: "bg-amber-500/20 text-amber-400",
  paid: "bg-emerald-500/20 text-emerald-400",
  overdue: "bg-red-500/20 text-red-400",
  void: "bg-muted text-muted-foreground/60",
};

const SalesInvoices = () => {
  const queryClient = useQueryClient();
  
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    customer_email: "",
    customer_name: "",
    amount: "",
    description: "",
    due_days: "30",
    recurring: false,
    recurring_interval: "month",
  });

  const { data: invoices = [], isLoading } = useQuery({
    queryKey: ["erp-invoices"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("invoices")
        .select("*, clients(name, company)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const amountCents = Math.round(parseFloat(form.amount) * 100);
      if (!form.customer_email || !form.description || isNaN(amountCents) || amountCents < 50) {
        throw new Error("Fill in all required fields (min $0.50)");
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Create local record
      const { error: dbError } = await supabase.from("invoices").insert({
        user_id: user.id,
        customer_email: form.customer_email,
        customer_name: form.customer_name || null,
        amount_cents: amountCents,
        description: form.description,
        status: "sent",
        recurring: form.recurring,
        recurring_interval: form.recurring ? form.recurring_interval : null,
        due_date: new Date(Date.now() + parseInt(form.due_days) * 86400000).toISOString().split("T")[0],
      });
      if (dbError) throw dbError;

      // Send via Stripe
      const { data, error } = await supabase.functions.invoke("create-invoice", {
        body: {
          customer_email: form.customer_email,
          customer_name: form.customer_name || undefined,
          amount_cents: amountCents,
          description: form.description,
          due_days: parseInt(form.due_days),
          recurring: form.recurring,
          recurring_interval: form.recurring ? form.recurring_interval : undefined,
        },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      toast.success("Invoice sent successfully");
      queryClient.invalidateQueries({ queryKey: ["erp-invoices"] });
      setOpen(false);
      setForm({ customer_email: "", customer_name: "", amount: "", description: "", due_days: "30", recurring: false, recurring_interval: "month" });
    },
    onError: (err: any) => toast.error(err.message),
  });

  const filtered = invoices.filter((inv: any) => {
    const matchSearch =
      !search ||
      inv.customer_email?.toLowerCase().includes(search.toLowerCase()) ||
      inv.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
      inv.description?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || inv.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-1 w-full sm:w-auto">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search invoices..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-8 h-9 text-sm" />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-28 h-9 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="sent">Sent</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-2 text-xs"><Plus className="w-3.5 h-3.5" /> New Invoice</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Create & Send Invoice</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div>
                <Label className="text-xs">Customer Email *</Label>
                <Input value={form.customer_email} onChange={(e) => setForm({ ...form, customer_email: e.target.value })} placeholder="client@example.com" className="h-9 text-sm" />
              </div>
              <div>
                <Label className="text-xs">Customer Name</Label>
                <Input value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} placeholder="John Doe" className="h-9 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Amount ($) *</Label>
                  <Input type="number" step="0.01" min="0.50" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="500.00" className="h-9 text-sm" />
                </div>
                <div>
                  <Label className="text-xs">Due (days)</Label>
                  <Input type="number" value={form.due_days} onChange={(e) => setForm({ ...form, due_days: e.target.value })} className="h-9 text-sm" />
                </div>
              </div>
              <div>
                <Label className="text-xs">Description *</Label>
                <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Coaching services - April 2026" rows={2} className="text-sm" />
              </div>
              <div className="flex items-center gap-3">
                <Switch checked={form.recurring} onCheckedChange={(v) => setForm({ ...form, recurring: v })} />
                <Label className="text-xs">Recurring</Label>
                {form.recurring && (
                  <Select value={form.recurring_interval} onValueChange={(v) => setForm({ ...form, recurring_interval: v })}>
                    <SelectTrigger className="w-24 h-8 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="week">Weekly</SelectItem>
                      <SelectItem value="month">Monthly</SelectItem>
                      <SelectItem value="year">Yearly</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>
              <Button onClick={() => createMutation.mutate()} disabled={createMutation.isPending} className="w-full gap-2">
                <Send className="w-4 h-4" /> {createMutation.isPending ? "Sending..." : "Send Invoice via Stripe"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-muted-foreground text-sm">Loading invoices...</div>
      ) : filtered.length === 0 ? (
        <Card className="bg-card/60 border-border/40">
          <CardContent className="py-12 text-center">
            <Receipt className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No invoices found. Create your first invoice above.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((inv: any) => (
            <Card key={inv.id} className="bg-card/60 border-border/40 hover:border-border/60 transition-colors">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-medium text-foreground truncate">{inv.customer_name || inv.customer_email}</p>
                    <Badge className={`text-[10px] ${statusColors[inv.status] || statusColors.draft}`}>
                      {inv.status}
                    </Badge>
                    {inv.recurring && <Badge variant="outline" className="text-[10px]">Recurring</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{inv.description}</p>
                  <p className="text-[10px] text-muted-foreground/60 mt-1">
                    {new Date(inv.created_at).toLocaleDateString()} · Due: {inv.due_date ? new Date(inv.due_date).toLocaleDateString() : "N/A"}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-foreground">${(inv.amount_cents / 100).toFixed(2)}</p>
                </div>
                {inv.invoice_url && (
                  <a href={inv.invoice_url} target="_blank" rel="noreferrer">
                    <ExternalLink className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                  </a>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

// Need Receipt import for empty state
import { Receipt } from "lucide-react";

export default SalesInvoices;

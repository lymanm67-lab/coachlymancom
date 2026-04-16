import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Search, ArrowUpRight, ArrowDownRight, Wallet } from "lucide-react";
import { toast } from "sonner";

const CATEGORIES = {
  income: ["Coaching", "Consulting", "Product Sales", "Affiliate", "Subscription", "Other Income"],
  expense: ["Software", "Marketing", "Contractors", "Office", "Education", "Travel", "Taxes", "Other Expense"],
};

const FinanceTransactions = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    type: "income" as "income" | "expense",
    category: "",
    amount: "",
    description: "",
    transaction_date: new Date().toISOString().split("T")[0],
    notes: "",
  });

  const { data: txns = [], isLoading } = useQuery({
    queryKey: ["erp-finance-txns"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("financial_transactions")
        .select("*")
        .order("transaction_date", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const amountCents = Math.round(parseFloat(form.amount) * 100);
      if (!form.description || isNaN(amountCents) || amountCents <= 0) {
        throw new Error("Fill in description and a valid amount");
      }
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { error } = await supabase.from("financial_transactions").insert({
        user_id: user.id,
        type: form.type,
        category: form.category || "general",
        amount_cents: amountCents,
        description: form.description,
        transaction_date: form.transaction_date,
        notes: form.notes || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Transaction recorded");
      queryClient.invalidateQueries({ queryKey: ["erp-finance-txns"] });
      setOpen(false);
      setForm({ type: "income", category: "", amount: "", description: "", transaction_date: new Date().toISOString().split("T")[0], notes: "" });
    },
    onError: (err: any) => toast.error(err.message),
  });

  const filtered = txns.filter((t: any) => {
    const matchSearch = !search || t.description?.toLowerCase().includes(search.toLowerCase()) || t.category?.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === "all" || t.type === filterType;
    return matchSearch && matchType;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-1 w-full sm:w-auto">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search transactions..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-8 h-9 text-sm" />
          </div>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-28 h-9 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="income">Income</SelectItem>
              <SelectItem value="expense">Expense</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-2 text-xs"><Plus className="w-3.5 h-3.5" /> Add Transaction</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Record Transaction</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="flex gap-2">
                <Button variant={form.type === "income" ? "default" : "outline"} size="sm" className="flex-1 gap-2 text-xs" onClick={() => setForm({ ...form, type: "income", category: "" })}>
                  <ArrowUpRight className="w-3.5 h-3.5" /> Income
                </Button>
                <Button variant={form.type === "expense" ? "destructive" : "outline"} size="sm" className="flex-1 gap-2 text-xs" onClick={() => setForm({ ...form, type: "expense", category: "" })}>
                  <ArrowDownRight className="w-3.5 h-3.5" /> Expense
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Amount ($) *</Label>
                  <Input type="number" step="0.01" min="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="500.00" className="h-9 text-sm" />
                </div>
                <div>
                  <Label className="text-xs">Category</Label>
                  <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                    <SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Select..." /></SelectTrigger>
                    <SelectContent>
                      {CATEGORIES[form.type].map((c) => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label className="text-xs">Description *</Label>
                <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Coaching session with client" className="h-9 text-sm" />
              </div>
              <div>
                <Label className="text-xs">Date</Label>
                <Input type="date" value={form.transaction_date} onChange={(e) => setForm({ ...form, transaction_date: e.target.value })} className="h-9 text-sm" />
              </div>
              <div>
                <Label className="text-xs">Notes</Label>
                <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} className="text-sm" placeholder="Optional notes..." />
              </div>
              <Button onClick={() => createMutation.mutate()} disabled={createMutation.isPending} className="w-full">
                {createMutation.isPending ? "Saving..." : `Record ${form.type === "income" ? "Income" : "Expense"}`}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-muted-foreground text-sm">Loading transactions...</div>
      ) : filtered.length === 0 ? (
        <Card className="bg-card/60 border-border/40">
          <CardContent className="py-12 text-center">
            <Wallet className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No transactions yet. Start recording income and expenses.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((t: any) => (
            <Card key={t.id} className="bg-card/60 border-border/40 hover:border-border/60 transition-colors">
              <CardContent className="p-4 flex items-center gap-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${t.type === "income" ? "bg-emerald-500/15" : "bg-red-500/15"}`}>
                  {t.type === "income" ? <ArrowUpRight className="w-4 h-4 text-emerald-400" /> : <ArrowDownRight className="w-4 h-4 text-red-400" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-sm font-medium text-foreground truncate">{t.description}</p>
                    <Badge variant="outline" className="text-[10px]">{t.category}</Badge>
                  </div>
                  <p className="text-[10px] text-muted-foreground/60">{new Date(t.transaction_date).toLocaleDateString()}</p>
                </div>
                <p className={`text-sm font-bold shrink-0 ${t.type === "income" ? "text-emerald-400" : "text-red-400"}`}>
                  {t.type === "income" ? "+" : "-"}${(t.amount_cents / 100).toFixed(2)}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default FinanceTransactions;

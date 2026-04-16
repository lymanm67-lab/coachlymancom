import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, FileText, Trash2 } from "lucide-react";
import { toast } from "sonner";


interface LineItem {
  description: string;
  qty: number;
  rate: number;
}

const statusColors: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  sent: "bg-amber-500/20 text-amber-400",
  accepted: "bg-emerald-500/20 text-emerald-400",
  declined: "bg-red-500/20 text-red-400",
  expired: "bg-muted text-muted-foreground/60",
};

const SalesQuotes = () => {
  const queryClient = useQueryClient();
  
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<LineItem[]>([{ description: "", qty: 1, rate: 0 }]);

  const { data: quotes = [], isLoading } = useQuery({
    queryKey: ["erp-quotes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("sales_quotes")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  const addItem = () => setItems([...items, { description: "", qty: 1, rate: 0 }]);
  const removeItem = (i: number) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i: number, field: keyof LineItem, val: string | number) =>
    setItems(items.map((item, idx) => (idx === i ? { ...item, [field]: val } : item)));

  const total = items.reduce((sum, i) => sum + i.qty * i.rate, 0);

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!title.trim()) throw new Error("Title is required");
      const validItems = items.filter((i) => i.description.trim());
      if (validItems.length === 0) throw new Error("Add at least one line item");

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const totalCents = Math.round(total * 100);
      const { error } = await supabase.from("sales_quotes").insert({
        user_id: user.id,
        title,
        line_items: validItems as any,
        total_cents: totalCents,
        notes: notes || null,
        valid_until: new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Quote created");
      queryClient.invalidateQueries({ queryKey: ["erp-quotes"] });
      setOpen(false);
      setTitle("");
      setNotes("");
      setItems([{ description: "", qty: 1, rate: 0 }]);
    },
    onError: (err: any) => toast.error(err.message),
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">{quotes.length} quote(s)</p>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-2 text-xs"><Plus className="w-3.5 h-3.5" /> New Quote</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Create Quote</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div>
                <Label className="text-xs">Title *</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Website Redesign Package" className="h-9 text-sm" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs">Line Items</Label>
                {items.map((item, i) => (
                  <div key={i} className="flex gap-2 items-center">
                    <Input value={item.description} onChange={(e) => updateItem(i, "description", e.target.value)} placeholder="Service description" className="flex-1 h-8 text-xs" />
                    <Input type="number" value={item.qty} onChange={(e) => updateItem(i, "qty", parseInt(e.target.value) || 0)} className="w-16 h-8 text-xs" />
                    <Input type="number" step="0.01" value={item.rate} onChange={(e) => updateItem(i, "rate", parseFloat(e.target.value) || 0)} className="w-24 h-8 text-xs" placeholder="$" />
                    {items.length > 1 && (
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => removeItem(i)}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={addItem} className="text-xs">+ Add Item</Button>
              </div>

              <div className="text-right text-sm font-bold text-foreground">
                Total: ${total.toFixed(2)}
              </div>

              <div>
                <Label className="text-xs">Notes</Label>
                <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="text-sm" placeholder="Payment terms, scope notes..." />
              </div>

              <Button onClick={() => createMutation.mutate()} disabled={createMutation.isPending} className="w-full">
                {createMutation.isPending ? "Saving..." : "Create Quote"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-muted-foreground text-sm">Loading quotes...</div>
      ) : quotes.length === 0 ? (
        <Card className="bg-card/60 border-border/40">
          <CardContent className="py-12 text-center">
            <FileText className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No quotes yet. Create one to start quoting clients.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {quotes.map((q: any) => (
            <Card key={q.id} className="bg-card/60 border-border/40">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-medium text-foreground truncate">{q.title}</p>
                    <Badge className={`text-[10px] ${statusColors[q.status] || statusColors.draft}`}>{q.status}</Badge>
                  </div>
                  <p className="text-[10px] text-muted-foreground/60">
                    Created {new Date(q.created_at).toLocaleDateString()} · Valid until {q.valid_until ? new Date(q.valid_until).toLocaleDateString() : "N/A"}
                  </p>
                </div>
                <p className="text-sm font-bold text-foreground shrink-0">${(q.total_cents / 100).toFixed(2)}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default SalesQuotes;

import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { ShieldOff, Plus, Trash2 } from "lucide-react";

interface Suppression {
  id: string;
  email: string | null;
  domain: string | null;
  reason: string | null;
  created_at: string;
}

export function ProspectSuppressionManager() {
  const { toast } = useToast();
  const [items, setItems] = useState<Suppression[]>([]);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [reason, setReason] = useState("");

  const load = async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { data } = await supabase
      .from("prospect_suppressions")
      .select("*")
      .eq("user_id", u.user.id)
      .order("created_at", { ascending: false });
    setItems((data ?? []) as Suppression[]);
  };

  useEffect(() => { load(); }, []);

  const add = async () => {
    const v = value.trim().toLowerCase();
    if (!v) return;
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) {
      toast({ title: "Sign in required", variant: "destructive" });
      return;
    }
    const isEmail = v.includes("@");
    const { error } = await supabase.from("prospect_suppressions").insert({
      user_id: u.user.id,
      email: isEmail ? v : null,
      domain: isEmail ? null : v.replace(/^https?:\/\//, "").replace(/\/.*/, ""),
      reason: reason.trim() || null,
    });
    if (error) {
      toast({ title: "Failed", description: error.message, variant: "destructive" });
      return;
    }
    setValue(""); setReason("");
    toast({ title: "Added to do-not-contact list" });
    load();
  };

  const remove = async (id: string) => {
    await supabase.from("prospect_suppressions").delete().eq("id", id);
    load();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <ShieldOff className="w-4 h-4 mr-1" /> Suppression List ({items.length})
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldOff className="w-5 h-5 text-destructive" />
            Do-Not-Contact List
          </DialogTitle>
        </DialogHeader>
        <p className="text-xs text-muted-foreground">
          Emails or domains added here will be blocked from CSV exports and CRM pushes. Required for CAN-SPAM &amp; GDPR compliance.
        </p>

        <div className="flex gap-2">
          <Input placeholder="email@example.com or example.com" value={value} onChange={(e) => setValue(e.target.value)} />
          <Input placeholder="Reason (optional)" value={reason} onChange={(e) => setReason(e.target.value)} />
          <Button onClick={add}><Plus className="w-4 h-4" /></Button>
        </div>

        <Card className="p-3 max-h-80 overflow-y-auto">
          {items.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-4">No suppressions yet.</p>
          ) : (
            <ul className="space-y-1">
              {items.map((s) => (
                <li key={s.id} className="flex items-center justify-between text-xs py-1 border-b border-border/50 last:border-0">
                  <div>
                    <span className="font-mono">{s.email ?? s.domain}</span>
                    {s.reason && <span className="text-muted-foreground ml-2">— {s.reason}</span>}
                  </div>
                  <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => remove(s.id)}>
                    <Trash2 className="w-3 h-3 text-destructive" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </DialogContent>
    </Dialog>
  );
}

// Helper to fetch suppression set for filtering
export async function fetchSuppressionSet(): Promise<{ emails: Set<string>; domains: Set<string> }> {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return { emails: new Set(), domains: new Set() };
  const { data } = await supabase
    .from("prospect_suppressions")
    .select("email, domain")
    .eq("user_id", u.user.id);
  const emails = new Set<string>();
  const domains = new Set<string>();
  (data ?? []).forEach((r: { email: string | null; domain: string | null }) => {
    if (r.email) emails.add(r.email.toLowerCase());
    if (r.domain) domains.add(r.domain.toLowerCase());
  });
  return { emails, domains };
}

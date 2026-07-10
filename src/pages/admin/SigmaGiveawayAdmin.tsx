import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { ExternalLink, Loader2 } from "lucide-react";

type Claim = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  chapter: string;
  line_name: string | null;
  crossing_year: string | null;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  post_url: string;
  post_platform: string;
  slot_number: number | null;
  status: string;
  admin_notes: string | null;
  rejection_reason: string | null;
  verified_at: string | null;
  shipped_at: string | null;
  created_at: string;
};

const STATUSES = ["pending_verification", "verified", "shipped", "rejected", "waitlisted"];

export default function SigmaGiveawayAdmin() {
  useRequireAdmin();
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const [editing, setEditing] = useState<Claim | null>(null);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("sigma_nashville_claims")
      .select("*")
      .order("slot_number", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: true });
    if (error) toast.error(error.message);
    setClaims((data ?? []) as Claim[]);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = filter === "all" ? claims : claims.filter((c) => c.status === filter);
  const counts = {
    all: claims.length,
    claimed: claims.filter((c) => c.slot_number !== null).length,
    verified: claims.filter((c) => c.status === "verified").length,
    shipped: claims.filter((c) => c.status === "shipped").length,
    waitlisted: claims.filter((c) => c.status === "waitlisted").length,
  };

  const updateStatus = async (c: Claim, status: string) => {
    const patch: any = { status };
    if (status === "verified") patch.verified_at = new Date().toISOString();
    if (status === "shipped") patch.shipped_at = new Date().toISOString();
    const { error } = await supabase.from("sigma_nashville_claims").update(patch).eq("id", c.id);
    if (error) return toast.error(error.message);
    toast.success(`Marked ${status}`);
    load();
  };

  const saveNotes = async () => {
    if (!editing) return;
    setSaving(true);
    const { error } = await supabase.from("sigma_nashville_claims").update({ admin_notes: notes }).eq("id", editing.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Notes saved");
    setEditing(null);
    load();
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <Helmet><title>Sigma Nashville Giveaway — Admin</title></Helmet>
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Sigma Nashville Giveaway</h1>
        <p className="text-muted-foreground mb-6">Manage claims for the Sacred Not Sinful giveaway.</p>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
          {[
            ["All", "all", counts.all],
            ["Claimed (1–20)", "claimed-view", counts.claimed],
            ["Verified", "verified", counts.verified],
            ["Shipped", "shipped", counts.shipped],
            ["Waitlist", "waitlisted", counts.waitlisted],
          ].map(([label, key, n]) => (
            <Card key={String(key)} className="p-4">
              <div className="text-2xl font-bold">{n as number}</div>
              <div className="text-xs text-muted-foreground">{label as string}</div>
            </Card>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {(["all", ...STATUSES] as const).map((s) => (
            <Button key={s} variant={filter === s ? "default" : "outline"} size="sm" onClick={() => setFilter(s)}>
              {s.replace("_", " ")}
            </Button>
          ))}
        </div>

        <Card className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">No claims yet.</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="text-left">
                  <th className="p-3">#</th>
                  <th className="p-3">Name / Email</th>
                  <th className="p-3">Chapter</th>
                  <th className="p-3">Post</th>
                  <th className="p-3">Shipping</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id} className="border-t align-top">
                    <td className="p-3 font-bold">{c.slot_number ?? "—"}</td>
                    <td className="p-3">
                      <div className="font-medium">{c.first_name} {c.last_name}</div>
                      <div className="text-xs text-muted-foreground">{c.email}</div>
                      {c.phone && <div className="text-xs text-muted-foreground">{c.phone}</div>}
                    </td>
                    <td className="p-3">
                      <div>{c.chapter}</div>
                      {c.line_name && <div className="text-xs text-muted-foreground">{c.line_name} '{c.crossing_year}</div>}
                    </td>
                    <td className="p-3">
                      <a href={c.post_url} target="_blank" rel="noreferrer" className="text-primary hover:underline inline-flex items-center gap-1">
                        {c.post_platform} <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                    <td className="p-3 text-xs">
                      {c.address_line1}{c.address_line2 ? `, ${c.address_line2}` : ""}<br />
                      {c.city}, {c.state} {c.postal_code}
                    </td>
                    <td className="p-3">
                      <Badge variant={c.status === "shipped" ? "default" : "secondary"}>{c.status.replace("_", " ")}</Badge>
                    </td>
                    <td className="p-3 space-y-1">
                      {c.status !== "verified" && c.slot_number && (
                        <Button size="sm" variant="outline" className="w-full" onClick={() => updateStatus(c, "verified")}>Verify</Button>
                      )}
                      {c.status !== "shipped" && c.slot_number && (
                        <Button size="sm" variant="outline" className="w-full" onClick={() => updateStatus(c, "shipped")}>Mark Shipped</Button>
                      )}
                      {c.status !== "rejected" && (
                        <Button size="sm" variant="ghost" className="w-full text-destructive" onClick={() => updateStatus(c, "rejected")}>Reject</Button>
                      )}
                      <Button size="sm" variant="ghost" className="w-full" onClick={() => { setEditing(c); setNotes(c.admin_notes ?? ""); }}>Notes</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Admin Notes — {editing?.first_name} {editing?.last_name}</DialogTitle></DialogHeader>
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={6} placeholder="Verification notes, tracking number, etc." />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
            <Button onClick={saveNotes} disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

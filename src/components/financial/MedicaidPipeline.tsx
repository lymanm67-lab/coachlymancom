import { useState, useEffect, useCallback } from "react";
import { DollarSign, Clock, CheckCircle, XCircle, AlertTriangle, TrendingUp, Plus, Loader2, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface ClaimRow {
  id: string;
  client_name: string;
  service_type: string;
  service_date: string;
  amount_cents: number;
  status: string;
  expected_pay_date: string | null;
  notes: string | null;
}

const statusIcon: Record<string, JSX.Element> = {
  submitted: <Clock className="h-4 w-4 text-blue-500" />,
  pending: <AlertTriangle className="h-4 w-4 text-amber-500" />,
  approved: <CheckCircle className="h-4 w-4 text-emerald-500" />,
  denied: <XCircle className="h-4 w-4 text-red-500" />,
};

const statusColor: Record<string, string> = {
  submitted: "bg-blue-100 text-blue-700",
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-emerald-100 text-emerald-700",
  denied: "bg-red-100 text-red-700",
};

const MedicaidPipeline = () => {
  const [claims, setClaims] = useState<ClaimRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form
  const [clientName, setClientName] = useState("");
  const [serviceType, setServiceType] = useState("Residential Hab");
  const [serviceDate, setServiceDate] = useState("");
  const [amount, setAmount] = useState("");

  const fetchClaims = useCallback(async () => {
    const { data, error } = await supabase
      .from("medicaid_claims")
      .select("*")
      .order("service_date", { ascending: false });

    if (!error) setClaims(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchClaims(); }, [fetchClaims]);

  const resetForm = () => {
    setClientName(""); setServiceType("Residential Hab"); setServiceDate(""); setAmount("");
    setShowForm(false);
  };

  const handleAdd = async () => {
    if (!clientName || !serviceDate || !amount) {
      toast({ title: "Missing fields", description: "Client, date, and amount are required.", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { error } = await supabase.from("medicaid_claims").insert({
        user_id: user.id,
        client_name: clientName,
        service_type: serviceType,
        service_date: serviceDate,
        amount_cents: Math.round(parseFloat(amount) * 100),
        status: "submitted",
      });

      if (error) throw error;
      toast({ title: "Claim added" });
      resetForm();
      fetchClaims();
    } catch (err: any) {
      toast({ title: "Failed", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (id: string, newStatus: string) => {
    const updates: any = { status: newStatus };
    if (newStatus === "approved") {
      const payDate = new Date();
      payDate.setDate(payDate.getDate() + 21);
      updates.expected_pay_date = payDate.toISOString().split("T")[0];
    }
    const { error } = await supabase.from("medicaid_claims").update(updates).eq("id", id);
    if (error) {
      toast({ title: "Update failed", description: error.message, variant: "destructive" });
    } else {
      fetchClaims();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this claim?")) return;
    const { error } = await supabase.from("medicaid_claims").delete().eq("id", id);
    if (!error) {
      setClaims(prev => prev.filter(c => c.id !== id));
      toast({ title: "Claim deleted" });
    }
  };

  const fmt = (cents: number) => `$${(cents / 100).toLocaleString(undefined, { minimumFractionDigits: 0 })}`;

  const submitted = claims.filter(c => c.status === "submitted");
  const pending = claims.filter(c => c.status === "pending");
  const approved = claims.filter(c => c.status === "approved");
  const denied = claims.filter(c => c.status === "denied");

  const nonDenied = claims.filter(c => c.status !== "denied");
  const totalReceivable = nonDenied.reduce((s, c) => s + c.amount_cents, 0);
  const approvedTotal = approved.reduce((s, c) => s + c.amount_cents, 0);
  const pendingTotal = [...submitted, ...pending].reduce((s, c) => s + c.amount_cents, 0);
  const denialRate = claims.length > 0 ? ((denied.length / claims.length) * 100).toFixed(0) : "0";

  if (loading) {
    return <div className="flex items-center justify-center py-16"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>;
  }

  return (
    <div className="space-y-6">
      {/* Pipeline Summary */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border bg-card p-4 text-center">
          <p className="text-xs text-muted-foreground">Total Pipeline</p>
          <p className="text-2xl font-bold text-foreground">{fmt(totalReceivable)}</p>
        </div>
        <div className="rounded-lg border bg-emerald-50 p-4 text-center">
          <p className="text-xs text-muted-foreground">Approved</p>
          <p className="text-2xl font-bold text-emerald-600">{fmt(approvedTotal)}</p>
        </div>
        <div className="rounded-lg border bg-amber-50 p-4 text-center">
          <p className="text-xs text-muted-foreground">Pending/Submitted</p>
          <p className="text-2xl font-bold text-amber-600">{fmt(pendingTotal)}</p>
        </div>
        <div className="rounded-lg border bg-red-50 p-4 text-center">
          <p className="text-xs text-muted-foreground">Denial Rate</p>
          <p className="text-2xl font-bold text-red-600">{denialRate}%</p>
        </div>
      </div>

      {/* Add Claim */}
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">{claims.length} total claims tracked</p>
        <Button size="sm" onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-1" /> Add Claim
        </Button>
      </div>

      {showForm && (
        <Card className="border-primary/30">
          <CardHeader><CardTitle className="text-sm">New Medicaid Claim</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label className="text-xs">Client Name / Service</Label>
                <Input className="mt-1" placeholder="e.g., Client A — Residential Hab" value={clientName} onChange={e => setClientName(e.target.value)} />
              </div>
              <div>
                <Label className="text-xs">Service Type</Label>
                <Select value={serviceType} onValueChange={setServiceType}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Residential Hab">Residential Hab</SelectItem>
                    <SelectItem value="Day Program">Day Program</SelectItem>
                    <SelectItem value="Vocational Hab">Vocational Hab</SelectItem>
                    <SelectItem value="Transportation">Transportation</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Service Date</Label>
                <Input type="date" className="mt-1" value={serviceDate} onChange={e => setServiceDate(e.target.value)} />
              </div>
              <div>
                <Label className="text-xs">Amount ($)</Label>
                <Input type="number" className="mt-1" placeholder="4850" value={amount} onChange={e => setAmount(e.target.value)} />
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={handleAdd} disabled={saving}>
                {saving ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Plus className="h-3 w-3 mr-1" />}
                Save Claim
              </Button>
              <Button size="sm" variant="ghost" onClick={resetForm}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Claims Table */}
      {claims.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-10">No claims yet — add your first one above</p>
      ) : (
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">All Claims</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-xs text-muted-foreground">
                    <th className="pb-2 pr-4">Client / Service</th>
                    <th className="pb-2 pr-4">Date</th>
                    <th className="pb-2 pr-4">Amount</th>
                    <th className="pb-2 pr-4">Status</th>
                    <th className="pb-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {claims.map(claim => (
                    <tr key={claim.id} className="border-b last:border-0">
                      <td className="py-2 pr-4 font-medium">{claim.client_name}</td>
                      <td className="py-2 pr-4 text-muted-foreground">{claim.service_date}</td>
                      <td className="py-2 pr-4 font-mono">{fmt(claim.amount_cents)}</td>
                      <td className="py-2 pr-4">
                        <Select value={claim.status} onValueChange={v => updateStatus(claim.id, v)}>
                          <SelectTrigger className="h-7 w-28 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="submitted">Submitted</SelectItem>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="approved">Approved</SelectItem>
                            <SelectItem value="denied">Denied</SelectItem>
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="py-2">
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete(claim.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default MedicaidPipeline;

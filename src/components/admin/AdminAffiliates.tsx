import { useState, useEffect, useCallback } from "react";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  Users, DollarSign, TrendingUp, Loader2, CreditCard,
  CheckCircle, XCircle, Send, Settings, BarChart3,
} from "lucide-react";

interface Affiliate {
  id: string;
  email: string;
  name: string;
  company_name: string | null;
  affiliate_code: string;
  status: string;
  stripe_connect_id: string | null;
  total_clicks: number;
  total_conversions: number;
  total_earned_cents: number;
  total_paid_cents: number;
  created_at: string;
}

interface Conversion {
  id: string;
  affiliate_id: string;
  customer_email: string;
  product_name: string;
  product_type: string;
  sale_amount_cents: number;
  commission_cents: number;
  status: string;
  converted_at: string;
}

interface CommRate {
  id: string;
  product_type: string;
  product_name: string;
  commission_pct: number;
  is_recurring: boolean;
  is_active: boolean;
}

export default function AdminAffiliates() {
  const { isAdmin, checking } = useRequireAdmin();
  const [affiliates, setAffiliates] = useState<Affiliate[]>([]);
  const [conversions, setConversions] = useState<Conversion[]>([]);
  const [rates, setRates] = useState<CommRate[]>([]);
  const [loading, setLoading] = useState(true);
  const [payoutAmount, setPayoutAmount] = useState<Record<string, string>>({});

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [aRes, cRes, rRes] = await Promise.all([
      supabase.from("affiliates" as any).select("*").order("created_at", { ascending: false }),
      supabase.from("affiliate_conversions" as any).select("*").order("converted_at", { ascending: false }).limit(100),
      supabase.from("affiliate_commission_rates" as any).select("*").order("product_type"),
    ]);
    setAffiliates((aRes.data as any) || []);
    setConversions((cRes.data as any) || []);
    setRates((rRes.data as any) || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const approveConversion = async (id: string) => {
    await supabase.from("affiliate_conversions" as any)
      .update({ status: "approved", approved_at: new Date().toISOString() })
      .eq("id", id);
    toast.success("Conversion approved");
    fetchData();
  };

  const rejectConversion = async (id: string) => {
    await supabase.from("affiliate_conversions" as any)
      .update({ status: "rejected" })
      .eq("id", id);
    toast.success("Conversion rejected");
    fetchData();
  };

  const createPayout = async (affiliateId: string) => {
    const amount = parseFloat(payoutAmount[affiliateId] || "0");
    if (amount <= 0) { toast.error("Enter a valid amount"); return; }

    const { data, error } = await supabase.functions.invoke("affiliate", {
      body: {
        action: "create_payout",
        affiliate_id: affiliateId,
        amount_cents: Math.round(amount * 100),
      },
    });
    if (error || data?.error) {
      toast.error(data?.error || "Payout failed");
    } else {
      toast.success(data?.transfer_id ? "Payout sent via Stripe!" : "Payout recorded (manual)");
      fetchData();
    }
  };

  const updateRate = async (id: string, newPct: number) => {
    await supabase.from("affiliate_commission_rates" as any)
      .update({ commission_pct: newPct })
      .eq("id", id);
    toast.success("Rate updated");
    fetchData();
  };

  if (checking || !isAdmin) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  const totalAffiliates = affiliates.length;
  const totalEarned = affiliates.reduce((s, a) => s + (a.total_earned_cents || 0), 0);
  const totalPaid = affiliates.reduce((s, a) => s + (a.total_paid_cents || 0), 0);
  const pendingConversions = conversions.filter(c => c.status === "pending").length;

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-6 flex items-center gap-3">
          <Users className="h-8 w-8 text-blue-500" />
          <div><p className="text-2xl font-bold">{totalAffiliates}</p><p className="text-sm text-muted-foreground">Affiliates</p></div>
        </CardContent></Card>
        <Card><CardContent className="pt-6 flex items-center gap-3">
          <DollarSign className="h-8 w-8 text-green-500" />
          <div><p className="text-2xl font-bold">${(totalEarned / 100).toFixed(0)}</p><p className="text-sm text-muted-foreground">Total Commissions</p></div>
        </CardContent></Card>
        <Card><CardContent className="pt-6 flex items-center gap-3">
          <CreditCard className="h-8 w-8 text-primary" />
          <div><p className="text-2xl font-bold">${(totalPaid / 100).toFixed(0)}</p><p className="text-sm text-muted-foreground">Total Paid Out</p></div>
        </CardContent></Card>
        <Card><CardContent className="pt-6 flex items-center gap-3">
          <TrendingUp className="h-8 w-8 text-amber-500" />
          <div><p className="text-2xl font-bold">{pendingConversions}</p><p className="text-sm text-muted-foreground">Pending Approvals</p></div>
        </CardContent></Card>
      </div>

      <Tabs defaultValue="affiliates">
        <TabsList>
          <TabsTrigger value="affiliates">Affiliates</TabsTrigger>
          <TabsTrigger value="conversions">Conversions ({pendingConversions} pending)</TabsTrigger>
          <TabsTrigger value="rates">Commission Rates</TabsTrigger>
        </TabsList>

        <TabsContent value="affiliates" className="mt-4">
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Affiliate</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead className="text-right">Clicks</TableHead>
                  <TableHead className="text-right">Conversions</TableHead>
                  <TableHead className="text-right">Earned</TableHead>
                  <TableHead className="text-right">Paid</TableHead>
                  <TableHead>Stripe</TableHead>
                  <TableHead>Payout</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {affiliates.map(a => (
                  <TableRow key={a.id}>
                    <TableCell>
                      <div className="font-medium">{a.name}</div>
                      <div className="text-xs text-muted-foreground">{a.email}</div>
                    </TableCell>
                    <TableCell><code className="text-xs">{a.affiliate_code}</code></TableCell>
                    <TableCell className="text-right">{a.total_clicks}</TableCell>
                    <TableCell className="text-right">{a.total_conversions}</TableCell>
                    <TableCell className="text-right font-medium">${((a.total_earned_cents || 0) / 100).toFixed(2)}</TableCell>
                    <TableCell className="text-right">${((a.total_paid_cents || 0) / 100).toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge variant={a.stripe_connect_id ? "default" : "outline"}>
                        {a.stripe_connect_id ? "Connected" : "No"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Input
                          type="number"
                          placeholder="$"
                          className="w-20 h-8 text-xs"
                          value={payoutAmount[a.id] || ""}
                          onChange={e => setPayoutAmount(p => ({ ...p, [a.id]: e.target.value }))}
                        />
                        <Button size="sm" variant="outline" onClick={() => createPayout(a.id)}>
                          <Send className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="conversions" className="mt-4">
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead className="text-right">Sale</TableHead>
                  <TableHead className="text-right">Commission</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {conversions.map(c => (
                  <TableRow key={c.id}>
                    <TableCell className="text-sm">{c.customer_email}</TableCell>
                    <TableCell>{c.product_name}</TableCell>
                    <TableCell className="text-right">${(c.sale_amount_cents / 100).toFixed(2)}</TableCell>
                    <TableCell className="text-right font-medium">${(c.commission_cents / 100).toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge variant={c.status === "paid" ? "default" : c.status === "approved" ? "secondary" : c.status === "rejected" ? "destructive" : "outline"}>
                        {c.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{new Date(c.converted_at).toLocaleDateString()}</TableCell>
                    <TableCell>
                      {c.status === "pending" && (
                        <div className="flex gap-1">
                          <Button size="sm" variant="ghost" onClick={() => approveConversion(c.id)}>
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => rejectConversion(c.id)}>
                            <XCircle className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="rates" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Commission Rates</CardTitle>
              <CardDescription>Manage commission percentages by product type</CardDescription>
            </CardHeader>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product Type</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Commission %</TableHead>
                  <TableHead>Recurring</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rates.map(r => (
                  <TableRow key={r.id}>
                    <TableCell><Badge variant="outline">{r.product_type}</Badge></TableCell>
                    <TableCell>{r.product_name}</TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        className="w-20 h-8"
                        defaultValue={r.commission_pct}
                        onBlur={e => {
                          const v = parseFloat(e.target.value);
                          if (v !== r.commission_pct) updateRate(r.id, v);
                        }}
                      />
                    </TableCell>
                    <TableCell>{r.is_recurring ? <Badge>Recurring</Badge> : "One-time"}</TableCell>
                    <TableCell><Badge variant={r.is_active ? "default" : "secondary"}>{r.is_active ? "Active" : "Inactive"}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

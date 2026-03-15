import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import Header from "@/components/Header";
import {
  DollarSign, MousePointerClick, TrendingUp, Copy, ExternalLink,
  CreditCard, Loader2, Link2, BarChart3, ArrowUpRight, Settings,
} from "lucide-react";

interface AffiliateData {
  id: string;
  email: string;
  name: string;
  affiliate_code: string;
  total_clicks: number;
  total_conversions: number;
  total_earned_cents: number;
  total_paid_cents: number;
  stripe_connect_id: string | null;
  stripe_onboarding_complete: boolean;
}

interface Conversion {
  id: string;
  customer_email: string;
  product_name: string;
  product_type: string;
  sale_amount_cents: number;
  commission_cents: number;
  commission_pct: number;
  status: string;
  converted_at: string;
}

interface Payout {
  id: string;
  amount_cents: number;
  status: string;
  paid_at: string | null;
  created_at: string;
}

export default function AffiliateDashboard() {
  const [searchParams] = useSearchParams();
  const [affiliate, setAffiliate] = useState<AffiliateData | null>(null);
  const [conversions, setConversions] = useState<Conversion[]>([]);
  const [clicks, setClicks] = useState<any[]>([]);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.functions.invoke("affiliate", {
      body: { action: "get_stats" },
    });
    if (error || data?.error) {
      toast.error(data?.error || "Failed to load");
      setLoading(false);
      return;
    }
    setAffiliate(data.affiliate);
    setConversions(data.conversions || []);
    setClicks(data.clicks || []);
    setPayouts(data.payouts || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    if (searchParams.get("onboarded") === "true") {
      toast.success("Stripe Connect onboarding complete!");
    }
  }, [searchParams]);

  const handleConnectStripe = async () => {
    setConnecting(true);
    const { data, error } = await supabase.functions.invoke("affiliate", {
      body: { action: "connect_onboard" },
    });
    if (data?.url) {
      window.open(data.url, "_blank");
    } else {
      toast.error(data?.error || "Failed to start onboarding");
    }
    setConnecting(false);
  };

  const copyLink = (path: string) => {
    const link = `https://coachlymancom.lovable.app${path}?ref=${affiliate?.affiliate_code}`;
    navigator.clipboard.writeText(link);
    toast.success("Link copied!");
  };

  const pendingEarnings = (affiliate?.total_earned_cents || 0) - (affiliate?.total_paid_cents || 0);
  const conversionRate = affiliate && affiliate.total_clicks > 0
    ? ((affiliate.total_conversions / affiliate.total_clicks) * 100).toFixed(1)
    : "0.0";

  if (loading) {
    return (
      <>
        <Header />
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </>
    );
  }

  if (!affiliate) {
    return (
      <>
        <Header />
        <div className="min-h-screen flex items-center justify-center">
          <Card className="max-w-md">
            <CardContent className="pt-6 text-center space-y-4">
              <p className="text-muted-foreground">You're not registered as an affiliate.</p>
              <Button onClick={() => window.location.href = "/affiliate"}>Join Affiliate Program</Button>
            </CardContent>
          </Card>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet><title>Affiliate Dashboard | Coach Lyman</title></Helmet>
      <Header />
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold font-display">Affiliate Dashboard</h1>
            <p className="text-muted-foreground">
              Code: <code className="text-primary font-bold">{affiliate.affiliate_code}</code>
            </p>
          </div>
          {!affiliate.stripe_connect_id ? (
            <Button onClick={handleConnectStripe} disabled={connecting}>
              <CreditCard className="h-4 w-4 mr-2" />
              {connecting ? "Connecting..." : "Connect Stripe for Payouts"}
            </Button>
          ) : (
            <Badge variant="default" className="flex items-center gap-1">
              <CreditCard className="h-3 w-3" /> Stripe Connected
            </Badge>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <MousePointerClick className="h-8 w-8 text-blue-500" />
                <div>
                  <p className="text-2xl font-bold">{affiliate.total_clicks}</p>
                  <p className="text-sm text-muted-foreground">Total Clicks</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <TrendingUp className="h-8 w-8 text-green-500" />
                <div>
                  <p className="text-2xl font-bold">{affiliate.total_conversions}</p>
                  <p className="text-sm text-muted-foreground">Conversions ({conversionRate}%)</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <DollarSign className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-2xl font-bold">${(affiliate.total_earned_cents / 100).toFixed(2)}</p>
                  <p className="text-sm text-muted-foreground">Total Earned</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <DollarSign className="h-8 w-8 text-amber-500" />
                <div>
                  <p className="text-2xl font-bold">${(pendingEarnings / 100).toFixed(2)}</p>
                  <p className="text-sm text-muted-foreground">Pending Payout</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Affiliate Links */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2"><Link2 className="h-5 w-5" /> Your Affiliate Links</CardTitle>
            <CardDescription>Share these links to earn commissions — your code is automatically attached</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                { label: "Homepage", path: "/" },
                { label: "Compliance Scorecard", path: "/compliance-scorecard" },
                { label: "Strategy Call", path: "/strategy-call" },
                { label: "Leadership Assessment", path: "/leadership-assessment" },
                { label: "Learning Center", path: "/learn" },
                { label: "Books", path: "/books" },
                { label: "Coaching for Coaches", path: "/coaching-for-coaches" },
                { label: "Free Guide", path: "/free-guide" },
              ].map(link => (
                <div key={link.path} className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50">
                  <div>
                    <p className="font-medium text-sm">{link.label}</p>
                    <p className="text-xs text-muted-foreground truncate max-w-[250px]">
                      coachlymancom.lovable.app{link.path}?ref={affiliate.affiliate_code}
                    </p>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => copyLink(link.path)}>
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Conversions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recent Conversions</CardTitle>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Sale</TableHead>
                <TableHead className="text-right">Commission</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {conversions.map(c => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.product_name}</TableCell>
                  <TableCell><Badge variant="outline">{c.product_type}</Badge></TableCell>
                  <TableCell className="text-right">${(c.sale_amount_cents / 100).toFixed(2)}</TableCell>
                  <TableCell className="text-right font-medium text-green-600">
                    ${(c.commission_cents / 100).toFixed(2)} ({c.commission_pct}%)
                  </TableCell>
                  <TableCell>
                    <Badge variant={c.status === "paid" ? "default" : c.status === "approved" ? "secondary" : "outline"}>
                      {c.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{new Date(c.converted_at).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
              {conversions.length === 0 && (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No conversions yet — share your links!</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </Card>

        {/* Payouts */}
        {payouts.length > 0 && (
          <Card>
            <CardHeader><CardTitle className="text-lg">Payout History</CardTitle></CardHeader>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payouts.map(p => (
                  <TableRow key={p.id}>
                    <TableCell className="font-bold">${(p.amount_cents / 100).toFixed(2)}</TableCell>
                    <TableCell><Badge variant={p.status === "paid" ? "default" : "outline"}>{p.status}</Badge></TableCell>
                    <TableCell>{new Date(p.paid_at || p.created_at).toLocaleDateString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )}
      </div>
    </>
  );
}

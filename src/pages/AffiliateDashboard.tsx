import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import Header from "@/components/Header";
import { motion } from "framer-motion";
import {
  DollarSign, MousePointerClick, TrendingUp, Copy, CreditCard,
  Loader2, Link2, BarChart3, ArrowUpRight, Star, Shield, Crown,
  Megaphone, Handshake, Heart, Zap, Target, Award, ChevronRight,
  Image, FileText, Mail, MessageSquare, Download,
} from "lucide-react";

// ── Types ──
interface AffiliateData {
  id: string; email: string; name: string; affiliate_code: string;
  total_clicks: number; total_conversions: number; total_earned_cents: number;
  total_paid_cents: number; stripe_connect_id: string | null;
  stripe_onboarding_complete: boolean; lane: string; tier: string;
  total_qualified_appointments: number;
  trailing_30d_revenue_cents: number; trailing_60d_revenue_cents: number;
  trailing_90d_revenue_cents: number;
}

interface Conversion {
  id: string; customer_email: string; product_name: string; product_type: string;
  sale_amount_cents: number; commission_cents: number; commission_pct: number;
  status: string; converted_at: string; is_recurring: boolean; qualifying_action: string;
}

interface Payout {
  id: string; amount_cents: number; status: string; paid_at: string | null; created_at: string;
}

interface TierRule {
  tier: string; min_sales: number; min_revenue_cents: number; description: string | null;
  commission_bonus_pct: number; bonus_eligible: boolean; is_manual_only: boolean;
}

interface CommissionRule {
  id: string; name: string; offer_type: string; commission_type: string;
  commission_value: number; is_active: boolean;
}

const LANE_META: Record<string, { icon: any; color: string; label: string }> = {
  affiliate: { icon: Megaphone, label: "Affiliate", color: "text-blue-500" },
  referral_partner: { icon: Handshake, label: "Referral Partner", color: "text-primary" },
  ambassador: { icon: Heart, label: "Ambassador", color: "text-green-500" },
  strategic: { icon: Crown, label: "Strategic Partner", color: "text-amber-500" },
};

const TIER_META: Record<string, { icon: any; color: string; bg: string }> = {
  starter: { icon: Zap, color: "text-muted-foreground", bg: "bg-muted" },
  growth: { icon: TrendingUp, color: "text-blue-500", bg: "bg-blue-500/10" },
  elite: { icon: Star, color: "text-amber-500", bg: "bg-amber-500/10" },
  strategic: { icon: Crown, color: "text-primary", bg: "bg-primary/10" },
};

const PROMO_LINKS = [
  { label: "Homepage", path: "/" },
  { label: "Compliance Scorecard", path: "/compliance-scorecard" },
  { label: "Strategy Call", path: "/strategy-call" },
  { label: "Leadership Assessment", path: "/leadership-assessment" },
  { label: "Learning Center", path: "/learn" },
  { label: "Books & Resources", path: "/books" },
  { label: "Coaching for Coaches", path: "/coaching-for-coaches" },
  { label: "Free Guide", path: "/free-guide" },
  { label: "Sacred Greeks", path: "/sacred-greeks" },
  { label: "FocusOS Capital", path: "/focusos-capital" },
];

export default function AffiliateDashboard() {
  const [searchParams] = useSearchParams();
  const [affiliate, setAffiliate] = useState<AffiliateData | null>(null);
  const [conversions, setConversions] = useState<Conversion[]>([]);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [tierRules, setTierRules] = useState<TierRule[]>([]);
  const [commissionRules, setCommissionRules] = useState<CommissionRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    // Get affiliate data from edge function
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
    setPayouts(data.payouts || []);

    // Get tier rules and commission rules
    const [trRes, crRes] = await Promise.all([
      supabase.from("affiliate_tier_rules" as any).select("*").eq("is_active", true).order("tier"),
      supabase.from("affiliate_commission_rules" as any).select("*").eq("is_active", true).order("offer_type"),
    ]);
    setTierRules((trRes.data as any) || []);
    setCommissionRules((crRes.data as any) || []);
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
    if (data?.url) window.open(data.url, "_blank");
    else toast.error(data?.error || "Failed to start onboarding");
    setConnecting(false);
  };

  const copyLink = (path: string) => {
    const link = `https://coachlymancom.lovable.app${path}?ref=${affiliate?.affiliate_code}`;
    navigator.clipboard.writeText(link);
    toast.success("Link copied!");
  };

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
              <p className="text-muted-foreground">You're not registered as a partner yet.</p>
              <Button onClick={() => window.location.href = "/affiliate"}>Apply to Partner Program</Button>
            </CardContent>
          </Card>
        </div>
      </>
    );
  }

  const pendingEarnings = (affiliate.total_earned_cents || 0) - (affiliate.total_paid_cents || 0);
  const conversionRate = affiliate.total_clicks > 0
    ? ((affiliate.total_conversions / affiliate.total_clicks) * 100).toFixed(1) : "0.0";
  const laneMeta = LANE_META[affiliate.lane] || LANE_META.affiliate;
  const tierMeta = TIER_META[affiliate.tier] || TIER_META.starter;
  const LaneIcon = laneMeta.icon;
  const TierIcon = tierMeta.icon;

  // Tier progress calculation
  const currentTierIndex = ["starter", "growth", "elite", "strategic"].indexOf(affiliate.tier);
  const nextTier = currentTierIndex < 3 ? ["starter", "growth", "elite", "strategic"][currentTierIndex + 1] : null;
  const nextTierRule = nextTier ? tierRules.find(r => r.tier === nextTier) : null;
  const tierProgress = nextTierRule
    ? Math.min(100, Math.round((affiliate.total_conversions / Math.max(nextTierRule.min_sales, 1)) * 100))
    : 100;

  return (
    <>
      <Helmet><title>Partner Dashboard | Coach Lyman</title></Helmet>
      <Header />
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold font-display">Partner Dashboard</h1>
            <div className="flex items-center gap-3 mt-1">
              <div className={`flex items-center gap-1.5 ${laneMeta.color}`}>
                <LaneIcon className="h-4 w-4" />
                <span className="text-sm font-medium">{laneMeta.label}</span>
              </div>
              <div className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${tierMeta.bg} ${tierMeta.color}`}>
                <TierIcon className="h-3 w-3" />
                <span className="capitalize">{affiliate.tier}</span>
              </div>
              <span className="text-sm text-muted-foreground">
                Code: <code className="text-primary font-bold">{affiliate.affiliate_code}</code>
              </span>
            </div>
          </div>
          {!affiliate.stripe_connect_id ? (
            <Button onClick={handleConnectStripe} disabled={connecting}>
              <CreditCard className="h-4 w-4 mr-2" />
              {connecting ? "Connecting..." : "Connect Stripe for Payouts"}
            </Button>
          ) : (
            <Badge variant="default" className="flex items-center gap-1 px-3 py-1.5">
              <CreditCard className="h-3 w-3" /> Stripe Connected
            </Badge>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { icon: MousePointerClick, value: affiliate.total_clicks, label: "Clicks", color: "text-blue-500" },
            { icon: Target, value: affiliate.total_conversions, label: `Conversions (${conversionRate}%)`, color: "text-green-500" },
            { icon: DollarSign, value: `$${(affiliate.total_earned_cents / 100).toFixed(2)}`, label: "Total Earned", color: "text-primary" },
            { icon: DollarSign, value: `$${(pendingEarnings / 100).toFixed(2)}`, label: "Pending Payout", color: "text-amber-500" },
            { icon: DollarSign, value: `$${(affiliate.total_paid_cents / 100).toFixed(2)}`, label: "Total Paid", color: "text-green-600" },
          ].map(s => (
            <Card key={s.label}>
              <CardContent className="pt-5 pb-4">
                <div className="flex items-center gap-2.5">
                  <s.icon className={`h-6 w-6 ${s.color}`} />
                  <div>
                    <p className="text-lg font-bold">{s.value}</p>
                    <p className="text-[11px] text-muted-foreground">{s.label}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Tier Progress */}
        {nextTierRule && !nextTierRule.is_manual_only && (
          <Card className="border-primary/20">
            <CardContent className="pt-5 pb-5">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-primary" />
                  <span className="font-bold text-sm">Tier Progress</span>
                </div>
                <div className="flex items-center gap-1 text-sm">
                  <span className="capitalize font-medium">{affiliate.tier}</span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  <span className="capitalize font-bold text-primary">{nextTier}</span>
                </div>
              </div>
              <Progress value={tierProgress} className="h-2.5 mb-2" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{affiliate.total_conversions} / {nextTierRule.min_sales} sales</span>
                <span>{tierProgress}% complete</span>
              </div>
              {nextTierRule.description && (
                <p className="text-xs text-muted-foreground mt-1">{nextTierRule.description}</p>
              )}
            </CardContent>
          </Card>
        )}

        {/* Main Tabs */}
        <Tabs defaultValue="links">
          <TabsList className="flex-wrap">
            <TabsTrigger value="links">Promo Links</TabsTrigger>
            <TabsTrigger value="assets">Assets & Swipe Copy</TabsTrigger>
            <TabsTrigger value="conversions">Conversions</TabsTrigger>
            <TabsTrigger value="payouts">Payouts</TabsTrigger>
            <TabsTrigger value="commissions">Commission Rates</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
          </TabsList>

          {/* Promo Links */}
          <TabsContent value="links" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2"><Link2 className="h-5 w-5" /> Your Promotional Links</CardTitle>
                <CardDescription>Share these links to earn commissions — your partner code is automatically attached</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {PROMO_LINKS.map(link => (
                    <div key={link.path} className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                      <div>
                        <p className="font-medium text-sm">{link.label}</p>
                        <p className="text-xs text-muted-foreground truncate max-w-[280px]">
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
          </TabsContent>

          {/* Conversions */}
          <TabsContent value="conversions" className="mt-4">
            <Card>
              <CardHeader><CardTitle className="text-lg">Recent Conversions</CardTitle></CardHeader>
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
                      <TableCell className="font-medium text-sm">{c.product_name}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Badge variant="outline" className="text-xs">{c.product_type}</Badge>
                          {c.is_recurring && <Badge className="text-[10px] px-1.5">Recurring</Badge>}
                        </div>
                      </TableCell>
                      <TableCell className="text-right text-sm">${(c.sale_amount_cents / 100).toFixed(2)}</TableCell>
                      <TableCell className="text-right font-medium text-green-600 text-sm">
                        ${(c.commission_cents / 100).toFixed(2)} ({c.commission_pct}%)
                      </TableCell>
                      <TableCell>
                        <Badge variant={c.status === "paid" ? "default" : c.status === "approved" ? "secondary" : "outline"} className="text-xs">
                          {c.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{new Date(c.converted_at).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))}
                  {conversions.length === 0 && (
                    <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No conversions yet — share your links!</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          {/* Payouts */}
          <TabsContent value="payouts" className="mt-4">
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
                      <TableCell className="text-muted-foreground">{new Date(p.paid_at || p.created_at).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))}
                  {payouts.length === 0 && (
                    <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground py-8">No payouts yet</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          {/* Commission Rates */}
          <TabsContent value="commissions" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Available Commission Rates</CardTitle>
                <CardDescription>Commission rates vary by offer type, your lane, and your tier level</CardDescription>
              </CardHeader>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Offer</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Rate</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {commissionRules.map(r => (
                    <TableRow key={r.id}>
                      <TableCell>
                        <div className="font-medium text-sm">{r.name}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs capitalize">{r.offer_type.replace(/_/g, " ")}</Badge>
                      </TableCell>
                      <TableCell>
                        <span className="font-mono font-bold">
                          {r.commission_type.includes("percentage") || r.commission_type.includes("revenue")
                            ? `${r.commission_value}%`
                            : `$${(r.commission_value / 100).toFixed(0)}`
                          }
                        </span>
                        <span className="text-xs text-muted-foreground ml-1 capitalize">{r.commission_type.replace(/_/g, " ")}</span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          {/* Performance */}
          <TabsContent value="performance" className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: "Last 30 Days", value: affiliate.trailing_30d_revenue_cents || 0 },
                { label: "Last 60 Days", value: affiliate.trailing_60d_revenue_cents || 0 },
                { label: "Last 90 Days", value: affiliate.trailing_90d_revenue_cents || 0 },
              ].map(p => (
                <Card key={p.label}>
                  <CardContent className="pt-6 text-center">
                    <p className="text-2xl font-bold">${(p.value / 100).toFixed(2)}</p>
                    <p className="text-sm text-muted-foreground">{p.label} Revenue</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Tier Requirements */}
            <Card className="mt-4">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2"><Award className="h-5 w-5" /> Tier Levels</CardTitle>
                <CardDescription>Unlock higher tiers for better commissions, bonuses, and support</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  {tierRules.map(tr => {
                    const tm = TIER_META[tr.tier] || TIER_META.starter;
                    const isCurrent = affiliate.tier === tr.tier;
                    const TIcon = tm.icon;
                    return (
                      <div
                        key={tr.tier}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          isCurrent ? "border-primary bg-primary/5" : "border-border"
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <TIcon className={`h-4 w-4 ${tm.color}`} />
                          <span className="font-bold text-sm capitalize">{tr.tier}</span>
                          {isCurrent && <Badge className="text-[10px] px-1.5">Current</Badge>}
                        </div>
                        <div className="text-xs text-muted-foreground space-y-1">
                          {tr.is_manual_only ? (
                            <p>Invite only</p>
                          ) : (
                            <>
                              <p>{tr.min_sales}+ sales required</p>
                              <p>${(tr.min_revenue_cents / 100).toFixed(0)}+ revenue</p>
                            </>
                          )}
                          {tr.bonus_eligible && <p className="text-primary font-medium">✦ Bonus eligible</p>}
                          {tr.commission_bonus_pct > 0 && <p className="text-primary font-medium">+{tr.commission_bonus_pct}% bonus</p>}
                        </div>
                        {tr.description && <p className="text-[11px] text-muted-foreground mt-2">{tr.description}</p>}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}

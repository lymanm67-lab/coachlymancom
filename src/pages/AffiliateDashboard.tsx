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
  Image, FileText, Mail, MessageSquare, Download, ExternalLink, Bell, Settings,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

// ── Types ──
interface AffiliateData {
  id: string; email: string; name: string; affiliate_code: string;
  total_clicks: number; total_conversions: number; total_earned_cents: number;
  total_paid_cents: number; stripe_connect_id: string | null;
  stripe_onboarding_complete: boolean; lane: string; tier: string;
  total_qualified_appointments: number;
  trailing_30d_revenue_cents: number; trailing_60d_revenue_cents: number;
  trailing_90d_revenue_cents: number;
  notify_via_email: boolean; notify_in_app: boolean;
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

interface MarketingAsset {
  id: string; name: string; asset_type: string; description: string | null;
  file_url: string | null; dimensions: string | null; created_at: string;
  download_count: number;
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

const ASSET_TYPE_ICONS: Record<string, any> = {
  banner: Image,
  logo: Image,
  social_graphic: Image,
  email_template: Mail,
  document: FileText,
  video: FileText,
};

/* ── Mini Sparkline (SVG) ── */
const Sparkline = ({ data, color = "hsl(var(--primary))" }: { data: number[]; color?: string }) => {
  if (data.length < 2) return null;
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const w = 80, h = 24;
  const points = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`).join(" ");
  return (
    <svg width={w} height={h} className="shrink-0">
      <polyline points={points} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/* ── Leaderboard Section ── */
const LEADERBOARD_PERIODS = [
  { label: "This Month", days: 30 },
  { label: "Last 60 Days", days: 60 },
  { label: "Last 90 Days", days: 90 },
  { label: "All Time", days: 0 },
];

const LeaderboardSection = ({ affiliateCode }: { affiliateCode: string }) => {
  const [leaders, setLeaders] = useState<any[]>([]);
  const [loadingBoard, setLoadingBoard] = useState(true);
  const [period, setPeriod] = useState(0);
  const [sparklines, setSparklines] = useState<Record<string, number[]>>({});

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoadingBoard(true);
      const selected = LEADERBOARD_PERIODS[period];

      if (selected.days === 0) {
        const { data } = await supabase
          .from("affiliates" as any)
          .select("id, name, first_name, last_name, total_conversions, total_earned_cents, tier, lane, affiliate_code")
          .eq("status", "active")
          .order("total_earned_cents", { ascending: false })
          .limit(10);
        setLeaders((data as any[])?.map(a => ({
          affiliate_id: a.id,
          display_name: a.first_name ? `${a.first_name} ${(a.last_name || "")[0]}.` : a.name?.split(" ").map((w: string, i: number) => i === 0 ? w : w[0] + ".").join(" ") || "Partner",
          total_sales: a.total_conversions || 0,
          total_revenue_cents: a.total_earned_cents || 0,
          current_tier: a.tier || "starter",
          is_you: a.affiliate_code === affiliateCode,
        })) || []);
      } else {
        const cutoff = new Date(Date.now() - selected.days * 86400000).toISOString().slice(0, 10);
        const { data } = await supabase
          .from("affiliate_performance_snapshots" as any)
          .select("affiliate_id, total_sales, total_revenue_cents, current_tier")
          .gte("snapshot_date", cutoff)
          .order("total_revenue_cents", { ascending: false })
          .limit(10);

        const ids = (data as any[])?.map(d => d.affiliate_id) || [];
        let nameMap: Record<string, string> = {};
        if (ids.length > 0) {
          const { data: affiliates } = await supabase
            .from("affiliates" as any)
            .select("id, name, first_name, last_name, affiliate_code")
            .in("id", ids);
          (affiliates as any[])?.forEach(a => {
            nameMap[a.id] = a.first_name ? `${a.first_name} ${(a.last_name || "")[0]}.` : a.name?.split(" ").map((w: string, i: number) => i === 0 ? w : w[0] + ".").join(" ") || "Partner";
            if (a.affiliate_code === affiliateCode) nameMap[a.id + "_you"] = "true";
          });
        }

        setLeaders((data as any[])?.map(l => ({
          ...l,
          display_name: nameMap[l.affiliate_id] || "Partner",
          is_you: nameMap[l.affiliate_id + "_you"] === "true",
        })) || []);
      }
      setLoadingBoard(false);
    };
    fetchLeaderboard();
  }, [period, affiliateCode]);

  // Fetch 30-day sparkline data for top affiliates
  useEffect(() => {
    const fetchSparklines = async () => {
      if (leaders.length === 0) return;
      const ids = leaders.map(l => l.affiliate_id);
      const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
      const { data } = await supabase
        .from("affiliate_performance_snapshots" as any)
        .select("affiliate_id, snapshot_date, total_revenue_cents")
        .in("affiliate_id", ids)
        .gte("snapshot_date", thirtyDaysAgo)
        .order("snapshot_date", { ascending: true });

      const grouped: Record<string, number[]> = {};
      (data as any[])?.forEach(row => {
        if (!grouped[row.affiliate_id]) grouped[row.affiliate_id] = [];
        grouped[row.affiliate_id].push(row.total_revenue_cents || 0);
      });
      setSparklines(grouped);
    };
    fetchSparklines();
  }, [leaders]);

  const rankIcons = ["🥇", "🥈", "🥉"];

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        {LEADERBOARD_PERIODS.map((p, i) => (
          <Button key={p.label} size="sm" variant={period === i ? "default" : "outline"} onClick={() => setPeriod(i)} className="text-xs">
            {p.label}
          </Button>
        ))}
      </div>

      {loadingBoard ? (
        <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin" /></div>
      ) : leaders.length === 0 ? (
        <div className="text-center py-8 space-y-2">
          <Award className="w-10 h-10 mx-auto text-muted-foreground/40" />
          <p className="text-muted-foreground">Leaderboard data coming soon. Keep driving conversions!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {leaders.map((l: any, i: number) => (
            <div key={l.affiliate_id} className={`flex items-center gap-3 p-3 rounded-lg border ${l.is_you ? "border-primary bg-primary/5" : "border-border"}`}>
              <span className="text-lg w-8 text-center font-bold">
                {i < 3 ? rankIcons[i] : `#${i + 1}`}
              </span>
              <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-sm font-bold shrink-0">
                {(l.display_name || "P")[0]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate">
                  {l.display_name}
                  {l.is_you && <Badge className="ml-2 text-[10px] px-1.5">You</Badge>}
                </p>
                <p className="text-xs text-muted-foreground capitalize">{l.current_tier || "starter"}</p>
              </div>
              {/* Sparkline trend */}
              {sparklines[l.affiliate_id] && sparklines[l.affiliate_id].length >= 2 && (
                <Sparkline data={sparklines[l.affiliate_id]} />
              )}
              <div className="text-right">
                <p className="font-bold text-sm">${((l.total_revenue_cents || 0) / 100).toFixed(0)}</p>
                <p className="text-[10px] text-muted-foreground">{l.total_sales || 0} sales</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ── Marketing Assets Library (with download tracking) ── */
const AssetsLibrary = ({ assets }: { assets: MarketingAsset[] }) => {
  const trackDownload = async (assetId: string) => {
    try {
      await supabase.functions.invoke("affiliate", {
        body: { action: "track_asset_download", asset_id: assetId },
      });
    } catch {} // silent
  };

  if (assets.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2"><Image className="h-5 w-5" /> Marketing Assets</CardTitle>
          <CardDescription>Banners, social graphics, and brand assets will appear here once uploaded by the team.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 space-y-2">
            <Image className="w-10 h-10 mx-auto text-muted-foreground/40" />
            <p className="text-muted-foreground text-sm">No assets available yet. Check back soon!</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2"><Image className="h-5 w-5" /> Marketing Assets</CardTitle>
        <CardDescription>Download banners, social graphics, and brand materials — sorted by popularity</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {assets.map(asset => {
            const AssetIcon = ASSET_TYPE_ICONS[asset.asset_type] || Image;
            return (
              <div key={asset.id} className="border border-border rounded-lg overflow-hidden hover:border-primary/30 transition-colors group">
                {asset.file_url && asset.asset_type !== "document" && asset.asset_type !== "email_template" ? (
                  <div className="aspect-video bg-muted relative overflow-hidden">
                    <img src={asset.file_url} alt={asset.name} className="w-full h-full object-cover" loading="lazy" />
                  </div>
                ) : (
                  <div className="aspect-video bg-muted/50 flex items-center justify-center">
                    <AssetIcon className="h-10 w-10 text-muted-foreground/40" />
                  </div>
                )}
                <div className="p-3">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-medium text-sm truncate">{asset.name}</p>
                    <Badge variant="outline" className="text-[10px] capitalize shrink-0 ml-2">
                      {asset.asset_type.replace(/_/g, " ")}
                    </Badge>
                  </div>
                  {asset.description && (
                    <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{asset.description}</p>
                  )}
                  <div className="flex items-center gap-2">
                    {asset.dimensions && (
                      <span className="text-[10px] text-muted-foreground">{asset.dimensions}</span>
                    )}
                    {asset.download_count > 0 && (
                      <span className="text-[10px] text-muted-foreground">🔥 {asset.download_count} downloads</span>
                    )}
                    {asset.file_url && (
                      <Button
                        size="sm" variant="outline" className="ml-auto h-7 text-xs"
                        onClick={() => {
                          trackDownload(asset.id);
                          window.open(asset.file_url!, "_blank");
                        }}
                      >
                        <Download className="h-3 w-3 mr-1" /> Download
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default function AffiliateDashboard() {
  const [searchParams] = useSearchParams();
  const [affiliate, setAffiliate] = useState<AffiliateData | null>(null);
  const [conversions, setConversions] = useState<Conversion[]>([]);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [tierRules, setTierRules] = useState<TierRule[]>([]);
  const [commissionRules, setCommissionRules] = useState<CommissionRule[]>([]);
  const [assets, setAssets] = useState<MarketingAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);

  // Dynamic origin for links (no hardcoded domain)
  const origin = window.location.origin;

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
    setPayouts(data.payouts || []);
    setAssets(data.assets || []);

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
    const link = `${origin}${path}?ref=${affiliate?.affiliate_code}`;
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
            <TabsTrigger value="library">📦 Asset Library</TabsTrigger>
            <TabsTrigger value="conversions">Conversions</TabsTrigger>
            <TabsTrigger value="payouts">Payouts</TabsTrigger>
            <TabsTrigger value="commissions">Commission Rates</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="leaderboard">🏆 Leaderboard</TabsTrigger>
            <TabsTrigger value="settings"><Settings className="h-3.5 w-3.5 mr-1" />Settings</TabsTrigger>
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
                          {origin}{link.path}?ref={affiliate.affiliate_code}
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

          {/* Promotional Assets & Swipe Copy */}
          <TabsContent value="assets" className="mt-4 space-y-4">
            {/* Swipe Copy */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2"><MessageSquare className="h-5 w-5" /> Swipe Copy</CardTitle>
                <CardDescription>Ready-to-use copy for emails, social posts, and DMs. Click to copy.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  {
                    label: "Email Introduction",
                    category: "Email",
                    text: `I wanted to share something that's been a game-changer for me — Dr. Lyman Montgomery's leadership and compliance training. Whether you're a coach, agency owner, or faith-based leader, his programs deliver real, measurable results.\n\nCheck it out here: ${origin}?ref=${affiliate?.affiliate_code}`,
                  },
                  {
                    label: "Social Media Post",
                    category: "Social",
                    text: `🔥 If you're serious about leadership, compliance, or growing your coaching practice — you need to check out @CoachLyman.\n\nHis Focused Driven system has helped 50,000+ people transform their careers.\n\n👉 ${origin}?ref=${affiliate?.affiliate_code}\n\n#Leadership #Coaching #Compliance #FocusDriven`,
                  },
                  {
                    label: "DM / Text Message",
                    category: "DM",
                    text: `Hey! Quick question — have you heard of Dr. Lyman Montgomery? He has incredible coaching and compliance programs. I've been sharing his stuff and thought you'd love it. Here's the link: ${origin}?ref=${affiliate?.affiliate_code}`,
                  },
                  {
                    label: "Blog / Article CTA",
                    category: "Blog",
                    text: `Ready to take your leadership to the next level? Dr. Lyman Montgomery's Focused Driven Leadership Ecosystem offers coaching, compliance training, and faith-based leadership programs trusted by thousands. [Start here →](${origin}?ref=${affiliate?.affiliate_code})`,
                  },
                  {
                    label: "Podcast Mention",
                    category: "Podcast",
                    text: `"Before we wrap up, I want to give a shout-out to Dr. Lyman Montgomery and his Focused Driven platform. If you're in coaching, compliance, or faith-based leadership, his programs are the real deal. Check out the link in the show notes and use my partner link to get started."`,
                  },
                ].map(swipe => (
                  <div
                    key={swipe.label}
                    className="p-4 rounded-lg border border-border hover:border-primary/30 transition-colors cursor-pointer group"
                    onClick={() => {
                      navigator.clipboard.writeText(swipe.text);
                      toast.success(`${swipe.label} copied!`);
                    }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-[10px]">{swipe.category}</Badge>
                        <span className="font-medium text-sm">{swipe.label}</span>
                      </div>
                      <Copy className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                    <p className="text-xs text-muted-foreground whitespace-pre-line line-clamp-3">{swipe.text}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Email Templates */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2"><Mail className="h-5 w-5" /> Email Templates</CardTitle>
                <CardDescription>Pre-written email sequences you can customize and send to your list</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  {
                    label: "Welcome / Introduction Email",
                    subject: "This changed everything for me…",
                    preview: "Introduction email sharing your discovery of Coach Lyman's platform and why it matters.",
                  },
                  {
                    label: "Value Email — Compliance Focus",
                    subject: "Are your DODD compliance processes costing you?",
                    preview: "Problem-agitation-solution email highlighting compliance challenges and the Compliance Scorecard tool.",
                  },
                  {
                    label: "Testimonial / Results Email",
                    subject: "Real results from real leaders…",
                    preview: "Social proof email sharing client outcomes and linking to the Results page.",
                  },
                ].map(tpl => (
                  <div
                    key={tpl.label}
                    className="p-4 rounded-lg border border-border hover:border-primary/30 transition-colors cursor-pointer group"
                    onClick={() => {
                      navigator.clipboard.writeText(`Subject: ${tpl.subject}\n\n${tpl.preview}\n\nLink: ${origin}?ref=${affiliate?.affiliate_code}`);
                      toast.success("Template copied!");
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm">{tpl.label}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">Subject: <em>{tpl.subject}</em></p>
                        <p className="text-xs text-muted-foreground mt-1">{tpl.preview}</p>
                      </div>
                      <Copy className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Brand Guidelines */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2"><Shield className="h-5 w-5" /> Brand & Compliance Guidelines</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="font-bold mb-1">✅ Do</p>
                  <ul className="text-xs text-muted-foreground space-y-1 list-disc pl-4">
                    <li>Share your honest experience with the products</li>
                    <li>Use provided swipe copy and customize with your voice</li>
                    <li>Disclose your affiliate relationship per FTC guidelines</li>
                    <li>Direct people to official landing pages using your links</li>
                  </ul>
                </div>
                <div className="p-3 rounded-lg bg-destructive/5">
                  <p className="font-bold mb-1">❌ Don't</p>
                  <ul className="text-xs text-muted-foreground space-y-1 list-disc pl-4">
                    <li>Make income claims or guarantees</li>
                    <li>Use paid ads bidding on "Coach Lyman" or brand trademarks</li>
                    <li>Send unsolicited bulk emails (spam)</li>
                    <li>Create fake reviews or testimonials</li>
                    <li>Use cookie stuffing or deceptive redirect tactics</li>
                  </ul>
                </div>
                <div className="p-3 rounded-lg border border-primary/20 bg-primary/5">
                  <p className="font-bold mb-1 text-primary">📋 Required Disclosure</p>
                  <p className="text-xs text-muted-foreground">
                    Include a disclosure like: <em>"This post contains affiliate links. I may earn a commission if you make a purchase — at no extra cost to you."</em>
                  </p>
                  <Button
                    size="sm" variant="outline" className="mt-2"
                    onClick={() => {
                      navigator.clipboard.writeText("This post contains affiliate links. I may earn a commission if you make a purchase — at no extra cost to you.");
                      toast.success("Disclosure copied!");
                    }}
                  >
                    <Copy className="h-3 w-3 mr-1" /> Copy Disclosure
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Marketing Assets Library */}
          <TabsContent value="library" className="mt-4">
            <AssetsLibrary assets={assets} />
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

          {/* Leaderboard */}
          <TabsContent value="leaderboard" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Award className="w-5 h-5 text-amber-500" />Partner Leaderboard</CardTitle>
                <CardDescription>See how you stack up against other partners this month. Top performers earn bonus commissions and exclusive campaigns.</CardDescription>
              </CardHeader>
              <CardContent>
                <LeaderboardSection affiliateCode={affiliate?.affiliate_code || ""} />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notification Settings */}
          <TabsContent value="settings" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2"><Bell className="h-5 w-5" /> Notification Preferences</CardTitle>
                <CardDescription>Choose how you want to receive conversion alerts, payouts, and account updates.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between p-4 rounded-lg border border-border">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Bell className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">In-App Notifications</p>
                      <p className="text-xs text-muted-foreground">Bell icon alerts in your dashboard</p>
                    </div>
                  </div>
                  <Switch
                    checked={affiliate?.notify_in_app !== false}
                    onCheckedChange={async (checked) => {
                      await supabase.functions.invoke("affiliate", {
                        body: { action: "update_notification_prefs", notify_in_app: checked },
                      });
                      setAffiliate(prev => prev ? { ...prev, notify_in_app: checked } : prev);
                      toast.success(`In-app notifications ${checked ? "enabled" : "disabled"}`);
                    }}
                  />
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg border border-border">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Mail className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">Email Notifications</p>
                      <p className="text-xs text-muted-foreground">Receive conversion alerts, payout confirmations, and updates via email</p>
                    </div>
                  </div>
                  <Switch
                    checked={affiliate?.notify_via_email !== false}
                    onCheckedChange={async (checked) => {
                      await supabase.functions.invoke("affiliate", {
                        body: { action: "update_notification_prefs", notify_via_email: checked },
                      });
                      setAffiliate(prev => prev ? { ...prev, notify_via_email: checked } : prev);
                      toast.success(`Email notifications ${checked ? "enabled" : "disabled"}`);
                    }}
                  />
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground">
                    <strong>What you'll receive:</strong> Conversion alerts (💰), payout confirmations (💸), commission adjustments, tier promotions, and fraud alerts. 
                    You can toggle each channel independently.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}

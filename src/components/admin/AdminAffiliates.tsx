import { useState, useEffect, useCallback } from "react";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { toast } from "sonner";
import {
  Users, DollarSign, TrendingUp, Loader2, CreditCard, CheckCircle, XCircle,
  Send, Settings, BarChart3, Eye, FileText, Shield, Star, Crown,
  Megaphone, Handshake, Heart, Clock, AlertTriangle, RotateCcw, Sliders,
  Image, Upload, Trash2, Plus,
} from "lucide-react";

// ── Types ──
interface Affiliate {
  id: string; email: string; name: string; first_name: string | null; last_name: string | null;
  company_name: string | null; affiliate_code: string; status: string; lane: string; tier: string;
  stripe_connect_id: string | null; total_clicks: number; total_conversions: number;
  total_earned_cents: number; total_paid_cents: number; fraud_flag: boolean;
  payout_hold: boolean; is_dormant: boolean; internal_tags: string[]; admin_score: number;
  created_at: string;
}

interface Application {
  id: string; first_name: string; last_name: string; email: string; business_name: string | null;
  website_url: string | null; preferred_lane: string; status: string;
  audience_description: string | null; promotion_plan: string | null;
  niche_or_market: string | null; estimated_email_list_size: string | null;
  estimated_social_reach: string | null; main_channels_used: string[] | null;
  has_affiliate_experience: boolean; admin_notes: string | null;
  audience_fit_score: number; brand_fit_score: number; traffic_quality_score: number;
  promo_experience_score: number; compliance_risk_score: number; admin_score: number;
  created_at: string;
}

interface CommissionRule {
  id: string; name: string; description: string | null; lane: string | null; tier: string | null;
  offer_type: string; commission_type: string; commission_value: number;
  cookie_duration_days: number; refund_hold_days: number; is_active: boolean;
  qualifying_action: string; attribution: string;
}

interface Clawback {
  id: string; affiliate_id: string; reason: string; type: string; amount_cents: number;
  status: string; created_at: string; notes: string | null;
}

interface PayoutConfig {
  id: string; min_payout_threshold_cents: number; default_payout_frequency: string;
  default_cookie_duration_days: number; default_refund_hold_days: number;
  dormancy_threshold_days: number; auto_dormancy_enabled: boolean;
  require_payout_approval: boolean; chargeback_clawback_enabled: boolean;
  fraud_auto_hold_enabled: boolean;
}

const LANE_ICONS: Record<string, any> = { affiliate: Megaphone, referral_partner: Handshake, ambassador: Heart, strategic: Crown };
const LANE_COLORS: Record<string, string> = { affiliate: "text-blue-500", referral_partner: "text-primary", ambassador: "text-green-500", strategic: "text-amber-500" };
const STATUS_VARIANTS: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  approved: "default", submitted: "secondary", under_review: "secondary",
  waitlisted: "outline", rejected: "destructive", suspended: "destructive",
  terminated: "destructive", draft: "outline",
};

/* ── Admin Asset Manager ── */
const AdminAssetManager = () => {
  const [assets, setAssets] = useState<any[]>([]);
  const [loadingAssets, setLoadingAssets] = useState(true);
  const [newAsset, setNewAsset] = useState({ name: "", asset_type: "banner", description: "", file_url: "", dimensions: "" });
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const fetchAssets = async () => {
      const { data } = await supabase.from("affiliate_assets" as any).select("*").order("created_at", { ascending: false });
      setAssets((data as any) || []);
      setLoadingAssets(false);
    };
    fetchAssets();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `affiliate-assets/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from("ai-images").upload(path, file, { contentType: file.type });
    if (error) {
      toast.error("Upload failed: " + error.message);
      setUploading(false);
      return;
    }
    const { data: urlData } = supabase.storage.from("ai-images").getPublicUrl(path);
    setNewAsset(prev => ({ ...prev, file_url: urlData.publicUrl }));
    toast.success("File uploaded!");
    setUploading(false);
  };

  const createAsset = async () => {
    if (!newAsset.name) { toast.error("Name is required"); return; }
    const { error } = await supabase.from("affiliate_assets" as any).insert({
      name: newAsset.name,
      asset_type: newAsset.asset_type,
      description: newAsset.description || null,
      file_url: newAsset.file_url || null,
      dimensions: newAsset.dimensions || null,
      is_active: true,
    });
    if (error) { toast.error("Failed to create asset"); return; }
    toast.success("Asset created!");
    setNewAsset({ name: "", asset_type: "banner", description: "", file_url: "", dimensions: "" });
    const { data } = await supabase.from("affiliate_assets" as any).select("*").order("created_at", { ascending: false });
    setAssets((data as any) || []);
  };

  const deleteAsset = async (id: string) => {
    await supabase.from("affiliate_assets" as any).delete().eq("id", id);
    setAssets(prev => prev.filter(a => a.id !== id));
    toast.success("Asset deleted");
  };

  const toggleActive = async (id: string, current: boolean) => {
    await supabase.from("affiliate_assets" as any).update({ is_active: !current }).eq("id", id);
    setAssets(prev => prev.map(a => a.id === id ? { ...a, is_active: !current } : a));
  };

  return (
    <div className="grid md:grid-cols-[1fr_1.5fr] gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2"><Upload className="h-5 w-5" /> Upload Asset</CardTitle>
          <CardDescription>Add banners, graphics, and documents for affiliates to download</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label className="text-xs text-muted-foreground">Name</Label>
            <Input value={newAsset.name} onChange={e => setNewAsset(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Facebook Banner 1200x628" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-muted-foreground">Type</Label>
              <Select value={newAsset.asset_type} onValueChange={v => setNewAsset(p => ({ ...p, asset_type: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="banner">Banner</SelectItem>
                  <SelectItem value="social_graphic">Social Graphic</SelectItem>
                  <SelectItem value="logo">Logo</SelectItem>
                  <SelectItem value="email_template">Email Template</SelectItem>
                  <SelectItem value="document">Document</SelectItem>
                  <SelectItem value="video">Video</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Dimensions</Label>
              <Input value={newAsset.dimensions} onChange={e => setNewAsset(p => ({ ...p, dimensions: e.target.value }))} placeholder="1200x628" />
            </div>
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Description</Label>
            <Textarea value={newAsset.description} onChange={e => setNewAsset(p => ({ ...p, description: e.target.value }))} rows={2} placeholder="Optional description..." />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">File</Label>
            <div className="flex gap-2">
              <Input type="file" accept="image/*,.pdf,.doc,.docx" onChange={handleFileUpload} disabled={uploading} />
              {uploading && <Loader2 className="h-5 w-5 animate-spin mt-2" />}
            </div>
            {newAsset.file_url && (
              <p className="text-xs text-green-600 mt-1 truncate">✓ {newAsset.file_url.split("/").pop()}</p>
            )}
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Or paste URL</Label>
            <Input value={newAsset.file_url} onChange={e => setNewAsset(p => ({ ...p, file_url: e.target.value }))} placeholder="https://..." />
          </div>
          <Button onClick={createAsset} className="w-full"><Plus className="h-4 w-4 mr-2" /> Create Asset</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Asset Library ({assets.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loadingAssets ? (
            <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div>
          ) : assets.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No assets yet. Upload your first one!</p>
          ) : (
            <div className="space-y-3">
              {assets.map(asset => (
                <div key={asset.id} className="flex items-center gap-3 p-3 rounded-lg border border-border">
                  {asset.file_url && (asset.asset_type === "banner" || asset.asset_type === "social_graphic" || asset.asset_type === "logo") ? (
                    <img src={asset.file_url} alt={asset.name} className="w-16 h-12 rounded object-cover border" />
                  ) : (
                    <div className="w-16 h-12 rounded bg-muted flex items-center justify-center"><Image className="h-5 w-5 text-muted-foreground/40" /></div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{asset.name}</p>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-[10px] capitalize">{asset.asset_type?.replace(/_/g, " ")}</Badge>
                      {asset.dimensions && <span className="text-[10px] text-muted-foreground">{asset.dimensions}</span>}
                      <Badge variant={asset.is_active ? "default" : "secondary"} className="text-[10px] cursor-pointer" onClick={() => toggleActive(asset.id, asset.is_active)}>
                        {asset.is_active ? "Active" : "Hidden"}
                      </Badge>
                    </div>
                  </div>
                  <Button size="icon" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => deleteAsset(asset.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default function AdminAffiliates() {
  const { isAdmin, checking } = useRequireAdmin();
  const [affiliates, setAffiliates] = useState<Affiliate[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [commissionRules, setCommissionRules] = useState<CommissionRule[]>([]);
  const [clawbacks, setClawbacks] = useState<Clawback[]>([]);
  const [payoutConfig, setPayoutConfig] = useState<PayoutConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [payoutAmount, setPayoutAmount] = useState<Record<string, string>>({});
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [reviewNotes, setReviewNotes] = useState("");
  const [scores, setScores] = useState({ audience: 0, brand: 0, traffic: 0, promo: 0, compliance: 0 });

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [aRes, appRes, crRes, cbRes, pcRes] = await Promise.all([
      supabase.from("affiliates" as any).select("*").order("created_at", { ascending: false }),
      supabase.from("affiliate_applications" as any).select("*").order("created_at", { ascending: false }),
      supabase.from("affiliate_commission_rules" as any).select("*").order("priority", { ascending: false }),
      supabase.from("affiliate_clawbacks" as any).select("*").order("created_at", { ascending: false }).limit(50),
      supabase.from("affiliate_payout_config" as any).select("*").limit(1).single(),
    ]);
    setAffiliates((aRes.data as any) || []);
    setApplications((appRes.data as any) || []);
    setCommissionRules((crRes.data as any) || []);
    setClawbacks((cbRes.data as any) || []);
    setPayoutConfig((pcRes.data as any) || null);
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  // ── Application Actions ──
  const reviewApplication = (app: Application) => {
    setSelectedApp(app);
    setReviewNotes(app.admin_notes || "");
    setScores({
      audience: app.audience_fit_score || 0,
      brand: app.brand_fit_score || 0,
      traffic: app.traffic_quality_score || 0,
      promo: app.promo_experience_score || 0,
      compliance: app.compliance_risk_score || 0,
    });
  };

  const updateApplicationStatus = async (id: string, status: string) => {
    const totalScore = scores.audience + scores.brand + scores.traffic + scores.promo + scores.compliance;
    await supabase.from("affiliate_applications" as any).update({
      status,
      admin_notes: reviewNotes,
      admin_score: totalScore,
      audience_fit_score: scores.audience,
      brand_fit_score: scores.brand,
      traffic_quality_score: scores.traffic,
      promo_experience_score: scores.promo,
      compliance_risk_score: scores.compliance,
      reviewed_at: new Date().toISOString(),
      ...(status === "approved" ? { approved_at: new Date().toISOString() } : {}),
      ...(status === "rejected" ? { rejected_at: new Date().toISOString(), rejection_reason: reviewNotes } : {}),
    } as any).eq("id", id);

    if (status === "approved" && selectedApp) {
      // Create affiliate record from approved application
      await supabase.from("affiliates" as any).insert({
        first_name: selectedApp.first_name,
        last_name: selectedApp.last_name,
        name: `${selectedApp.first_name} ${selectedApp.last_name}`,
        email: selectedApp.email,
        company_name: selectedApp.business_name,
        website_url: selectedApp.website_url,
        lane: selectedApp.preferred_lane,
        tier: "starter",
        status: "active",
        application_id: id,
        agreed_to_terms: true,
        agreed_to_disclosure: true,
        agreed_to_prohibited_methods: true,
        agreed_to_claims_policy: true,
        terms_agreed_at: new Date().toISOString(),
        admin_score: totalScore,
      } as any);
    }

    toast.success(`Application ${status}`);
    setSelectedApp(null);
    fetchData();
  };

  // ── Commission Rule Actions ──
  const toggleRuleActive = async (id: string, isActive: boolean) => {
    await supabase.from("affiliate_commission_rules" as any).update({ is_active: !isActive } as any).eq("id", id);
    toast.success(isActive ? "Rule deactivated" : "Rule activated");
    fetchData();
  };

  // ── Payout Actions ──
  const createPayout = async (affiliateId: string) => {
    const amount = parseFloat(payoutAmount[affiliateId] || "0");
    if (amount <= 0) { toast.error("Enter a valid amount"); return; }
    const { data, error } = await supabase.functions.invoke("affiliate", {
      body: { action: "create_payout", affiliate_id: affiliateId, amount_cents: Math.round(amount * 100) },
    });
    if (error || data?.error) { toast.error(data?.error || "Payout failed"); }
    else { toast.success(data?.transfer_id ? "Payout sent via Stripe!" : "Payout recorded"); fetchData(); }
  };

  // ── Payout Config Update ──
  const updatePayoutConfig = async (field: string, value: any) => {
    if (!payoutConfig) return;
    await supabase.from("affiliate_payout_config" as any).update({ [field]: value } as any).eq("id", payoutConfig.id);
    setPayoutConfig({ ...payoutConfig, [field]: value });
    toast.success("Payout config updated");
  };

  if (checking || !isAdmin) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  const totalAffiliates = affiliates.length;
  const totalEarned = affiliates.reduce((s, a) => s + (a.total_earned_cents || 0), 0);
  const totalPaid = affiliates.reduce((s, a) => s + (a.total_paid_cents || 0), 0);
  const pendingApps = applications.filter(a => a.status === "submitted" || a.status === "under_review").length;
  const activeAffiliates = affiliates.filter(a => a.status === "active" && !a.is_dormant).length;

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { icon: Users, value: totalAffiliates, label: "Total Partners", color: "text-blue-500" },
          { icon: CheckCircle, value: activeAffiliates, label: "Active", color: "text-green-500" },
          { icon: FileText, value: pendingApps, label: "Pending Apps", color: "text-amber-500" },
          { icon: DollarSign, value: `$${(totalEarned / 100).toFixed(0)}`, label: "Total Commissions", color: "text-primary" },
          { icon: CreditCard, value: `$${(totalPaid / 100).toFixed(0)}`, label: "Total Paid", color: "text-green-600" },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className="pt-5 pb-4 flex items-center gap-3">
              <s.icon className={`h-7 w-7 ${s.color}`} />
              <div>
                <p className="text-xl font-bold">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <Tabs defaultValue="applications">
        <TabsList className="flex-wrap">
          <TabsTrigger value="applications">Applications ({pendingApps})</TabsTrigger>
          <TabsTrigger value="partners">Partners</TabsTrigger>
          <TabsTrigger value="commissions">Commission Rules</TabsTrigger>
          <TabsTrigger value="assets">📦 Marketing Assets</TabsTrigger>
          <TabsTrigger value="clawbacks">Clawbacks ({clawbacks.length})</TabsTrigger>
          <TabsTrigger value="settings">Payout Settings</TabsTrigger>
        </TabsList>

        {/* ── Applications Tab ── */}
        <TabsContent value="applications" className="mt-4">
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Applicant</TableHead>
                  <TableHead>Lane</TableHead>
                  <TableHead>Audience</TableHead>
                  <TableHead>Experience</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Applied</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map(app => {
                  const LaneIcon = LANE_ICONS[app.preferred_lane] || Users;
                  return (
                    <TableRow key={app.id}>
                      <TableCell>
                        <div className="font-medium text-sm">{app.first_name} {app.last_name}</div>
                        <div className="text-xs text-muted-foreground">{app.email}</div>
                        {app.business_name && <div className="text-xs text-muted-foreground">{app.business_name}</div>}
                      </TableCell>
                      <TableCell>
                        <div className={`flex items-center gap-1.5 ${LANE_COLORS[app.preferred_lane] || ""}`}>
                          <LaneIcon className="h-3.5 w-3.5" />
                          <span className="text-xs capitalize">{app.preferred_lane?.replace("_", " ")}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-xs max-w-[150px] truncate">{app.audience_description || "—"}</div>
                        <div className="text-xs text-muted-foreground">{app.estimated_email_list_size || ""}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={app.has_affiliate_experience ? "default" : "outline"} className="text-xs">
                          {app.has_affiliate_experience ? "Experienced" : "New"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm font-mono font-bold">{app.admin_score || "—"}</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={STATUS_VARIANTS[app.status] || "outline"} className="text-xs capitalize">
                          {app.status?.replace("_", " ")}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {new Date(app.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="ghost" onClick={() => reviewApplication(app)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {applications.length === 0 && (
                  <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground py-8">No applications yet</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* ── Partners Tab ── */}
        <TabsContent value="partners" className="mt-4">
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Partner</TableHead>
                  <TableHead>Lane</TableHead>
                  <TableHead>Tier</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead className="text-right">Clicks</TableHead>
                  <TableHead className="text-right">Conversions</TableHead>
                  <TableHead className="text-right">Earned</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Payout</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {affiliates.map(a => {
                  const LaneIcon = LANE_ICONS[a.lane] || Users;
                  return (
                    <TableRow key={a.id} className={a.fraud_flag ? "bg-destructive/5" : a.is_dormant ? "opacity-50" : ""}>
                      <TableCell>
                        <div className="font-medium text-sm">{a.name}</div>
                        <div className="text-xs text-muted-foreground">{a.email}</div>
                        <div className="flex gap-1 mt-1">
                          {a.fraud_flag && <Badge variant="destructive" className="text-[10px] px-1.5">Fraud</Badge>}
                          {a.payout_hold && <Badge variant="outline" className="text-[10px] px-1.5">Hold</Badge>}
                          {a.is_dormant && <Badge variant="secondary" className="text-[10px] px-1.5">Dormant</Badge>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className={`flex items-center gap-1 ${LANE_COLORS[a.lane] || ""}`}>
                          <LaneIcon className="h-3.5 w-3.5" />
                          <span className="text-xs capitalize">{a.lane?.replace("_", " ") || "—"}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs capitalize">{a.tier || "starter"}</Badge>
                      </TableCell>
                      <TableCell><code className="text-xs">{a.affiliate_code}</code></TableCell>
                      <TableCell className="text-right text-sm">{a.total_clicks}</TableCell>
                      <TableCell className="text-right text-sm">{a.total_conversions}</TableCell>
                      <TableCell className="text-right font-medium text-sm">${((a.total_earned_cents || 0) / 100).toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge variant={a.status === "active" ? "default" : "outline"} className="text-xs">{a.status}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Input
                            type="number" placeholder="$" className="w-20 h-7 text-xs"
                            value={payoutAmount[a.id] || ""}
                            onChange={e => setPayoutAmount(p => ({ ...p, [a.id]: e.target.value }))}
                          />
                          <Button size="sm" variant="outline" className="h-7 w-7 p-0" onClick={() => createPayout(a.id)}>
                            <Send className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* ── Commission Rules Tab ── */}
        <TabsContent value="commissions" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Commission Rules</CardTitle>
              <CardDescription>Manage commission structures by offer type, lane, and tier</CardDescription>
            </CardHeader>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Rule Name</TableHead>
                  <TableHead>Offer Type</TableHead>
                  <TableHead>Commission</TableHead>
                  <TableHead>Lane/Tier</TableHead>
                  <TableHead>Cookie</TableHead>
                  <TableHead>Refund Hold</TableHead>
                  <TableHead>Attribution</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {commissionRules.map(r => (
                  <TableRow key={r.id}>
                    <TableCell>
                      <div className="font-medium text-sm">{r.name}</div>
                      {r.description && <div className="text-xs text-muted-foreground max-w-[200px] truncate">{r.description}</div>}
                    </TableCell>
                    <TableCell><Badge variant="outline" className="text-xs">{r.offer_type}</Badge></TableCell>
                    <TableCell>
                      <span className="font-mono font-bold text-sm">
                        {r.commission_type.includes("percentage") || r.commission_type.includes("revenue")
                          ? `${r.commission_value}%`
                          : `$${(r.commission_value / 100).toFixed(0)}`
                        }
                      </span>
                      <div className="text-[10px] text-muted-foreground capitalize">{r.commission_type.replace(/_/g, " ")}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-xs">
                        {r.lane ? <span className="capitalize">{r.lane.replace("_", " ")}</span> : "All"}
                        {r.tier && <span className="text-muted-foreground"> / {r.tier}</span>}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{r.cookie_duration_days}d</TableCell>
                    <TableCell className="text-sm">{r.refund_hold_days}d</TableCell>
                    <TableCell className="text-xs capitalize">{r.attribution?.replace("_", " ")}</TableCell>
                    <TableCell>
                      <Button
                        size="sm" variant="ghost"
                        onClick={() => toggleRuleActive(r.id, r.is_active)}
                        className={r.is_active ? "text-green-600" : "text-muted-foreground"}
                      >
                        {r.is_active ? "Active" : "Inactive"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* ── Clawbacks Tab ── */}
        <TabsContent value="clawbacks" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <RotateCcw className="h-5 w-5" /> Clawbacks & Reversals
              </CardTitle>
            </CardHeader>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Partner</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {clawbacks.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No clawbacks recorded</TableCell></TableRow>
                ) : clawbacks.map(cb => (
                  <TableRow key={cb.id}>
                    <TableCell className="text-sm">{affiliates.find(a => a.id === cb.affiliate_id)?.name || cb.affiliate_id.slice(0, 8)}</TableCell>
                    <TableCell><Badge variant="outline" className="text-xs capitalize">{cb.type}</Badge></TableCell>
                    <TableCell className="text-sm max-w-[200px] truncate">{cb.reason}</TableCell>
                    <TableCell className="text-right font-medium text-destructive">${(cb.amount_cents / 100).toFixed(2)}</TableCell>
                    <TableCell><Badge variant={cb.status === "processed" ? "default" : "outline"} className="text-xs">{cb.status}</Badge></TableCell>
                    <TableCell className="text-xs text-muted-foreground">{new Date(cb.created_at).toLocaleDateString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* ── Payout Settings Tab ── */}
        <TabsContent value="settings" className="mt-4">
          {payoutConfig && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2"><Sliders className="h-5 w-5" /> Payout Rules</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Minimum Payout Threshold</Label>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">$</span>
                      <Input
                        type="number" className="w-32"
                        defaultValue={payoutConfig.min_payout_threshold_cents / 100}
                        onBlur={e => updatePayoutConfig("min_payout_threshold_cents", Math.round(parseFloat(e.target.value) * 100))}
                      />
                    </div>
                  </div>
                  <div>
                    <Label>Default Payout Frequency</Label>
                    <Select value={payoutConfig.default_payout_frequency} onValueChange={v => updatePayoutConfig("default_payout_frequency", v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {["monthly", "twice_monthly", "net_15", "net_30", "net_45", "after_refund_window"].map(f => (
                          <SelectItem key={f} value={f}>{f.replace(/_/g, " ")}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Default Cookie Duration (days)</Label>
                    <Input type="number" className="w-32" defaultValue={payoutConfig.default_cookie_duration_days}
                      onBlur={e => updatePayoutConfig("default_cookie_duration_days", parseInt(e.target.value))} />
                  </div>
                  <div>
                    <Label>Default Refund Hold (days)</Label>
                    <Input type="number" className="w-32" defaultValue={payoutConfig.default_refund_hold_days}
                      onBlur={e => updatePayoutConfig("default_refund_hold_days", parseInt(e.target.value))} />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2"><Shield className="h-5 w-5" /> Protection Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Dormancy Threshold (days)</Label>
                    <Input type="number" className="w-32" defaultValue={payoutConfig.dormancy_threshold_days}
                      onBlur={e => updatePayoutConfig("dormancy_threshold_days", parseInt(e.target.value))} />
                  </div>
                  {[
                    { key: "auto_dormancy_enabled", label: "Auto-mark dormant partners" },
                    { key: "require_payout_approval", label: "Require admin approval for payouts" },
                    { key: "chargeback_clawback_enabled", label: "Auto-clawback on chargebacks" },
                    { key: "fraud_auto_hold_enabled", label: "Auto-hold payouts on fraud flags" },
                  ].map(toggle => (
                    <div key={toggle.key} className="flex items-center justify-between">
                      <Label className="text-sm">{toggle.label}</Label>
                      <Button
                        size="sm" variant={(payoutConfig as any)[toggle.key] ? "default" : "outline"}
                        onClick={() => updatePayoutConfig(toggle.key, !(payoutConfig as any)[toggle.key])}
                      >
                        {(payoutConfig as any)[toggle.key] ? "On" : "Off"}
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        {/* ── Marketing Assets Tab ── */}
        <TabsContent value="assets" className="mt-4">
          <AdminAssetManager />
        </TabsContent>
      </Tabs>

      {/* ── Application Review Dialog ── */}
      <Dialog open={!!selectedApp} onOpenChange={() => setSelectedApp(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          {selectedApp && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  Review: {selectedApp.first_name} {selectedApp.last_name}
                  <Badge variant={STATUS_VARIANTS[selectedApp.status] || "outline"} className="capitalize ml-2">
                    {selectedApp.status?.replace("_", " ")}
                  </Badge>
                </DialogTitle>
                <DialogDescription>
                  {selectedApp.email} • Applied {new Date(selectedApp.created_at).toLocaleDateString()}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 mt-4">
                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><span className="text-muted-foreground">Lane:</span> <span className="capitalize font-medium">{selectedApp.preferred_lane?.replace("_", " ")}</span></div>
                  <div><span className="text-muted-foreground">Business:</span> {selectedApp.business_name || "—"}</div>
                  <div><span className="text-muted-foreground">Website:</span> {selectedApp.website_url || "—"}</div>
                  <div><span className="text-muted-foreground">List Size:</span> {selectedApp.estimated_email_list_size || "—"}</div>
                  <div><span className="text-muted-foreground">Social Reach:</span> {selectedApp.estimated_social_reach || "—"}</div>
                  <div><span className="text-muted-foreground">Experience:</span> {selectedApp.has_affiliate_experience ? "Yes" : "No"}</div>
                </div>

                {selectedApp.audience_description && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Audience</Label>
                    <p className="text-sm bg-muted/50 rounded p-2">{selectedApp.audience_description}</p>
                  </div>
                )}

                {selectedApp.promotion_plan && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Promotion Plan</Label>
                    <p className="text-sm bg-muted/50 rounded p-2">{selectedApp.promotion_plan}</p>
                  </div>
                )}

                {selectedApp.main_channels_used && selectedApp.main_channels_used.length > 0 && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Channels</Label>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedApp.main_channels_used.map(ch => (
                        <Badge key={ch} variant="outline" className="text-xs">{ch}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Scoring */}
                <div className="border-t pt-4">
                  <h4 className="font-bold text-sm mb-3">Partner Scoring</h4>
                  <div className="space-y-3">
                    {[
                      { key: "audience" as const, label: "Audience Fit" },
                      { key: "brand" as const, label: "Brand Fit" },
                      { key: "traffic" as const, label: "Traffic Quality" },
                      { key: "promo" as const, label: "Promo Experience" },
                      { key: "compliance" as const, label: "Compliance Risk (low = good)" },
                    ].map(s => (
                      <div key={s.key} className="flex items-center gap-3">
                        <span className="text-xs w-36 text-muted-foreground">{s.label}</span>
                        <Slider
                          value={[scores[s.key]]}
                          onValueChange={v => setScores(prev => ({ ...prev, [s.key]: v[0] }))}
                          max={10} step={1} className="flex-1"
                        />
                        <span className="text-xs font-mono w-6 text-right">{scores[s.key]}</span>
                      </div>
                    ))}
                    <div className="text-right">
                      <span className="text-sm font-bold">Total: {scores.audience + scores.brand + scores.traffic + scores.promo + scores.compliance}/50</span>
                    </div>
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <Label>Admin Notes</Label>
                  <Textarea value={reviewNotes} onChange={e => setReviewNotes(e.target.value)} rows={3} placeholder="Internal notes about this application..." />
                </div>

                {/* Actions */}
                <div className="flex gap-2 justify-end pt-2 border-t">
                  <Button variant="outline" onClick={() => updateApplicationStatus(selectedApp.id, "waitlisted")}>
                    <Clock className="h-4 w-4 mr-1" /> Waitlist
                  </Button>
                  <Button variant="destructive" onClick={() => updateApplicationStatus(selectedApp.id, "rejected")}>
                    <XCircle className="h-4 w-4 mr-1" /> Reject
                  </Button>
                  <Button onClick={() => updateApplicationStatus(selectedApp.id, "approved")}>
                    <CheckCircle className="h-4 w-4 mr-1" /> Approve
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

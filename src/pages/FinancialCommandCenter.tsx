import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import confetti from "canvas-confetti";
import { toast } from "@/hooks/use-toast";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CreditCard, Shield, FileText, TrendingUp, DollarSign,
  Calculator, BarChart3, Activity, Brain, Lock,
  ChevronRight, Info, ArrowUpRight, Landmark, ShieldCheck,
  Compass, Wallet, LayoutDashboard, LineChart, Volume2,
  CheckCircle2, Save, Loader2, Download, Clock, Link2,
  Building2, Store, Building, Layers, PieChart, FileUp, Trophy,
  ClipboardCheck, CalendarClock, Radar, Search, Sparkles,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Metro2RiskScanner from "@/components/financial/Metro2RiskScanner";
import DisputeManager from "@/components/financial/DisputeManager";
import MedicaidPipeline from "@/components/financial/MedicaidPipeline";
import BusinessCreditBuilder from "@/components/financial/BusinessCreditBuilder";
import FundingSimulator from "@/components/financial/FundingSimulator";
import SurvivalIndex from "@/components/financial/SurvivalIndex";
import DocumentVault from "@/components/financial/DocumentVault";
import AICoach from "@/components/financial/AICoach";
import FinancialAnalytics from "@/components/financial/FinancialAnalytics";
import CreditReportUploader from "@/components/financial/CreditReportUploader";
import CapitalTTSWalkthrough from "@/components/financial/CapitalTTSWalkthrough";
import PlaidCreditConnect from "@/components/financial/PlaidCreditConnect";
import CreditRepairWorkflow from "@/components/financial/CreditRepairWorkflow";
import BusinessCreditBureauOverview from "@/components/financial/BusinessCreditBureauOverview";
import VendorTradelineMarketplace from "@/components/financial/VendorTradelineMarketplace";
import IBanknetIntelligence from "@/components/financial/IBanknetIntelligence";
import CapitalStackPlanner from "@/components/financial/CapitalStackPlanner";
import DSCRCalculator from "@/components/financial/DSCRCalculator";
import BankStatementAnalyzer from "@/components/financial/BankStatementAnalyzer";
import BankabilityScore from "@/components/financial/BankabilityScore";
import LoanReadinessChecklist from "@/components/financial/LoanReadinessChecklist";
import MedicaidPaymentPredictor from "@/components/financial/MedicaidPaymentPredictor";
import FinancialRiskRadar from "@/components/financial/FinancialRiskRadar";

/* ── Getting started steps ── */
const GETTING_STARTED_STEPS = [
  { step: "1", title: "Upload Credit Report", desc: "Start by uploading a fresh credit report from any bureau to establish your baseline.", tab: "credit" },
  { step: "2", title: "Run Metro2 Scan", desc: "Scan for technical reporting violations that give you leverage in disputes.", tab: "credit" },
  { step: "3", title: "Check Funding Score", desc: "See your 0–100 funding readiness score and identify what to improve first.", tab: "cashflow" },
  { step: "4", title: "Set Payroll Runway", desc: "Enter your cash reserves and payroll to monitor your runway in real time.", tab: "cashflow" },
] as const;

/* ── Payroll Runway Calculator ── */
const PAYROLL_LS_KEY = "focusos_payroll_runway";
const FUNDING_LS_KEY = "focusos_funding_readiness";

const PayrollRunway = () => {
  const stored = (() => { try { return JSON.parse(localStorage.getItem(PAYROLL_LS_KEY) || "{}"); } catch { return {}; } })();
  const [cashReserves, setCashReserves] = useState(stored.cashReserves ?? 50000);
  const [biweeklyPayroll, setBiweeklyPayroll] = useState(stored.biweeklyPayroll ?? 12000);
  const [monthlyExpenses, setMonthlyExpenses] = useState(stored.monthlyExpenses ?? 8000);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    localStorage.setItem(PAYROLL_LS_KEY, JSON.stringify({ cashReserves, biweeklyPayroll, monthlyExpenses }));
  }, [cashReserves, biweeklyPayroll, monthlyExpenses]);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("financial_snapshots")
        .select("cash_reserves_cents, biweekly_payroll_cents, monthly_expenses_cents")
        .eq("user_id", user.id)
        .order("snapshot_date", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (data) {
        if (data.cash_reserves_cents) setCashReserves(data.cash_reserves_cents / 100);
        if (data.biweekly_payroll_cents) setBiweeklyPayroll(data.biweekly_payroll_cents / 100);
        if (data.monthly_expenses_cents) setMonthlyExpenses(data.monthly_expenses_cents / 100);
      }
    })();
  }, []);

  const dailyBurn = (biweeklyPayroll / 14) + (monthlyExpenses / 30);
  const runwayDays = dailyBurn > 0 ? Math.round(cashReserves / dailyBurn) : 0;
  const color = runwayDays >= 60 ? "text-emerald-500" : runwayDays >= 30 ? "text-amber-500" : "text-red-500";
  const bgColor = runwayDays >= 60 ? "bg-emerald-500/10" : runwayDays >= 30 ? "bg-amber-500/10" : "bg-red-500/10";
  const label = runwayDays >= 60 ? "Healthy" : runwayDays >= 30 ? "Caution" : "Critical";

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      await supabase.from("financial_snapshots").insert({
        user_id: user.id,
        cash_reserves_cents: Math.round(cashReserves * 100),
        biweekly_payroll_cents: Math.round(biweeklyPayroll * 100),
        monthly_expenses_cents: Math.round(monthlyExpenses * 100),
        payroll_runway_days: runwayDays,
      });
      toast({ title: "Snapshot saved", description: `Payroll runway: ${runwayDays} days` });
    } catch (err: any) {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
    } finally { setSaving(false); }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div><Label className="text-sm text-muted-foreground">Cash Reserves ($)</Label><Input type="number" value={cashReserves} onChange={e => setCashReserves(+e.target.value)} className="mt-1" /></div>
        <div><Label className="text-sm text-muted-foreground">Biweekly Payroll ($)</Label><Input type="number" value={biweeklyPayroll} onChange={e => setBiweeklyPayroll(+e.target.value)} className="mt-1" /></div>
        <div><Label className="text-sm text-muted-foreground">Monthly Operating Expenses ($)</Label><Input type="number" value={monthlyExpenses} onChange={e => setMonthlyExpenses(+e.target.value)} className="mt-1" /></div>
      </div>
      <div className={`rounded-xl p-6 text-center ${bgColor}`}>
        <p className="text-sm font-medium text-muted-foreground mb-1">Payroll Runway</p>
        <p className={`text-5xl font-bold font-display ${color}`}>{runwayDays}</p>
        <p className="text-sm text-muted-foreground mt-1">days of coverage</p>
        <Badge variant="outline" className={`mt-3 ${color} border-current`}>{label}</Badge>
      </div>
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">Daily burn rate: ${dailyBurn.toFixed(2)} / day</p>
        <Button size="sm" variant="outline" onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Save className="h-3 w-3 mr-1" />}Save Snapshot
        </Button>
      </div>
    </div>
  );
};

/* ── Agency Funding Readiness Score ── */
const FundingReadiness = () => {
  const stored = (() => { try { return JSON.parse(localStorage.getItem(FUNDING_LS_KEY) || "{}"); } catch { return {}; } })();
  const [paymentHistory, setPaymentHistory] = useState(stored.paymentHistory ?? [75]);
  const [utilization, setUtilization] = useState(stored.utilization ?? [40]);
  const [negativeAccounts, setNegativeAccounts] = useState(stored.negativeAccounts ?? [2]);
  const [creditAge, setCreditAge] = useState(stored.creditAge ?? [5]);
  const [businessCredit, setBusinessCredit] = useState(stored.businessCredit ?? [30]);
  const [dti, setDti] = useState(stored.dti ?? [35]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    localStorage.setItem(FUNDING_LS_KEY, JSON.stringify({ paymentHistory, utilization, negativeAccounts, creditAge, businessCredit, dti }));
  }, [paymentHistory, utilization, negativeAccounts, creditAge, businessCredit, dti]);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: reports } = await supabase.from("credit_reports").select("score, tradelines, negative_items").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle();
      if (reports) {
        if (reports.tradelines && Array.isArray(reports.tradelines)) {
          const tls = reports.tradelines as any[];
          let totalBal = 0, totalLimit = 0;
          for (const tl of tls) { const bal = Number(tl.balance || tl.current_balance || 0); const lim = Number(tl.credit_limit || tl.high_credit || 0); if (lim > 0) { totalBal += bal; totalLimit += lim; } }
          if (totalLimit > 0) setUtilization([Math.round((totalBal / totalLimit) * 100)]);
        }
        if (reports.negative_items && Array.isArray(reports.negative_items)) setNegativeAccounts([Math.min(reports.negative_items.length, 10)]);
      }
      const { data: snap } = await supabase.from("financial_snapshots").select("business_credit_score, credit_utilization_pct").eq("user_id", user.id).order("snapshot_date", { ascending: false }).limit(1).maybeSingle();
      if (snap) {
        if (snap.business_credit_score) setBusinessCredit([snap.business_credit_score]);
        if (snap.credit_utilization_pct) setUtilization([snap.credit_utilization_pct]);
      }
    })();
  }, []);

  const score = Math.round(paymentHistory[0] * 0.30 + (100 - utilization[0]) * 0.20 + Math.max(0, 100 - negativeAccounts[0] * 15) * 0.15 + Math.min(creditAge[0] * 10, 100) * 0.10 + businessCredit[0] * 0.15 + (100 - dti[0]) * 0.10);
  const scoreColor = score >= 75 ? "text-emerald-500" : score >= 50 ? "text-amber-500" : "text-red-500";
  const recommendations: string[] = [];
  if (utilization[0] > 30) recommendations.push("Reduce credit utilization below 30%");
  if (negativeAccounts[0] > 0) recommendations.push("Correct reporting errors on negative accounts");
  if (businessCredit[0] < 50) recommendations.push("Add vendor tradelines to build business credit");
  if (dti[0] > 40) recommendations.push("Separate personal and business credit to lower DTI");

  const sliders = [
    { label: "Payment History Score", value: paymentHistory, set: setPaymentHistory, max: 100 },
    { label: "Credit Utilization %", value: utilization, set: setUtilization, max: 100 },
    { label: "Negative Accounts", value: negativeAccounts, set: setNegativeAccounts, max: 10 },
    { label: "Credit Age (years)", value: creditAge, set: setCreditAge, max: 20 },
    { label: "Business Credit Score", value: businessCredit, set: setBusinessCredit, max: 100 },
    { label: "Debt-to-Income %", value: dti, set: setDti, max: 100 },
  ];

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      await supabase.from("financial_snapshots").insert({ user_id: user.id, funding_readiness_score: score, credit_utilization_pct: utilization[0], business_credit_score: businessCredit[0] });
      toast({ title: "Snapshot saved", description: `Funding readiness: ${score}/100` });
    } catch (err: any) { toast({ title: "Save failed", description: err.message, variant: "destructive" }); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {sliders.map(s => (
          <div key={s.label} className="space-y-2">
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">{s.label}</span><span className="font-medium">{s.value[0]}</span></div>
            <Slider value={s.value} onValueChange={s.set} max={s.max} step={1} />
          </div>
        ))}
      </div>
      <div className="rounded-xl bg-card border p-6 text-center">
        <p className="text-sm font-medium text-muted-foreground mb-1">Agency Funding Readiness Score</p>
        <p className={`text-6xl font-bold font-display ${scoreColor}`}>{score}</p>
        <p className="text-sm text-muted-foreground mt-1">out of 100</p>
        <Progress value={score} className="mt-4 h-3" />
      </div>
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          {recommendations.map((rec, i) => (
            <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground"><ArrowUpRight className="h-4 w-4 mt-0.5 text-primary shrink-0" /><span>{rec}</span></div>
          ))}
        </div>
        <Button size="sm" variant="outline" onClick={handleSave} disabled={saving} className="shrink-0 self-start">
          {saving ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Save className="h-3 w-3 mr-1" />}Save Snapshot
        </Button>
      </div>
    </div>
  );
};

/* ── Category definitions ── */
const categories = [
  {
    id: "credit",
    number: "1",
    title: "Know Your Credit",
    subtitle: "Upload reports, find errors, dispute inaccuracies",
    color: "text-cyan-400",
    bgColor: "bg-cyan-400/10",
    borderColor: "border-cyan-400/30",
    modules: [
      { id: "credit-overview", title: "Credit Overview", desc: "Import & analyze credit reports from all three bureaus", icon: CreditCard, color: "text-cyan-400" },
      { id: "metro2", title: "Metro2 Scanner", desc: "Detect Metro2 reporting inconsistencies & errors", icon: Shield, color: "text-rose-400" },
      { id: "disputes", title: "Dispute Manager", desc: "Generate eOSCAR-compatible dispute packages", icon: FileText, color: "text-violet-400" },
    ],
  },
  {
    id: "business",
    number: "2",
    title: "Build Business Credit",
    subtitle: "Establish tradelines, monitor bureaus, plan your funding path",
    color: "text-emerald-400",
    bgColor: "bg-emerald-400/10",
    borderColor: "border-emerald-400/30",
    modules: [
      { id: "credit-builder", title: "Business Credit Roadmap", desc: "Step-by-step guide to establish and grow business credit", icon: Landmark, color: "text-teal-400" },
      { id: "bureau-scores", title: "PAYDEX & Bureau Scores", desc: "Track PAYDEX, Experian Intelliscore & Equifax Business scores", icon: Building2, color: "text-blue-400" },
      { id: "vendor-tradelines", title: "Vendor Tradeline Marketplace", desc: "Curated vendors that report to business credit bureaus", icon: Store, color: "text-pink-400" },
      { id: "banking-intel", title: "Banking Intelligence", desc: "Research banks by size, location & SBA lending activity", icon: Building, color: "text-slate-400" },
      { id: "capital-stack", title: "Capital Stack Planner", desc: "Visual funding sequence from vendor credit to SBA loans", icon: Layers, color: "text-orange-400" },
    ],
  },
  {
    id: "cashflow",
    number: "3",
    title: "Master Cash Flow",
    subtitle: "Track payroll, Medicaid pipeline, bank health & debt coverage",
    color: "text-amber-400",
    bgColor: "bg-amber-400/10",
    borderColor: "border-amber-400/30",
    modules: [
      { id: "payroll", title: "Payroll Runway", desc: "Days of payroll coverage remaining", icon: Calculator, color: "text-sky-400" },
      { id: "medicaid", title: "Medicaid Pipeline", desc: "Track claims & receivable pipeline", icon: DollarSign, color: "text-amber-400" },
      { id: "medicaid-predictor", title: "Payment Predictor", desc: "Estimate Medicaid payment timing", icon: CalendarClock, color: "text-amber-500" },
      { id: "funding-readiness", title: "Funding Readiness", desc: "0-100 funding readiness score", icon: TrendingUp, color: "text-emerald-400" },
      { id: "dscr", title: "DSCR Calculator", desc: "Debt Service Coverage Ratio analysis", icon: PieChart, color: "text-indigo-400" },
      { id: "bank-analyzer", title: "Bank Health Analyzer", desc: "Analyze statements for Bank Health Score", icon: FileUp, color: "text-cyan-500" },
    ],
  },
  {
    id: "growth",
    number: "4",
    title: "Grow & Get Funded",
    subtitle: "Evaluate bankability, simulate scenarios, prepare loan packages",
    color: "text-violet-400",
    bgColor: "bg-violet-400/10",
    borderColor: "border-violet-400/30",
    modules: [
      { id: "bankability", title: "Bankability Score", desc: "0-100 lender attractiveness evaluation", icon: Trophy, color: "text-amber-400" },
      { id: "survival", title: "Survival Index", desc: "Predictive agency health score", icon: Activity, color: "text-red-400" },
      { id: "risk-radar", title: "Risk Radar", desc: "Monitor emerging financial risks", icon: Radar, color: "text-rose-500" },
      { id: "simulator", title: "Funding Simulator", desc: "Simulate factoring, loans & more", icon: BarChart3, color: "text-purple-400" },
      { id: "loan-checklist", title: "Loan Readiness", desc: "Track lender-required documents", icon: ClipboardCheck, color: "text-green-400" },
    ],
  },
];

const alwaysAvailableTools = [
  { id: "analytics", title: "Analytics", icon: LineChart, color: "text-primary" },
  { id: "ai-coach", title: "AI Coach", icon: Brain, color: "text-primary" },
  { id: "compliance-ai", title: "Compliance AI", icon: ShieldCheck, color: "text-emerald-500" },
  { id: "vault", title: "Doc Vault", icon: Lock, color: "text-slate-400" },
  { id: "tts-guide", title: "TTS Guide", icon: Volume2, color: "text-orange-400" },
];

/* ── Time-ago helper ── */
const timeAgo = (dateStr: string | null) => {
  if (!dateStr) return null;
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "yesterday";
  return `${days}d ago`;
};

interface KpiSnapshot {
  payroll_runway_days: number | null;
  funding_readiness_score: number | null;
  survival_index_score: number | null;
  snapshot_date: string;
  created_at: string;
}

/* ── Section Module Card ── */
const ModuleCard = ({ mod, onClick }: { mod: typeof categories[0]["modules"][0]; onClick: () => void }) => (
  <button onClick={onClick} className="text-left w-full p-4 rounded-xl border bg-card hover:border-primary/40 hover:shadow-md transition-all group">
    <div className="flex items-center gap-3">
      <div className="rounded-lg p-2 bg-muted shrink-0">
        <mod.icon className={`h-5 w-5 ${mod.color}`} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold truncate">{mod.title}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{mod.desc}</p>
      </div>
      <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
    </div>
  </button>
);

const FinancialCommandCenter = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Set<string>>(() => {
    try { const s = JSON.parse(localStorage.getItem("focusos_getting_started") || "[]"); return new Set(s); } catch { return new Set(); }
  });
  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [kpi, setKpi] = useState<KpiSnapshot | null>(null);
  const [openDisputes, setOpenDisputes] = useState<number>(0);
  const [lastSnapshotTime, setLastSnapshotTime] = useState<string | null>(null);
  const [pendingDisputes, setPendingDisputes] = useState<import("@/components/financial/DisputeManager").DisputePrefill[]>([]);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => { setUser(session?.user ?? null); setAuthLoading(false); });
    supabase.auth.getSession().then(({ data: { session } }) => { setUser(session?.user ?? null); setAuthLoading(false); });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [snapRes, disputeRes] = await Promise.all([
        supabase.from("financial_snapshots").select("payroll_runway_days, funding_readiness_score, survival_index_score, snapshot_date, created_at").eq("user_id", user.id).order("snapshot_date", { ascending: false }).limit(1).maybeSingle(),
        supabase.from("credit_disputes").select("id", { count: "exact", head: true }).eq("user_id", user.id).in("status", ["draft", "submitted", "under_review"]),
      ]);
      if (snapRes.data) { setKpi(snapRes.data as KpiSnapshot); setLastSnapshotTime(snapRes.data.created_at); }
      if (disputeRes.count !== null) setOpenDisputes(disputeRes.count);
    })();
  }, [user]);

  const [celebrated, setCelebrated] = useState(() => completedSteps.size >= GETTING_STARTED_STEPS.length);

  useEffect(() => {
    if (activeTab !== "overview") {
      const stepToComplete = GETTING_STARTED_STEPS.find(s => s.tab === activeTab);
      if (stepToComplete) {
        setCompletedSteps(prev => { const next = new Set([...prev, stepToComplete.step]); localStorage.setItem("focusos_getting_started", JSON.stringify([...next])); return next; });
      }
    }
  }, [activeTab]);

  useEffect(() => {
    if (completedSteps.size === GETTING_STARTED_STEPS.length && !celebrated) {
      setCelebrated(true);
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
      toast({ title: "🎉 All steps completed!", description: "You're all set up — explore every module at your own pace." });
    }
  }, [completedSteps, celebrated]);

  const progressPercent = (completedSteps.size / GETTING_STARTED_STEPS.length) * 100;

  const handleExportPDF = useCallback(() => {
    const runway = kpi?.payroll_runway_days ?? "—";
    const funding = kpi?.funding_readiness_score ?? "—";
    const survival = kpi?.survival_index_score ?? "—";
    const date = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>FocusOS Capital Report</title>
<style>body{font-family:system-ui,sans-serif;max-width:700px;margin:40px auto;color:#1a1a2e;padding:0 24px}h1{font-size:22px;border-bottom:3px solid #c8a97e;padding-bottom:8px;margin-bottom:4px}.date{color:#666;font-size:13px;margin-bottom:32px}.grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:24px 0}.kpi{background:#f8f6f3;border-radius:12px;padding:20px;text-align:center}.kpi .value{font-size:36px;font-weight:800;color:#c8a97e}.kpi .label{font-size:12px;color:#666;margin-top:4px}.note{background:#fffbe6;border:1px solid #f0d060;border-radius:8px;padding:12px 16px;font-size:12px;color:#7a6520;margin-top:32px}</style></head><body>
<h1>FocusOS Capital — Financial Health Report</h1><div class="date">Generated ${date}</div>
<div class="grid"><div class="kpi"><div class="value">${runway}</div><div class="label">Payroll Runway (days)</div></div><div class="kpi"><div class="value">${funding}</div><div class="label">Funding Readiness</div></div><div class="kpi"><div class="value">${survival}</div><div class="label">Survival Index</div></div><div class="kpi"><div class="value">${openDisputes}</div><div class="label">Open Disputes</div></div></div>
<div class="note"><strong>Compliance Notice:</strong> This report is for educational and planning purposes only.</div></body></html>`;
    const win = window.open("", "_blank");
    if (win) { win.document.write(html); win.document.close(); setTimeout(() => win.print(), 400); }
  }, [kpi, openDisputes]);

  /* Navigate to a module within a category */
  const openModule = (categoryId: string, moduleId: string) => {
    setActiveTab(categoryId);
    setActiveModule(moduleId);
  };

  /* Reset module when switching tabs */
  useEffect(() => { setActiveModule(null); }, [activeTab]);

  /* Render module content by ID */
  const renderModule = (moduleId: string) => {
    switch (moduleId) {
      case "credit-overview":
        return (
          <div className="space-y-6">
            <Card><CardHeader><CardTitle className="flex items-center gap-2"><CreditCard className="h-5 w-5 text-cyan-400" />Credit Overview</CardTitle><CardDescription>Upload and analyze your credit reports from all three major bureaus</CardDescription></CardHeader><CardContent><CreditReportUploader /></CardContent></Card>
            <Card><CardHeader><CardTitle className="flex items-center gap-2"><Link2 className="h-5 w-5 text-primary" />Auto-Import via Plaid</CardTitle><CardDescription>Connect your credit accounts to automatically pull balances and payment data</CardDescription></CardHeader><CardContent><PlaidCreditConnect /></CardContent></Card>
            <Card><CardHeader><CardTitle className="flex items-center gap-2"><Compass className="h-5 w-5 text-primary" />Credit Repair Workflow</CardTitle><CardDescription>Step-by-step pathway from pulling reports through monitoring results</CardDescription></CardHeader><CardContent><CreditRepairWorkflow onNavigateTab={(tab) => openModule("credit", tab === "metro2" ? "metro2" : tab === "disputes" ? "disputes" : "credit-overview")} /></CardContent></Card>
          </div>
        );
      case "metro2":
        return <Card><CardHeader><CardTitle className="flex items-center gap-2"><Shield className="h-5 w-5 text-rose-400" />Metro2 Risk Scanner</CardTitle><CardDescription>AI-powered analysis against Metro2 reporting standards</CardDescription></CardHeader><CardContent><Metro2RiskScanner onCreateDispute={(requests) => { const prefills = requests.map(r => ({ accountName: r.accountName, bureau: r.bureau.charAt(0).toUpperCase() + r.bureau.slice(1), reason: r.issue + ": " + r.recommendedAction, notes: `Metro2 Principle: ${r.metro2Principle}\nSeverity: ${r.severity}` })); setPendingDisputes(prefills); openModule("credit", "disputes"); }} /></CardContent></Card>;
      case "disputes":
        return <Card><CardHeader><CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5 text-violet-400" />Dispute Manager</CardTitle><CardDescription>Prepare and track structured disputes compatible with the credit bureau investigation process</CardDescription></CardHeader><CardContent><DisputeManager pendingDisputes={pendingDisputes} onDisputesProcessed={() => setPendingDisputes([])} /></CardContent></Card>;
      case "credit-builder":
        return <Card><CardHeader><CardTitle className="flex items-center gap-2"><Landmark className="h-5 w-5 text-teal-400" />Business Credit Roadmap</CardTitle><CardDescription>Step-by-step guide to establish and strengthen your business credit</CardDescription></CardHeader><CardContent><BusinessCreditBuilder /></CardContent></Card>;
      case "bureau-scores":
        return <Card><CardHeader><CardTitle className="flex items-center gap-2"><Building2 className="h-5 w-5 text-blue-400" />PAYDEX & Bureau Scores</CardTitle><CardDescription>Monitor PAYDEX, Intelliscore, and Equifax Business scores</CardDescription></CardHeader><CardContent><BusinessCreditBureauOverview /></CardContent></Card>;
      case "vendor-tradelines":
        return <Card><CardHeader><CardTitle className="flex items-center gap-2"><Store className="h-5 w-5 text-pink-400" />Vendor Tradeline Marketplace</CardTitle><CardDescription>Curated vendors that report payment data to business credit bureaus</CardDescription></CardHeader><CardContent><VendorTradelineMarketplace /></CardContent></Card>;
      case "banking-intel":
        return <Card><CardHeader><CardTitle className="flex items-center gap-2"><Building className="h-5 w-5 text-slate-400" />Banking Intelligence</CardTitle><CardDescription>Search commercial lenders by location, asset size, and lending activity</CardDescription></CardHeader><CardContent><IBanknetIntelligence /></CardContent></Card>;
      case "capital-stack":
        return <Card><CardHeader><CardTitle className="flex items-center gap-2"><Layers className="h-5 w-5 text-orange-400" />Capital Stack Planner</CardTitle><CardDescription>Visual roadmap from vendor credit to SBA loans</CardDescription></CardHeader><CardContent><CapitalStackPlanner /></CardContent></Card>;
      case "payroll":
        return <Card><CardHeader><CardTitle className="flex items-center gap-2"><Calculator className="h-5 w-5 text-sky-400" />Payroll Runway Calculator</CardTitle><CardDescription>Calculate days of payroll coverage remaining</CardDescription></CardHeader><CardContent><PayrollRunway /></CardContent></Card>;
      case "medicaid":
        return <MedicaidPipeline />;
      case "medicaid-predictor":
        return <Card><CardHeader><CardTitle className="flex items-center gap-2"><CalendarClock className="h-5 w-5 text-amber-500" />Medicaid Payment Predictor</CardTitle><CardDescription>Estimate payment dates based on historical patterns</CardDescription></CardHeader><CardContent><MedicaidPaymentPredictor /></CardContent></Card>;
      case "funding-readiness":
        return <Card><CardHeader><CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5 text-emerald-400" />Funding Readiness Score</CardTitle><CardDescription>Adjust inputs to see your readiness score and recommendations</CardDescription></CardHeader><CardContent><FundingReadiness /></CardContent></Card>;
      case "dscr":
        return <Card><CardHeader><CardTitle className="flex items-center gap-2"><PieChart className="h-5 w-5 text-indigo-400" />DSCR Calculator</CardTitle><CardDescription>Debt Service Coverage Ratio for lending qualification</CardDescription></CardHeader><CardContent><DSCRCalculator /></CardContent></Card>;
      case "bank-analyzer":
        return <Card><CardHeader><CardTitle className="flex items-center gap-2"><FileUp className="h-5 w-5 text-cyan-500" />Bank Health Analyzer</CardTitle><CardDescription>Analyze daily balances, deposits, NSFs, and revenue stability</CardDescription></CardHeader><CardContent><BankStatementAnalyzer /></CardContent></Card>;
      case "bankability":
        return <Card><CardHeader><CardTitle className="flex items-center gap-2"><Trophy className="h-5 w-5 text-amber-400" />Bankability Score</CardTitle><CardDescription>Composite score evaluating lender attractiveness across 8 factors</CardDescription></CardHeader><CardContent><BankabilityScore /></CardContent></Card>;
      case "survival":
        return <Card><CardHeader><CardTitle className="flex items-center gap-2"><Activity className="h-5 w-5 text-red-400" />DODD Agency Survival Index</CardTitle><CardDescription>Predictive health score evaluating operational sustainability</CardDescription></CardHeader><CardContent><SurvivalIndex /></CardContent></Card>;
      case "risk-radar":
        return <Card><CardHeader><CardTitle className="flex items-center gap-2"><Radar className="h-5 w-5 text-rose-500" />Financial Risk Radar</CardTitle><CardDescription>Real-time alerts for payroll, receivable, and revenue risks</CardDescription></CardHeader><CardContent><FinancialRiskRadar /></CardContent></Card>;
      case "simulator":
        return <Card><CardHeader><CardTitle className="flex items-center gap-2"><BarChart3 className="h-5 w-5 text-purple-400" />Funding Scenario Simulator</CardTitle><CardDescription>Model financing options and their impact on cash flow</CardDescription></CardHeader><CardContent><FundingSimulator /></CardContent></Card>;
      case "loan-checklist":
        return <Card><CardHeader><CardTitle className="flex items-center gap-2"><ClipboardCheck className="h-5 w-5 text-green-400" />Loan Readiness Checklist</CardTitle><CardDescription>Track all documents lenders typically request</CardDescription></CardHeader><CardContent><LoanReadinessChecklist /></CardContent></Card>;
      case "analytics":
        return <Card><CardHeader><CardTitle className="flex items-center gap-2"><LineChart className="h-5 w-5 text-primary" />Financial Health Analytics</CardTitle><CardDescription>Track financial metrics over time with trend analysis</CardDescription></CardHeader><CardContent><FinancialAnalytics /></CardContent></Card>;
      case "ai-coach":
        return <Card><CardHeader><CardTitle className="flex items-center gap-2"><Brain className="h-5 w-5 text-primary" />AI Financial Readiness Coach</CardTitle><CardDescription>AI-powered assistant for credit education & capital planning</CardDescription></CardHeader><CardContent><AICoach mode="financial" /></CardContent></Card>;
      case "compliance-ai":
        return <Card><CardHeader><CardTitle className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-emerald-500" />AI Compliance Officer</CardTitle><CardDescription>DODD audit risk prediction and compliance readiness analysis</CardDescription></CardHeader><CardContent><AICoach mode="compliance" /></CardContent></Card>;
      case "vault":
        return <Card><CardHeader><CardTitle className="flex items-center gap-2"><Lock className="h-5 w-5 text-slate-400" />Secure Document Vault</CardTitle><CardDescription>Encrypted storage for financial & compliance documents</CardDescription></CardHeader><CardContent><DocumentVault /></CardContent></Card>;
      case "tts-guide":
        return <CapitalTTSWalkthrough />;
      default:
        return null;
    }
  };

  return (
    <>
      <Helmet>
        <title>FocusOS Capital — Credit Intelligence & Financial Command Center | CoachLyman</title>
        <meta name="description" content="FocusOS Capital — credit intelligence, payroll runway, funding readiness, Medicaid receivable tracking, and AI-powered financial coaching for DODD agency owners." />
      </Helmet>

      <Header />

      <main className="min-h-screen bg-background">
        {authLoading ? (
          <div className="flex items-center justify-center py-32">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : !user ? (
          <div className="container mx-auto px-4 py-20 max-w-lg text-center">
            <div className="rounded-2xl border bg-card p-10 shadow-lg space-y-5">
              <Lock className="h-12 w-12 mx-auto text-primary" />
              <h2 className="text-2xl font-display font-bold">Sign in to access FocusOS Capital</h2>
              <p className="text-muted-foreground text-sm">Your financial command center requires an account to securely store credit reports, documents, and analytics.</p>
              <Link to="/login"><Button size="lg" className="w-full mt-2">Sign In / Create Account</Button></Link>
            </div>
          </div>
        ) : (
          <>
            {/* Compact Hero Bar */}
            <section className="relative overflow-hidden py-6 md:py-8" style={{ background: "var(--gradient-hero)" }}>
              <div className="container mx-auto px-4 relative z-10">
                <div className="flex items-center justify-between">
                  <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
                    <h1 className="text-xl md:text-2xl font-display font-bold text-white">FocusOS Capital</h1>
                    <p className="text-white/50 text-xs md:text-sm mt-0.5">Credit Intelligence & Financial Command Center</p>
                  </motion.div>
                  <TooltipProvider delayDuration={200}>
                    <div className="flex items-center gap-1">
                      <Tooltip><TooltipTrigger asChild><Link to="/focusos-app"><Button variant="ghost" size="icon" className="h-8 w-8 text-white/50 hover:text-white hover:bg-white/10 rounded-full"><Compass className="w-4 h-4" /></Button></Link></TooltipTrigger><TooltipContent side="bottom"><p>FocusOS App</p></TooltipContent></Tooltip>
                      <Tooltip><TooltipTrigger asChild><Link to="/prism-budget"><Button variant="ghost" size="icon" className="h-8 w-8 text-white/50 hover:text-white hover:bg-white/10 rounded-full"><Wallet className="w-4 h-4" /></Button></Link></TooltipTrigger><TooltipContent side="bottom"><p>Prism Budget</p></TooltipContent></Tooltip>
                    </div>
                  </TooltipProvider>
                </div>
              </div>
            </section>

            {/* Category Tab Bar */}
            <div className="container mx-auto px-4 -mt-4 relative z-20">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <div className="bg-card border rounded-xl shadow-sm p-1.5 flex flex-wrap gap-1">
                  {/* Dashboard tab */}
                  <button
                    onClick={() => setActiveTab("overview")}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === "overview" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    <span className="hidden sm:inline">Dashboard</span>
                  </button>

                  {/* Category tabs */}
                  {categories.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setActiveTab(cat.id)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === cat.id ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                    >
                      <span className={`flex items-center justify-center h-5 w-5 rounded-full text-[10px] font-bold shrink-0 ${activeTab === cat.id ? "bg-primary-foreground text-primary" : `${cat.bgColor} ${cat.color}`}`}>
                        {cat.number}
                      </span>
                      <span className="hidden md:inline truncate">{cat.title}</span>
                    </button>
                  ))}

                  {/* Separator */}
                  <div className="w-px bg-border mx-1 self-stretch" />

                  {/* Always available tools */}
                  <TooltipProvider delayDuration={100}>
                    {alwaysAvailableTools.map(tool => (
                      <Tooltip key={tool.id}>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => { setActiveTab("tool"); setActiveModule(tool.id); }}
                            className={`flex items-center gap-1.5 px-2 py-2 rounded-lg text-sm transition-all ${activeTab === "tool" && activeModule === tool.id ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                          >
                            <tool.icon className={`h-4 w-4 ${activeTab === "tool" && activeModule === tool.id ? "" : tool.color}`} />
                            <span className="hidden xl:inline text-xs">{tool.title}</span>
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="bottom"><p>{tool.title}</p></TooltipContent>
                      </Tooltip>
                    ))}
                  </TooltipProvider>
                </div>

                {/* Content area */}
                <div className="mt-6 pb-8">
                  {/* Dashboard Overview — Guided Journey */}
                  {activeTab === "overview" && (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-0">
                      {/* KPI Summary Cards */}
                      {kpi && (
                        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4 mb-6">
                          {[
                            { label: "Payroll Runway", value: kpi.payroll_runway_days, suffix: " days", color: (kpi.payroll_runway_days ?? 0) >= 60 ? "text-emerald-500" : (kpi.payroll_runway_days ?? 0) >= 30 ? "text-amber-500" : "text-destructive", icon: Calculator },
                            { label: "Funding Score", value: kpi.funding_readiness_score, suffix: "/100", color: (kpi.funding_readiness_score ?? 0) >= 75 ? "text-emerald-500" : (kpi.funding_readiness_score ?? 0) >= 50 ? "text-amber-500" : "text-destructive", icon: TrendingUp },
                            { label: "Survival Index", value: kpi.survival_index_score, suffix: "/100", color: (kpi.survival_index_score ?? 0) >= 75 ? "text-emerald-500" : (kpi.survival_index_score ?? 0) >= 50 ? "text-amber-500" : "text-destructive", icon: Activity },
                            { label: "Open Disputes", value: openDisputes, suffix: "", color: openDisputes === 0 ? "text-emerald-500" : "text-amber-500", icon: FileText },
                          ].map(k => (
                            <Card key={k.label} className="overflow-hidden">
                              <CardContent className="p-4 flex items-center gap-3">
                                <div className="rounded-lg p-2 bg-muted"><k.icon className={`h-5 w-5 ${k.color}`} /></div>
                                <div>
                                  <p className={`text-2xl font-bold font-display ${k.color}`}>{k.value !== null && k.value !== undefined ? `${k.value}${k.suffix}` : "—"}</p>
                                  <p className="text-xs text-muted-foreground">{k.label}</p>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      )}

                      {/* Export + Last Updated */}
                      <div className="flex items-center justify-between mb-8">
                        {lastSnapshotTime && <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Clock className="h-3 w-3" />Last snapshot: {timeAgo(lastSnapshotTime)}</div>}
                        <Button variant="outline" size="sm" onClick={handleExportPDF} className="ml-auto gap-1.5"><Download className="h-3.5 w-3.5" />Export PDF Report</Button>
                      </div>

                      {/* ═══ START HERE Hero Card ═══ */}
                      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
                        <Card className="border-primary/30 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent shadow-lg mb-0 overflow-hidden relative">
                          <div className="absolute top-0 right-0 w-40 h-40 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                          <CardContent className="p-6 md:p-8 relative">
                            <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-6">
                              <div className="flex items-center justify-center h-14 w-14 rounded-2xl bg-primary text-primary-foreground shadow-md shrink-0">
                                <Sparkles className="h-7 w-7" />
                              </div>
                              <div className="flex-1">
                                <h2 className="text-xl md:text-2xl font-display font-bold">Start Here</h2>
                                <p className="text-sm text-muted-foreground mt-1 max-w-lg">
                                  Build your financial foundation in 4 steps — from understanding your credit to getting funded. Follow the path below.
                                </p>
                              </div>
                              <Button onClick={() => setActiveTab("credit")} size="lg" className="gap-2 shrink-0 shadow-md">
                                Begin Step 1 <ChevronRight className="h-4 w-4" />
                              </Button>
                            </div>
                            {/* Progress dots */}
                            <div className="flex items-center gap-2 mt-5 pt-4 border-t border-primary/10">
                              {categories.map((cat, i) => (
                                <button key={cat.id} onClick={() => setActiveTab(cat.id)} className="flex items-center gap-2 group relative">
                                  <span className={`flex items-center justify-center h-7 w-7 rounded-full text-xs font-bold transition-all ${cat.bgColor} ${cat.color} group-hover:scale-110 peer`}>
                                    {cat.number}
                                  </span>
                                  {/* Tooltip for mobile (visible on tap/hover when label is hidden) */}
                                  <span className="sm:hidden absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap bg-popover text-popover-foreground text-[10px] font-medium px-2 py-1 rounded-md shadow-lg border border-border opacity-0 group-hover:opacity-100 group-focus:opacity-100 group-active:opacity-100 transition-opacity pointer-events-none z-20">
                                    {cat.title}
                                  </span>
                                  <span className="text-xs text-muted-foreground hidden sm:inline group-hover:text-foreground transition-colors">{cat.title}</span>
                                  {i < categories.length - 1 && <div className="w-6 md:w-10 h-px bg-border mx-1" />}
                                </button>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>

                      {/* ═══ JOURNEY STEPS with connecting line ═══ */}
                      <div className="relative">
                        {/* Vertical connecting line */}
                        <div className="absolute left-6 top-0 bottom-0 w-px bg-gradient-to-b from-cyan-400/40 via-amber-400/40 to-violet-400/40 hidden md:block" />

                        {/* Step 1: Know Your Credit — Full card */}
                        <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }} className="relative pl-0 md:pl-16 py-6">
                          <div className="absolute left-3.5 top-8 h-10 w-10 rounded-xl bg-cyan-400/15 border-2 border-cyan-400/40 flex items-center justify-center text-cyan-400 font-bold text-lg z-10 hidden md:flex">1</div>
                          <Card className="border-cyan-400/20 hover:border-cyan-400/40 hover:shadow-lg transition-all cursor-pointer group" onClick={() => setActiveTab("credit")}>
                            <CardHeader className="pb-3">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <span className="flex md:hidden items-center justify-center h-8 w-8 rounded-lg bg-cyan-400/15 text-cyan-400 font-bold text-sm">1</span>
                                  <div>
                                    <CardTitle className="text-lg font-display">Know Your Credit</CardTitle>
                                    <CardDescription className="text-xs mt-0.5">Upload reports, find errors, dispute inaccuracies</CardDescription>
                                  </div>
                                </div>
                                <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                              </div>
                            </CardHeader>
                            <CardContent className="pt-0">
                              <div className="grid gap-2 sm:grid-cols-3">
                                {categories[0].modules.map(mod => (
                                  <div key={mod.id} className="flex items-center gap-2.5 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors" onClick={(e) => { e.stopPropagation(); openModule("credit", mod.id); }}>
                                    <mod.icon className={`h-4 w-4 ${mod.color} shrink-0`} />
                                    <div>
                                      <p className="text-xs font-medium">{mod.title}</p>
                                      <p className="text-[10px] text-muted-foreground">{mod.desc}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </CardContent>
                          </Card>
                        </motion.div>

                        {/* Step 2: Build Business Credit — Full card */}
                        <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }} className="relative pl-0 md:pl-16 py-6">
                          <div className="absolute left-3.5 top-8 h-10 w-10 rounded-xl bg-emerald-400/15 border-2 border-emerald-400/40 flex items-center justify-center text-emerald-400 font-bold text-lg z-10 hidden md:flex">2</div>
                          <Card className="border-emerald-400/20 hover:border-emerald-400/40 hover:shadow-lg transition-all cursor-pointer group" onClick={() => setActiveTab("business")}>
                            <CardHeader className="pb-3">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <span className="flex md:hidden items-center justify-center h-8 w-8 rounded-lg bg-emerald-400/15 text-emerald-400 font-bold text-sm">2</span>
                                  <div>
                                    <CardTitle className="text-lg font-display">Build Business Credit</CardTitle>
                                    <CardDescription className="text-xs mt-0.5">Establish tradelines, monitor bureaus, plan your funding path</CardDescription>
                                  </div>
                                </div>
                                <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                              </div>
                            </CardHeader>
                            <CardContent className="pt-0">
                              <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
                                {categories[1].modules.map(mod => (
                                  <div key={mod.id} className="flex items-center gap-2.5 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors" onClick={(e) => { e.stopPropagation(); openModule("business", mod.id); }}>
                                    <mod.icon className={`h-4 w-4 ${mod.color} shrink-0`} />
                                    <div>
                                      <p className="text-xs font-medium">{mod.title}</p>
                                      <p className="text-[10px] text-muted-foreground hidden lg:block">{mod.desc}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </CardContent>
                          </Card>
                        </motion.div>

                        {/* Steps 3 & 4: Compact side-by-side */}
                        <div className="relative pl-0 md:pl-16 py-6">
                          <div className="grid gap-5 sm:grid-cols-2">
                            {/* Step 3: Master Cash Flow — Compact */}
                            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="relative">
                              <div className="absolute -left-[3.25rem] top-4 h-10 w-10 rounded-xl bg-amber-400/15 border-2 border-amber-400/40 flex items-center justify-center text-amber-400 font-bold text-lg z-10 hidden md:flex">3</div>
                              <Card className="border-amber-400/20 hover:border-amber-400/40 hover:shadow-lg transition-all cursor-pointer group h-full" onClick={() => setActiveTab("cashflow")}>
                                <CardHeader className="pb-2">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                      <span className="flex md:hidden items-center justify-center h-7 w-7 rounded-lg bg-amber-400/15 text-amber-400 font-bold text-xs">3</span>
                                      <CardTitle className="text-base font-display">Master Cash Flow</CardTitle>
                                    </div>
                                    <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-all" />
                                  </div>
                                  <CardDescription className="text-[11px]">Track payroll, Medicaid pipeline, bank health & debt coverage</CardDescription>
                                </CardHeader>
                                <CardContent className="pt-0">
                                  <div className="flex flex-wrap gap-x-4 gap-y-2">
                                    {categories[2].modules.map(mod => (
                                      <span
                                        key={mod.id}
                                        className={`text-xs font-medium cursor-pointer hover:underline ${mod.color} flex items-center gap-1`}
                                        onClick={(e) => { e.stopPropagation(); openModule("cashflow", mod.id); }}
                                      >
                                        <mod.icon className={`h-3 w-3 ${mod.color}`} />
                                        {mod.title}
                                      </span>
                                    ))}
                                  </div>
                                </CardContent>
                              </Card>
                            </motion.div>

                            {/* Step 4: Grow & Get Funded — Compact */}
                            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="relative">
                              <Card className="border-violet-400/20 hover:border-violet-400/40 hover:shadow-lg transition-all cursor-pointer group h-full" onClick={() => setActiveTab("growth")}>
                                <CardHeader className="pb-2">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                      <span className="flex items-center justify-center h-7 w-7 rounded-lg bg-violet-400/15 text-violet-400 font-bold text-xs">4</span>
                                      <CardTitle className="text-base font-display">Grow & Get Funded</CardTitle>
                                    </div>
                                    <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-all" />
                                  </div>
                                  <CardDescription className="text-[11px]">Evaluate bankability, simulate scenarios, prepare loan packages</CardDescription>
                                </CardHeader>
                                <CardContent className="pt-0">
                                  <div className="flex flex-wrap gap-x-4 gap-y-2">
                                    {categories[3].modules.map(mod => (
                                      <span
                                        key={mod.id}
                                        className={`text-xs font-medium cursor-pointer hover:underline ${mod.color} flex items-center gap-1`}
                                        onClick={(e) => { e.stopPropagation(); openModule("growth", mod.id); }}
                                      >
                                        <mod.icon className={`h-3 w-3 ${mod.color}`} />
                                        {mod.title}
                                      </span>
                                    ))}
                                  </div>
                                </CardContent>
                              </Card>
                            </motion.div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Category pages */}
                  {categories.map(cat => (
                    activeTab === cat.id && (
                      <motion.div key={cat.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                        {/* Category header */}
                        <div className="flex items-center gap-3">
                          <button onClick={() => setActiveTab("overview")} className="text-muted-foreground hover:text-foreground transition-colors">
                            <LayoutDashboard className="h-4 w-4" />
                          </button>
                          <ChevronRight className="h-3 w-3 text-muted-foreground" />
                          <div className="flex items-center gap-2">
                            <span className={`flex items-center justify-center h-7 w-7 rounded-lg text-sm font-bold ${cat.bgColor} ${cat.color}`}>{cat.number}</span>
                            <div>
                              <h2 className="text-lg font-display font-bold">{cat.title}</h2>
                              <p className="text-xs text-muted-foreground">{cat.subtitle}</p>
                            </div>
                          </div>
                        </div>

                        {/* Module content or module list */}
                        {activeModule ? (
                          <div>
                            <button onClick={() => setActiveModule(null)} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
                              <ChevronRight className="h-3 w-3 rotate-180" />
                              Back to {cat.title}
                            </button>
                            {renderModule(activeModule)}
                          </div>
                        ) : (
                          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {cat.modules.map(mod => (
                              <ModuleCard key={mod.id} mod={mod} onClick={() => setActiveModule(mod.id)} />
                            ))}
                          </div>
                        )}
                      </motion.div>
                    )
                  ))}

                  {/* Always available tool content */}
                  {activeTab === "tool" && activeModule && (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                      <button onClick={() => setActiveTab("overview")} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
                        <ChevronRight className="h-3 w-3 rotate-180" />
                        Back to Dashboard
                      </button>
                      {renderModule(activeModule)}
                    </motion.div>
                  )}
                </div>
              </Tabs>
            </div>

            {/* Compliance Notice */}
            <div className="container mx-auto px-4 py-12">
              <Alert className="border-amber-400/50 bg-amber-50 dark:bg-amber-950/40 dark:border-amber-600/40">
                <Info className="h-4 w-4 text-amber-700 dark:text-amber-400" />
                <AlertDescription className="text-sm text-amber-900 dark:text-amber-200">
                  <strong>Compliance Notice:</strong> This system provides financial education, credit analysis, and operational planning tools. It does not provide credit repair services or guarantee removal of credit report items.
                </AlertDescription>
              </Alert>
            </div>
          </>
        )}
      </main>

      <Footer />
    </>
  );
};

export default FinancialCommandCenter;

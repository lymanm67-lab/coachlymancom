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
  CheckCircle2, Circle, Save, Loader2, Download, Clock, Link2,
  Building2, Store, Building, Layers, PieChart, FileUp, Trophy,
  ClipboardCheck, CalendarClock, Radar,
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

// Getting started steps configuration
const GETTING_STARTED_STEPS = [
  { step: "1", title: "Upload Credit Report", desc: "Start by uploading a fresh credit report from any bureau to establish your baseline.", tab: "credit" },
  { step: "2", title: "Run Metro2 Scan", desc: "Scan for technical reporting violations that give you leverage in disputes.", tab: "metro2" },
  { step: "3", title: "Check Funding Score", desc: "See your 0–100 funding readiness score and identify what to improve first.", tab: "funding" },
  { step: "4", title: "Set Payroll Runway", desc: "Enter your cash reserves and payroll to monitor your runway in real time.", tab: "payroll" },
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
  const [loaded, setLoaded] = useState(false);

  // Persist to localStorage on change
  useEffect(() => {
    localStorage.setItem(PAYROLL_LS_KEY, JSON.stringify({ cashReserves, biweeklyPayroll, monthlyExpenses }));
  }, [cashReserves, biweeklyPayroll, monthlyExpenses]);

  // Load latest snapshot values on mount (overrides localStorage if snapshot exists)
  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("financial_snapshots")
        .select("cash_reserves_cents, biweekly_payroll_cents, monthly_expenses_cents, payroll_runway_days")
        .eq("user_id", user.id)
        .order("snapshot_date", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (data) {
        if (data.cash_reserves_cents) setCashReserves(data.cash_reserves_cents / 100);
        if (data.biweekly_payroll_cents) setBiweeklyPayroll(data.biweekly_payroll_cents / 100);
        if (data.monthly_expenses_cents) setMonthlyExpenses(data.monthly_expenses_cents / 100);
      }
      setLoaded(true);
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
      const { error } = await supabase.from("financial_snapshots").insert({
        user_id: user.id,
        cash_reserves_cents: Math.round(cashReserves * 100),
        biweekly_payroll_cents: Math.round(biweeklyPayroll * 100),
        monthly_expenses_cents: Math.round(monthlyExpenses * 100),
        payroll_runway_days: runwayDays,
      });
      if (error) throw error;
      toast({ title: "Snapshot saved", description: `Payroll runway: ${runwayDays} days` });
    } catch (err: any) {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <Label className="text-sm text-muted-foreground">Cash Reserves ($)</Label>
          <Input type="number" value={cashReserves} onChange={e => setCashReserves(+e.target.value)} className="mt-1" />
        </div>
        <div>
          <Label className="text-sm text-muted-foreground">Biweekly Payroll ($)</Label>
          <Input type="number" value={biweeklyPayroll} onChange={e => setBiweeklyPayroll(+e.target.value)} className="mt-1" />
        </div>
        <div>
          <Label className="text-sm text-muted-foreground">Monthly Operating Expenses ($)</Label>
          <Input type="number" value={monthlyExpenses} onChange={e => setMonthlyExpenses(+e.target.value)} className="mt-1" />
        </div>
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
          {saving ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Save className="h-3 w-3 mr-1" />}
          Save Snapshot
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

  // Persist to localStorage on change
  useEffect(() => {
    localStorage.setItem(FUNDING_LS_KEY, JSON.stringify({ paymentHistory, utilization, negativeAccounts, creditAge, businessCredit, dti }));
  }, [paymentHistory, utilization, negativeAccounts, creditAge, businessCredit, dti]);

  // Try to load actual credit data on mount (overrides localStorage if data exists)
  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Pull latest credit report data
      const { data: reports } = await supabase
        .from("credit_reports")
        .select("score, tradelines, negative_items")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (reports) {
        // Estimate utilization from tradelines
        if (reports.tradelines && Array.isArray(reports.tradelines)) {
          const tls = reports.tradelines as any[];
          let totalBal = 0, totalLimit = 0;
          for (const tl of tls) {
            const bal = Number(tl.balance || tl.current_balance || 0);
            const lim = Number(tl.credit_limit || tl.high_credit || 0);
            if (lim > 0) { totalBal += bal; totalLimit += lim; }
          }
          if (totalLimit > 0) setUtilization([Math.round((totalBal / totalLimit) * 100)]);
        }
        if (reports.negative_items && Array.isArray(reports.negative_items)) {
          setNegativeAccounts([Math.min(reports.negative_items.length, 10)]);
        }
      }

      // Pull latest snapshot for business credit score
      const { data: snap } = await supabase
        .from("financial_snapshots")
        .select("business_credit_score, credit_utilization_pct")
        .eq("user_id", user.id)
        .order("snapshot_date", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (snap) {
        if (snap.business_credit_score) setBusinessCredit([snap.business_credit_score]);
        if (snap.credit_utilization_pct) setUtilization([snap.credit_utilization_pct]);
      }
    })();
  }, []);

  const score = Math.round(
    paymentHistory[0] * 0.30 +
    (100 - utilization[0]) * 0.20 +
    Math.max(0, 100 - negativeAccounts[0] * 15) * 0.15 +
    Math.min(creditAge[0] * 10, 100) * 0.10 +
    businessCredit[0] * 0.15 +
    (100 - dti[0]) * 0.10
  );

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
      const { error } = await supabase.from("financial_snapshots").insert({
        user_id: user.id,
        funding_readiness_score: score,
        credit_utilization_pct: utilization[0],
        business_credit_score: businessCredit[0],
      });
      if (error) throw error;
      toast({ title: "Snapshot saved", description: `Funding readiness: ${score}/100` });
    } catch (err: any) {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {sliders.map(s => (
          <div key={s.label} className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{s.label}</span>
              <span className="font-medium">{s.value[0]}</span>
            </div>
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
          {recommendations.length > 0 && (
            <div className="space-y-1">
              {recommendations.map((rec, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <ArrowUpRight className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <Button size="sm" variant="outline" onClick={handleSave} disabled={saving} className="shrink-0 self-start">
          {saving ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Save className="h-3 w-3 mr-1" />}
          Save Snapshot
        </Button>
      </div>
    </div>
  );
};

/* ── Credit Overview now uses real uploader ── */
const CreditOverview = () => <CreditReportUploader />;

/* ── All tabs for icon nav ── */
const allTabs = [
  { id: "overview", title: "Dashboard", icon: LayoutDashboard, color: "text-foreground" },
  { id: "analytics", title: "Analytics", icon: LineChart, color: "text-primary" },
  { id: "credit", title: "Credit Overview", icon: CreditCard, color: "text-cyan-400" },
  { id: "metro2", title: "Metro2 Scanner", icon: Shield, color: "text-rose-400" },
  { id: "disputes", title: "Dispute Manager", icon: FileText, color: "text-violet-400" },
  { id: "funding", title: "Funding Score", icon: TrendingUp, color: "text-emerald-400" },
  { id: "medicaid", title: "Medicaid Pipeline", icon: DollarSign, color: "text-amber-400" },
  { id: "medicaid-predictor", title: "Payment Predictor", icon: CalendarClock, color: "text-amber-500" },
  { id: "payroll", title: "Payroll Runway", icon: Calculator, color: "text-sky-400" },
  { id: "dscr", title: "DSCR Calculator", icon: PieChart, color: "text-indigo-400" },
  { id: "business-credit", title: "Credit Builder", icon: Landmark, color: "text-teal-400" },
  { id: "bureau-overview", title: "Bureau Overview", icon: Building2, color: "text-blue-400" },
  { id: "vendor-tradelines", title: "Vendor Tradelines", icon: Store, color: "text-pink-400" },
  { id: "ibanknet", title: "Banking Intel", icon: Building, color: "text-slate-400" },
  { id: "capital-stack", title: "Capital Stack", icon: Layers, color: "text-orange-400" },
  { id: "bank-analyzer", title: "Bank Analyzer", icon: FileUp, color: "text-cyan-500" },
  { id: "bankability", title: "Bankability Score", icon: Trophy, color: "text-amber-400" },
  { id: "loan-checklist", title: "Loan Checklist", icon: ClipboardCheck, color: "text-green-400" },
  { id: "simulator", title: "Funding Simulator", icon: BarChart3, color: "text-purple-400" },
  { id: "survival", title: "Survival Index", icon: Activity, color: "text-red-400" },
  { id: "risk-radar", title: "Risk Radar", icon: Radar, color: "text-rose-500" },
  { id: "vault", title: "Document Vault", icon: Lock, color: "text-slate-400" },
  { id: "ai-coach", title: "AI Financial Coach", icon: Brain, color: "text-primary" },
  { id: "compliance-ai", title: "AI Compliance", icon: ShieldCheck, color: "text-emerald-500" },
  { id: "tts-guide", title: "TTS Walkthrough", icon: Volume2, color: "text-orange-400" },
];

/* ── Module Cards for Dashboard Overview ── */
const modules = [
  { id: "credit", title: "Credit Overview", desc: "Upload & analyze credit reports from all three bureaus", icon: CreditCard, color: "text-cyan-400", ready: true },
  { id: "metro2", title: "Metro2 Risk Scanner", desc: "AI-powered compliance analysis against Metro2 standards", icon: Shield, color: "text-rose-400", ready: true },
  { id: "disputes", title: "Dispute Manager", desc: "eOSCAR-compatible dispute preparation engine", icon: FileText, color: "text-violet-400", ready: true },
  { id: "bureau-overview", title: "Business Credit Bureau Overview", desc: "PAYDEX, Intelliscore, and Equifax Business scores in one view", icon: Building2, color: "text-blue-400", ready: true },
  { id: "vendor-tradelines", title: "Vendor Tradeline Marketplace", desc: "Curated vendors that report to business credit bureaus", icon: Store, color: "text-pink-400", ready: true },
  { id: "ibanknet", title: "iBanknet Banking Intelligence", desc: "Search banks by size, location, and commercial lending activity", icon: Building, color: "text-slate-400", ready: true },
  { id: "capital-stack", title: "Capital Stack Planner", desc: "Visual roadmap from vendor credit to SBA loans", icon: Layers, color: "text-orange-400", ready: true },
  { id: "funding", title: "Funding Readiness Score", desc: "Proprietary 0-100 agency funding readiness assessment", icon: TrendingUp, color: "text-emerald-400", ready: true },
  { id: "bankability", title: "Business Bankability Score", desc: "Composite lender-attractiveness score (0-100)", icon: Trophy, color: "text-amber-400", ready: true },
  { id: "dscr", title: "DSCR Calculator", desc: "Debt Service Coverage Ratio for lending qualification", icon: PieChart, color: "text-indigo-400", ready: true },
  { id: "bank-analyzer", title: "Bank Statement Analyzer", desc: "Analyze daily balances, deposits, NSFs, and revenue stability", icon: FileUp, color: "text-cyan-500", ready: true },
  { id: "loan-checklist", title: "Loan Readiness Checklist", desc: "Track all documents lenders require for applications", icon: ClipboardCheck, color: "text-green-400", ready: true },
  { id: "medicaid", title: "Medicaid Receivable Pipeline", desc: "Track claims submitted, pending, approved & denied", icon: DollarSign, color: "text-amber-400", ready: true },
  { id: "medicaid-predictor", title: "Medicaid Payment Predictor", desc: "Estimate payment dates based on historical patterns", icon: CalendarClock, color: "text-amber-500", ready: true },
  { id: "payroll", title: "Payroll Runway", desc: "Calculate days of payroll coverage remaining", icon: Calculator, color: "text-sky-400", ready: true },
  { id: "business-credit", title: "Business Credit Builder", desc: "Step-by-step roadmap to establish strong business credit", icon: Landmark, color: "text-teal-400", ready: true },
  { id: "simulator", title: "Funding Scenario Simulator", desc: "Model factoring, bridge loans & working capital options", icon: BarChart3, color: "text-purple-400", ready: true },
  { id: "survival", title: "DODD Agency Survival Index", desc: "Predictive health score for agency sustainability", icon: Activity, color: "text-red-400", ready: true },
  { id: "risk-radar", title: "Financial Risk Radar", desc: "Real-time alerts for payroll, receivable, and revenue risks", icon: Radar, color: "text-rose-500", ready: true },
  { id: "vault", title: "Secure Document Vault", desc: "Encrypted storage for financial & compliance documents", icon: Lock, color: "text-slate-400", ready: true },
  { id: "ai-coach", title: "AI Financial Readiness Coach", desc: "AI assistant for credit education & capital planning", icon: Brain, color: "text-primary", ready: true },
  { id: "compliance-ai", title: "AI Compliance Officer", desc: "Predict DODD audit risk before a review happens", icon: ShieldCheck, color: "text-emerald-500", ready: true },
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

/* ── KPI snapshot type ── */
interface KpiSnapshot {
  payroll_runway_days: number | null;
  funding_readiness_score: number | null;
  survival_index_score: number | null;
  snapshot_date: string;
  created_at: string;
}

const FinancialCommandCenter = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [completedSteps, setCompletedSteps] = useState<Set<string>>(() => {
    try { const s = JSON.parse(localStorage.getItem("focusos_getting_started") || "[]"); return new Set(s); } catch { return new Set(); }
  });
  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [kpi, setKpi] = useState<KpiSnapshot | null>(null);
  const [openDisputes, setOpenDisputes] = useState<number>(0);
  const [lastSnapshotTime, setLastSnapshotTime] = useState<string | null>(null);
  const [pendingDisputes, setPendingDisputes] = useState<import("@/components/financial/DisputeManager").DisputePrefill[]>([]);

  // Auth listener
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });
    return () => subscription.unsubscribe();
  }, []);

  // Fetch KPI data
  useEffect(() => {
    if (!user) return;
    (async () => {
      const [snapRes, disputeRes] = await Promise.all([
        supabase
          .from("financial_snapshots")
          .select("payroll_runway_days, funding_readiness_score, survival_index_score, snapshot_date, created_at")
          .eq("user_id", user.id)
          .order("snapshot_date", { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from("credit_disputes")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id)
          .in("status", ["draft", "submitted", "under_review"]),
      ]);
      if (snapRes.data) {
        setKpi(snapRes.data as KpiSnapshot);
        setLastSnapshotTime(snapRes.data.created_at);
      }
      if (disputeRes.count !== null) setOpenDisputes(disputeRes.count);
    })();
  }, [user]);

  const [celebrated, setCelebrated] = useState(() => completedSteps.size >= GETTING_STARTED_STEPS.length);

  // Track visited tabs for Getting Started progress
  useEffect(() => {
    if (activeTab !== "overview") {
      const stepToComplete = GETTING_STARTED_STEPS.find(s => s.tab === activeTab);
      if (stepToComplete) {
        setCompletedSteps(prev => {
          const next = new Set([...prev, stepToComplete.step]);
          localStorage.setItem("focusos_getting_started", JSON.stringify([...next]));
          return next;
        });
      }
    }
  }, [activeTab]);

  // Confetti when all steps completed
  useEffect(() => {
    if (completedSteps.size === GETTING_STARTED_STEPS.length && !celebrated) {
      setCelebrated(true);
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
      toast({ title: "🎉 All steps completed!", description: "You're all set up — explore every module at your own pace." });
    }
  }, [completedSteps, celebrated]);

  const progressPercent = (completedSteps.size / GETTING_STARTED_STEPS.length) * 100;

  // PDF Export
  const handleExportPDF = useCallback(() => {
    const runway = kpi?.payroll_runway_days ?? "—";
    const funding = kpi?.funding_readiness_score ?? "—";
    const survival = kpi?.survival_index_score ?? "—";
    const date = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>FocusOS Capital Report</title>
<style>
  body{font-family:system-ui,sans-serif;max-width:700px;margin:40px auto;color:#1a1a2e;padding:0 24px}
  h1{font-size:22px;border-bottom:3px solid #c8a97e;padding-bottom:8px;margin-bottom:4px}
  .date{color:#666;font-size:13px;margin-bottom:32px}
  .grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:24px 0}
  .kpi{background:#f8f6f3;border-radius:12px;padding:20px;text-align:center}
  .kpi .value{font-size:36px;font-weight:800;color:#c8a97e}
  .kpi .label{font-size:12px;color:#666;margin-top:4px}
  .section{margin-top:28px}
  .section h2{font-size:16px;margin-bottom:8px;color:#333}
  .note{background:#fffbe6;border:1px solid #f0d060;border-radius:8px;padding:12px 16px;font-size:12px;color:#7a6520;margin-top:32px}
</style></head><body>
<h1>FocusOS Capital — Financial Health Report</h1>
<div class="date">Generated ${date}</div>
<div class="grid">
  <div class="kpi"><div class="value">${runway}</div><div class="label">Payroll Runway (days)</div></div>
  <div class="kpi"><div class="value">${funding}</div><div class="label">Funding Readiness</div></div>
  <div class="kpi"><div class="value">${survival}</div><div class="label">Survival Index</div></div>
  <div class="kpi"><div class="value">${openDisputes}</div><div class="label">Open Disputes</div></div>
</div>
<div class="section"><h2>Summary</h2><p style="font-size:14px;color:#444;line-height:1.6">
This report summarizes your latest financial health metrics from FocusOS Capital. Use these scores to track progress, prepare for funding conversations, and identify areas requiring attention. Save snapshots regularly to build trend data in the Analytics module.
</p></div>
<div class="note"><strong>Compliance Notice:</strong> This report is for educational and planning purposes only. It does not constitute credit repair services or guarantee removal of credit report items.</div>
</body></html>`;

    const win = window.open("", "_blank");
    if (win) {
      win.document.write(html);
      win.document.close();
      setTimeout(() => win.print(), 400);
    }
  }, [kpi, openDisputes]);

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
              <p className="text-muted-foreground text-sm">
                Your financial command center requires an account to securely store credit reports, documents, and analytics.
              </p>
              <Link to="/login">
                <Button size="lg" className="w-full mt-2">Sign In / Create Account</Button>
              </Link>
            </div>
          </div>
        ) : (
          <>
        {/* Compact Hero Bar */}
        <section className="relative overflow-hidden py-6 md:py-8" style={{ background: "var(--gradient-hero)" }}>
          <div className="container mx-auto px-4 relative z-10">
            <div className="flex items-center justify-between">
              <motion.div
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4 }}
              >
                <h1 className="text-xl md:text-2xl font-display font-bold text-white">
                  FocusOS Capital
                </h1>
                <p className="text-white/50 text-xs md:text-sm mt-0.5">
                  Credit Intelligence & Financial Command Center
                </p>
              </motion.div>
              <TooltipProvider delayDuration={200}>
                <div className="flex items-center gap-1">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Link to="/focusos-app">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-white/50 hover:text-white hover:bg-white/10 rounded-full">
                          <Compass className="w-4 h-4" />
                        </Button>
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent side="bottom"><p>FocusOS App</p></TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Link to="/prism-budget">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-white/50 hover:text-white hover:bg-white/10 rounded-full">
                          <Wallet className="w-4 h-4" />
                        </Button>
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent side="bottom"><p>Prism Budget</p></TooltipContent>
                  </Tooltip>
                </div>
              </TooltipProvider>
            </div>
          </div>
        </section>

        {/* Icon Tab Bar */}
        <div className="container mx-auto px-4 -mt-4 relative z-20">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TooltipProvider delayDuration={100}>
              <TabsList className="bg-card border shadow-sm h-auto p-1 gap-0.5 flex flex-wrap justify-start w-full">
                {allTabs.map(tab => (
                  <Tooltip key={tab.id}>
                    <TooltipTrigger asChild>
                      <TabsTrigger value={tab.id} className="px-2 py-1.5 gap-1.5 text-xs data-[state=active]:shadow-sm">
                        <tab.icon className={`w-3.5 h-3.5 shrink-0 ${tab.color}`} />
                        <span className="hidden xl:inline truncate">{tab.title.split(" ")[0]}</span>
                      </TabsTrigger>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="xl:hidden"><p>{tab.title}</p></TooltipContent>
                  </Tooltip>
                ))}
              </TabsList>
            </TooltipProvider>

            {/* Dashboard Overview */}
            <TabsContent value="overview" className="mt-6 space-y-6">

              {/* KPI Summary Cards */}
              {kpi && (
                <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
                  {[
                    { label: "Payroll Runway", value: kpi.payroll_runway_days, suffix: " days", color: (kpi.payroll_runway_days ?? 0) >= 60 ? "text-emerald-500" : (kpi.payroll_runway_days ?? 0) >= 30 ? "text-amber-500" : "text-destructive", icon: Calculator },
                    { label: "Funding Score", value: kpi.funding_readiness_score, suffix: "/100", color: (kpi.funding_readiness_score ?? 0) >= 75 ? "text-emerald-500" : (kpi.funding_readiness_score ?? 0) >= 50 ? "text-amber-500" : "text-destructive", icon: TrendingUp },
                    { label: "Survival Index", value: kpi.survival_index_score, suffix: "/100", color: (kpi.survival_index_score ?? 0) >= 75 ? "text-emerald-500" : (kpi.survival_index_score ?? 0) >= 50 ? "text-amber-500" : "text-destructive", icon: Activity },
                    { label: "Open Disputes", value: openDisputes, suffix: "", color: openDisputes === 0 ? "text-emerald-500" : "text-amber-500", icon: FileText },
                  ].map((kpiItem) => (
                    <Card key={kpiItem.label} className="overflow-hidden">
                      <CardContent className="p-4 flex items-center gap-3">
                        <div className={`rounded-lg p-2 bg-muted`}>
                          <kpiItem.icon className={`h-5 w-5 ${kpiItem.color}`} />
                        </div>
                        <div>
                          <p className={`text-2xl font-bold font-display ${kpiItem.color}`}>
                            {kpiItem.value !== null && kpiItem.value !== undefined ? `${kpiItem.value}${kpiItem.suffix}` : "—"}
                          </p>
                          <p className="text-xs text-muted-foreground">{kpiItem.label}</p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {/* Export + Last Updated Row */}
              <div className="flex items-center justify-between">
                {lastSnapshotTime && (
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    Last snapshot: {timeAgo(lastSnapshotTime)}
                  </div>
                )}
                <Button variant="outline" size="sm" onClick={handleExportPDF} className="ml-auto gap-1.5">
                  <Download className="h-3.5 w-3.5" />
                  Export PDF Report
                </Button>
              </div>

              {/* Getting Started Card */}
              <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Info className="h-5 w-5 text-primary" />
                    <CardTitle className="text-lg">Getting Started with FocusOS Capital</CardTitle>
                  </div>
                  <CardDescription>
                    Follow these steps to get the most out of your financial command center
                    {completedSteps.size > 0 && (
                      <span className="ml-2 text-xs">
                        ({completedSteps.size} of {GETTING_STARTED_STEPS.length} completed)
                      </span>
                    )}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {/* Progress Bar */}
                  <div className="mb-5">
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium text-primary">{Math.round(progressPercent)}%</span>
                    </div>
                    <Progress value={progressPercent} className="h-2" />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {GETTING_STARTED_STEPS.map((item) => {
                      const isCompleted = completedSteps.has(item.step);
                      return (
                        <button
                          key={item.step}
                          onClick={() => setActiveTab(item.tab)}
                          className={`text-left p-3 rounded-lg border bg-card hover:border-primary/30 hover:shadow-sm transition-all group ${
                            isCompleted ? "border-primary/30 bg-primary/5" : ""
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-1.5">
                            <span className={`flex items-center justify-center h-6 w-6 rounded-full text-xs font-bold shrink-0 ${
                              isCompleted 
                                ? "bg-emerald-500 text-white" 
                                : "bg-primary text-primary-foreground"
                            }`}>
                              {isCompleted ? (
                                <CheckCircle2 className="h-4 w-4" />
                              ) : (
                                item.step
                              )}
                            </span>
                            <span className={`text-sm font-medium ${isCompleted ? "text-emerald-700 dark:text-emerald-400" : ""}`}>
                              {item.title}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                          <span className="text-xs text-primary font-medium mt-2 inline-flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                            {isCompleted ? "Review" : "Go"} <ChevronRight className="h-3 w-3" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Module Cards */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {modules.map((mod, i) => (
                  <motion.div
                    key={mod.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <Card
                      className={`group cursor-pointer transition-all hover:shadow-md hover:border-primary/30 ${mod.ready ? "" : "opacity-70"}`}
                      onClick={() => mod.ready && setActiveTab(mod.id)}
                    >
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <mod.icon className={`h-6 w-6 ${mod.color}`} />
                          <div className="flex items-center gap-2">
                            {lastSnapshotTime && ["funding", "payroll", "survival"].includes(mod.id) && (
                              <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                                <Clock className="h-2.5 w-2.5" />
                                {timeAgo(lastSnapshotTime)}
                              </span>
                            )}
                            {mod.ready ? (
                              <Badge variant="outline" className="text-xs text-emerald-600 border-emerald-300">Active</Badge>
                            ) : (
                              <Badge variant="outline" className="text-xs text-muted-foreground">Coming Soon</Badge>
                            )}
                          </div>
                        </div>
                        <CardTitle className="text-base mt-2">{mod.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <CardDescription className="text-xs">{mod.desc}</CardDescription>
                        {mod.ready && (
                          <div className="flex items-center gap-1 text-xs text-primary mt-3 font-medium group-hover:gap-2 transition-all">
                            Open <ChevronRight className="h-3 w-3" />
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </TabsContent>

            {/* Analytics */}
            <TabsContent value="analytics" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-primary" />
                    Financial Health Analytics
                  </CardTitle>
                  <CardDescription>Track your financial metrics over time with historical snapshots and trend analysis</CardDescription>
                </CardHeader>
                <CardContent>
                  <FinancialAnalytics />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="credit" className="mt-6 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-cyan-400" />
                    Credit Overview
                  </CardTitle>
                  <CardDescription>Upload and analyze your credit reports from all three major bureaus</CardDescription>
                </CardHeader>
                <CardContent>
                  <CreditOverview />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Link2 className="h-5 w-5 text-primary" />
                    Auto-Import via Plaid
                  </CardTitle>
                  <CardDescription>Connect your credit accounts to automatically pull balances, utilization, and payment data</CardDescription>
                </CardHeader>
                <CardContent>
                  <PlaidCreditConnect />
                </CardContent>
              </Card>
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Compass className="h-5 w-5 text-primary" />
                    Credit Repair Workflow
                  </CardTitle>
                  <CardDescription>Follow this step-by-step pathway to repair and rebuild your credit — from pulling reports through monitoring results</CardDescription>
                </CardHeader>
                <CardContent>
                  <CreditRepairWorkflow onNavigateTab={setActiveTab} />
                </CardContent>
              </Card>
            </TabsContent>

            {/* Funding Readiness */}
            <TabsContent value="funding" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-emerald-400" />
                    Agency Funding Readiness Score
                  </CardTitle>
                  <CardDescription>Adjust your financial inputs to see your readiness score and improvement recommendations</CardDescription>
                </CardHeader>
                <CardContent>
                  <FundingReadiness />
                </CardContent>
              </Card>
            </TabsContent>

            {/* Payroll Runway */}
            <TabsContent value="payroll" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calculator className="h-5 w-5 text-sky-400" />
                    Payroll Runway Calculator
                  </CardTitle>
                  <CardDescription>Enter your financial data to calculate days of payroll coverage remaining</CardDescription>
                </CardHeader>
                <CardContent>
                  <PayrollRunway />
                </CardContent>
              </Card>
            </TabsContent>

            {/* Metro2 Risk Scanner */}
            <TabsContent value="metro2" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-rose-400" />
                    Metro2 Risk Scanner
                  </CardTitle>
                  <CardDescription>AI-powered analysis of credit report data against Metro2 reporting standards</CardDescription>
                </CardHeader>
                <CardContent>
                  <Metro2RiskScanner onCreateDispute={(requests) => {
                    const prefills = requests.map(r => ({
                      accountName: r.accountName,
                      bureau: r.bureau.charAt(0).toUpperCase() + r.bureau.slice(1),
                      reason: r.issue + ": " + r.recommendedAction,
                      notes: `Metro2 Principle: ${r.metro2Principle}\nSeverity: ${r.severity}`,
                    }));
                    setPendingDisputes(prefills);
                    setActiveTab("disputes");
                  }} />
                </CardContent>
              </Card>
            </TabsContent>

            {/* Dispute Manager */}
            <TabsContent value="disputes" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-violet-400" />
                    Dispute Manager
                  </CardTitle>
                  <CardDescription>Prepare and track structured disputes compatible with the credit bureau investigation process</CardDescription>
                </CardHeader>
                <CardContent>
                  <DisputeManager pendingDisputes={pendingDisputes} onDisputesProcessed={() => setPendingDisputes([])} />
                </CardContent>
              </Card>
            </TabsContent>

            {/* Medicaid Pipeline */}
            <TabsContent value="medicaid" className="mt-6">
              <MedicaidPipeline />
            </TabsContent>

            {/* Business Credit Builder */}
            <TabsContent value="business-credit" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Landmark className="h-5 w-5 text-teal-400" />
                    Business Credit Builder
                  </CardTitle>
                  <CardDescription>Step-by-step roadmap to establish and strengthen your business credit profile</CardDescription>
                </CardHeader>
                <CardContent>
                  <BusinessCreditBuilder />
                </CardContent>
              </Card>
            </TabsContent>

            {/* Funding Simulator */}
            <TabsContent value="simulator" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-purple-400" />
                    Funding Scenario Simulator
                  </CardTitle>
                  <CardDescription>Model different financing options and see how they affect your cash flow and payroll runway</CardDescription>
                </CardHeader>
                <CardContent>
                  <FundingSimulator />
                </CardContent>
              </Card>
            </TabsContent>

            {/* DODD Survival Index */}
            <TabsContent value="survival" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-red-400" />
                    DODD Agency Survival Index
                  </CardTitle>
                  <CardDescription>Predictive health score evaluating operational sustainability risk factors</CardDescription>
                </CardHeader>
                <CardContent>
                  <SurvivalIndex />
                </CardContent>
              </Card>
            </TabsContent>

            {/* Document Vault */}
            <TabsContent value="vault" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lock className="h-5 w-5 text-slate-400" />
                    Secure Financial Document Vault
                  </CardTitle>
                  <CardDescription>Encrypted storage for credit reports, disputes, financials, and compliance documents</CardDescription>
                </CardHeader>
                <CardContent>
                  <DocumentVault />
                </CardContent>
              </Card>
            </TabsContent>

            {/* AI Financial Coach */}
            <TabsContent value="ai-coach" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-5 w-5 text-primary" />
                    AI Financial Readiness Coach
                  </CardTitle>
                  <CardDescription>AI-powered assistant for credit education, Metro2 interpretation, and capital planning</CardDescription>
                </CardHeader>
                <CardContent>
                  <AICoach mode="financial" />
                </CardContent>
              </Card>
            </TabsContent>

            {/* AI Compliance Officer */}
            <TabsContent value="compliance-ai" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-emerald-500" />
                    AI Compliance Officer
                  </CardTitle>
                  <CardDescription>DODD audit risk prediction and compliance readiness analysis</CardDescription>
                </CardHeader>
                <CardContent>
                  <AICoach mode="compliance" />
                </CardContent>
              </Card>
            </TabsContent>

            {/* TTS Walkthrough */}
            <TabsContent value="tts-guide" className="mt-6">
              <CapitalTTSWalkthrough />
            </TabsContent>

            {/* Business Credit Bureau Overview */}
            <TabsContent value="bureau-overview" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-blue-400" />
                    Business Credit Bureau Overview
                  </CardTitle>
                  <CardDescription>Monitor PAYDEX, Intelliscore, and Equifax Business scores from one dashboard</CardDescription>
                </CardHeader>
                <CardContent>
                  <BusinessCreditBureauOverview />
                </CardContent>
              </Card>
            </TabsContent>

            {/* Vendor Tradeline Marketplace */}
            <TabsContent value="vendor-tradelines" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Store className="h-5 w-5 text-pink-400" />
                    Vendor Tradeline Marketplace
                  </CardTitle>
                  <CardDescription>Curated vendors that report payment data to business credit bureaus</CardDescription>
                </CardHeader>
                <CardContent>
                  <VendorTradelineMarketplace />
                </CardContent>
              </Card>
            </TabsContent>

            {/* iBanknet Banking Intelligence */}
            <TabsContent value="ibanknet" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building className="h-5 w-5 text-slate-400" />
                    iBanknet Banking Intelligence
                  </CardTitle>
                  <CardDescription>Search commercial lenders by location, asset size, and lending activity</CardDescription>
                </CardHeader>
                <CardContent>
                  <IBanknetIntelligence />
                </CardContent>
              </Card>
            </TabsContent>

            {/* Capital Stack Planner */}
            <TabsContent value="capital-stack" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Layers className="h-5 w-5 text-orange-400" />
                    Capital Stack Planner
                  </CardTitle>
                  <CardDescription>Visual roadmap showing the sequence of funding sources from vendor credit to SBA loans</CardDescription>
                </CardHeader>
                <CardContent>
                  <CapitalStackPlanner />
                </CardContent>
              </Card>
            </TabsContent>

            {/* DSCR Calculator */}
            <TabsContent value="dscr" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="h-5 w-5 text-indigo-400" />
                    Debt Service Coverage Ratio Calculator
                  </CardTitle>
                  <CardDescription>Calculate your DSCR to assess lending qualification and debt capacity</CardDescription>
                </CardHeader>
                <CardContent>
                  <DSCRCalculator />
                </CardContent>
              </Card>
            </TabsContent>

            {/* Bank Statement Analyzer */}
            <TabsContent value="bank-analyzer" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileUp className="h-5 w-5 text-cyan-500" />
                    Bank Statement Analyzer
                  </CardTitle>
                  <CardDescription>Analyze daily balances, deposits, NSFs, and revenue stability to generate a Bank Health Score</CardDescription>
                </CardHeader>
                <CardContent>
                  <BankStatementAnalyzer />
                </CardContent>
              </Card>
            </TabsContent>

            {/* Business Bankability Score */}
            <TabsContent value="bankability" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-amber-400" />
                    Business Bankability Score
                  </CardTitle>
                  <CardDescription>Composite score evaluating how attractive your business is to lenders across 8 factors</CardDescription>
                </CardHeader>
                <CardContent>
                  <BankabilityScore />
                </CardContent>
              </Card>
            </TabsContent>

            {/* Loan Readiness Checklist */}
            <TabsContent value="loan-checklist" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ClipboardCheck className="h-5 w-5 text-green-400" />
                    Loan Readiness Checklist
                  </CardTitle>
                  <CardDescription>Track all documents lenders typically request for business loan applications</CardDescription>
                </CardHeader>
                <CardContent>
                  <LoanReadinessChecklist />
                </CardContent>
              </Card>
            </TabsContent>

            {/* Medicaid Payment Predictor */}
            <TabsContent value="medicaid-predictor" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarClock className="h-5 w-5 text-amber-500" />
                    Medicaid Payment Predictor
                  </CardTitle>
                  <CardDescription>Estimate expected Medicaid payment dates based on historical reimbursement patterns</CardDescription>
                </CardHeader>
                <CardContent>
                  <MedicaidPaymentPredictor />
                </CardContent>
              </Card>
            </TabsContent>

            {/* Financial Risk Radar */}
            <TabsContent value="risk-radar" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Radar className="h-5 w-5 text-rose-500" />
                    Financial Risk Radar
                  </CardTitle>
                  <CardDescription>Real-time monitoring system that alerts to emerging financial risks</CardDescription>
                </CardHeader>
                <CardContent>
                  <FinancialRiskRadar />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Compliance Notice */}
        <div className="container mx-auto px-4 py-12">
          <Alert className="border-amber-400/50 bg-amber-50 dark:bg-amber-950/40 dark:border-amber-600/40">
            <Info className="h-4 w-4 text-amber-700 dark:text-amber-400" />
            <AlertDescription className="text-sm text-amber-900 dark:text-amber-200">
              <strong>Compliance Notice:</strong> This system provides financial education, credit analysis, and operational planning tools.
              It does not provide credit repair services or guarantee removal of credit report items.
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

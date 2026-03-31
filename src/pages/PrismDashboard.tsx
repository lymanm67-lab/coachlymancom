import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import prismLogo from "@/assets/prism/prism-logo.png";
import {
  Loader2, LogOut, LayoutDashboard, Rocket, Wallet, ArrowLeftRight,
  RefreshCw, PiggyBank, TrendingUp, BarChart3, Settings, Bell,
  Moon, ChevronDown, ChevronRight, DollarSign, Calendar, CalendarDays,
  Info, Command, Eye, EyeOff, ChevronLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";

/* ── Mock data ── */
const MOCK = {
  safeToSpend: 3653.95,
  dailySafe: 117.87,
  weeklySafe: 825.09,
  monthlySafe: 3653.95,
  availableCash: 9585.82,
  monthlyIncome: 11241.77,
  budgetExpenses: 6674.33,
  subscriptions: 260.26,
  incomePercent: 33,
  progressDay: 1,
  progressTotal: 90,
  daysInBudget: 0,
};

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

type ViewMode = "combined" | "personal" | "business";

const NAV_SECTIONS = [
  {
    label: "HOME",
    items: [
      { icon: LayoutDashboard, label: "Dashboard", active: true, badge: null },
      { icon: Rocket, label: "Get Started", active: false, badge: null },
    ],
  },
  {
    label: "TRACK MONEY",
    items: [
      { icon: Wallet, label: "Accounts", active: false, badge: null },
      { icon: ArrowLeftRight, label: "Transactions", active: false, badge: 2 },
      { icon: RefreshCw, label: "Recurring", active: false, badge: 2 },
    ],
  },
  {
    label: "PLAN & BUDGET",
    items: [],
    collapsible: true,
  },
  {
    label: "GROW WEALTH",
    items: [],
    collapsible: true,
  },
  {
    label: "INSIGHTS",
    items: [],
    collapsible: true,
  },
  {
    label: "SETTINGS",
    items: [],
    collapsible: true,
  },
];

const PrismDashboard = () => {
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>("combined");
  const [safeToSpendOpen, setSafeToSpendOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();
  const isMobile = useIsMobile();

  useEffect(() => {
    if (isMobile) setSidebarOpen(false);
  }, [isMobile]);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user: u } }) => {
      if (!u) { navigate("/login?redirect=/prism-budget/dashboard"); return; }
      setUser({ id: u.id, email: u.email ?? "" });
      setLoading(false);
    });
  }, [navigate]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast({ title: "Signed out" });
    navigate("/prism-budget");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[hsl(220_30%_7%)] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[hsl(170_50%_45%)]" />
      </div>
    );
  }

  const viewIcons: Record<ViewMode, string> = { combined: "🔲", personal: "👤", business: "💼" };

  return (
    <div className="min-h-screen bg-[hsl(220_30%_7%)] text-white flex">
      <Helmet>
        <title>Dashboard | PrismMoney</title>
      </Helmet>

      {/* ── Sidebar ── */}
      <aside
        className={`${sidebarOpen ? "w-56" : "w-0 overflow-hidden"} shrink-0 bg-[hsl(220_30%_9%)] border-r border-[hsl(220_20%_14%)] flex flex-col transition-all duration-200`}
      >
        {/* Logo */}
        <div className="flex items-center gap-2 px-4 py-4 border-b border-[hsl(220_20%_14%)]">
          <img src={prismLogo} alt="Prism" className="w-7 h-7" />
          <span className="font-bold text-sm tracking-wide text-white">PrismMoney</span>
          <button onClick={() => setSidebarOpen(false)} className="ml-auto text-[hsl(220_15%_45%)] hover:text-white">
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        {/* View tabs */}
        <div className="flex items-center gap-1 px-3 py-2 text-[10px] font-medium">
          <button className="flex items-center gap-1 px-2 py-1 rounded text-[hsl(220_15%_55%)] hover:text-white hover:bg-white/5">
            👤 Personal
          </button>
          <button className="flex items-center gap-1 px-2 py-1 rounded text-[hsl(220_15%_55%)] hover:text-white hover:bg-white/5">
            💼 Business
          </button>
          <span className="ml-auto text-[9px] bg-[hsl(170_50%_45%/0.15)] text-[hsl(170_50%_45%)] px-1.5 py-0.5 rounded font-semibold">Full View</span>
        </div>

        {/* Nav sections */}
        <nav className="flex-1 overflow-y-auto px-2 py-2 space-y-4">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label}>
              <p className="text-[10px] font-bold text-[hsl(220_15%_35%)] uppercase tracking-wider px-2 mb-1 flex items-center gap-1">
                {section.collapsible && <ChevronRight className="w-3 h-3" />}
                {section.label}
              </p>
              {section.items.map((item) => (
                <button
                  key={item.label}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
                    item.active
                      ? "bg-[hsl(170_50%_45%/0.1)] text-[hsl(170_50%_45%)] font-semibold"
                      : "text-[hsl(220_15%_60%)] hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                  {item.active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[hsl(170_50%_45%)]" />}
                  {item.badge && (
                    <span className="ml-auto text-[10px] bg-[hsl(0_65%_50%)] text-white w-4 h-4 rounded-full flex items-center justify-center font-bold">
                      {item.badge}
                    </span>
                  )}
                </button>
              ))}
            </div>
          ))}
        </nav>

        {/* Bottom */}
        <div className="border-t border-[hsl(220_20%_14%)] px-3 py-3 space-y-2">
          <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[hsl(220_15%_55%)] hover:bg-white/5 hover:text-white">
            <Eye className="w-4 h-4" /> Show All Tools
            <span className="ml-auto text-[9px] bg-[hsl(170_50%_45%/0.15)] text-[hsl(170_50%_45%)] px-1.5 py-0.5 rounded font-semibold">Simple</span>
          </button>
          <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[hsl(220_15%_55%)] hover:bg-white/5 hover:text-white">
            <Moon className="w-4 h-4" /> Dark Mode
          </button>
          <div className="px-3 py-1">
            <p className="text-[11px] text-[hsl(220_15%_40%)] truncate">{user?.email}</p>
          </div>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[hsl(220_15%_55%)] hover:bg-white/5 hover:text-white"
          >
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </aside>

      {/* ── Main content ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top bar */}
        <header className="sticky top-0 z-10 bg-[hsl(220_30%_7%/0.95)] backdrop-blur border-b border-[hsl(220_20%_14%)] px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {!sidebarOpen && (
              <button onClick={() => setSidebarOpen(true)} className="p-1.5 rounded-lg hover:bg-white/5 text-[hsl(220_15%_50%)]">
                <LayoutDashboard className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 rounded-lg hover:bg-white/5 text-[hsl(220_15%_45%)]">
              <Command className="w-4 h-4" />
            </button>
            <button className="p-2 rounded-lg hover:bg-white/5 text-[hsl(220_15%_45%)]">
              <Bell className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 px-4 md:px-8 py-6 max-w-5xl mx-auto w-full space-y-6">
          {/* Page header */}
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-white">Dashboard</h1>
              <p className="text-sm text-[hsl(220_15%_45%)] mt-0.5">Your financial control center.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { icon: "🛡", label: "Mode", color: "hsl(170_50%_45%)" },
                { icon: "📊", label: "Reports", color: "hsl(200_60%_55%)" },
                { icon: "📖", label: "Page Guide", color: "hsl(280_50%_55%)" },
                { icon: "🎧", label: "Listen", color: "hsl(45_80%_55%)" },
                { icon: "🔴", label: "Demo Data", color: "hsl(0_60%_55%)" },
              ].map((btn) => (
                <button
                  key={btn.label}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[hsl(220_20%_18%)] bg-[hsl(220_25%_10%)] text-xs font-medium text-[hsl(220_15%_70%)] hover:bg-[hsl(220_25%_13%)] transition-colors"
                >
                  <span>{btn.icon}</span> {btn.label}
                </button>
              ))}
            </div>
          </div>

          {/* View toggle */}
          <div className="flex items-center gap-1 bg-[hsl(220_25%_10%)] rounded-xl p-1 w-fit border border-[hsl(220_20%_15%)]">
            {(["combined", "personal", "business"] as ViewMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  viewMode === mode
                    ? "bg-[hsl(170_50%_45%)] text-white shadow-lg"
                    : "text-[hsl(220_15%_55%)] hover:text-white"
                }`}
              >
                <span>{viewIcons[mode]}</span>
                <span className="capitalize">{mode}</span>
              </button>
            ))}
          </div>

          {/* Guardrail Mode */}
          <div className="flex items-center gap-3 bg-[hsl(220_25%_10%)] rounded-xl px-5 py-3 border border-[hsl(220_20%_15%)]">
            <span className="flex items-center gap-1.5 bg-[hsl(30_80%_50%/0.15)] text-[hsl(30_80%_55%)] px-2.5 py-1 rounded-lg text-xs font-bold">
              🛡 Guardrail Mode
            </span>
            <span className="text-sm text-[hsl(220_15%_55%)]">Conservative protection to build strong habits</span>
          </div>

          {/* ── Safe to Spend ── */}
          <div className="bg-[hsl(220_25%_10%)] rounded-2xl border border-[hsl(220_20%_15%)] p-6 md:p-8 text-center space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[hsl(220_15%_45%)]">
                Combined Safe to Spend
              </p>
              <p className="text-5xl md:text-6xl font-bold text-white mt-2 tracking-tight">
                {fmt(MOCK.safeToSpend)}
              </p>
              <p className="text-sm text-[hsl(220_15%_50%)] mt-2">
                This is what you can spend without disrupting your financial stability
              </p>
            </div>

            {/* Progress bar */}
            <div className="max-w-lg mx-auto space-y-2">
              <div className="flex items-center gap-2 text-xs text-[hsl(220_15%_50%)]">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>{MOCK.incomePercent}% of income is safe to spend</span>
                <button className="ml-auto text-[hsl(220_15%_40%)]"><Info className="w-3.5 h-3.5" /></button>
              </div>
              <Progress value={MOCK.incomePercent} className="h-2.5 bg-[hsl(220_20%_15%)] [&>div]:bg-gradient-to-r [&>div]:from-[hsl(170_50%_40%)] [&>div]:to-[hsl(170_50%_50%)]" />
              <div className="flex justify-between text-[10px] text-[hsl(220_15%_35%)]">
                <span>$0.00</span>
                <span>{fmt(MOCK.monthlyIncome)}</span>
              </div>
            </div>

            {/* Daily / Weekly / Monthly */}
            <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto">
              {[
                { icon: DollarSign, label: "DAILY", value: MOCK.dailySafe, color: "hsl(170_50%_45%)" },
                { icon: Calendar, label: "WEEKLY", value: MOCK.weeklySafe, color: "hsl(200_60%_50%)" },
                { icon: CalendarDays, label: "MONTHLY", value: MOCK.monthlySafe, color: "hsl(45_80%_55%)" },
              ].map((item) => (
                <div key={item.label} className="flex flex-col items-center gap-1">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: `${item.color.replace(")", "/0.15)")}` }}>
                    <item.icon className="w-5 h-5" style={{ color: item.color.includes("hsl") ? undefined : item.color }} />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[hsl(220_15%_40%)]">{item.label}</span>
                  <span className="text-lg font-bold text-white">{fmt(item.value)}</span>
                </div>
              ))}
            </div>

            {/* Bottom stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-[hsl(220_20%_14%)]">
              {[
                { label: "AVAILABLE CASH", value: MOCK.availableCash },
                { label: "MONTHLY INCOME", value: MOCK.monthlyIncome },
                { label: "BUDGET EXPENSES", value: MOCK.budgetExpenses },
                { label: "SUBSCRIPTIONS", value: MOCK.subscriptions },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[hsl(220_15%_38%)]">{stat.label}</p>
                  <p className="text-base font-bold text-white mt-1">{fmt(stat.value)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ── How Safe-to-Spend is calculated ── */}
          <button
            onClick={() => setSafeToSpendOpen(!safeToSpendOpen)}
            className="w-full flex items-center gap-3 bg-[hsl(220_25%_10%)] rounded-xl px-5 py-4 border border-[hsl(220_20%_15%)] hover:bg-[hsl(220_25%_12%)] transition-colors"
          >
            <div className="w-8 h-8 rounded-lg bg-[hsl(170_50%_45%/0.12)] flex items-center justify-center">
              <CalendarDays className="w-4 h-4 text-[hsl(170_50%_45%)]" />
            </div>
            <div className="text-left flex-1">
              <p className="text-sm font-semibold text-white">How your Safe-to-Spend is calculated</p>
              <p className="text-xs text-[hsl(220_15%_45%)]">Income − Expenses × (1 − Buffer%)</p>
            </div>
            <ChevronDown className={`w-4 h-4 text-[hsl(220_15%_40%)] transition-transform ${safeToSpendOpen ? "rotate-180" : ""}`} />
          </button>
          {safeToSpendOpen && (
            <div className="bg-[hsl(220_25%_10%)] rounded-xl px-5 py-4 border border-[hsl(220_20%_15%)] text-sm text-[hsl(220_15%_60%)] space-y-2 -mt-2">
              <p><strong className="text-white">Formula:</strong> Safe-to-Spend = Monthly Income − Fixed Expenses − Savings Goal</p>
              <p><strong className="text-white">Guardrail Buffer:</strong> An additional 10% is held back in conservative mode to build a safety cushion.</p>
              <p><strong className="text-white">Your numbers:</strong> {fmt(MOCK.monthlyIncome)} − {fmt(MOCK.budgetExpenses)} − buffer = <span className="text-[hsl(170_50%_45%)] font-bold">{fmt(MOCK.safeToSpend)}</span></p>
            </div>
          )}

          {/* ── Financial Control Progress ── */}
          <div className="bg-[hsl(220_25%_10%)] rounded-xl px-5 py-4 border border-[hsl(220_20%_15%)] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[hsl(170_50%_45%)] animate-pulse" />
                <span className="text-sm font-semibold text-white">Financial Control Progress</span>
              </div>
              <span className="text-xs text-[hsl(220_15%_45%)]">Day {MOCK.progressDay} of {MOCK.progressTotal}</span>
            </div>
            <Progress value={(MOCK.progressDay / MOCK.progressTotal) * 100} className="h-2 bg-[hsl(220_20%_15%)] [&>div]:bg-gradient-to-r [&>div]:from-[hsl(170_50%_40%)] [&>div]:to-[hsl(170_50%_50%)]" />
            <div className="flex justify-between text-[11px] text-[hsl(220_15%_40%)]">
              <span>{MOCK.daysInBudget} days within budget</span>
              <span>{MOCK.progressTotal - MOCK.progressDay} to go</span>
            </div>
          </div>

          {/* spacer */}
          <div className="h-8" />
        </main>
      </div>
    </div>
  );
};

export default PrismDashboard;

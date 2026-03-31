import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import prismLogo from "@/assets/prism/prism-logo.png";
import { Loader2, LogOut, TrendingUp, TrendingDown, Wallet, CreditCard, ArrowUpRight, ArrowDownRight, RefreshCw, PieChart, DollarSign, BarChart3, Bell, Settings, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";

/* ── mock data (replace with real DB queries later) ── */
const MOCK_ACCOUNTS = [
  { name: "Chase Checking", type: "checking", balance: 4_832.50, change: 312.00 },
  { name: "Chase Savings", type: "savings", balance: 12_450.00, change: 150.00 },
  { name: "Business Checking", type: "checking", balance: 18_290.75, change: -1_420.00 },
  { name: "Capital One Credit", type: "credit", balance: -2_180.30, change: -340.00 },
];

const MOCK_BUDGET_CATEGORIES = [
  { name: "Housing", budgeted: 1_800, spent: 1_800, color: "hsl(170 50% 45%)" },
  { name: "Groceries", budgeted: 600, spent: 487, color: "hsl(200 60% 50%)" },
  { name: "Transportation", budgeted: 400, spent: 312, color: "hsl(45 80% 55%)" },
  { name: "Subscriptions", budgeted: 200, spent: 187, color: "hsl(280 50% 55%)" },
  { name: "Dining Out", budgeted: 250, spent: 298, color: "hsl(0 60% 55%)" },
  { name: "Business Expenses", budgeted: 1_500, spent: 1_120, color: "hsl(130 40% 45%)" },
];

const MOCK_SUBSCRIPTIONS = [
  { name: "Netflix", amount: 15.99, next: "Apr 5", status: "active" },
  { name: "Spotify", amount: 9.99, next: "Apr 12", status: "active" },
  { name: "Adobe CC", amount: 54.99, next: "Apr 1", status: "active" },
  { name: "ChatGPT Plus", amount: 20.00, next: "Apr 8", status: "active" },
  { name: "Gym Membership", amount: 49.99, next: "Apr 15", status: "review" },
  { name: "Cloud Storage", amount: 2.99, next: "Apr 3", status: "active" },
];

const MOCK_TRANSACTIONS = [
  { name: "Whole Foods", amount: -87.42, date: "Today", category: "Groceries" },
  { name: "Client Payment", amount: 2_500.00, date: "Today", category: "Income" },
  { name: "Shell Gas", amount: -45.30, date: "Yesterday", category: "Transportation" },
  { name: "Amazon", amount: -34.99, date: "Yesterday", category: "Shopping" },
  { name: "Chipotle", amount: -14.75, date: "Mar 29", category: "Dining Out" },
  { name: "Stripe Payout", amount: 1_180.00, date: "Mar 28", category: "Income" },
  { name: "Electric Bill", amount: -142.00, date: "Mar 28", category: "Utilities" },
];

const MOCK_CASH_FLOW = { income: 8_450, expenses: 5_204, net: 3_246 };

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Math.abs(n));

const PrismDashboard = () => {
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [showBalances, setShowBalances] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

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
      <div className="min-h-screen bg-[hsl(220_25%_6%)] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[hsl(170_50%_45%)]" />
      </div>
    );
  }

  const totalBalance = MOCK_ACCOUNTS.reduce((s, a) => s + a.balance, 0);
  const totalBudgeted = MOCK_BUDGET_CATEGORIES.reduce((s, c) => s + c.budgeted, 0);
  const totalSpent = MOCK_BUDGET_CATEGORIES.reduce((s, c) => s + c.spent, 0);
  const budgetPct = Math.round((totalSpent / totalBudgeted) * 100);
  const monthlySubTotal = MOCK_SUBSCRIPTIONS.reduce((s, sub) => s + sub.amount, 0);

  return (
    <div className="min-h-screen bg-[hsl(220_25%_6%)] text-white">
      <Helmet>
        <title>Prism Dashboard | Your Financial Control System</title>
      </Helmet>

      {/* ── Top bar ── */}
      <header className="bg-[hsl(220_25%_8%)] border-b border-[hsl(220_20%_15%)] px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src={prismLogo} alt="Prism" className="w-7 h-7" />
            <span className="font-semibold text-sm tracking-wide text-white">Prism Money</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setShowBalances(!showBalances)} className="p-2 rounded-lg hover:bg-white/5 text-[hsl(220_15%_55%)] transition-colors">
              {showBalances ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
            <button className="p-2 rounded-lg hover:bg-white/5 text-[hsl(220_15%_55%)] transition-colors">
              <Bell className="w-4 h-4" />
            </button>
            <button className="p-2 rounded-lg hover:bg-white/5 text-[hsl(220_15%_55%)] transition-colors">
              <Settings className="w-4 h-4" />
            </button>
            <Button size="sm" variant="ghost" onClick={handleSignOut} className="text-[hsl(220_15%_55%)] hover:text-white hover:bg-white/5 text-xs gap-1.5">
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* ── Dashboard ── */}
      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Greeting */}
        <div>
          <h1 className="text-2xl font-bold text-white">
            Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 18 ? "afternoon" : "evening"}, {user?.email?.split("@")[0]}
          </h1>
          <p className="text-sm text-[hsl(220_15%_50%)] mt-0.5">Here's your financial snapshot for {new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}</p>
        </div>

        {/* ── Top stat cards ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-[hsl(220_25%_10%)] border-[hsl(220_20%_15%)] shadow-none">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-[hsl(220_15%_50%)] uppercase tracking-wider">Net Worth</span>
                <Wallet className="w-4 h-4 text-[hsl(170_50%_45%)]" />
              </div>
              <p className="text-2xl font-bold text-white">{showBalances ? fmt(totalBalance) : "••••••"}</p>
              <p className="text-xs text-[hsl(170_50%_45%)] mt-1 flex items-center gap-1">
                <ArrowUpRight className="w-3 h-3" /> +2.4% from last month
              </p>
            </CardContent>
          </Card>

          <Card className="bg-[hsl(220_25%_10%)] border-[hsl(220_20%_15%)] shadow-none">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-[hsl(220_15%_50%)] uppercase tracking-wider">Monthly Income</span>
                <TrendingUp className="w-4 h-4 text-[hsl(170_50%_45%)]" />
              </div>
              <p className="text-2xl font-bold text-white">{showBalances ? fmt(MOCK_CASH_FLOW.income) : "••••••"}</p>
              <p className="text-xs text-[hsl(170_50%_45%)] mt-1 flex items-center gap-1">
                <ArrowUpRight className="w-3 h-3" /> +8.1% vs prior month
              </p>
            </CardContent>
          </Card>

          <Card className="bg-[hsl(220_25%_10%)] border-[hsl(220_20%_15%)] shadow-none">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-[hsl(220_15%_50%)] uppercase tracking-wider">Monthly Spending</span>
                <TrendingDown className="w-4 h-4 text-[hsl(0_60%_55%)]" />
              </div>
              <p className="text-2xl font-bold text-white">{showBalances ? fmt(MOCK_CASH_FLOW.expenses) : "••••••"}</p>
              <p className="text-xs text-[hsl(0_60%_55%)] mt-1 flex items-center gap-1">
                <ArrowDownRight className="w-3 h-3" /> -3.2% vs prior month
              </p>
            </CardContent>
          </Card>

          <Card className="bg-[hsl(220_25%_10%)] border-[hsl(220_20%_15%)] shadow-none">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-[hsl(220_15%_50%)] uppercase tracking-wider">Cash Flow</span>
                <BarChart3 className="w-4 h-4 text-[hsl(170_50%_45%)]" />
              </div>
              <p className="text-2xl font-bold text-[hsl(170_50%_45%)]">{showBalances ? `+${fmt(MOCK_CASH_FLOW.net)}` : "••••••"}</p>
              <p className="text-xs text-[hsl(220_15%_50%)] mt-1">Positive flow this month ✓</p>
            </CardContent>
          </Card>
        </div>

        {/* ── Main grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column: Budget + Accounts */}
          <div className="lg:col-span-2 space-y-6">
            {/* Budget overview */}
            <Card className="bg-[hsl(220_25%_10%)] border-[hsl(220_20%_15%)] shadow-none">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-semibold text-white flex items-center gap-2">
                    <PieChart className="w-4 h-4 text-[hsl(170_50%_45%)]" /> Budget Overview
                  </CardTitle>
                  <span className="text-xs text-[hsl(220_15%_50%)]">{budgetPct}% used</span>
                </div>
                <Progress value={budgetPct} className="h-2 mt-2 bg-[hsl(220_20%_15%)] [&>div]:bg-[hsl(170_50%_45%)]" />
                <p className="text-xs text-[hsl(220_15%_50%)] mt-1">{fmt(totalSpent)} of {fmt(totalBudgeted)} budgeted</p>
              </CardHeader>
              <CardContent className="pt-0 space-y-3">
                {MOCK_BUDGET_CATEGORIES.map((cat) => {
                  const pct = Math.round((cat.spent / cat.budgeted) * 100);
                  const over = cat.spent > cat.budgeted;
                  return (
                    <div key={cat.name} className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                      <span className="text-sm text-[hsl(220_15%_70%)] w-36 truncate">{cat.name}</span>
                      <div className="flex-1">
                        <Progress value={Math.min(pct, 100)} className="h-1.5 bg-[hsl(220_20%_15%)]" style={{ ["--progress-color" as string]: cat.color } as React.CSSProperties} />
                      </div>
                      <span className={`text-xs font-medium w-20 text-right ${over ? "text-[hsl(0_60%_55%)]" : "text-[hsl(220_15%_55%)]"}`}>
                        {fmt(cat.spent)} / {fmt(cat.budgeted)}
                      </span>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Recent transactions */}
            <Card className="bg-[hsl(220_25%_10%)] border-[hsl(220_20%_15%)] shadow-none">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold text-white flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-[hsl(170_50%_45%)]" /> Recent Transactions
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="divide-y divide-[hsl(220_20%_15%)]">
                  {MOCK_TRANSACTIONS.map((tx, i) => (
                    <div key={i} className="flex items-center justify-between py-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${tx.amount > 0 ? "bg-[hsl(170_50%_45%/0.1)]" : "bg-[hsl(220_20%_15%)]"}`}>
                          {tx.amount > 0 ? <ArrowUpRight className="w-4 h-4 text-[hsl(170_50%_45%)]" /> : <ArrowDownRight className="w-4 h-4 text-[hsl(220_15%_50%)]" />}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{tx.name}</p>
                          <p className="text-xs text-[hsl(220_15%_45%)]">{tx.category} · {tx.date}</p>
                        </div>
                      </div>
                      <span className={`text-sm font-semibold ${tx.amount > 0 ? "text-[hsl(170_50%_45%)]" : "text-white"}`}>
                        {tx.amount > 0 ? "+" : "-"}{fmt(tx.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right column: Accounts + Subscriptions */}
          <div className="space-y-6">
            {/* Accounts */}
            <Card className="bg-[hsl(220_25%_10%)] border-[hsl(220_20%_15%)] shadow-none">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold text-white flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-[hsl(170_50%_45%)]" /> Accounts
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-3">
                {MOCK_ACCOUNTS.map((acc) => (
                  <div key={acc.name} className="flex items-center justify-between p-3 rounded-lg bg-[hsl(220_20%_13%)]">
                    <div>
                      <p className="text-sm font-medium text-white">{acc.name}</p>
                      <p className="text-xs text-[hsl(220_15%_45%)] capitalize">{acc.type}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-semibold ${acc.balance < 0 ? "text-[hsl(0_60%_55%)]" : "text-white"}`}>
                        {showBalances ? (acc.balance < 0 ? `-${fmt(acc.balance)}` : fmt(acc.balance)) : "••••"}
                      </p>
                      <p className={`text-xs ${acc.change >= 0 ? "text-[hsl(170_50%_45%)]" : "text-[hsl(0_60%_55%)]"}`}>
                        {acc.change >= 0 ? "+" : "-"}{fmt(acc.change)}
                      </p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Subscriptions */}
            <Card className="bg-[hsl(220_25%_10%)] border-[hsl(220_20%_15%)] shadow-none">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-semibold text-white flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 text-[hsl(170_50%_45%)]" /> Subscriptions
                  </CardTitle>
                  <span className="text-xs text-[hsl(220_15%_50%)]">{fmt(monthlySubTotal)}/mo</span>
                </div>
              </CardHeader>
              <CardContent className="pt-0 space-y-2">
                {MOCK_SUBSCRIPTIONS.map((sub) => (
                  <div key={sub.name} className="flex items-center justify-between py-2">
                    <div>
                      <p className="text-sm text-white">{sub.name}</p>
                      <p className="text-xs text-[hsl(220_15%_45%)]">Next: {sub.next}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-white">{fmt(sub.amount)}</span>
                      {sub.status === "review" && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-[hsl(45_80%_55%/0.15)] text-[hsl(45_80%_55%)] font-medium">Review</span>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PrismDashboard;

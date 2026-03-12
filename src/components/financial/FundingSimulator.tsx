import { useState } from "react";
import { BarChart3, DollarSign, TrendingUp, TrendingDown, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

interface Scenario {
  name: string;
  description: string;
  interestRate: number;
  termMonths: number;
  advanceRate: number;
  monthlyPayment: (amount: number) => number;
}

const scenarios: Scenario[] = [
  {
    name: "Receivable Factoring",
    description: "Sell outstanding Medicaid receivables at a discount for immediate cash",
    interestRate: 3,
    termMonths: 1,
    advanceRate: 85,
    monthlyPayment: (amt) => amt * 0.03,
  },
  {
    name: "Payroll Bridge Loan",
    description: "Short-term bridge financing to cover payroll gaps between reimbursements",
    interestRate: 8,
    termMonths: 6,
    advanceRate: 100,
    monthlyPayment: (amt) => (amt * (1 + 0.08 * 0.5)) / 6,
  },
  {
    name: "Working Capital Loan",
    description: "General working capital to fund operations, hiring, and expansion",
    interestRate: 12,
    termMonths: 24,
    advanceRate: 100,
    monthlyPayment: (amt) => {
      const r = 0.12 / 12;
      return amt * (r * Math.pow(1 + r, 24)) / (Math.pow(1 + r, 24) - 1);
    },
  },
  {
    name: "Equipment Financing",
    description: "Finance vehicles, assistive technology, or office equipment",
    interestRate: 7,
    termMonths: 48,
    advanceRate: 100,
    monthlyPayment: (amt) => {
      const r = 0.07 / 12;
      return amt * (r * Math.pow(1 + r, 48)) / (Math.pow(1 + r, 48) - 1);
    },
  },
];

const FundingSimulator = () => {
  const [amount, setAmount] = useState([50000]);
  const [cashReserves, setCashReserves] = useState(30000);
  const [monthlyRevenue, setMonthlyRevenue] = useState(85000);
  const [biweeklyPayroll, setBiweeklyPayroll] = useState(12000);

  const currentRunway = Math.round(cashReserves / ((biweeklyPayroll / 14) + (monthlyRevenue * 0.15 / 30)));

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-sm mb-2">
            <Label>Funding Amount Needed</Label>
            <span className="font-bold text-primary">${amount[0].toLocaleString()}</span>
          </div>
          <Slider value={amount} onValueChange={setAmount} min={5000} max={250000} step={5000} />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <Label className="text-xs text-muted-foreground">Current Cash Reserves ($)</Label>
            <Input type="number" value={cashReserves} onChange={e => setCashReserves(+e.target.value)} className="mt-1" />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Monthly Revenue ($)</Label>
            <Input type="number" value={monthlyRevenue} onChange={e => setMonthlyRevenue(+e.target.value)} className="mt-1" />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Biweekly Payroll ($)</Label>
            <Input type="number" value={biweeklyPayroll} onChange={e => setBiweeklyPayroll(+e.target.value)} className="mt-1" />
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {scenarios.map(sc => {
          const fundedAmount = amount[0] * (sc.advanceRate / 100);
          const payment = sc.monthlyPayment(amount[0]);
          const totalCost = payment * sc.termMonths;
          const costOfCapital = totalCost - amount[0];
          const newCash = cashReserves + fundedAmount;
          const newMonthlyBurn = (biweeklyPayroll * 2.17) + payment;
          const newRunway = Math.round(newCash / (newMonthlyBurn / 30));

          const runwayDelta = newRunway - currentRunway;
          const isPositive = runwayDelta > 0;

          return (
            <Card key={sc.name} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">{sc.name}</CardTitle>
                <CardDescription className="text-xs">{sc.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-muted/50 p-2">
                    <p className="text-muted-foreground">Advance</p>
                    <p className="font-bold">${fundedAmount.toLocaleString()}</p>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-2">
                    <p className="text-muted-foreground">Monthly Payment</p>
                    <p className="font-bold">${Math.round(payment).toLocaleString()}</p>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-2">
                    <p className="text-muted-foreground">Term</p>
                    <p className="font-bold">{sc.termMonths} months</p>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-2">
                    <p className="text-muted-foreground">Cost of Capital</p>
                    <p className="font-bold text-amber-600">${Math.round(costOfCapital).toLocaleString()}</p>
                  </div>
                </div>

                <div className={`rounded-lg p-3 text-center ${isPositive ? "bg-emerald-50" : "bg-red-50"}`}>
                  <p className="text-xs text-muted-foreground">Runway Impact</p>
                  <div className="flex items-center justify-center gap-1">
                    {isPositive ? (
                      <TrendingUp className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-600" />
                    )}
                    <span className={`text-lg font-bold ${isPositive ? "text-emerald-600" : "text-red-600"}`}>
                      {isPositive ? "+" : ""}{runwayDelta} days
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {currentRunway} → {newRunway} days runway
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <p className="text-xs text-muted-foreground text-center">
        Simulations are estimates for educational purposes. Actual terms depend on lender underwriting.
      </p>
    </div>
  );
};

export default FundingSimulator;

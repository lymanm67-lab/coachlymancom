import { useState } from "react";
import { motion } from "framer-motion";
import { DollarSign, X, ChevronRight, RotateCcw, TrendingUp, Calculator } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { supabase } from "@/integrations/supabase/client";

interface Props {
  subscriberId: string | null;
  onClose: () => void;
  onClaim: () => void;
}

export default function ROIPricingCalculator({ subscriberId, onClose, onClaim }: Props) {
  const [step, setStep] = useState<"input" | "results">("input");

  // Inputs
  const [offerPrice, setOfferPrice] = useState(997);
  const [monthlyCost, setMonthlyCost] = useState(500);
  const [monthlyLeads, setMonthlyLeads] = useState(100);
  const [closeRate, setCloseRate] = useState(5);
  const [adSpend, setAdSpend] = useState(1000);
  const [desiredIncome, setDesiredIncome] = useState(10000);

  // Calculations
  const monthlySales = Math.round(monthlyLeads * (closeRate / 100));
  const monthlyRevenue = monthlySales * offerPrice;
  const totalCosts = monthlyCost + adSpend;
  const monthlyProfit = monthlyRevenue - totalCosts;
  const roi = totalCosts > 0 ? Math.round(((monthlyRevenue - totalCosts) / totalCosts) * 100) : 0;
  const costPerAcquisition = monthlySales > 0 ? Math.round(totalCosts / monthlySales) : 0;
  const profitPerClient = offerPrice - (monthlySales > 0 ? totalCosts / monthlySales : 0);
  const clientsNeeded = Math.ceil(desiredIncome / offerPrice);
  const leadsNeeded = closeRate > 0 ? Math.ceil(clientsNeeded / (closeRate / 100)) : 0;
  const breakEvenClients = offerPrice > 0 ? Math.ceil(totalCosts / offerPrice) : 0;
  const annualRevenue = monthlyRevenue * 12;
  const annualProfit = monthlyProfit * 12;

  const handleCalculate = () => {
    setStep("results");
    if (subscriberId) {
      supabase.from("gift_shop_claims").insert({
        subscriber_id: subscriberId,
        gift_id: "roi_pricing_calculator",
        gift_title: "ROI & Pricing Calculator",
        category: "business",
      }).then(() => {});
    }
  };

  const fmt = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

  return (
    <div className="fixed inset-0 z-50 bg-foreground/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-card rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="sticky top-0 bg-card border-b border-border/50 p-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-accent" />
            <span className="font-display font-bold text-sm">ROI & Pricing Calculator</span>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-6 md:p-8">
          {step === "input" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-3">
                  <Calculator className="w-8 h-8 text-accent" />
                </div>
                <h2 className="font-display text-2xl font-bold text-foreground mb-2">ROI & Pricing Calculator</h2>
                <p className="text-sm text-muted-foreground">Enter your numbers to see your revenue potential, profit margins, and ideal pricing.</p>
              </div>

              <div className="space-y-5">
                <div>
                  <Label className="text-sm font-medium">Your Offer Price</Label>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-2xl font-bold text-accent">{fmt(offerPrice)}</span>
                  </div>
                  <Slider value={[offerPrice]} onValueChange={([v]) => setOfferPrice(v)} min={47} max={10000} step={50} className="mt-2" />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1"><span>$47</span><span>$10,000</span></div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium">Monthly Leads</Label>
                    <Input type="number" value={monthlyLeads} onChange={e => setMonthlyLeads(Number(e.target.value))} className="mt-1" />
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Close Rate (%)</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Slider value={[closeRate]} onValueChange={([v]) => setCloseRate(v)} min={1} max={50} step={1} className="flex-1" />
                      <span className="text-sm font-semibold w-10 text-right">{closeRate}%</span>
                    </div>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium">Monthly Operating Costs</Label>
                    <Input type="number" value={monthlyCost} onChange={e => setMonthlyCost(Number(e.target.value))} className="mt-1" />
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Monthly Ad Spend</Label>
                    <Input type="number" value={adSpend} onChange={e => setAdSpend(Number(e.target.value))} className="mt-1" />
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">Desired Monthly Income</Label>
                  <Input type="number" value={desiredIncome} onChange={e => setDesiredIncome(Number(e.target.value))} className="mt-1" />
                </div>
              </div>

              <Button variant="hero" size="lg" className="w-full text-base" onClick={handleCalculate}>
                Calculate My ROI <TrendingUp className="ml-2 w-5 h-5" />
              </Button>
            </motion.div>
          )}

          {step === "results" && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="text-center">
                <Badge className="bg-accent text-accent-foreground mb-3">Your ROI Dashboard</Badge>
                <h2 className="font-display text-2xl font-bold text-foreground">Here's Your Revenue Breakdown</h2>
              </div>

              {/* Key Metrics */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Monthly Revenue", value: fmt(monthlyRevenue), highlight: true },
                  { label: "Monthly Profit", value: fmt(monthlyProfit), highlight: monthlyProfit > 0 },
                  { label: "ROI", value: `${roi}%`, highlight: roi > 100 },
                  { label: "Cost Per Acquisition", value: fmt(costPerAcquisition) },
                  { label: "Annual Revenue", value: fmt(annualRevenue), highlight: true },
                  { label: "Annual Profit", value: fmt(annualProfit), highlight: annualProfit > 0 },
                ].map(m => (
                  <Card key={m.label} className={m.highlight ? "border-accent/30 bg-accent/5" : ""}>
                    <CardContent className="p-4 text-center">
                      <p className="text-xs text-muted-foreground mb-1">{m.label}</p>
                      <p className={`font-display text-xl font-bold ${m.highlight ? "text-accent" : "text-foreground"}`}>{m.value}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Insights */}
              <Card className="bg-muted/50">
                <CardContent className="p-5 space-y-3">
                  <h4 className="font-semibold text-foreground text-sm">💡 Insights</h4>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <p>• You need <strong className="text-foreground">{clientsNeeded} clients/month</strong> to hit your {fmt(desiredIncome)} income goal</p>
                    <p>• That requires approximately <strong className="text-foreground">{leadsNeeded} leads/month</strong> at your {closeRate}% close rate</p>
                    <p>• You break even at just <strong className="text-foreground">{breakEvenClients} client{breakEvenClients !== 1 ? "s" : ""}</strong> per month</p>
                    <p>• Each client generates <strong className="text-foreground">{fmt(Math.round(profitPerClient))}</strong> in profit after costs</p>
                    {roi > 200 && <p>• 🔥 Your ROI is excellent — you're in a strong position to scale</p>}
                    {roi < 100 && roi > 0 && <p>• ⚠️ Your ROI is below 100% — consider raising your price or reducing costs</p>}
                    {monthlyProfit < 0 && <p>• 🚨 You're operating at a loss — adjust your pricing or reduce expenses</p>}
                  </div>
                </CardContent>
              </Card>

              <div className="flex flex-wrap gap-3 justify-center">
                <Button variant="hero" onClick={() => { onClaim(); onClose(); }}>
                  Save My Results <ChevronRight className="ml-1 w-4 h-4" />
                </Button>
                <Button variant="outline" onClick={() => setStep("input")}>
                  <RotateCcw className="mr-2 w-4 h-4" /> Recalculate
                </Button>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

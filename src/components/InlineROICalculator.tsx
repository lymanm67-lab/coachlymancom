import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, DollarSign, Clock, TrendingUp, Calculator, Calendar } from "lucide-react";

const CALENDLY_URL = "https://koalendar.com/e/meet-with-lyman-montgomery";

interface InlineROICalculatorProps {
  /** "coaching", "compliance", "faith", or "finance" — adjusts default values and copy */
  variant: "coaching" | "compliance" | "faith" | "finance";
}

const InlineROICalculator = ({ variant }: InlineROICalculatorProps) => {
  const isCompliance = variant === "compliance";
  const isFaith = variant === "faith";
  const isFinance = variant === "finance";

  const [revenue, setRevenue] = useState(isCompliance ? 500000 : isFaith ? 200000 : isFinance ? 120000 : 150000);
  const [riskHours, setRiskHours] = useState(isCompliance ? 15 : isFaith ? 12 : isFinance ? 5 : 10);
  const [teamSize, setTeamSize] = useState(isCompliance ? 12 : isFaith ? 8 : isFinance ? 8 : 5);

  const results = useMemo(() => {
    if (isCompliance) {
      const citationSavings = 45000;
      const auditPrepSaved = riskHours * 0.7 * 52 * 35;
      const revenueProtected = revenue * 0.05;
      const total = citationSavings + auditPrepSaved + revenueProtected;
      return {
        line1: { label: "Citation Costs Avoided", value: citationSavings },
        line2: { label: `Audit Prep Time Saved (${Math.round(riskHours * 0.7 * 52)} hrs/yr)`, value: auditPrepSaved },
        line3: { label: "Revenue Protected (5% at risk)", value: revenueProtected },
        total,
        roi: Math.round(((total - 8000) / 8000) * 100),
      };
    } else if (isFaith) {
      const givingGrowth = revenue * 0.15;
      const volunteerRetention = teamSize * 0.12 * 8000;
      const burnoutPrevention = riskHours * 0.5 * 52 * 40;
      const total = givingGrowth + volunteerRetention + burnoutPrevention;
      return {
        line1: { label: "Giving Growth (15%)", value: givingGrowth },
        line2: { label: "Volunteer Leader Retention", value: volunteerRetention },
        line3: { label: `Burnout Prevention (${Math.round(riskHours * 0.5 * 52)} hrs/yr)`, value: burnoutPrevention },
        total,
        roi: Math.round(((total - 5000) / 5000) * 100),
      };
    } else if (isFinance) {
      // Financial: subscription waste, time saved on manual tracking, tax penalty avoidance
      const subscriptionWaste = teamSize * 25 * 12; // avg hidden subscriptions * $25/mo * 12
      const timeSaved = riskHours * 0.8 * 52 * 50; // hours saved * weeks * hourly value
      const taxPenaltyAvoided = revenue * 0.03; // 3% potential penalty/missed deductions
      const total = subscriptionWaste + timeSaved + taxPenaltyAvoided;
      return {
        line1: { label: `Subscription Waste Recovered (${teamSize} hidden subs)`, value: subscriptionWaste },
        line2: { label: `Time Saved (${Math.round(riskHours * 0.8 * 52)} hrs/yr)`, value: timeSaved },
        line3: { label: "Tax Penalties & Missed Deductions Avoided", value: taxPenaltyAvoided },
        total,
        roi: Math.round(((total - 200) / 200) * 100),
      };
    } else {
      const revenueGrowth = revenue * 0.20;
      const timeSaved = riskHours * 0.6 * 52 * 75;
      const turnoverSavings = teamSize * 0.08 * 45000;
      const total = revenueGrowth + timeSaved + turnoverSavings;
      return {
        line1: { label: "Revenue Growth (20%)", value: revenueGrowth },
        line2: { label: `Time Savings (${Math.round(riskHours * 0.6 * 52)} hrs/yr)`, value: timeSaved },
        line3: { label: "Turnover Cost Reduction", value: turnoverSavings },
        total,
        roi: Math.round(((total - 12000) / 12000) * 100),
      };
    }
  }, [revenue, riskHours, teamSize, isCompliance, isFaith, isFinance]);

  const fmt = (v: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(v);

  return (
    <Card className="border-accent/20 bg-gradient-to-br from-accent/[0.03] to-transparent overflow-hidden">
      <CardContent className="p-6 md:p-8">
        <div className="flex items-center gap-2 mb-4">
          <Calculator className="w-5 h-5 text-accent" />
          <h3 className="font-heading text-lg font-bold">
            {isCompliance ? "Compliance Savings Calculator" : isFaith ? "Ministry Impact Calculator" : isFinance ? "Financial Clarity Savings Calculator" : "Coaching ROI Calculator"}
          </h3>
        </div>
        <p className="text-sm text-muted-foreground mb-6 font-body">
          {isCompliance
            ? "See how much you could save by eliminating compliance gaps."
            : isFaith
            ? "Estimate the impact of investing in your ministry leadership."
            : isFinance
            ? "See how much you're losing to hidden subscriptions, manual tracking, and missed deductions."
            : "Estimate your projected return from focused coaching."
          }
        </p>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Sliders */}
          <div className="space-y-5">
            <SliderRow
              label={isCompliance ? "Annual Agency Revenue" : isFaith ? "Annual Church Budget" : isFinance ? "Annual Income (Personal + Business)" : "Annual Revenue"}
              value={revenue}
              onChange={setRevenue}
              min={isCompliance ? 100000 : isFaith ? 50000 : 50000}
              max={isCompliance ? 3000000 : isFaith ? 2000000 : 2000000}
              step={25000}
              format={fmt}
              icon={<DollarSign className="w-3.5 h-3.5 text-accent/60" />}
            />
            <SliderRow
              label={isCompliance ? "Hrs/Week on Compliance Issues" : isFaith ? "Hrs/Week on Admin vs. Ministry" : isFinance ? "Hrs/Week Tracking Finances Manually" : "Hrs/Week Lost to Inefficiency"}
              value={riskHours}
              onChange={setRiskHours}
              min={2}
              max={30}
              step={1}
              format={(v) => `${v} hrs`}
              icon={<Clock className="w-3.5 h-3.5 text-accent/60" />}
            />
            <SliderRow
              label={isFaith ? "Volunteer Leaders" : isFinance ? "Estimated Hidden Subscriptions" : "Team Size"}
              value={teamSize}
              onChange={setTeamSize}
              min={1}
              max={50}
              step={1}
              format={(v) => `${v}`}
              icon={<TrendingUp className="w-3.5 h-3.5 text-accent/60" />}
            />
          </div>

          {/* Results */}
          <div className="bg-dark-section text-dark-section-foreground rounded-xl p-5 space-y-3 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-accent/10 rounded-full blur-[60px]" />
            <div className="relative z-10 space-y-3">
              <div className="text-center pb-3 border-b border-white/10">
                <motion.span
                  key={results.roi}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-4xl font-heading font-bold text-accent"
                >
                  {results.roi}%
                </motion.span>
                <p className="text-[11px] text-dark-section-foreground/50">Projected ROI</p>
              </div>
              {[results.line1, results.line2, results.line3].map((line) => (
                <div key={line.label} className="flex justify-between text-xs">
                  <span className="text-dark-section-foreground/60">{line.label}</span>
                  <span className="font-semibold">{fmt(line.value)}</span>
                </div>
              ))}
              <div className="pt-2 border-t border-white/10 flex justify-between text-sm font-bold">
                <span>Annual Value</span>
                <span className="text-accent">{fmt(results.total)}</span>
              </div>
              <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" className="block pt-2">
                <Button size="sm" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground text-xs gap-1 font-semibold">
                  <Calendar className="w-3.5 h-3.5" /> Book Free Clarity Call
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </a>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

function SliderRow({ label, value, onChange, min, max, step, format, icon }: {
  label: string; value: number; onChange: (v: number) => void;
  min: number; max: number; step: number; format: (v: number) => string;
  icon: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5 font-medium text-foreground/80">{icon} {label}</span>
        <span className="font-heading font-bold text-accent text-sm">{format(value)}</span>
      </div>
      <Slider value={[value]} onValueChange={([v]) => onChange(v)} min={min} max={max} step={step} />
    </div>
  );
}

export default InlineROICalculator;

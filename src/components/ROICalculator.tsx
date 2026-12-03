import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Calendar, TrendingUp, DollarSign, Clock, Target, ArrowRight } from "lucide-react";
import ScrollReveal from "@/components/ScrollReveal";

const CALENDLY_URL = "https://koalendar.com/e/meet-with-lyman-montgomery";

interface SliderInputProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  icon: React.ReactNode;
}

const SliderInput = ({ label, value, onChange, min, max, step, format, icon }: SliderInputProps) => (
  <div className="space-y-3">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-sm font-body font-medium text-foreground/80">
        {icon}
        {label}
      </div>
      <span className="text-lg font-heading font-bold text-accent">{format(value)}</span>
    </div>
    <Slider
      value={[value]}
      onValueChange={([v]) => onChange(v)}
      min={min}
      max={max}
      step={step}
      className="w-full"
    />
    <div className="flex justify-between text-[11px] text-muted-foreground font-body">
      <span>{format(min)}</span>
      <span>{format(max)}</span>
    </div>
  </div>
);

const ROICalculator = () => {
  const [revenue, setRevenue] = useState(150000);
  const [hoursWasted, setHoursWasted] = useState(10);
  const [teamSize, setTeamSize] = useState(5);
  const [turnoverRate, setTurnoverRate] = useState(20);

  const results = useMemo(() => {
    // Revenue growth: coaching typically yields 15-30% improvement
    const revenueGrowth = revenue * 0.20;
    // Time saved: reduce wasted hours by 60%
    const hoursSaved = hoursWasted * 0.6 * 52;
    const timeSavingsValue = hoursSaved * 75; // $75/hr avg value
    // Turnover reduction: coaching reduces turnover by ~40%
    const turnoverReduction = turnoverRate * 0.4;
    const turnoverSavings = teamSize * (turnoverReduction / 100) * 45000; // avg cost to replace
    // Total ROI
    const totalAnnualValue = revenueGrowth + timeSavingsValue + turnoverSavings;
    const coachingInvestment = 12000; // approximate annual coaching cost
    const roi = Math.round(((totalAnnualValue - coachingInvestment) / coachingInvestment) * 100);

    return {
      revenueGrowth,
      hoursSaved: Math.round(hoursSaved),
      timeSavingsValue,
      turnoverReduction,
      turnoverSavings,
      totalAnnualValue,
      roi: Math.max(roi, 0),
    };
  }, [revenue, hoursWasted, teamSize, turnoverRate]);

  const formatCurrency = (v: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(v);

  return (
    <section className="py-16 md:py-24 bg-background relative overflow-hidden" id="roi-calculator">
      {/* Subtle background accent */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/[0.03] rounded-full blur-[100px] -translate-y-1/2 translate-x-1/4" />

      <div className="container mx-auto px-4 relative z-10">
        <ScrollReveal>
          <p className="text-center text-sm uppercase tracking-[0.2em] text-accent font-body font-semibold mb-3">
            See Your Potential
          </p>
          <h2 className="text-center font-heading text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            Coaching ROI Calculator
          </h2>
          <p className="text-center text-muted-foreground font-body max-w-2xl mx-auto mb-12">
            Discover the measurable impact coaching can have on your business.
            Adjust the sliders to match your current situation.
          </p>
        </ScrollReveal>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 max-w-5xl mx-auto">
          {/* Input Panel */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="bg-card rounded-2xl border border-border/50 p-6 md:p-8 shadow-sm space-y-8"
          >
            <h3 className="font-heading text-xl font-bold flex items-center gap-2">
              <Target className="w-5 h-5 text-accent" />
              Your Current Situation
            </h3>

            <SliderInput
              label="Annual Revenue"
              value={revenue}
              onChange={setRevenue}
              min={50000}
              max={2000000}
              step={10000}
              format={formatCurrency}
              icon={<DollarSign className="w-4 h-4 text-accent/60" />}
            />

            <SliderInput
              label="Hours Wasted Weekly (inefficiency)"
              value={hoursWasted}
              onChange={setHoursWasted}
              min={2}
              max={30}
              step={1}
              format={(v) => `${v} hrs`}
              icon={<Clock className="w-4 h-4 text-accent/60" />}
            />

            <SliderInput
              label="Team Size"
              value={teamSize}
              onChange={setTeamSize}
              min={1}
              max={50}
              step={1}
              format={(v) => `${v} people`}
              icon={<Target className="w-4 h-4 text-accent/60" />}
            />

            <SliderInput
              label="Annual Employee Turnover"
              value={turnoverRate}
              onChange={setTurnoverRate}
              min={5}
              max={60}
              step={1}
              format={(v) => `${v}%`}
              icon={<TrendingUp className="w-4 h-4 text-accent/60" />}
            />
          </motion.div>

          {/* Results Panel */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="bg-dark-section text-dark-section-foreground rounded-2xl p-6 md:p-8 space-y-6 relative overflow-hidden"
          >
            {/* Glow */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-accent/10 rounded-full blur-[80px]" />

            <h3 className="font-heading text-xl font-bold flex items-center gap-2 relative z-10">
              <TrendingUp className="w-5 h-5 text-accent" />
              Your Projected Impact
            </h3>

            {/* ROI Badge */}
            <div className="relative z-10 text-center py-6 border-b border-white/10">
              <motion.div
                key={results.roi}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
              >
                <span className="text-6xl md:text-7xl font-heading font-bold text-accent">
                  {results.roi}%
                </span>
                <p className="text-sm text-dark-section-foreground/60 font-body mt-1">
                  Estimated Return on Investment
                </p>
              </motion.div>
            </div>

            {/* Breakdown */}
            <div className="space-y-4 relative z-10">
              <ResultRow
                label="Revenue Growth (20%)"
                value={formatCurrency(results.revenueGrowth)}
              />
              <ResultRow
                label={`Time Saved (${results.hoursSaved} hrs/yr)`}
                value={formatCurrency(results.timeSavingsValue)}
              />
              <ResultRow
                label={`Turnover Savings (${results.turnoverReduction.toFixed(0)}% reduction)`}
                value={formatCurrency(results.turnoverSavings)}
              />
              <div className="pt-4 border-t border-white/10">
                <ResultRow
                  label="Total Annual Value"
                  value={formatCurrency(results.totalAnnualValue)}
                  highlight
                />
              </div>
            </div>

            {/* CTA */}
            <div className="relative z-10 pt-4">
              <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer">
                <Button className="w-full btn-premium font-semibold h-12 text-[15px] gap-2">
                  <Calendar className="w-4 h-4" />
                  Unlock This Value — Book a Call
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </a>
              <p className="text-center text-[11px] text-dark-section-foreground/60 font-body mt-3">
                Free 30-minute clarity call. No obligation.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

const ResultRow = ({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) => (
  <div className="flex items-center justify-between">
    <span className={`text-sm font-body ${highlight ? "text-dark-section-foreground font-semibold" : "text-dark-section-foreground/70"}`}>
      {label}
    </span>
    <motion.span
      key={value}
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      className={`font-heading font-bold ${highlight ? "text-accent text-xl" : "text-dark-section-foreground text-base"}`}
    >
      {value}
    </motion.span>
  </div>
);

export default ROICalculator;

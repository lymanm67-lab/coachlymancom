import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Check, Star, Briefcase, ArrowRight, Clock } from "lucide-react";

const plans = [
  {
    name: "Prism Personal",
    monthlyPrice: 12.99,
    yearlyPrice: 99,
    yearlySaving: 56,
    badge: null,
    bestFor: "Individuals who want clarity over personal finances",
    features: [
      "Personal budgeting tools",
      "Spending categories",
      "Savings tracking",
      "Alerts and reminders",
      "Subscription awareness",
    ],
    cta: "Start My Financial Control System",
    accent: false,
  },
  {
    name: "Prism Premium Personal",
    monthlyPrice: 19.99,
    yearlyPrice: 149,
    yearlySaving: 90,
    badge: "Most Popular",
    badgeIcon: Star,
    bestFor: "Entrepreneurs who want deeper financial control",
    includesPrefix: "Everything in Personal, plus:",
    features: [
      "Cash flow forecasting",
      "Net worth tracking",
      "Bill negotiation workflows",
      "Credit issue guidance",
      "Tax prep organization",
    ],
    cta: "Start My Financial Control System",
    accent: true,
  },
  {
    name: "Prism Business Pro",
    monthlyPrice: 39.99,
    yearlyPrice: 349,
    yearlySaving: 130,
    badge: "Best for Business",
    badgeIcon: Briefcase,
    bestFor: "Entrepreneurs needing personal + business clarity",
    includesPrefix: "Everything in Premium, plus:",
    features: [
      "Personal & business dashboards",
      "Business expense planning",
      "Owner pay planning",
      "Profit & cash flow visibility",
      "Business tax readiness",
    ],
    cta: "Start My Financial Control System",
    accent: false,
  },
];

const PrismPricing = () => {
  const [annual, setAnnual] = useState(true);
  const [spotsLeft] = useState(() => Math.floor(Math.random() * 6) + 5); // 5-10

  return (
    <section id="prism-pricing" className="py-20 md:py-28 bg-[hsl(220_25%_8%)] text-white">
      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          {/* Scarcity */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[hsl(45_90%_55%/0.1)] border border-[hsl(45_90%_55%/0.2)] text-[hsl(45_90%_55%)] text-xs font-bold mb-5">
            <Clock className="w-3.5 h-3.5" />
            {spotsLeft} of 20 spots remaining at this price
          </div>

          <h2 className="font-heading text-display-sm md:text-display mb-3">
            Choose your level of financial control
          </h2>
          <p className="text-[hsl(220_15%_65%)] text-base mb-2">
            Once spots are filled, pricing increases.
          </p>

          {/* Toggle */}
          <div className="inline-flex items-center gap-3 bg-[hsl(220_25%_14%)] rounded-full p-1 border border-[hsl(220_20%_22%)] mt-4">
            <button
              onClick={() => setAnnual(false)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
                !annual ? "bg-[hsl(170_50%_45%)] text-white shadow" : "text-[hsl(220_15%_55%)]"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setAnnual(true)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${
                annual ? "bg-[hsl(170_50%_45%)] text-white shadow" : "text-[hsl(220_15%_55%)]"
              }`}
            >
              Annual
              <span className="text-[10px] font-bold bg-[hsl(45_90%_55%)] text-[hsl(220_25%_8%)] px-2 py-0.5 rounded-full">SAVE</span>
            </button>
          </div>
        </motion.div>

        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-5">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              className={`relative rounded-2xl p-5 flex flex-col ${
                plan.accent
                  ? "bg-gradient-to-b from-[hsl(170_50%_45%/0.12)] to-[hsl(220_25%_12%)] border-2 border-[hsl(170_50%_45%/0.4)] ring-1 ring-[hsl(170_50%_45%/0.15)]"
                  : "bg-[hsl(220_25%_12%)] border border-[hsl(220_20%_20%)]"
              }`}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              {plan.badge && (
                <div className={`absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${
                  plan.accent
                    ? "bg-[hsl(170_50%_45%)] text-white"
                    : "bg-[hsl(220_25%_18%)] text-[hsl(45_80%_55%)] border border-[hsl(45_80%_55%/0.3)]"
                }`}>
                  {plan.badgeIcon && <plan.badgeIcon className="w-3 h-3" />}
                  {plan.badge}
                </div>
              )}

              <h3 className="font-semibold text-lg mb-3 mt-2">{plan.name}</h3>

              <div className="mb-3">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold">
                    ${annual ? (plan.yearlyPrice / 12).toFixed(2) : plan.monthlyPrice.toFixed(2)}
                  </span>
                  <span className="text-sm text-[hsl(220_15%_55%)]">/mo</span>
                </div>
                {annual && (
                  <p className="text-xs font-semibold text-[hsl(140_50%_55%)] mt-1">
                    Save ${plan.yearlySaving}/year
                  </p>
                )}
              </div>

              <p className="text-xs text-[hsl(220_15%_55%)] mb-4">{plan.bestFor}</p>

              {plan.includesPrefix && (
                <p className="text-xs font-medium text-[hsl(170_50%_55%)] mb-2">{plan.includesPrefix}</p>
              )}

              <ul className="space-y-2 mb-6 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-[hsl(220_10%_75%)]">
                    <Check className="w-4 h-4 text-[hsl(170_50%_50%)] mt-0.5 flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>

              <Button
                className={`w-full font-semibold h-11 gap-2 ${
                  plan.accent
                    ? "bg-[hsl(170_50%_45%)] hover:bg-[hsl(170_50%_40%)] text-white shadow-lg shadow-[hsl(170_50%_45%/0.2)]"
                    : "bg-[hsl(220_25%_18%)] hover:bg-[hsl(220_25%_22%)] text-white border border-[hsl(220_20%_25%)]"
                }`}
              >
                {plan.cta}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PrismPricing;

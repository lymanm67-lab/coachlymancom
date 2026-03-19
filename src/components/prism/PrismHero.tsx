import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, BarChart3, Shield, TrendingUp, Briefcase } from "lucide-react";

const benefits = [
  { icon: BarChart3, text: "Budget smarter" },
  { icon: Shield, text: "Catch waste faster" },
  { icon: TrendingUp, text: "Plan with confidence" },
  { icon: Briefcase, text: "Manage personal & business in one app" },
];

const PrismHero = () => {
  return (
    <section id="prism-hero" className="relative overflow-hidden bg-[hsl(220_25%_8%)] text-white">
      {/* Subtle gradient orbs */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full bg-[hsl(200_60%_40%/0.08)] blur-[120px]" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-[hsl(170_50%_45%/0.06)] blur-[100px]" />

      <div className="container mx-auto px-4 py-20 md:py-28 lg:py-32 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide uppercase bg-[hsl(170_50%_45%/0.15)] text-[hsl(170_50%_65%)] border border-[hsl(170_50%_45%/0.2)] mb-6">
              Your Financial Control Center
            </span>
          </motion.div>

          <motion.h1
            className="font-heading text-display-lg md:text-display-xl leading-tight mb-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            Take Control of Your Money,{" "}
            <span className="bg-gradient-to-r from-[hsl(170_50%_55%)] to-[hsl(200_60%_55%)] bg-clip-text text-transparent">
              Personal Life & Business
            </span>{" "}
            in One Place
          </motion.h1>

          <motion.p
            className="text-lg md:text-xl text-[hsl(220_15%_75%)] max-w-3xl mx-auto mb-10 leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
          >
            Prism is more than a budgeting app. It helps you track spending, catch waste,
            organize your finances, plan ahead, and manage both personal and business money
            with clarity and confidence.
          </motion.p>

          <motion.div
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <a href="#prism-pricing">
              <Button size="lg" className="bg-[hsl(170_50%_45%)] hover:bg-[hsl(170_50%_40%)] text-white font-semibold text-base px-8 h-13 gap-2 shadow-lg shadow-[hsl(170_50%_45%/0.25)]">
                Start Your Free Trial
                <ArrowRight className="w-4 h-4" />
              </Button>
            </a>
            <a href="#prism-pricing">
              <Button size="lg" variant="outline" className="border-[hsl(220_15%_40%)] text-white hover:bg-[hsl(220_20%_15%)] font-medium text-base px-8 h-13">
                See Pricing
              </Button>
            </a>
          </motion.div>

          {/* Dashboard Mockup */}
          <motion.div
            className="relative max-w-4xl mx-auto mb-16"
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            <div className="rounded-2xl border border-[hsl(220_20%_20%)] bg-[hsl(220_25%_12%)] p-6 shadow-2xl">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-3 h-3 rounded-full bg-[hsl(0_70%_55%)]" />
                <div className="w-3 h-3 rounded-full bg-[hsl(45_80%_55%)]" />
                <div className="w-3 h-3 rounded-full bg-[hsl(140_50%_50%)]" />
                <span className="text-xs text-[hsl(220_15%_50%)] ml-2 font-medium">Prism Dashboard</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: "Monthly Budget", value: "$4,250", color: "hsl(170_50%_45%)" },
                  { label: "Subscriptions", value: "12 Active", color: "hsl(200_60%_55%)" },
                  { label: "Net Worth", value: "$127,340", color: "hsl(140_50%_50%)" },
                  { label: "Savings Goal", value: "78%", color: "hsl(45_80%_55%)" },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl bg-[hsl(220_25%_16%)] border border-[hsl(220_20%_22%)] p-4">
                    <p className="text-[10px] uppercase tracking-wider text-[hsl(220_15%_50%)] mb-1">{item.label}</p>
                    <p className="text-lg font-bold" style={{ color: item.color }}>{item.value}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-2 rounded-xl bg-[hsl(220_25%_16%)] border border-[hsl(220_20%_22%)] p-4 h-32 flex items-end gap-1">
                  {[40, 65, 50, 80, 55, 90, 70, 85, 60, 75, 95, 68].map((h, i) => (
                    <div key={i} className="flex-1 rounded-t" style={{ height: `${h}%`, background: `hsl(170 50% ${45 + i}%)` }} />
                  ))}
                </div>
                <div className="rounded-xl bg-[hsl(220_25%_16%)] border border-[hsl(220_20%_22%)] p-4">
                  <p className="text-[10px] uppercase tracking-wider text-[hsl(220_15%_50%)] mb-3">Alerts</p>
                  {["Subscription spike detected", "Bill due in 3 days", "Savings goal on track"].map((a, i) => (
                    <div key={i} className="flex items-center gap-2 mb-2 last:mb-0">
                      <div className={`w-1.5 h-1.5 rounded-full ${i === 0 ? "bg-[hsl(0_70%_55%)]" : i === 1 ? "bg-[hsl(45_80%_55%)]" : "bg-[hsl(140_50%_50%)]"}`} />
                      <span className="text-[11px] text-[hsl(220_15%_65%)]">{a}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Benefit strip */}
        <motion.div
          className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7 }}
        >
          {benefits.map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[hsl(220_25%_14%)] border border-[hsl(220_20%_20%)]">
              <div className="w-9 h-9 rounded-lg bg-[hsl(170_50%_45%/0.12)] flex items-center justify-center flex-shrink-0">
                <Icon className="w-4 h-4 text-[hsl(170_50%_55%)]" />
              </div>
              <span className="text-sm font-medium text-[hsl(220_10%_80%)]">{text}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default PrismHero;

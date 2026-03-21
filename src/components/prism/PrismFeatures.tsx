import { motion } from "framer-motion";
import { Wallet, Shield, Briefcase } from "lucide-react";
import prismCancelSubs from "@/assets/prism/prism-cancel-subscriptions.png";
import prismLowerBills from "@/assets/prism/prism-lower-bills.png";
import prismBusinessInsights from "@/assets/prism/prism-business-insights.png";

const featureGroups = [
  {
    icon: Wallet,
    title: "Gain Personal Clarity",
    color: "hsl(170 50% 45%)",
    image: prismCancelSubs,
    imageAlt: "Prism personal finance dashboard showing spending clarity and subscription detection",
    features: [
      "Zero-sum budgeting for total control",
      "Savings goals that keep you on track",
      "Spending categories with clear insights",
      "Monthly planning you can trust",
      "Alerts before bills surprise you",
      "Subscription detection to stop waste",
      "Recurring expense visibility at a glance",
    ],
  },
  {
    icon: Shield,
    title: "Take Control of Your Finances",
    color: "hsl(200 60% 55%)",
    image: prismLowerBills,
    imageAlt: "Prism financial control tools showing cash flow forecasting and bill negotiation",
    features: [
      "Cash flow forecasting to plan ahead",
      "Net worth tracking for the full picture",
      "Bill negotiation support to save money",
      "Credit issue tracking and guidance",
      "Tax prep organization year-round",
      "Expense review tools that find waste",
    ],
  },
  {
    icon: Briefcase,
    title: "Run Your Business With Confidence",
    color: "hsl(45 80% 55%)",
    image: prismBusinessInsights,
    imageAlt: "Prism business dashboard showing profit planning and tax readiness",
    features: [
      "Personal and business dashboards unified",
      "Owner pay planning for clarity",
      "Business expense tracking and review",
      "Profit planning to grow confidently",
      "Business cash flow visibility in real-time",
      "Tax readiness so you are always prepared",
      "Recurring business expense monitoring",
      "Premium planning tools for growth",
    ],
  },
];

const PrismFeatures = () => {
  return (
    <section id="prism-features" className="py-20 md:py-28 bg-background">
      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-14"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="font-heading text-display-sm md:text-display text-foreground mb-4">
            Everything you need to stay in control
          </h2>
          <p className="text-muted-foreground text-lg">
            Built for entrepreneurs who want visibility, not just another dashboard.
          </p>
        </motion.div>

        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {featureGroups.map(({ icon: Icon, title, color, image, imageAlt, features }, i) => (
            <motion.div
              key={title}
              className="p-6 rounded-2xl bg-card border border-border flex flex-col"
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="rounded-xl overflow-hidden mb-5 bg-[hsl(220_25%_8%)]">
                <img src={image} alt={imageAlt} className="w-full h-48 object-cover object-top" />
              </div>

              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${color.replace(")", " / 0.12)")}` }}>
                  <Icon className="w-5 h-5" style={{ color }} />
                </div>
                <h3 className="font-semibold text-foreground text-lg">{title}</h3>
              </div>
              <ul className="space-y-2.5 flex-1">
                {features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                    <div className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: color }} />
                    {f}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        <motion.p
          className="text-center text-muted-foreground text-sm italic"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          Built for real life. From households to side hustles to serious business owners.
        </motion.p>
      </div>
    </section>
  );
};

export default PrismFeatures;

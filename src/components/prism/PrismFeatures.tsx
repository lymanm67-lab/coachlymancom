import { motion } from "framer-motion";
import { Wallet, Shield, Briefcase } from "lucide-react";
import prismCancelSubs from "@/assets/prism/prism-cancel-subscriptions.png";
import prismLowerBills from "@/assets/prism/prism-lower-bills.png";
import prismBusinessInsights from "@/assets/prism/prism-business-insights.png";

const featureGroups = [
  {
    icon: Wallet,
    title: "Personal Finance Features",
    color: "hsl(170 50% 45%)",
    image: prismCancelSubs,
    imageAlt: "Prism subscription management — find and cancel subscriptions you don't need",
    features: [
      "Zero-sum budgeting",
      "Savings goals",
      "Spending categories",
      "Monthly planning",
      "Alerts & reminders",
      "Subscription detection",
      "Recurring expense awareness",
    ],
  },
  {
    icon: Shield,
    title: "Financial Control Features",
    color: "hsl(200 60% 55%)",
    image: prismLowerBills,
    imageAlt: "Prism bill negotiation — lower your monthly bills automatically",
    features: [
      "Cash flow forecasting",
      "Net worth tracking",
      "Bill negotiation support workflows",
      "Credit issue tracking & guidance",
      "Tax prep organization",
      "Expense review tools",
    ],
  },
  {
    icon: Briefcase,
    title: "Business Pro Features",
    color: "hsl(45 80% 55%)",
    image: prismBusinessInsights,
    imageAlt: "Prism business insights — advanced tax estimates and smart tax strategy",
    features: [
      "Personal & business dashboards",
      "Owner pay planning",
      "Business expense tracking & review",
      "Profit planning",
      "Business cash flow visibility",
      "Tax readiness support",
      "Recurring business expense monitoring",
      "Premium planning tools",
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
            Everything you need to stay financially focused
          </h2>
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
              {/* Feature screenshot */}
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
          Prism is built for real life — from households to side hustles to serious business owners.
        </motion.p>
      </div>
    </section>
  );
};

export default PrismFeatures;

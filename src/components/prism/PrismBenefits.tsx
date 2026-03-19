import { motion } from "framer-motion";
import { LayoutDashboard, Lightbulb, Target, Globe, CalendarCheck, BadgeDollarSign } from "lucide-react";
import prismCreditScan from "@/assets/prism/prism-credit-scan.png";
import prismSubsBills from "@/assets/prism/prism-subscriptions-bills.png";

const benefits = [
  {
    icon: LayoutDashboard,
    title: "All-in-one financial command center",
    desc: "Prism brings budgeting, subscription awareness, forecasting, net worth visibility, bill organization, and financial planning into one place.",
  },
  {
    icon: Lightbulb,
    title: "Clarity instead of chaos",
    desc: "See what is happening with your money, where it is leaking, and what needs attention next.",
  },
  {
    icon: Target,
    title: "Better decisions, not just more data",
    desc: "Prism helps you take action — cut waste, prepare for upcoming expenses, and plan more confidently.",
  },
  {
    icon: Globe,
    title: "Personal & business money in one ecosystem",
    desc: "For entrepreneurs and business professionals, Prism reduces the frustration of managing money across disconnected tools.",
  },
  {
    icon: CalendarCheck,
    title: "Less stress around bills, taxes & planning",
    desc: "Stay organized year-round so important dates, documents, and expenses do not sneak up on you.",
  },
  {
    icon: BadgeDollarSign,
    title: "Premium value that pays for itself",
    desc: "When you catch wasteful subscriptions, reduce avoidable spending, or stay organized for taxes, Prism can quickly return more value than it costs.",
  },
];

const PrismBenefits = () => {
  return (
    <section className="py-20 md:py-28 bg-muted/30">
      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-14"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="font-heading text-display-sm md:text-display text-foreground mb-4">
            Why Prism Is Worth More Than a Basic Budget App
          </h2>
        </motion.div>

        {/* Feature showcase with screenshots */}
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 mb-14">
          <motion.div
            className="rounded-2xl overflow-hidden shadow-xl border border-border"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <img
              src={prismSubsBills}
              alt="Prism helps cancel subscriptions, lower bills, and make smarter financial decisions"
              className="w-full h-auto"
            />
          </motion.div>
          <motion.div
            className="rounded-2xl overflow-hidden shadow-xl border border-border"
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <img
              src={prismCreditScan}
              alt="Prism credit report scan — fix credit issues faster, find errors, dispute smarter, build your score"
              className="w-full h-auto"
            />
          </motion.div>
        </div>

        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {benefits.map(({ icon: Icon, title, desc }, i) => (
            <motion.div
              key={title}
              className="group p-6 rounded-2xl bg-card border border-border hover:border-[hsl(170_50%_45%/0.3)] transition-all duration-300 hover:shadow-lg"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <div className="w-12 h-12 rounded-xl bg-[hsl(170_50%_45%/0.1)] flex items-center justify-center mb-4 group-hover:bg-[hsl(170_50%_45%/0.15)] transition-colors">
                <Icon className="w-6 h-6 text-[hsl(170_50%_45%)]" />
              </div>
              <h3 className="font-semibold text-foreground text-lg mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PrismBenefits;

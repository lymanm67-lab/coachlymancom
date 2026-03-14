import { motion } from "framer-motion";
import { fadeUp, staggerContainer } from "@/lib/motion";
import { Award, BookOpen, Mic, Shield, Users, Star } from "lucide-react";

const credentials = [
  { icon: Shield, label: "Master Six Sigma Black Belt" },
  { icon: Users, label: "Executive Leadership Consultant" },
  { icon: Award, label: "Compliance & Operational Strategist" },
  { icon: BookOpen, label: "Published Author" },
  { icon: Mic, label: "International Speaker" },
  { icon: Star, label: "Certified Executive Coach" },
];

const testimonials = [
  {
    quote: "Dr. Montgomery transformed our agency's compliance systems. We went from dreading audits to passing with zero citations.",
    name: "Agency Director",
    role: "DODD Provider Agency",
  },
  {
    quote: "The FocusOS framework gave us the operational clarity we needed to scale from 20 to 60 employees in 18 months.",
    name: "Healthcare Executive",
    role: "Home Health Organization",
  },
  {
    quote: "His coaching helped me find purpose at the intersection of faith and leadership. Life-changing experience.",
    name: "Ministry Leader",
    role: "Community Church",
  },
];

interface Props {
  variant?: "full" | "compact";
  showTestimonials?: boolean;
}

const FunnelAuthoritySection = ({ variant = "full", showTestimonials = true }: Props) => {
  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <motion.div
          variants={staggerContainer(0.08)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-4xl mx-auto"
        >
          {/* Authority Header */}
          <motion.div variants={fadeUp} className="text-center mb-12">
            <p className="text-accent font-semibold font-body text-sm uppercase tracking-wider mb-3">
              Your Guide
            </p>
            <h2 className="font-heading text-3xl font-bold mb-4">
              Dr. Lyman A. Montgomery III
            </h2>
            <p className="text-muted-foreground font-body max-w-2xl mx-auto">
              With decades of experience transforming organizations, Dr. Montgomery has helped hundreds of agencies, leaders, and entrepreneurs build sustainable systems for excellence.
            </p>
          </motion.div>

          {/* Credentials Grid */}
          <motion.div variants={fadeUp} className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-12">
            {credentials.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-3 p-3 rounded-lg bg-background border border-border">
                <div className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4 text-accent" />
                </div>
                <span className="text-sm font-body font-medium">{label}</span>
              </div>
            ))}
          </motion.div>

          {/* Testimonials */}
          {showTestimonials && variant === "full" && (
            <motion.div variants={fadeUp} className="grid md:grid-cols-3 gap-4">
              {testimonials.map((t, i) => (
                <div key={i} className="p-5 rounded-xl bg-background border border-border">
                  <div className="flex gap-0.5 mb-3">
                    {[...Array(5)].map((_, j) => (
                      <Star key={j} className="w-3.5 h-3.5 fill-accent text-accent" />
                    ))}
                  </div>
                  <p className="text-sm font-body text-muted-foreground mb-4 italic">
                    "{t.quote}"
                  </p>
                  <div>
                    <p className="text-sm font-semibold font-body">{t.name}</p>
                    <p className="text-xs text-muted-foreground font-body">{t.role}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </motion.div>
      </div>
    </section>
  );
};

export default FunnelAuthoritySection;

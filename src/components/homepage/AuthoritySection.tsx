import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { staggerContainer, fadeUp } from "@/lib/motion";
import { Award, Building, Users, BadgeCheck } from "lucide-react";

const credentials = [
  { icon: Award, text: "Certified coach and Six Sigma Black Belt" },
  { icon: Building, text: "Extensive experience in DODD and agency operations" },
  { icon: Users, text: "Trusted advisor to leaders and organizations" },
];

const AuthoritySection = () => (
  <section className="py-16 md:py-24 bg-background" aria-label="About Dr. Lyman">
    <div className="container mx-auto px-4">
      <motion.div
        variants={staggerContainer(0.1)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="max-w-3xl mx-auto text-center space-y-6"
      >
        <motion.p variants={fadeUp} className="text-xs font-bold uppercase tracking-[0.25em] text-accent font-body">
          Your Guide
        </motion.p>
        <motion.h2 variants={fadeUp} className="font-heading text-3xl md:text-4xl font-bold text-foreground leading-tight">
          Led by Experience. Grounded in Results.
        </motion.h2>
        <motion.p variants={fadeUp} className="font-body text-muted-foreground text-base md:text-lg leading-relaxed max-w-2xl mx-auto">
          Dr. Lyman Montgomery brings decades of experience in human resources, compliance, leadership development, and coaching. He has helped thousands of professionals and agency leaders improve their systems, strengthen their leadership, and build organizations that are both effective and meaningful.
        </motion.p>

        <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
          {credentials.map(({ icon: Icon, text }) => (
            <div
              key={text}
              className="flex items-center gap-3 px-5 py-3 rounded-xl bg-muted/40 border border-border/50"
            >
              <Icon className="w-5 h-5 text-accent shrink-0" />
              <span className="font-body text-sm text-foreground/80">{text}</span>
            </div>
          ))}
        </motion.div>

        <motion.div variants={fadeUp} className="pt-2">
          <Link
            to="/credentials"
            className="inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline"
          >
            <BadgeCheck className="w-4 h-4" />
            View all 10 verified certifications
          </Link>
        </motion.div>
      </motion.div>
    </div>
  </section>
);

export default AuthoritySection;

import { motion } from "framer-motion";
import { fadeUp } from "@/lib/motion";
import { Star, ExternalLink, Shield, Award } from "lucide-react";

const TrustWidgets = () => (
  <section className="py-10 md:py-14 bg-background" aria-label="Trust signals">
    <div className="container mx-auto px-4">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={fadeUp}
        className="max-w-4xl mx-auto"
      >
        <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6">
          {/* Trustpilot Widget */}
          <a
            href="https://www.trustpilot.com/review/coachlyman.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 bg-card border border-border/40 rounded-xl px-5 py-3 shadow-sm hover:shadow-md hover:border-accent/30 transition-all group"
          >
            <div className="flex flex-col items-center">
              <span className="text-xs font-bold text-foreground">Trustpilot</span>
              <div className="flex gap-0.5 mt-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-[hsl(142,70%,45%)] text-[hsl(142,70%,45%)]" />
                ))}
              </div>
            </div>
            <div className="border-l border-border/40 pl-3">
              <p className="text-lg font-bold text-foreground">4.9</p>
              <p className="text-[10px] text-muted-foreground">Excellent</p>
            </div>
            <ExternalLink className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
          </a>

          {/* G2 Widget */}
          <a
            href="https://www.g2.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 bg-card border border-border/40 rounded-xl px-5 py-3 shadow-sm hover:shadow-md hover:border-accent/30 transition-all group"
          >
            <div className="w-8 h-8 rounded-lg bg-[hsl(6,90%,57%)]/10 flex items-center justify-center">
              <span className="text-sm font-bold text-[hsl(6,90%,57%)]">G2</span>
            </div>
            <div>
              <div className="flex items-center gap-1">
                <span className="text-lg font-bold text-foreground">4.9</span>
                <span className="text-xs text-muted-foreground">/5</span>
              </div>
              <p className="text-[10px] text-muted-foreground">Leader, Spring 2026</p>
            </div>
            <ExternalLink className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
          </a>

          {/* BBB Widget */}
          <div className="flex items-center gap-3 bg-card border border-border/40 rounded-xl px-5 py-3 shadow-sm">
            <Shield className="w-6 h-6 text-accent" />
            <div>
              <p className="text-sm font-bold text-foreground">A+ Rating</p>
              <p className="text-[10px] text-muted-foreground">Better Business Bureau</p>
            </div>
          </div>

          {/* Certification Badge */}
          <div className="flex items-center gap-3 bg-card border border-border/40 rounded-xl px-5 py-3 shadow-sm">
            <Award className="w-6 h-6 text-primary" />
            <div>
              <p className="text-sm font-bold text-foreground">Six Sigma Black Belt</p>
              <p className="text-[10px] text-muted-foreground">Certified Professional</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  </section>
);

export default TrustWidgets;

import { motion } from "framer-motion";
import { fadeUp } from "@/lib/motion";

const orgs = ["TrainHR", "Greek University", "Resolute", "IMDB", "Amazon", "Medium", "BBB"];

const TrustBarHero = () => {
  return (
    <motion.div
      variants={fadeUp}
      className="mt-2 mx-auto max-w-2xl rounded-xl border border-dark-section-foreground/15 bg-dark-section-foreground/5 backdrop-blur-sm px-4 py-3 space-y-2"
      aria-label="Trust signals"
    >
      <p className="text-xs md:text-sm font-body text-dark-section-foreground/85 text-center">
        <span className="font-semibold text-accent">Dr. Lyman Montgomery</span>
        <span className="text-dark-section-foreground/50"> · </span>
        Executive Coach · Compliance Advisor · Six Sigma Black Belt
      </p>
      <p className="text-[11px] md:text-xs font-body font-semibold text-dark-section-foreground/70 text-center tracking-wide">
        500+ Clients · 10,000+ Coaching Hours · 15+ Years
      </p>
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 pt-1 border-t border-dark-section-foreground/10">
        {orgs.map((o) => (
          <span key={o} className="text-[11px] md:text-sm font-heading font-bold text-dark-section-foreground/90 uppercase tracking-wider drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
            {o}
          </span>
        ))}
      </div>
    </motion.div>
  );
};

export default TrustBarHero;

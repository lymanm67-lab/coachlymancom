import { motion } from "framer-motion";
import { fadeUp } from "@/lib/motion";

const mediaLogos = [
  { name: "TechBullion", url: "https://techbullion.com/how-to-pass-a-dodd-site-visit-audit-a-step-by-step-compliance-guide-for-ohio-providers/" },
  { name: "Time Business News", url: "https://timebusinessnews.com/from-crisis-to-clarity-dr-lyman-montgomerys-blueprint-for-scaling-dodd-agencies/" },
  { name: "USA News", url: "https://usanews.com/newsroom/From_Compliance_To_Clarity_Strategies_For_Scaling_With_Purpose_And_Precision" },
  { name: "The NY Telegraph", url: "https://thenytelegraph.com/finding-clarity-in-chaos-how-one-coach-helps-high-achievers-reclaim-purpose/" },
  { name: "Resolute Magazine", url: "https://www.resolutemag.com/articles/greek-life-christian-faith-lyman-montgomery-sacred-not-sinful" },
  { name: "Influencer Daily", url: "https://influencerdaily.com/navigating-the-compliance-maze-how-dr-lyman-montgomery-and-fdca-empower-dodd-agencies-to-thrive/" },
  { name: "The Insider Weekly", url: "https://theinsiderweekly.com/faith-based-approach-to-clarity-and-purpose-transforms-lives-of-high-achievers/" },
  { name: "Presentainer", url: "https://heyzine.com/flip-book/c989238e72.html#page/18" },
  { name: "Amazon", url: "https://www.amazon.com/stores/Dr.-Lyman-A.-Montgomery/author/B0DBHY1TYC" },
  { name: "IMDB", url: "https://www.imdb.com/name/nm16aborede/" },
];

const AsSeenInBar = () => (
  <section className="py-8 md:py-10 bg-muted/30 border-y border-border/20" aria-label="As seen in">
    <div className="container mx-auto px-4">
      <motion.p
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="text-center text-[10px] md:text-xs uppercase tracking-[0.25em] text-muted-foreground font-body font-bold mb-6"
      >
        As Featured In
      </motion.p>
      <div className="flex flex-wrap items-center justify-center gap-x-6 md:gap-x-10 gap-y-4 max-w-5xl mx-auto">
        {mediaLogos.map((logo, i) => (
          <motion.a
            key={logo.name}
            href={logo.url}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05, duration: 0.4 }}
            className="px-4 py-2 rounded-lg bg-card/50 border border-border/30 hover:border-accent/30 hover:bg-accent/5 transition-all group"
          >
            <span className="text-xs md:text-sm font-heading font-bold text-muted-foreground group-hover:text-foreground transition-colors">
              {logo.name}
            </span>
          </motion.a>
        ))}
      </div>
    </div>
  </section>
);

export default AsSeenInBar;

import { ExternalLink, Newspaper } from "lucide-react";
import { motion } from "framer-motion";

const RESOLUTE_URL = "https://www.resolutemag.com/articles/greek-life-christian-faith-lyman-montgomery-sacred-not-sinful";

const BookPressMention = () => (
  <section className="py-20 relative overflow-hidden">
    <div className="absolute inset-0 bg-gradient-to-br from-foreground/95 to-foreground" />
    <div className="absolute top-1/2 right-0 w-[400px] h-[400px] bg-energy/10 rounded-full blur-3xl -translate-y-1/2" />

    <div className="container mx-auto px-4 relative z-10">
      <div className="max-w-4xl mx-auto text-center space-y-8">
        <div className="flex items-center justify-center gap-2 text-energy">
          <Newspaper className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-[0.2em]">As Featured In</span>
        </div>

        <motion.a
          href={RESOLUTE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group block max-w-2xl mx-auto rounded-2xl border-2 border-background/10 bg-background/5 p-8 md:p-10 hover:border-primary/40 transition-all duration-300"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          whileHover={{ y: -4 }}
        >
          <h3 className="text-2xl md:text-3xl font-bold text-background mb-3 group-hover:text-gradient transition-colors">
            Resolute Magazine
          </h3>
          <p className="text-background/60 text-lg leading-relaxed mb-4">
            "Greek Life and Christian Faith Can Coexist. Just Ask Dr. Lyman Montgomery."
          </p>
          <p className="text-background/40 text-sm mb-6 leading-relaxed">
            An in-depth interview exploring Dr. Montgomery's research, personal journey through Greek life, 
            and the biblical framework behind <em>Sacred, Not Sinful</em>.
          </p>
          <span className="inline-flex items-center gap-2 text-secondary font-bold group-hover:underline">
            Read the Full Interview <ExternalLink className="w-4 h-4" />
          </span>
        </motion.a>
      </div>
    </div>
  </section>
);

export default BookPressMention;

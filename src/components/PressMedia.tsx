import { ExternalLink, Newspaper, Mic, Award, Film, GraduationCap, BookOpen } from "lucide-react";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp, lineGrow, textReveal } from "@/lib/motion";
import { useMagneticHover } from "@/hooks/useMagneticHover";

const MEDIA_APPEARANCES = [
  { icon: Newspaper, outlet: "Resolute Magazine", title: "Greek Life and Christian Faith Can Coexist. Just Ask Dr. Lyman Montgomery.", type: "Interview", url: "https://www.resolutemag.com/articles/greek-life-christian-faith-lyman-montgomery-sacred-not-sinful", featured: true },
  { icon: Newspaper, outlet: "VoyageOhio", title: "Inspiring Conversations with Dr. Lyman Montgomery of Focused Driven Lifestyle Coaching LLC", type: "Interview", url: "https://voyageohio.com/interview/inspiring-conversations-with-dr-lyman-montgomery-of-focused-driven-lifestyle-coaching-llc", featured: true },
  { icon: Newspaper, outlet: "The Coach Space", title: "When 'I Can't' Is Really a Sign You're Ready for Change", type: "Article", url: "https://thecoachspace.com/blog/when-i-cant-is-really-a-sign-youre-ready-for-change/" },
  { icon: Mic, outlet: "Pipelineology Podcast", title: "AI Partners: Harnessing Technology Without Losing the Human Touch", type: "Podcast", url: "https://www.pipelineology.com/e4/" },
  { icon: Newspaper, outlet: "EINPresswire / Religion Press Releases", title: "New Book Sacred, Not Sinful Challenges Debate on Faith and Greek Life", type: "Press Release", url: "https://www.religionpressreleases.com/article/859377270-new-book-sacred-not-sinful-challenges-debate-on-faith-and-greek-life-in-black-communities" },
  { icon: Newspaper, outlet: "Journal of Cyber Policy", title: "Dr. Lyman Montgomery Introduces CLEAR Framework for High-Achieving Professionals", type: "Press Release", url: "https://journalofcyberpolicy.com/dr-lyman-montgomery-introduces-clear-framework-for-high-achieving-professionals/" },
  { icon: Film, outlet: "IMDB", title: "Featured in the Award-Winning Documentary 'UnMASKing Hope'", type: "Documentary", url: "https://www.imdb.com/name/nm16698372/", featured: true },
  { icon: GraduationCap, outlet: "Greek University", title: "Faculty Speaker & Leadership Coach", type: "Profile", url: "https://greekuniversity.org/lyman/" },
  { icon: Award, outlet: "TrainHR", title: "Compliance Expert & Featured Speaker", type: "Speaker Profile", url: "https://www.trainhrlearning.com/control/speakerprofile?speaker_id=38850" },
  { icon: Award, outlet: "GlobalCompliancePanel", title: "Compliance Expert & Featured Speaker", type: "Speaker Profile", url: "https://gcplearning.com/control/speakerprofile?speaker_id=62344" },
  { icon: Mic, outlet: "Refine & Shine Podcast", title: "The 5S Framework Nobody Tells You About — Until Now", type: "Podcast", url: "https://refineandshinepodcast.com/episodes/the-5s-framework-nobody-tells-you-about-until-now" },
  { icon: BookOpen, outlet: "Amazon Author Page", title: "Published Works by Dr. Lyman A. Montgomery III", type: "Author", url: "https://www.amazon.com/Lyman-A-Montgomery-III/e/B072YW5443" },
  { icon: Newspaper, outlet: "Medium", title: "Leadership, Faith & Compliance Insights", type: "Blog", url: "https://medium.com/@Lymanmontgomery" },
  { icon: Mic, outlet: "YouTube", title: "Featured Podcast Appearance", type: "Podcast", url: "https://www.youtube.com/watch?v=bbxRkkorhWo" },
];

const FeaturedCard = ({ item, i }: { item: typeof MEDIA_APPEARANCES[0]; i: number }) => {
  const Icon = item.icon;
  const { springX, springY, handleMouseMove, handleMouseLeave } = useMagneticHover(0.12);
  return (
    <motion.a
      variants={fadeUp}
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: springX, y: springY }}
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="group relative rounded-2xl border border-dark-section-foreground/10 bg-card/5 backdrop-blur-sm p-8 hover:border-accent/40 transition-colors duration-300 hover:shadow-[var(--shadow-elegant)] block"
    >
      <div className="flex items-center gap-2 mb-4">
        <Icon className="w-5 h-5 text-accent" />
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-accent">{item.type}</span>
      </div>
      <h3 className="font-body text-xl md:text-2xl font-bold text-dark-section-foreground group-hover:text-accent transition-colors leading-snug mb-4">
        {item.title}
      </h3>
      <span className="text-sm text-dark-section-foreground/50 flex items-center gap-1.5">
        {item.outlet} <ExternalLink className="w-3.5 h-3.5" />
      </span>
    </motion.a>
  );
};

const PressMedia = () => {
  const featured = MEDIA_APPEARANCES.filter((m) => m.featured);
  const rest = MEDIA_APPEARANCES.filter((m) => !m.featured);

  return (
    <section className="py-28 bg-dark-section relative overflow-hidden" aria-label="Press and media appearances">
      <div className="absolute top-0 right-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-6xl mx-auto">
          <motion.div
            variants={staggerContainer(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mb-16"
          >
            <motion.div variants={lineGrow} className="w-12 h-1 bg-accent mb-6 rounded-full" />
            <div className="grid lg:grid-cols-2 gap-8 items-end">
              <motion.h2 variants={textReveal} className="font-heading text-4xl md:text-5xl font-bold text-dark-section-foreground">
                Press & Media
              </motion.h2>
              <motion.p variants={fadeUp} className="text-lg text-dark-section-foreground/60 font-body leading-relaxed lg:pb-1">
                Dr. Lyman Montgomery has been featured in publications, podcasts, and platforms nationwide.
              </motion.p>
            </div>
          </motion.div>

          <motion.div
            variants={staggerContainer(0.12)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 gap-6 mb-8"
          >
            {featured.map((item, i) => (
              <FeaturedCard key={i} item={item} i={i} />
            ))}
          </motion.div>

          <motion.div
            variants={staggerContainer(0.06)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-30px" }}
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {rest.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.a
                  key={i}
                  variants={fadeUp}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ y: -4, scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className="group flex flex-col gap-3 rounded-xl border border-dark-section-foreground/10 bg-card/5 p-5 hover:border-accent/30 hover:bg-card/10 transition-colors duration-200"
                >
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-accent flex-shrink-0" />
                    <span className="text-xs font-bold uppercase tracking-wider text-accent">{item.type}</span>
                  </div>
                  <h3 className="font-body text-sm font-bold leading-snug text-dark-section-foreground group-hover:text-accent transition-colors line-clamp-2">
                    {item.title}
                  </h3>
                  <span className="mt-auto text-xs text-dark-section-foreground/60 flex items-center gap-1">
                    {item.outlet} <ExternalLink className="w-3 h-3" />
                  </span>
                </motion.a>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default PressMedia;

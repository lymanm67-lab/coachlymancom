import { ExternalLink, Newspaper, Mic, Award, Film, GraduationCap } from "lucide-react";
import { motion } from "framer-motion";

const MEDIA_APPEARANCES = [
  {
    icon: Newspaper,
    outlet: "Resolute Magazine",
    title: "Greek Life and Christian Faith Can Coexist. Just Ask Dr. Lyman Montgomery.",
    type: "Interview",
    url: "https://www.resolutemag.com/articles/greek-life-christian-faith-lyman-montgomery-sacred-not-sinful",
    featured: true,
  },
  {
    icon: Mic,
    outlet: "Pipelineology Podcast",
    title: "AI Partners: Harnessing Technology Without Losing the Human Touch",
    type: "Podcast",
    url: "https://www.pipelineology.com/e4/",
  },
  {
    icon: Newspaper,
    outlet: "EINPresswire / Religion Press Releases",
    title: "New Book Sacred, Not Sinful Challenges Debate on Faith and Greek Life",
    type: "Press Release",
    url: "https://www.religionpressreleases.com/article/859377270-new-book-sacred-not-sinful-challenges-debate-on-faith-and-greek-life-in-black-communities",
  },
  {
    icon: Newspaper,
    outlet: "Journal of Cyber Policy",
    title: "Dr. Lyman Montgomery Introduces CLEAR Framework for High-Achieving Professionals",
    type: "Press Release",
    url: "https://journalofcyberpolicy.com/dr-lyman-montgomery-introduces-clear-framework-for-high-achieving-professionals/",
  },
  {
    icon: Film,
    outlet: "IMDB",
    title: "Featured in the Award-Winning Documentary 'UnMASKing Hope'",
    type: "Documentary",
    url: "https://www.imdb.com/name/nm16698372/",
    featured: true,
  },
  {
    icon: GraduationCap,
    outlet: "Greek University",
    title: "Faculty Speaker & Leadership Coach",
    type: "Profile",
    url: "https://greekuniversity.org/lyman/",
  },
  {
    icon: Award,
    outlet: "TrainHR",
    title: "Compliance Expert & Featured Speaker",
    type: "Speaker Profile",
    url: "https://www.trainhrlearning.com/control/speakerprofile?speaker_id=38850",
  },
  {
    icon: Award,
    outlet: "GlobalCompliancePanel",
    title: "Compliance Expert & Featured Speaker",
    type: "Speaker Profile",
    url: "https://gcplearning.com/control/speakerprofile?speaker_id=62344",
  },
  {
    icon: Mic,
    outlet: "Refine & Shine Podcast",
    title: "The 5S Framework Nobody Tells You About — Until Now",
    type: "Podcast",
    url: "https://refineandshinepodcast.com/episodes/the-5s-framework-nobody-tells-you-about-until-now",
  },
];

const PressMedia = () => {
  const featured = MEDIA_APPEARANCES.filter((m) => m.featured);
  const rest = MEDIA_APPEARANCES.filter((m) => !m.featured);

  return (
    <section className="py-28 bg-dark-section relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-6xl mx-auto">
          {/* Editorial header */}
          <div className="mb-16">
            <div className="w-12 h-1 bg-accent mb-6 rounded-full" />
            <div className="grid lg:grid-cols-2 gap-8 items-end">
              <h2 className="font-heading text-4xl md:text-5xl font-bold text-dark-section-foreground">
                Press & Media
              </h2>
              <p className="text-lg text-dark-section-foreground/60 font-body leading-relaxed lg:pb-1">
                Dr. Lyman Montgomery has been featured in publications, podcasts, and platforms nationwide.
              </p>
            </div>
          </div>

          {/* Featured items — large cards */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {featured.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.a
                  key={i}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.1 }}
                  className="group relative rounded-2xl border border-dark-section-foreground/10 bg-card/5 backdrop-blur-sm p-8 hover:border-accent/40 transition-all duration-300 hover:shadow-[var(--shadow-elegant)]"
                >
                  <div className="flex items-center gap-2 mb-4">
                    <Icon className="w-5 h-5 text-accent" />
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-accent">{item.type}</span>
                  </div>
                  <h3 className="font-heading text-xl md:text-2xl font-bold text-dark-section-foreground group-hover:text-accent transition-colors leading-snug mb-4">
                    {item.title}
                  </h3>
                  <span className="text-sm text-dark-section-foreground/50 flex items-center gap-1.5">
                    {item.outlet} <ExternalLink className="w-3.5 h-3.5" />
                  </span>
                </motion.a>
              );
            })}
          </div>

          {/* Rest — compact editorial list */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {rest.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.a
                  key={i}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: i * 0.05 }}
                  className="group flex flex-col gap-3 rounded-xl border border-dark-section-foreground/10 bg-card/5 p-5 hover:border-accent/30 hover:bg-card/10 transition-all duration-200"
                >
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-accent flex-shrink-0" />
                    <span className="text-xs font-bold uppercase tracking-wider text-accent">{item.type}</span>
                  </div>
                  <h3 className="font-heading text-sm font-bold leading-snug text-dark-section-foreground group-hover:text-accent transition-colors line-clamp-2">
                    {item.title}
                  </h3>
                  <span className="mt-auto text-xs text-dark-section-foreground/40 flex items-center gap-1">
                    {item.outlet} <ExternalLink className="w-3 h-3" />
                  </span>
                </motion.a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default PressMedia;

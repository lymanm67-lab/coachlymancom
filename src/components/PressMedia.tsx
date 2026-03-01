import { ExternalLink, Newspaper, Mic, Award, Film, GraduationCap } from "lucide-react";
import { motion } from "framer-motion";

const MEDIA_APPEARANCES = [
  { icon: Newspaper, outlet: "Resolute Magazine", title: "Greek Life and Christian Faith Can Coexist. Just Ask Dr. Lyman Montgomery.", type: "Interview", url: "https://www.resolutemag.com/articles/greek-life-christian-faith-lyman-montgomery-sacred-not-sinful" },
  { icon: Mic, outlet: "Pipelineology Podcast", title: "AI Partners: Harnessing Technology Without Losing the Human Touch", type: "Podcast", url: "https://www.pipelineology.com/e4/" },
  { icon: Newspaper, outlet: "EINPresswire", title: "New Book Sacred, Not Sinful Challenges Debate on Faith and Greek Life", type: "Press Release", url: "https://www.religionpressreleases.com/article/859377270-new-book-sacred-not-sinful-challenges-debate-on-faith-and-greek-life-in-black-communities" },
  { icon: Newspaper, outlet: "Journal of Cyber Policy", title: "Dr. Lyman Montgomery Introduces CLEAR Framework for Professionals", type: "Press Release", url: "https://journalofcyberpolicy.com/dr-lyman-montgomery-introduces-clear-framework-for-high-achieving-professionals/" },
  { icon: Film, outlet: "IMDB", title: "Featured in Award-Winning Documentary 'UnMASKing Hope'", type: "Documentary", url: "https://www.imdb.com/name/nm16698372/" },
  { icon: GraduationCap, outlet: "Greek University", title: "Faculty Speaker & Leadership Coach", type: "Profile", url: "https://greekuniversity.org/lyman/" },
  { icon: Award, outlet: "TrainHR", title: "Compliance Expert & Featured Speaker", type: "Speaker Profile", url: "https://www.trainhrlearning.com/control/speakerprofile?speaker_id=38850" },
  { icon: Award, outlet: "GlobalCompliancePanel", title: "Compliance Expert & Featured Speaker", type: "Speaker Profile", url: "https://gcplearning.com/control/speakerprofile?speaker_id=62344" },
  { icon: Mic, outlet: "Refine & Shine Podcast", title: "The 5S Framework Nobody Tells You About — Until Now", type: "Podcast", url: "https://refineandshinepodcast.com/episodes/the-5s-framework-nobody-tells-you-about-until-now" },
];

const PressMedia = () => (
  <section className="py-24 bg-muted/30 relative overflow-hidden">
    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

    <div className="container mx-auto px-4 relative z-10">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary mb-4 font-body">As Seen In</p>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-black mb-4">
            Press & <span className="text-gradient">Media</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto font-body">
            Featured in publications, podcasts, and platforms nationwide.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {MEDIA_APPEARANCES.map((item, i) => {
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
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="group flex flex-col gap-3 rounded-xl border-2 border-border bg-card p-5 hover:border-primary/40 hover:shadow-[var(--shadow-elegant)] transition-all duration-300 hover:-translate-y-1"
              >
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-primary flex-shrink-0" />
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    {item.type}
                  </span>
                </div>
                <h3 className="font-heading text-sm font-bold leading-snug group-hover:text-primary transition-colors line-clamp-2">
                  {item.title}
                </h3>
                <span className="mt-auto text-xs text-muted-foreground flex items-center gap-1">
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

export default PressMedia;

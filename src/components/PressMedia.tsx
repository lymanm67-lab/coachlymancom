import { ExternalLink, Newspaper, Mic, Award, Film, GraduationCap } from "lucide-react";

const MEDIA_APPEARANCES = [
  {
    icon: Newspaper,
    outlet: "Resolute Magazine",
    title: "Greek Life and Christian Faith Can Coexist. Just Ask Dr. Lyman Montgomery.",
    type: "Interview",
    url: "https://www.resolutemag.com/articles/greek-life-christian-faith-lyman-montgomery-sacred-not-sinful",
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
    title: "New Book Sacred, Not Sinful Challenges Debate on Faith and Greek Life in Black Communities",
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

const PressMedia = () => (
  <section className="py-20 bg-muted/30">
    <div className="container mx-auto px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">
            Press & Media
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Dr. Lyman Montgomery has been featured in publications, podcasts, and platforms nationwide.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {MEDIA_APPEARANCES.map((item, i) => {
            const Icon = item.icon;
            return (
              <a
                key={i}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col gap-3 rounded-xl border border-border bg-background p-5 hover:border-accent/40 hover:shadow-md transition-all duration-200"
              >
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-accent flex-shrink-0" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-accent">
                    {item.type}
                  </span>
                </div>
                <h3 className="font-heading text-sm font-bold leading-snug group-hover:text-accent transition-colors line-clamp-2">
                  {item.title}
                </h3>
                <span className="mt-auto text-xs text-muted-foreground flex items-center gap-1">
                  {item.outlet} <ExternalLink className="w-3 h-3" />
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  </section>
);

export default PressMedia;

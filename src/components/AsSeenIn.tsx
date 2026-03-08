import ScrollReveal from "@/components/ScrollReveal";

const logos = [
  { name: "IMDB", url: "https://www.imdb.com/name/nm16698372/", initials: "IMDB" },
  { name: "Amazon", url: "https://www.amazon.com/Lyman-A-Montgomery-III/e/B072YW5443", initials: "A" },
  { name: "TrainHR", url: "https://www.trainhrlearning.com/control/speakerprofile?speaker_id=38850", initials: "THR" },
  { name: "Greek University", url: "https://greekuniversity.org/lyman/", initials: "GU" },
  { name: "Resolute Magazine", url: "https://www.resolutemag.com/articles/greek-life-christian-faith-lyman-montgomery-sacred-not-sinful", initials: "RM" },
  { name: "Medium", url: "https://medium.com/@Lymanmontgomery", initials: "M" },
  { name: "BBB", url: "https://www.bbb.org", initials: "BBB" },
  { name: "Pipelineology", url: "https://www.pipelineology.com/e4/", initials: "P" },
];

const AsSeenIn = () => (
  <section className="py-12 md:py-16 bg-muted/30 border-y border-border/30" aria-label="As seen in media logos">
    <div className="container mx-auto px-4">
      <ScrollReveal>
        <p className="text-center text-sm uppercase tracking-[0.2em] text-muted-foreground font-body font-semibold mb-8">
          As Featured In
        </p>
      </ScrollReveal>

      <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-5 max-w-5xl mx-auto">
        {logos.map((logo) => (
          <a
            key={logo.name}
            href={logo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-accent/5 transition-colors min-h-[44px]"
          >
            <span className="w-10 h-10 rounded-lg bg-foreground/[0.06] flex items-center justify-center text-xs font-heading font-bold text-foreground/60 group-hover:text-accent group-hover:bg-accent/10 transition-colors">
              {logo.initials}
            </span>
            <span className="text-sm md:text-base font-heading font-bold text-foreground/60 group-hover:text-accent transition-colors duration-300">
              {logo.name}
            </span>
          </a>
        ))}
      </div>
    </div>
  </section>
);

export default AsSeenIn;

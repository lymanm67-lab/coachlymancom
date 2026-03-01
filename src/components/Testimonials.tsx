import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Quote, Play } from "lucide-react";

const testimonials = [
  {
    quote: "The coaching experience completely transformed how I approach my career and leadership. I went from feeling stuck to having a clear path forward with actionable strategies that actually work.",
    name: "Jeff T.",
    title: "Senior Operations Manager",
    context: "Leadership Coaching Client",
  },
  {
    quote: "Dr. Lyman helped me see that my faith and my letters don't have to be at war. For the first time in years, I feel whole — not divided.",
    name: "Danielle R.",
    title: "Soror & Youth Pastor",
    context: "Sacred Greeks Participant",
  },
  {
    quote: "We were drowning in compliance issues before working with Dr. Montgomery. Within 90 days, we had clear policies, trained staff, and passed our review with zero citations.",
    name: "Marcus W.",
    title: "DODD Agency Owner",
    context: "FocusOS Compliance Client",
  },
  {
    quote: "I've worked with coaches before, but Dr. Lyman is different. He doesn't just motivate — he equips. I now lead with clarity, confidence, and conviction.",
    name: "Tanya S.",
    title: "Nonprofit Executive Director",
    context: "Focused Driven Coaching Client",
  },
  {
    quote: "His workshop on identity and leadership was the most impactful two hours our fraternity chapter has experienced. Real, raw, and rooted in truth.",
    name: "Brandon K.",
    title: "Chapter President, Omega Psi Phi",
    context: "Speaking & Workshop Attendee",
  },
];

const Testimonials = () => {
  const [videoLoaded, setVideoLoaded] = useState(false);
  return (
    <section className="py-24 bg-gradient-to-br from-muted/50 to-background">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Success Stories
          </h2>
          <p className="text-xl text-muted-foreground">
            Real transformations from people who invested in their growth
          </p>
        </div>

        {/* Video Testimonial */}
        <div className="max-w-4xl mx-auto mb-16">
          <Card className="hover:shadow-[var(--shadow-elegant)] transition-all border-2 overflow-hidden">
            <CardContent className="p-0">
              <div className="relative aspect-video bg-muted">
                {videoLoaded ? (
                  <iframe
                    src="https://www.youtube.com/embed/6jPG8bFetCE?autoplay=1"
                    className="absolute inset-0 w-full h-full"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title="Client Testimonials – Dr. Lyman Montgomery"
                  />
                ) : (
                  <button
                    onClick={() => setVideoLoaded(true)}
                    className="absolute inset-0 w-full h-full cursor-pointer group"
                    aria-label="Play video testimonial"
                  >
                    <img
                      src="https://img.youtube.com/vi/6jPG8bFetCE/hqdefault.jpg"
                      alt="Video testimonial thumbnail"
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center group-hover:bg-black/40 transition-colors">
                      <div className="w-16 h-16 rounded-full bg-accent flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                        <Play className="w-7 h-7 text-accent-foreground ml-1" />
                      </div>
                    </div>
                  </button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Written Testimonials */}
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <Card
              key={i}
              className="border-2 hover:border-accent/30 hover:shadow-lg transition-all"
            >
              <CardContent className="pt-6 flex flex-col h-full">
                <Quote className="w-8 h-8 text-accent/30 mb-4 flex-shrink-0" />
                <p className="text-muted-foreground italic leading-relaxed flex-1 mb-6">
                  "{t.quote}"
                </p>
                <div className="border-t pt-4">
                  <p className="font-bold">{t.name}</p>
                  <p className="text-sm text-muted-foreground">{t.title}</p>
                  <p className="text-xs text-accent font-medium mt-1">{t.context}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;

import { useState, useEffect } from "react";
import { Star, Quote } from "lucide-react";

const testimonials = [
  { name: "Pastor James W.", role: "Senior Pastor, Atlanta", text: "Coach Lyman transformed how I lead my congregation. The rejection resilience training was a game-changer." },
  { name: "Dr. Keisha M.", role: "HR Director, Fortune 500", text: "Our compliance scores jumped 40% after implementing FocusOS. The ROI was immediate and measurable." },
  { name: "Marcus T.", role: "Agency Owner", text: "I went from avoiding sales calls to closing $50K deals. The CAN'T Framework rewired my approach entirely." },
  { name: "Rev. Angela D.", role: "Ministry Leader", text: "Sacred Greeks gave our leadership team a biblical framework that actually works in modern ministry." },
  { name: "Brian K.", role: "Executive Coach", text: "The Shattered Masks assessment revealed blind spots I'd missed for years. Profound transformation." },
  { name: "Tamara L.", role: "Nonprofit Director", text: "50,000+ leaders coached — and you can feel that experience in every interaction. Truly world-class." },
];

const HeroTestimonialStrip = () => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % testimonials.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const t = testimonials[current];

  return (
    <div className="w-full bg-background/60 backdrop-blur-md border-y border-border/50">
      <div className="container mx-auto px-4 py-3">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-3 min-h-[48px]">
          <Quote className="w-4 h-4 text-accent shrink-0 opacity-60 hidden sm:block" />
          <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-3 overflow-hidden w-full">
            <p
              key={current}
              className="text-xs sm:text-sm text-foreground/80 font-body italic line-clamp-2 sm:line-clamp-1 animate-fade-in text-center sm:text-left"
            >
              "{t.text}"
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                ))}
              </div>
              <span className="text-xs text-muted-foreground font-medium whitespace-nowrap">
                — {t.name}, {t.role}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroTestimonialStrip;

import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import ScrollReveal from "@/components/ScrollReveal";

const QuizReinforcement = () => {
  return (
    <section className="py-16 md:py-20 bg-dark-section text-dark-section-foreground relative overflow-hidden" aria-label="Take the assessment">
      <div className="absolute inset-0 opacity-[0.04]">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-accent rounded-full blur-[100px]" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <ScrollReveal>
          <div className="max-w-2xl mx-auto text-center space-y-5">
            <div className="w-12 h-1 bg-accent rounded-full mx-auto" />
            <h2 className="font-heading text-2xl md:text-3xl font-bold leading-tight">
              Clarity starts with the right diagnosis
            </h2>
            <div className="space-y-3 font-body text-dark-section-foreground/70 text-base leading-relaxed">
              <p>Most people don't struggle because they lack effort.</p>
              <p>They struggle because they are <strong className="text-dark-section-foreground/90">solving the wrong problem</strong>.</p>
              <p>This assessment identifies exactly where you are and what to do next.</p>
            </div>
            <div className="pt-2">
              <Link to="/quizzes">
                <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold text-base px-8 py-5 shadow-xl">
                  Find Your Path
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default QuizReinforcement;

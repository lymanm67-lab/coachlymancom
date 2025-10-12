import { Card, CardContent } from "@/components/ui/card";
import { Play } from "lucide-react";

const Testimonials = () => {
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
        
        <div className="max-w-4xl mx-auto">
          <Card className="hover:shadow-[var(--shadow-elegant)] transition-all border-2 overflow-hidden">
            <CardContent className="p-0">
              <div className="relative aspect-video bg-muted group cursor-pointer">
                <div className="absolute inset-0 flex items-center justify-center bg-primary/10 group-hover:bg-primary/20 transition-colors">
                  <div className="w-20 h-20 rounded-full bg-accent flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                    <Play className="w-8 h-8 text-white ml-1" fill="white" />
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-primary/90 to-transparent p-6">
                  <h3 className="text-2xl font-bold text-white mb-2">
                    From Workplace Frustration to Career Elevation
                  </h3>
                  <p className="text-white/90">Jeff's Coaching Success Story</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <div className="text-center mt-8">
            <p className="text-muted-foreground italic">
              "The coaching experience completely transformed how I approach my career and leadership. 
              I went from feeling stuck to having a clear path forward with actionable strategies that 
              actually work." - Jeff
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;

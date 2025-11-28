import { Card, CardContent } from "@/components/ui/card";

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
              <div className="relative aspect-video bg-muted">
                <iframe
                  src="https://player.vimeo.com/video/1066847542?badge=0&autopause=0&player_id=0&app_id=58479"
                  className="absolute inset-0 w-full h-full"
                  frameBorder="0"
                  allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media"
                  title="From Workplace Frustration to Career Elevation – Jeff's Coaching Success Story"
                />
              </div>
            </CardContent>
          </Card>
          
          <div className="text-center mt-8">
            <h3 className="text-2xl font-bold mb-2">
              From Workplace Frustration to Career Elevation
            </h3>
            <p className="text-muted-foreground italic">
              "The coaching experience completely transformed how I approach my career and leadership. 
              I went from feeling stuck to having a clear path forward with actionable strategies that 
              actually work." — Jeff
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;

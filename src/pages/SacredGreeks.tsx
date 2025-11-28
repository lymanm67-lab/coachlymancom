import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, BookOpen, Users, Calendar, ArrowRight } from "lucide-react";

const offerings = [
  {
    icon: BookOpen,
    title: "Biblical Teaching",
    description: "Solid scriptural foundation to help you understand your faith in the context of Greek life.",
  },
  {
    icon: Users,
    title: "Community",
    description: "Connect with other believers who share your journey in Black Greek Letter Organizations.",
  },
  {
    icon: Heart,
    title: "Practical Tools",
    description: "Resources to align ritual, service, and daily life with Scripture.",
  },
];

const SacredGreeks = () => {
  return (
    <div className="min-h-screen">
      <Header />
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 bg-gradient-to-br from-primary/10 to-background">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent to-accent/70 flex items-center justify-center mx-auto mb-6">
              <Heart className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Sacred Greeks Movement™
            </h1>
            <p className="text-xl md:text-2xl text-accent font-medium mb-4">
              Redeeming Culture Through Scripture and Community
            </p>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              For believers in Black Greek Letter Organizations who want to honor Jesus 
              without abandoning their letters. Find solid biblical teaching, honest conversations, 
              and practical tools to align faith and Greek life.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="bg-accent hover:bg-accent/90 text-white">
                <Calendar className="w-5 h-5 mr-2" />
                Schedule Consultation
              </Button>
              <Button size="lg" variant="outline">
                Visit SacredGreeks.com
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* What We Offer */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
              What Sacred Greeks Offers
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {offerings.map((offering, index) => {
                const Icon = offering.icon;
                return (
                  <Card key={index} className="border-2 hover:border-accent/30 transition-all text-center">
                    <CardContent className="pt-6">
                      <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
                        <Icon className="w-6 h-6 text-accent" />
                      </div>
                      <h3 className="text-xl font-bold mb-2">{offering.title}</h3>
                      <p className="text-muted-foreground">{offering.description}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Who This Is For */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-6">
              You Are Not Alone
            </h2>
            <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
              If you have wrestled with guilt, confusion, or pressure to denounce, you're not alone. 
              Sacred Greeks is where Christians in Black Greek life stop hiding and start healing.
            </p>
            
            <div className="bg-gradient-to-br from-accent/10 to-accent/5 rounded-2xl p-8 border border-accent/20">
              <p className="text-lg mb-4">Sacred Greeks is for you if:</p>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <ArrowRight className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <span>You feel torn between your walk with Christ and your organization</span>
                </li>
                <li className="flex items-start gap-3">
                  <ArrowRight className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <span>You've been told you need to "denounce" but it doesn't feel right</span>
                </li>
                <li className="flex items-start gap-3">
                  <ArrowRight className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <span>You want honest conversations about faith and Greek life</span>
                </li>
                <li className="flex items-start gap-3">
                  <ArrowRight className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <span>You love Jesus AND your letters</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-primary text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Find Peace, Not Pressure
          </h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Join the movement proving that faith and culture can coexist with integrity.
          </p>
          <Button size="lg" className="bg-white text-primary hover:bg-white/90">
            <Calendar className="w-5 h-5 mr-2" />
            Talk to Dr. Lyman
          </Button>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default SacredGreeks;

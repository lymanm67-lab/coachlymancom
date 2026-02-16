import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import EcosystemBanner from "@/components/EcosystemBanner";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, BookOpen, Users, Calendar, ArrowRight, Shield } from "lucide-react";
import { Link } from "react-router-dom";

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
      <Helmet>
        <title>Sacred Greeks | Faith and Greek Life Integration | Dr. Lyman Montgomery</title>
        <meta name="description" content="Sacred Greeks helps believers in Black Greek Letter Organizations reconcile faith, culture, and calling. Biblical teaching, community, and practical tools by Dr. Lyman Montgomery." />
        <link rel="canonical" href="https://coachlyman.com/sacred-greeks" />
        <meta property="og:title" content="Sacred Greeks | Identity and Faith Integration" />
        <meta property="og:description" content="For faith driven leaders and Greek Life members seeking clarity between faith, culture, and purpose. Part of the Focused Driven Leadership Ecosystem." />
        <meta property="og:url" content="https://coachlyman.com/sacred-greeks" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Sacred Greeks | Faith and Greek Life Integration" />
        <meta name="twitter:description" content="Helping Greek Life members and faith driven leaders reconcile calling, culture, and conviction." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
      </Helmet>
      <Header />
      <EcosystemBanner currentPage="sacred-greeks" />
      
      {/* Hero Section */}
      <section className="pt-24 lg:pt-8 pb-20 bg-gradient-to-br from-primary/10 to-background">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-secondary to-secondary/70 flex items-center justify-center mx-auto mb-6">
              <Heart className="w-8 h-8 text-secondary-foreground" />
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Sacred Greeks Movement
            </h1>
            <p className="text-xl md:text-2xl text-accent font-medium mb-4">
              Identity and Faith Integration
            </p>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              For believers in Black Greek Letter Organizations who want to honor Jesus 
              without abandoning their letters. Find solid biblical teaching, honest conversations, 
              and practical tools to align faith and Greek life.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer">
              <Button size="lg" className="bg-secondary hover:bg-secondary/90 text-secondary-foreground w-full">
                <Calendar className="w-5 h-5 mr-2" />
                Schedule Consultation
              </Button>
              </a>
              <a href="https://www.sacredgreeks.com" target="_blank" rel="noopener noreferrer">
                <Button size="lg" variant="outline" className="w-full">
                  Visit SacredGreeks.com
                </Button>
              </a>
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
              If you have wrestled with guilt, confusion, or pressure to denounce, you are not alone. 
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
                  <span>You have been told you need to denounce but it does not feel right</span>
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

      {/* Ecosystem Cross-Reference */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <h3 className="font-heading text-2xl md:text-3xl font-bold">
              Sacred Greeks is one part of a larger leadership ecosystem
            </h3>
            <p className="text-muted-foreground font-body text-lg max-w-2xl mx-auto">
              Sacred Greeks shapes the heart of the leader. Need systems, compliance, or operational support? Explore the other pathways Dr. Lyman has built for you.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
              <Link to="/focused-driven-compliance">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  <Shield className="w-5 h-5 mr-2" />
                  Explore FocusOS and Compliance
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link to="/">
                <Button variant="ghost" size="lg" className="w-full sm:w-auto text-accent">
                  View the Full Ecosystem
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-dark-section">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-dark-section-foreground">
            Find Peace, Not Pressure
          </h2>
          <p className="text-xl text-dark-section-foreground/80 mb-8 max-w-2xl mx-auto">
            Join the movement proving that faith and culture can coexist with integrity.
          </p>
          <a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer">
            <Button size="lg" className="bg-secondary hover:bg-secondary/90 text-secondary-foreground">
              <Calendar className="w-5 h-5 mr-2" />
              Talk to Dr. Lyman
            </Button>
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default SacredGreeks;

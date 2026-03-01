import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import EcosystemBanner from "@/components/EcosystemBanner";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Target, CheckCircle, Calendar, ArrowRight, Heart, Shield } from "lucide-react";
import { Link } from "react-router-dom";
import heroCoach from "@/assets/hero-coach.jpg";
import drLymanHeadshot from "@/assets/dr-lyman-headshot.png";
import heroBackground from "@/assets/hero-background.jpg";

const benefits = [
  "Cut through distractions and choose what really matters",
  "Protect your focus and follow through on priorities",
  "Align daily decisions with your deepest values",
  "Build sustainable habits that drive real transformation",
  "Walk into every room with calm confidence",
  "Reset, rebuild, and reclaim your purpose",
];

const FocusDrivenCoaching = () => {
  return (
    <div className="min-h-screen">
      <Helmet>
        <title>Focused Driven Coaching | Clarity, Discipline, Purpose | Dr. Lyman Montgomery</title>
        <meta name="description" content="Focused Driven Coaching helps high capacity leaders gain mental clarity, discipline, and direction. Personalized coaching by Dr. Lyman Montgomery. Visit focusosapp.com." />
        <link rel="canonical" href="https://coachlyman.com/focus-driven-coaching" />
        <meta property="og:title" content="Focused Driven Coaching | Personal Clarity and Leadership Alignment" />
        <meta property="og:description" content="Coaching frameworks that help leaders cut through distractions and align daily decisions with their deepest values. Explore the FocusOS App at focusosapp.com." />
        <meta property="og:url" content="https://coachlyman.com/focus-driven-coaching" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Focused Driven Coaching | Dr. Lyman Montgomery" />
        <meta name="twitter:description" content="Sharpen your focus, boost productivity, and build sustainable leadership habits. Explore the FocusOS App at focusosapp.com." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Focused Driven Coaching",
          provider: {
            "@type": "Person",
            name: "Dr. Lyman A. Montgomery",
            url: "https://coachlyman.com",
            sameAs: [
              "https://journalofcyberpolicy.com/dr-lyman-montgomery-introduces-clear-framework-for-high-achieving-professionals/",
              "https://www.pipelineology.com/e4/",
              "https://www.trainhrlearning.com/control/speakerprofile?speaker_id=38850",
              "https://gcplearning.com/control/speakerprofile?speaker_id=62344"
            ]
          },
          url: "https://coachlyman.com/focus-driven-coaching"
        })}</script>
      </Helmet>
      <Header />
      <EcosystemBanner currentPage="coaching" />
      
      {/* Hero Section with background image */}
      <section className="relative pt-24 lg:pt-8 pb-20 overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroCoach} alt="" className="w-full h-full object-cover" fetchPriority="high" />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/95 to-background/70" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/60" />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent to-accent/70 flex items-center justify-center mx-auto mb-6">
              <Target className="w-8 h-8 text-accent-foreground" />
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Focused Driven Coaching
            </h1>
            <p className="text-xl md:text-2xl text-accent font-medium mb-4">
              Personal Clarity and Leadership Alignment
            </p>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              Take control of your life with personalized coaching designed to sharpen your focus, 
              boost productivity, and create sustainable habits that lead to real transformation.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="https://www.focusosapp.com" target="_blank" rel="noopener noreferrer">
                <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground w-full">
                  <Calendar className="w-5 h-5 mr-2" />
                  Schedule Your Clarity Call
                </Button>
              </a>
              <a href="https://www.focusosapp.com" target="_blank" rel="noopener noreferrer">
                <Button size="lg" variant="outline" className="w-full">
                  FocusOS App
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* What You'll Achieve — with headshot */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
              What You Will Achieve
            </h2>
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 grid md:grid-cols-2 gap-4">
                {benefits.map((benefit, index) => (
                  <Card key={index} className="border-2 hover:border-accent/30 transition-all">
                    <CardContent className="flex items-start gap-3 p-4">
                      <CheckCircle className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                      <span>{benefit}</span>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="hidden lg:block">
                <div className="rounded-2xl overflow-hidden border-2 border-accent/20 shadow-lg sticky top-24">
                  <img
                    src={drLymanHeadshot}
                    alt="Dr. Lyman A. Montgomery"
                    className="w-full h-auto object-cover"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Who This Is For */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-6">
              Is This For You?
            </h2>
            <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
              Focused Driven Coaching is designed for professionals and leaders who are ready to stop surviving and start thriving.
            </p>
            
            <div className="bg-gradient-to-br from-accent/10 to-accent/5 rounded-2xl p-8 border border-accent/20">
              <p className="text-lg mb-4">This coaching is perfect for you if:</p>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <ArrowRight className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <span>Life feels scattered and you need to reset</span>
                </li>
                <li className="flex items-start gap-3">
                  <ArrowRight className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <span>You are a high performer who wants to achieve more with less stress</span>
                </li>
                <li className="flex items-start gap-3">
                  <ArrowRight className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <span>You want biblical, practical, and operational clarity, not just hype</span>
                </li>
                <li className="flex items-start gap-3">
                  <ArrowRight className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <span>You are ready to take action once you know what to do next</span>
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
              Coaching is one part of a larger leadership ecosystem
            </h3>
            <p className="text-muted-foreground font-body text-lg max-w-2xl mx-auto">
              Focused Driven Coaching helps you gain personal clarity. Explore the other pathways Dr. Lyman has built for identity integration and operational excellence.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
              <Link to="/sacred-greeks">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  <Heart className="w-5 h-5 mr-2" />
                  Explore Sacred Greeks
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link to="/focused-driven-compliance">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  <Shield className="w-5 h-5 mr-2" />
                  Explore FocusOS and Compliance
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
            <Link to="/">
              <Button variant="ghost" size="lg" className="text-accent">
                View the Full Ecosystem
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA with background image */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroBackground} alt="" className="w-full h-full object-cover" loading="lazy" />
          <div className="absolute inset-0 bg-foreground/85" />
        </div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-background">
            Ready to Master Your Focus?
          </h2>
          <p className="text-xl text-background/80 mb-8 max-w-2xl mx-auto">
            Schedule a free clarity call and discover how focused coaching can transform your life and leadership.
          </p>
          <a href="https://www.focusosapp.com" target="_blank" rel="noopener noreferrer">
            <Button size="lg" className="bg-secondary hover:bg-secondary/90 text-secondary-foreground">
              <Calendar className="w-5 h-5 mr-2" />
              Book Your Free Consultation
            </Button>
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default FocusDrivenCoaching;

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Target, CheckCircle, Calendar, ArrowRight } from "lucide-react";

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
      <Header />
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 bg-gradient-to-br from-primary/10 to-background">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent to-accent/70 flex items-center justify-center mx-auto mb-6">
              <Target className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Focused Driven Coaching™
            </h1>
            <p className="text-xl md:text-2xl text-accent font-medium mb-4">
              Clarity. Discipline. Purpose.
            </p>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              Take control of your life with personalized coaching designed to sharpen your focus, 
              boost productivity, and create sustainable habits that lead to real transformation.
            </p>
            <Button size="lg" className="bg-accent hover:bg-accent/90 text-white">
              <Calendar className="w-5 h-5 mr-2" />
              Schedule Your Clarity Call
            </Button>
          </div>
        </div>
      </section>

      {/* What You'll Achieve */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
              What You'll Achieve
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {benefits.map((benefit, index) => (
                <Card key={index} className="border-2 hover:border-accent/30 transition-all">
                  <CardContent className="flex items-start gap-3 p-4">
                    <CheckCircle className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                    <span>{benefit}</span>
                  </CardContent>
                </Card>
              ))}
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
                  <span>You're a high performer who wants to achieve more with less stress</span>
                </li>
                <li className="flex items-start gap-3">
                  <ArrowRight className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <span>You want biblical, practical, and operational clarity—not just hype</span>
                </li>
                <li className="flex items-start gap-3">
                  <ArrowRight className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <span>You're ready to take action once you know what to do next</span>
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
            Ready to Master Your Focus?
          </h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Schedule a free clarity call and discover how focused coaching can transform your life and leadership.
          </p>
          <Button size="lg" className="bg-white text-primary hover:bg-white/90">
            <Calendar className="w-5 h-5 mr-2" />
            Book Your Free Consultation
          </Button>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default FocusDrivenCoaching;

import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import EcosystemBanner from "@/components/EcosystemBanner";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, CheckCircle, Calendar, ArrowRight, FileText, Users, Heart } from "lucide-react";
import { Link } from "react-router-dom";

const services = [
  {
    icon: FileText,
    title: "Policy Development",
    description: "Clear, compliant policies that protect your organization and your people.",
  },
  {
    icon: Users,
    title: "Staff Training",
    description: "Equip your team to understand and follow compliance requirements.",
  },
  {
    icon: Shield,
    title: "Audit Preparation",
    description: "Stop scrambling before reviews. Build systems that keep you ready.",
  },
];

const benefits = [
  "Build clear policies and simple systems",
  "Prepare confidently for reviews and audits",
  "Close compliance gaps before they become problems",
  "Train staff who know what to do",
  "Respond wisely when something goes wrong",
  "Protect your license AND your people",
];

const FocusedDrivenCompliance = () => {
  return (
    <div className="min-h-screen">
      <Helmet>
        <title>FocusOS and Compliance Consulting | DODD Agency Support | Dr. Lyman Montgomery</title>
        <meta name="description" content="FocusOS and Focused Driven Compliance helps DODD and HCBS providers stay audit ready, scale operations, and build sustainable wealth. Consulting by Dr. Lyman Montgomery." />
        <link rel="canonical" href="https://coachlyman.com/focused-driven-compliance" />
        <meta property="og:title" content="FocusOS and Compliance Consulting | Structure, Compliance, Sustainable Wealth" />
        <meta property="og:description" content="Tools and consulting that help agency owners pass audits, retain talent, and scale responsibly. Part of the Focused Driven Leadership Ecosystem." />
        <meta property="og:url" content="https://coachlyman.com/focused-driven-compliance" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="FocusOS and Compliance Consulting | Dr. Lyman Montgomery" />
        <meta name="twitter:description" content="Protect your license. Protect your people. Compliance consulting for DODD and HCBS providers." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
      </Helmet>
      <Header />
      <EcosystemBanner currentPage="compliance" />
      
      {/* Hero Section */}
      <section className="pt-24 lg:pt-8 pb-20 bg-gradient-to-br from-primary/10 to-background">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent to-accent/70 flex items-center justify-center mx-auto mb-6">
              <Shield className="w-8 h-8 text-accent-foreground" />
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              FocusOS and Compliance Consulting
            </h1>
            <p className="text-xl md:text-2xl text-accent font-medium mb-4">
              Structure, Compliance, and Sustainable Wealth
            </p>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              For agency owners, HR professionals, and organizational leaders who want to 
              protect their license and their people. Build clear policies, simple systems, 
              and staff who know what to do.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer">
              <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground w-full">
                <Calendar className="w-5 h-5 mr-2" />
                Schedule Consultation
              </Button>
              </a>
              <a href="https://www.focuseddrivencompliance.com" target="_blank" rel="noopener noreferrer">
                <Button size="lg" variant="outline" className="w-full">
                  Visit FocusedDrivenCompliance.com
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
              How We Help
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {services.map((service, index) => {
                const Icon = service.icon;
                return (
                  <Card key={index} className="border-2 hover:border-accent/30 transition-all text-center">
                    <CardContent className="pt-6">
                      <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
                        <Icon className="w-6 h-6 text-accent" />
                      </div>
                      <h3 className="text-xl font-bold mb-2">{service.title}</h3>
                      <p className="text-muted-foreground">{service.description}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
              What You Will Achieve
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
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="bg-gradient-to-br from-accent/10 to-accent/5 rounded-2xl p-8 border border-accent/20">
              <h2 className="text-2xl font-bold mb-4">This Is For You If:</h2>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <ArrowRight className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <span>You are a DODD agency owner facing reviews or plans of correction</span>
                </li>
                <li className="flex items-start gap-3">
                  <ArrowRight className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <span>You carry the weight of staff, clients, and regulators</span>
                </li>
                <li className="flex items-start gap-3">
                  <ArrowRight className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <span>You want to stay compliant without losing your mission</span>
                </li>
                <li className="flex items-start gap-3">
                  <ArrowRight className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <span>You need structure and peace of mind</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Ecosystem Cross-Reference */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <h3 className="font-heading text-2xl md:text-3xl font-bold">
              FocusOS is one part of a larger leadership ecosystem
            </h3>
            <p className="text-muted-foreground font-body text-lg max-w-2xl mx-auto">
              FocusOS builds the structure that sustains the leader's mission. Need identity and faith integration? Explore Sacred Greeks, the other side of Dr. Lyman's ecosystem.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
              <Link to="/sacred-greeks">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  <Heart className="w-5 h-5 mr-2" />
                  Explore Sacred Greeks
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
            Protect Your License. Protect Your People.
          </h2>
          <p className="text-xl text-dark-section-foreground/80 mb-8 max-w-2xl mx-auto">
            Get the compliance support you need to stay open and serve longer.
          </p>
          <a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer">
            <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground">
              <Calendar className="w-5 h-5 mr-2" />
              Schedule Your Consultation
            </Button>
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default FocusedDrivenCompliance;

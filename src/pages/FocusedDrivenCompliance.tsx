import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, CheckCircle, Calendar, ArrowRight, FileText, Users } from "lucide-react";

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
    description: "Stop scrambling before reviews—build systems that keep you ready.",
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
      <Header />
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 bg-gradient-to-br from-primary/10 to-background">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent to-accent/70 flex items-center justify-center mx-auto mb-6">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Focused Driven Compliance™
            </h1>
            <p className="text-xl md:text-2xl text-accent font-medium mb-4">
              Where People and Compliance Align
            </p>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              For agency owners, HR professionals, and organizational leaders who want to 
              protect their license and their people. Build clear policies, simple systems, 
              and staff who know what to do.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="bg-accent hover:bg-accent/90 text-white">
                <Calendar className="w-5 h-5 mr-2" />
                Schedule Consultation
              </Button>
              <Button size="lg" variant="outline">
                Visit FocusedDrivenCompliance.com
              </Button>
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
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="bg-gradient-to-br from-accent/10 to-accent/5 rounded-2xl p-8 border border-accent/20">
              <h2 className="text-2xl font-bold mb-4">This Is For You If:</h2>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <ArrowRight className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <span>You're a DODD agency owner facing reviews or plan of corrections</span>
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

      {/* CTA */}
      <section className="py-20 bg-primary text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Protect Your License. Protect Your People.
          </h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Get the compliance support you need to stay open and serve longer.
          </p>
          <Button size="lg" className="bg-white text-primary hover:bg-white/90">
            <Calendar className="w-5 h-5 mr-2" />
            Schedule Your Consultation
          </Button>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default FocusedDrivenCompliance;

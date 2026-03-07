import { Card, CardContent } from "@/components/ui/card";
import { FileText, Users, Shield } from "lucide-react";

const services = [
  { icon: FileText, title: "Policy Development", description: "Clear, compliant policies that protect your organization and your people." },
  { icon: Users, title: "Staff Training", description: "Equip your team to understand and follow compliance requirements." },
  { icon: Shield, title: "Audit Preparation", description: "Stop scrambling before reviews. Build systems that keep you ready." },
];

const ComplianceServices = () => (
  <section className="py-20 bg-gradient-to-b from-muted/30 via-accent/5 to-muted/30">
    <div className="container mx-auto px-4">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">Your Transformation</h2>
        <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">We don't sell services — we deliver transformation. From reactive compliance to a <strong className="text-foreground">Rhythmic Lifestyle</strong> of proactive, sustainable operations.</p>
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
);

export default ComplianceServices;

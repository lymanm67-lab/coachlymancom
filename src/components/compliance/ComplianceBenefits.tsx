import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, ArrowRight } from "lucide-react";

const benefits = [
  "Build clear policies and simple systems",
  "Prepare confidently for reviews and audits",
  "Close compliance gaps before they become problems",
  "Train staff who know what to do",
  "Respond wisely when something goes wrong",
  "Protect your license AND your people",
];

const whoIsFor = [
  "You are a DODD agency owner facing reviews or plans of correction",
  "You carry the weight of staff, clients, and regulators",
  "You want to stay compliant without losing your mission",
  "You need structure and peace of mind",
];

const ComplianceBenefits = () => (
  <>
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">What You Will Achieve</h2>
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

    <section className="py-20 bg-gradient-to-br from-secondary/5 via-muted/30 to-accent/5">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-br from-accent/10 to-accent/5 rounded-2xl p-8 border border-accent/20">
            <h2 className="text-2xl font-bold mb-4">This Is For You If:</h2>
            <ul className="space-y-3">
              {whoIsFor.map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <ArrowRight className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  </>
);

export default ComplianceBenefits;

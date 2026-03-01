import { FileText, Users, Shield } from "lucide-react";
import { motion } from "framer-motion";

const services = [
  { icon: FileText, title: "Policy Development", description: "Clear, compliant policies that protect your organization and your people." },
  { icon: Users, title: "Staff Training", description: "Equip your team to understand and follow compliance requirements." },
  { icon: Shield, title: "Audit Preparation", description: "Stop scrambling before reviews. Build systems that keep you ready." },
];

const ComplianceServices = () => (
  <section className="py-24 bg-dark-section relative overflow-hidden noise-overlay">
    <div className="absolute top-0 left-0 w-80 h-80 bg-energy/10 rounded-full blur-3xl" />
    <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />

    <div className="container mx-auto px-4 relative z-10">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-energy mb-4">
            Our Services
          </span>
          <h2 className="text-3xl md:text-5xl font-bold text-dark-section-foreground mb-4">
            How We <span className="text-gradient">Help</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={index}
                className="group text-center p-8 rounded-2xl bg-dark-section-foreground/5 border border-dark-section-foreground/10 hover:border-primary/40 transition-all duration-300"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.12 }}
                whileHover={{ y: -6, boxShadow: "0 25px 60px -15px hsl(28 75% 45% / 0.2)" }}
              >
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:scale-110 transition-transform">
                  <Icon className="w-8 h-8 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-dark-section-foreground">{service.title}</h3>
                <p className="text-dark-section-foreground/50 leading-relaxed">{service.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  </section>
);

export default ComplianceServices;

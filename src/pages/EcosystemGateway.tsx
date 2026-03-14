import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer, textReveal, lineGrow } from "@/lib/motion";
import { ArrowRight, Building2, Briefcase, Church, GraduationCap, Compass } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const segments = [
  {
    id: "agency",
    icon: Building2,
    title: "Agency Owner or Healthcare Leader",
    description: "DODD provider agencies, healthcare organizations, and human services leaders seeking compliance and operational excellence.",
    route: "/compliance-scorecard",
    color: "hsl(var(--primary))",
  },
  {
    id: "business",
    icon: Briefcase,
    title: "Business Owner or Entrepreneur",
    description: "Entrepreneurs and business leaders looking for operational systems, leadership coaching, and strategic growth.",
    route: "/focus-driven-coaching",
    color: "hsl(var(--accent))",
  },
  {
    id: "ministry",
    icon: Church,
    title: "Pastor or Ministry Leader",
    description: "Faith-based leaders integrating purpose, leadership development, and organizational impact.",
    route: "/sacred-not-sinful",
    color: "hsl(var(--primary))",
  },
  {
    id: "greek",
    icon: GraduationCap,
    title: "Greek Life Member or Alumni",
    description: "Fraternity and sorority members exploring faith, leadership, and cultural transformation.",
    route: "/sacred-greeks",
    color: "hsl(var(--accent))",
  },
  {
    id: "leadership",
    icon: Compass,
    title: "Leadership Development Seeker",
    description: "Individuals seeking personal growth, coaching certification, and transformative leadership skills.",
    route: "/start-here",
    color: "hsl(var(--primary))",
  },
];

const EcosystemGateway = () => {
  const navigate = useNavigate();
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <>
      <Helmet>
        <title>Find Your Path | Coach Lyman Ecosystem</title>
        <meta name="description" content="Discover the right program, platform, or coaching path for your leadership journey. Dr. Lyman Montgomery's ecosystem serves agency owners, entrepreneurs, ministry leaders, and more." />
        <link rel="canonical" href="https://coachlyman.com/gateway" />
      </Helmet>

      <section className="relative min-h-screen flex items-center" style={{ background: "var(--gradient-dark)" }}>
        <div className="absolute inset-0 bg-[var(--gradient-radial-glow)] opacity-40" />
        <div className="container mx-auto px-4 py-20 relative z-10">
          <motion.div
            variants={staggerContainer(0.1)}
            initial="hidden"
            animate="visible"
            className="max-w-4xl mx-auto text-center mb-16"
          >
            <motion.div variants={lineGrow} className="w-16 h-1 bg-accent mx-auto mb-6 rounded-full" />
            <motion.p variants={fadeUp} className="text-accent font-semibold font-body text-sm uppercase tracking-wider mb-4">
              Coach Lyman Ecosystem
            </motion.p>
            <motion.h1 variants={textReveal} className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
              Which Best Describes You?
            </motion.h1>
            <motion.p variants={fadeUp} className="text-lg text-white/70 font-body max-w-2xl mx-auto">
              Select the path that fits your leadership journey. We'll guide you to the right programs, assessments, and resources.
            </motion.p>
          </motion.div>

          <motion.div
            variants={staggerContainer(0.08)}
            initial="hidden"
            animate="visible"
            className="max-w-4xl mx-auto grid gap-4"
          >
            {segments.map((seg) => (
              <motion.div key={seg.id} variants={fadeUp}>
                <Card
                  className="cursor-pointer border-border/50 hover:border-accent/60 transition-all duration-300 bg-card/80 backdrop-blur-sm"
                  onMouseEnter={() => setHoveredId(seg.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => {
                    sessionStorage.setItem("audience_segment", seg.id);
                    navigate(seg.route);
                  }}
                >
                  <CardContent className="p-6 flex items-center gap-5">
                    <div className="w-14 h-14 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0">
                      <seg.icon className="w-7 h-7 text-accent" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-heading text-lg font-bold mb-1">{seg.title}</h3>
                      <p className="text-sm text-muted-foreground font-body">{seg.description}</p>
                    </div>
                    <ArrowRight className={`w-5 h-5 transition-transform duration-300 text-accent ${hoveredId === seg.id ? "translate-x-1" : ""}`} />
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>

          {/* Authority footer */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="max-w-2xl mx-auto text-center mt-16"
          >
            <p className="text-white/50 font-body text-sm">
              Led by <span className="text-white/80 font-semibold">Dr. Lyman A. Montgomery III</span> — Master Six Sigma Black Belt, Executive Coach, Compliance Advisor, Published Author & International Speaker
            </p>
          </motion.div>
        </div>
      </section>
    </>
  );
};

export default EcosystemGateway;

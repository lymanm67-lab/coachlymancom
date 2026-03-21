import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer, textReveal, lineGrow } from "@/lib/motion";
import { ArrowRight, Building2, GraduationCap, Compass, Shield, Award, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useAudienceSegment, type AudienceSegment } from "@/hooks/useAudienceSegment";

const segments = [
  {
    id: "agency",
    icon: Building2,
    title: "Agency Owner or Entrepreneur",
    description: "Build a compliant, structured business that protects your revenue, passes audits, and scales with confidence.",
    color: "hsl(var(--primary))",
  },
  {
    id: "coaching",
    icon: Compass,
    title: "Leadership Development Seeker",
    description: "Gain clarity, confidence, and direction through coaching that helps you grow personally and lead effectively.",
    color: "hsl(var(--accent))",
  },
  {
    id: "greek",
    icon: GraduationCap,
    title: "Pastor, Ministry Leader, or Greek Life Member",
    description: "Explore faith, leadership, and identity with clarity, and learn how to align your beliefs, influence, and calling.",
    color: "hsl(var(--primary))",
  },
];

const EcosystemGateway = () => {
  const navigate = useNavigate();
  const { setSegment } = useAudienceSegment();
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
              Find Your Path to Clarity, Control, and Calling
            </motion.h1>
            <motion.p variants={fadeUp} className="text-lg text-white/70 font-body max-w-2xl mx-auto mb-6">
              No more guessing what to fix, what to build, or what comes next. We help you build structure, gain control, and move forward with confidence. Start by choosing the path that best fits where you are right now.
            </motion.p>
            <motion.p variants={fadeUp} className="text-white/60 font-body text-base italic max-w-2xl mx-auto mb-8">
              When everything feels important, but nothing feels clear, it becomes hard to lead, grow, or make the right next move.
            </motion.p>
            <motion.div variants={fadeUp} className="flex flex-wrap items-center justify-center gap-6">
              <span className="inline-flex items-center gap-2 text-sm text-white/50 font-medium font-body">
                <Shield className="w-4 h-4 text-accent" /> Trusted by Agency Owners
              </span>
              <span className="inline-flex items-center gap-2 text-sm text-white/50 font-medium font-body">
                <Award className="w-4 h-4 text-accent" /> Trusted by Leaders
              </span>
              <span className="inline-flex items-center gap-2 text-sm text-white/50 font-medium font-body">
                <Star className="w-4 h-4 text-accent" /> Trusted by Professionals Nationwide
              </span>
            </motion.div>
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
                    setSegment(seg.id as AudienceSegment);
                    navigate("/");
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

          {/* Empathy statement */}
          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="max-w-3xl mx-auto text-center mt-8 text-white/60 font-body text-base italic"
          >
            When everything feels important, but nothing feels clear, it becomes hard to lead, grow, or make the right next move.
          </motion.p>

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

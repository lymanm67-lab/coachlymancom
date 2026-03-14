import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer, lineGrow } from "@/lib/motion";
import { Play, Key, ClipboardCheck, Calendar, Map, CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const steps = [
  {
    icon: Play,
    title: "Welcome Video",
    description: "Watch Dr. Montgomery's personal welcome message and overview of your journey ahead.",
    action: "Watch Welcome Video",
    completed: false,
  },
  {
    icon: Key,
    title: "Access Your Platforms",
    description: "Get your login credentials for FocusOS, the Leadership Network, and all included resources.",
    action: "Access Platforms",
    completed: false,
  },
  {
    icon: ClipboardCheck,
    title: "Complete Your Assessment",
    description: "Take your initial compliance or leadership assessment so we can personalize your roadmap.",
    action: "Start Assessment",
    completed: false,
  },
  {
    icon: Calendar,
    title: "Schedule Your Kickoff Call",
    description: "Book your first strategy session to review your assessment results and set goals.",
    action: "Book Kickoff Call",
    completed: false,
  },
  {
    icon: Map,
    title: "Review Your Roadmap",
    description: "Access your personalized implementation roadmap with weekly milestones and resources.",
    action: "View Roadmap",
    completed: false,
  },
];

const ClientOnboarding = () => {
  return (
    <>
      <Helmet>
        <title>Welcome Aboard | Coach Lyman</title>
        <meta name="description" content="Your onboarding journey starts here. Complete each step to get the most from your program." />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <section className="relative min-h-[40vh] flex items-center" style={{ background: "var(--gradient-dark)" }}>
        <div className="absolute inset-0 bg-[var(--gradient-radial-glow)] opacity-40" />
        <div className="container mx-auto px-4 py-16 relative z-10 text-center">
          <motion.div variants={staggerContainer(0.1)} initial="hidden" animate="visible" className="max-w-2xl mx-auto">
            <motion.div variants={lineGrow} className="w-16 h-1 bg-accent mx-auto mb-6 rounded-full" />
            <motion.h1 variants={fadeUp} className="font-heading text-4xl md:text-5xl font-bold text-white mb-4">
              Welcome to the Journey
            </motion.h1>
            <motion.p variants={fadeUp} className="text-white/70 font-body text-lg">
              Complete each step below to get started with your program. We're excited to work with you.
            </motion.p>
          </motion.div>
        </div>
      </section>

      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto space-y-4">
            {steps.map((step, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                <Card className="border-border hover:border-accent/40 transition-colors">
                  <CardContent className="p-6 flex items-start gap-5">
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                        {step.completed ? (
                          <CheckCircle2 className="w-6 h-6 text-green-500" />
                        ) : (
                          <step.icon className="w-6 h-6 text-accent" />
                        )}
                      </div>
                      <span className="text-xs font-bold text-muted-foreground mt-1">Step {i + 1}</span>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-heading font-bold mb-1">{step.title}</h3>
                      <p className="text-sm text-muted-foreground font-body mb-3">{step.description}</p>
                      <Button size="sm" variant={step.completed ? "outline" : "default"} className="text-xs">
                        {step.completed ? "Completed ✓" : step.action}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default ClientOnboarding;

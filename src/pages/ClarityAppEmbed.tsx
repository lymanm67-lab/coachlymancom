import { Helmet } from "react-helmet-async";
import { ExternalLink, Sparkles, Users, BarChart3, Video, Brain, Layout, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";

const features = [
  { icon: Users, title: "Client Management", desc: "Manage unlimited clients with detailed profiles and progress tracking." },
  { icon: Layout, title: "15+ Frameworks", desc: "GROW, OSCAR, Wheel of Life, and 12 more proven coaching methodologies." },
  { icon: Sparkles, title: "Session Tools", desc: "Record, organize, and track coaching sessions with ease." },
  { icon: BarChart3, title: "Business Analytics", desc: "Track revenue, retention, and client outcomes in real time." },
  { icon: Brain, title: "Clarity Guide AI", desc: "24/7 AI assistant to help choose frameworks and guide sessions." },
  { icon: Video, title: "Video Sessions", desc: "Built-in video rooms and session recording for seamless coaching." },
];

const MotionButton = motion.create(Button);

const ClarityAppEmbed = () => {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Focused Driven Clarity App | Dr. Lyman Montgomery</title>
        <meta name="description" content="Access the Focused Driven Clarity App — the complete coaching platform for clarity, growth, and transformation by Dr. Lyman Montgomery." />
        <link rel="canonical" href="https://www.coachlyman.com/clarity-app" />
        <meta property="og:title" content="Focused Driven Clarity App | Dr. Lyman Montgomery" />
        <meta property="og:description" content="The complete coaching platform for clarity, growth, and transformation." />
        <meta property="og:url" content="https://www.coachlyman.com/clarity-app" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Focused Driven Clarity App" />
        <meta name="twitter:description" content="Coaching platform for clarity, growth, and transformation by Dr. Lyman Montgomery." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
      </Helmet>

      {/* Hero */}
      <section className="relative py-24 md:py-32 overflow-hidden bg-dark-section">
        <div className="absolute top-0 right-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-secondary/10 rounded-full blur-3xl" />

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <div className="inline-flex items-center gap-2 bg-accent/10 text-accent font-semibold px-4 py-2 rounded-full text-sm">
              <Sparkles className="w-4 h-4" />
              The Complete Coaching Ecosystem
            </div>

            <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-dark-section-foreground leading-tight">
              From "I Can't" to{" "}
              <span className="text-accent">"I WILL™"</span>
            </h1>

            <p className="text-xl text-dark-section-foreground/70 font-body max-w-2xl mx-auto leading-relaxed">
              The complete platform for clarity, growth, and transformation. 15+ frameworks, client management, session tools, analytics, and AI guidance — all in one place.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <a href="https://www.focuseddriven.com" target="_blank" rel="noopener noreferrer">
                <MotionButton
                  size="lg"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.97 }}
                  className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold px-8 group"
                >
                  Launch Clarity App
                  <ExternalLink className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-0.5" />
                </MotionButton>
              </a>
              <a href="https://www.focuseddriven.com/account/signup" target="_blank" rel="noopener noreferrer">
                <MotionButton
                  size="lg"
                  variant="outline"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.97 }}
                  className="border-dark-section-foreground/30 text-dark-section-foreground hover:bg-dark-section-foreground/10 font-semibold px-8"
                >
                  Start Free
                  <ArrowRight className="ml-2 w-5 h-5" />
                </MotionButton>
              </a>
            </div>

            <p className="text-sm text-dark-section-foreground/50 font-body">
              No credit card required · Free forever plan · 14-day trial
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">
              Everything You Need to Build Your Practice
            </h2>
            <p className="text-lg text-muted-foreground font-body max-w-2xl mx-auto">
              Professional tools designed specifically for coaches — stop juggling multiple apps.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                >
                  <Card className="h-full border-2 hover:border-accent/30 hover:shadow-lg transition-all duration-300 group">
                    <CardContent className="pt-6 space-y-3">
                      <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Icon className="w-6 h-6 text-accent" />
                      </div>
                      <h3 className="font-heading text-lg font-bold">{f.title}</h3>
                      <p className="text-sm text-muted-foreground font-body leading-relaxed">{f.desc}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-heading text-2xl md:text-3xl font-bold mb-4">
            Ready to transform your coaching practice?
          </h2>
          <p className="text-muted-foreground font-body mb-8 max-w-xl mx-auto">
            Join 1,000+ coaches who've built thriving practices with the Focused Driven platform.
          </p>
          <a href="https://www.focuseddriven.com" target="_blank" rel="noopener noreferrer">
            <Button size="lg" className="bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold px-10">
              Get Started Now
              <ExternalLink className="ml-2 w-5 h-5" />
            </Button>
          </a>
        </div>
      </section>
    </div>
  );
};

export default ClarityAppEmbed;
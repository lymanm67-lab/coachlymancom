import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import { lazy, useState } from "react";
import LazySection from "@/components/LazySection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, Calendar, MapPin, Users, Mic, Star, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp } from "@/lib/motion";
import { useToast } from "@/hooks/use-toast";

const Footer = lazy(() => import("@/components/Footer"));

const speakers = [
  { name: "Dr. Lyman A. Montgomery", title: "Keynote: From I CAN'T to I WILL™", role: "Host & Creator" },
  { name: "Guest Speaker TBA", title: "Leadership in Crisis", role: "Industry Expert" },
  { name: "Guest Speaker TBA", title: "Building Compliant Organizations", role: "Compliance Leader" },
  { name: "Panel Discussion", title: "Faith, Greek Life & Purpose", role: "Sacred Greeks Track" },
];

const agenda = [
  { time: "8:00 AM", event: "Registration & Networking Breakfast", type: "Networking" },
  { time: "9:00 AM", event: "Opening Keynote: The I WILL™ Revolution", type: "Keynote" },
  { time: "10:30 AM", event: "Breakout Sessions (3 tracks)", type: "Workshop" },
  { time: "12:00 PM", event: "Lunch & VIP Mastermind", type: "Networking" },
  { time: "1:30 PM", event: "Panel: Compliance in 2027", type: "Panel" },
  { time: "3:00 PM", event: "Interactive Workshop: Courage & Rejection", type: "Workshop" },
  { time: "4:30 PM", event: "Closing Keynote & Certification Ceremony", type: "Keynote" },
  { time: "6:00 PM", event: "VIP Dinner & Awards", type: "Exclusive" },
];

const Summit = () => {
  const { toast } = useToast();
  const [email, setEmail] = useState("");

  const handleWaitlist = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      toast({ title: "You're on the list!", description: "We'll notify you when tickets go live." });
      setEmail("");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>I WILL™ Summit 2027 | Annual Leadership Conference</title>
        <meta name="description" content="Join the I WILL™ Summit — an immersive leadership conference for coaches, agency owners, and faith-based leaders. Keynotes, workshops, and networking." />
        <link rel="canonical" href="https://www.coachlyman.com/summit" />
      </Helmet>
      <Header />

      <section className="py-20 md:py-32 bg-dark-section relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.05]">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-accent rounded-full blur-[150px]" />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <motion.div variants={staggerContainer(0.12)} initial="hidden" animate="visible" className="max-w-3xl mx-auto text-center space-y-6">
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 bg-accent/10 border border-accent/20 rounded-full px-4 py-1.5">
              <Calendar className="w-4 h-4 text-accent" />
              <span className="text-xs font-bold text-accent">March 2027 • Columbus, OH</span>
            </motion.div>
            <motion.h1 variants={fadeUp} className="font-heading text-4xl md:text-6xl font-bold text-dark-section-foreground leading-tight">
              The I WILL™<br /><span className="text-accent">Summit 2027</span>
            </motion.h1>
            <motion.p variants={fadeUp} className="font-body text-dark-section-foreground/70 text-lg max-w-xl mx-auto">
              A transformative 1-day leadership experience for coaches, agency owners, and faith-based leaders ready to level up.
            </motion.p>
            <motion.div variants={fadeUp} className="flex flex-wrap items-center justify-center gap-6 text-dark-section-foreground/60 text-sm">
              <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> Columbus, OH</span>
              <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> March 15, 2027</span>
              <span className="flex items-center gap-1"><Users className="w-4 h-4" /> 300 Seats</span>
              <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> Full Day</span>
            </motion.div>
            <motion.form variants={fadeUp} onSubmit={handleWaitlist} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto pt-4">
              <Input type="email" placeholder="Your email for early access" value={email} onChange={(e) => setEmail(e.target.value)} required className="bg-dark-section-foreground/10 border-dark-section-foreground/20 text-dark-section-foreground placeholder:text-dark-section-foreground/40" />
              <Button type="submit" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold shrink-0">
                Join Waitlist <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </motion.form>
          </motion.div>
        </div>
      </section>

      {/* Speakers */}
      <section className="py-16 md:py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto space-y-10">
            <div className="text-center space-y-4">
              <h2 className="font-heading text-3xl font-bold text-foreground">Featured Speakers</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {speakers.map((s) => (
                <div key={s.name} className="flex gap-4 p-5 rounded-2xl bg-card border border-border/50">
                  <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
                    <Mic className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <p className="font-heading text-sm font-bold text-foreground">{s.name}</p>
                    <p className="font-body text-xs text-accent">{s.role}</p>
                    <p className="font-body text-xs text-muted-foreground mt-1">{s.title}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Agenda */}
      <section className="py-16 md:py-20 bg-muted/20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto space-y-8">
            <h2 className="font-heading text-3xl font-bold text-foreground text-center">Event Agenda</h2>
            <div className="space-y-3">
              {agenda.map((item) => (
                <div key={item.time} className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border/50">
                  <span className="font-heading text-sm font-bold text-accent w-20 shrink-0">{item.time}</span>
                  <div className="flex-1">
                    <p className="font-body text-sm text-foreground">{item.event}</p>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground bg-muted/50 px-2 py-1 rounded hidden sm:block">{item.type}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-16 bg-dark-section">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-4 max-w-4xl mx-auto">
            {[
              { tier: "General", price: "$497", features: ["Full day access", "All sessions & workshops", "Networking lunch", "Digital workbook"] },
              { tier: "VIP", price: "$997", features: ["Everything in General", "VIP mastermind lunch", "Front-row seating", "1-on-1 with Dr. Lyman", "VIP dinner & awards"] },
              { tier: "Executive", price: "$2,497", features: ["Everything in VIP", "Private strategy session", "12-month FocusOS access", "Certified I WILL™ Coach fast-track", "Lifetime summit access"] },
            ].map((plan) => (
              <div key={plan.tier} className={`p-6 rounded-2xl border space-y-4 ${plan.tier === "VIP" ? "bg-accent/5 border-accent/30" : "bg-dark-section border-dark-section-foreground/10"}`}>
                <h3 className="font-heading text-lg font-bold text-dark-section-foreground">{plan.tier}</h3>
                <p className="font-heading text-3xl font-bold text-accent">{plan.price}</p>
                <ul className="space-y-2">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm font-body text-dark-section-foreground/70">
                      <Star className="w-3 h-3 text-accent shrink-0" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <LazySection minHeight="200px"><Footer /></LazySection>
    </div>
  );
};

export default Summit;

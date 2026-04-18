import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import { Sparkles, Lock, Crown, Users, Brain, Target, ArrowRight, Loader2, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { AudienceIntelligence } from "@/components/marketing/AudienceIntelligence";
import { supabase } from "@/integrations/supabase/client";
import { useSubscription } from "@/hooks/useSubscription";
import { useToast } from "@/hooks/use-toast";

const benefits = [
  { icon: Users, title: "Deep Audience Dossiers", desc: "Demographics, psychographics, fears, aspirations and buying triggers — synthesized from real signals." },
  { icon: Brain, title: "AI-Powered Synthesis", desc: "Powered by Gemini 2.5 Pro and grounded with Firecrawl when you supply a reference URL." },
  { icon: Target, title: "Geographic Targeting", desc: "Scope insights to National, International, US States, or specific Cities and metros." },
];

const ClarityPersonaBuilder = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { loading: subLoading, isPremium, subscribe } = useSubscription();
  const [authLoading, setAuthLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_evt, session) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleSubscribe = async () => {
    try {
      await subscribe();
    } catch (e: any) {
      toast({ title: "Checkout failed", description: e?.message ?? "Try again", variant: "destructive" });
    }
  };

  const ready = !authLoading && !subLoading;
  const hasAccess = !!user && isPremium;

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>AI Persona Builder | Focused Driven Clarity</title>
        <meta name="description" content="Build research-grade audience personas in minutes. AI-powered customer intelligence — exclusive to Focused Driven Clarity Pro members." />
        <link rel="canonical" href="https://www.coachlyman.com/clarity-app/persona-builder" />
      </Helmet>

      <Header />
      <Breadcrumbs items={[{ label: "Clarity App", href: "/clarity-app" }, { label: "AI Persona Builder" }]} />

      {/* Hero */}
      <section className="relative py-20 md:py-28 overflow-hidden bg-dark-section">
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(225,30%,8%)] via-[hsl(225,30%,14%)] to-[hsl(250,30%,12%)]" />
        <div className="absolute top-20 right-10 w-[500px] h-[500px] bg-accent/8 rounded-full blur-[120px]" />

        <div className="container mx-auto px-4 relative z-10 max-w-4xl text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <Badge className="bg-accent/15 text-accent border-accent/30 hover:bg-accent/20">
              <Crown className="w-3.5 h-3.5 mr-1.5" />
              Clarity Pro Feature
            </Badge>
            <h1 className="font-heading text-4xl md:text-6xl font-bold text-dark-section-foreground leading-tight">
              AI <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-secondary">Persona Builder</span>
            </h1>
            <p className="text-lg md:text-xl text-dark-section-foreground/70 font-body max-w-2xl mx-auto">
              Replace $500 to $2,000 market research consultants. Build research-grade audience dossiers in under 90 seconds — purpose-built for coaches, consultants, and authors.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Gate / Tool */}
      <section className="py-16 md:py-20 bg-background">
        <div className="container mx-auto px-4 max-w-6xl">
          {!ready ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-accent" />
            </div>
          ) : !user ? (
            <Card className="max-w-2xl mx-auto border-2">
              <CardContent className="p-10 text-center space-y-6">
                <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto">
                  <Lock className="w-8 h-8 text-accent" />
                </div>
                <div className="space-y-2">
                  <h2 className="font-heading text-2xl font-bold">Sign in to continue</h2>
                  <p className="text-muted-foreground font-body">
                    Create a free account or sign in to access the AI Persona Builder.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Button size="lg" onClick={() => navigate("/login")} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                    Sign In or Sign Up <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : !isPremium ? (
            <div className="grid lg:grid-cols-2 gap-10 items-center">
              <div className="space-y-6">
                <Badge className="bg-accent/15 text-accent border-accent/30">Upgrade Required</Badge>
                <h2 className="font-heading text-3xl md:text-4xl font-bold leading-tight">
                  Unlock the Persona Builder with Clarity Pro
                </h2>
                <p className="text-muted-foreground font-body text-lg">
                  Generate unlimited AI audience dossiers, ground them with live website scraping, and export them for your team or clients.
                </p>
                <ul className="space-y-3">
                  {[
                    "Unlimited persona generation",
                    "Firecrawl URL grounding for real data",
                    "National, international, state and city targeting",
                    "Save, refresh, and revisit dossiers anytime",
                    "Sources and methodology footnotes for every persona",
                  ].map((f) => (
                    <li key={f} className="flex items-start gap-3 font-body">
                      <CheckCircle2 className="w-5 h-5 text-accent mt-0.5 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Button size="lg" onClick={handleSubscribe} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                  Upgrade to Clarity Pro <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </div>

              <div className="grid gap-4">
                {benefits.map((b) => {
                  const Icon = b.icon;
                  return (
                    <Card key={b.title} className="border-accent/20">
                      <CardContent className="p-6 flex gap-4">
                        <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
                          <Icon className="w-6 h-6 text-accent" />
                        </div>
                        <div>
                          <h3 className="font-heading font-bold mb-1">{b.title}</h3>
                          <p className="text-sm text-muted-foreground font-body">{b.desc}</p>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-accent" />
                  <span className="font-heading font-semibold">Clarity Pro is active — generate as many personas as you need.</span>
                </div>
                <Badge className="bg-emerald-500/15 text-emerald-600 border-emerald-500/30">
                  <Crown className="w-3 h-3 mr-1" /> Pro Member
                </Badge>
              </div>
              <AudienceIntelligence />
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ClarityPersonaBuilder;

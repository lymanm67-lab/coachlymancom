import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import { lazy } from "react";
import LazySection from "@/components/LazySection";
import { Button } from "@/components/ui/button";
import { ArrowRight, Trophy, TrendingUp, Users, Star, Award, DollarSign } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp } from "@/lib/motion";

const Footer = lazy(() => import("@/components/Footer"));

const leaderboard = [
  { rank: 1, name: "Partner A", tier: "Diamond", earnings: "$12,450", referrals: 42, badge: "🏆" },
  { rank: 2, name: "Partner B", tier: "Gold", earnings: "$8,200", referrals: 28, badge: "🥈" },
  { rank: 3, name: "Partner C", tier: "Gold", earnings: "$6,780", referrals: 23, badge: "🥉" },
  { rank: 4, name: "Partner D", tier: "Silver", earnings: "$4,300", referrals: 15, badge: "" },
  { rank: 5, name: "Partner E", tier: "Silver", earnings: "$3,950", referrals: 14, badge: "" },
];

const tiers = [
  { name: "Bronze", commission: "15%", requirement: "0+ referrals", color: "text-orange-400" },
  { name: "Silver", commission: "20%", requirement: "10+ referrals", color: "text-foreground/60" },
  { name: "Gold", commission: "25%", requirement: "25+ referrals", color: "text-yellow-400" },
  { name: "Diamond", commission: "30%", requirement: "50+ referrals", color: "text-accent" },
];

const benefits = [
  { icon: DollarSign, title: "Up to 30% Commission", description: "Earn on every referral with recurring commissions on subscriptions." },
  { icon: Users, title: "Dedicated Support", description: "Personal affiliate manager and priority support queue." },
  { icon: Award, title: "Marketing Assets", description: "Branded banners, email templates, and social media kits." },
  { icon: TrendingUp, title: "Real-Time Dashboard", description: "Track clicks, conversions, and earnings in real-time." },
];

const AffiliateShowcase = () => (
  <div className="min-h-screen bg-background">
    <Helmet>
      <title>Partner Program & Leaderboard | Coach Lyman</title>
      <meta name="description" content="Join the Coach Lyman affiliate program. Earn up to 30% commission promoting coaching, compliance, and leadership products." />
      <link rel="canonical" href="https://www.coachlyman.com/partners" />
    </Helmet>
    <Header />

    <section className="py-16 md:py-24 bg-dark-section">
      <div className="container mx-auto px-4">
        <motion.div variants={staggerContainer(0.1)} initial="hidden" animate="visible" className="max-w-3xl mx-auto text-center space-y-6">
          <motion.div variants={fadeUp} className="inline-flex items-center gap-2 bg-accent/10 border border-accent/20 rounded-full px-4 py-1.5">
            <Trophy className="w-4 h-4 text-accent" />
            <span className="text-xs font-bold text-accent">Partner Program</span>
          </motion.div>
          <motion.h1 variants={fadeUp} className="font-heading text-3xl md:text-5xl font-bold text-dark-section-foreground">
            Earn While You Empower
          </motion.h1>
          <motion.p variants={fadeUp} className="font-body text-dark-section-foreground/70 text-lg max-w-xl mx-auto">
            Join our partner program and earn commissions promoting transformative coaching, compliance, and leadership products.
          </motion.p>
          <motion.div variants={fadeUp}>
            <Link to="/affiliate">
              <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold px-8 py-6">
                Become a Partner <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>

    {/* Leaderboard */}
    <section className="py-12 md:py-20">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-4">
            <h2 className="font-heading text-3xl font-bold text-foreground">🏆 Partner Leaderboard</h2>
            <p className="font-body text-muted-foreground">Top-performing partners this quarter</p>
          </div>
          <div className="space-y-3">
            {leaderboard.map((p) => (
              <div key={p.rank} className={`flex items-center gap-4 p-4 rounded-xl border ${p.rank <= 3 ? "bg-accent/5 border-accent/20" : "bg-card border-border/50"}`}>
                <span className="text-lg w-8 text-center">{p.badge || `#${p.rank}`}</span>
                <div className="flex-1">
                  <p className="font-heading text-sm font-bold text-foreground">{p.name}</p>
                  <p className="font-body text-xs text-accent">{p.tier} Partner</p>
                </div>
                <div className="text-right">
                  <p className="font-heading text-sm font-bold text-foreground">{p.earnings}</p>
                  <p className="font-body text-[10px] text-muted-foreground">{p.referrals} referrals</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>

    {/* Tiers */}
    <section className="py-12 md:py-16 bg-muted/20">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
          {tiers.map((t) => (
            <div key={t.name} className="p-5 rounded-2xl bg-card border border-border/50 text-center space-y-2">
              <p className={`font-heading text-lg font-bold ${t.color}`}>{t.name}</p>
              <p className="font-heading text-2xl font-bold text-foreground">{t.commission}</p>
              <p className="font-body text-xs text-muted-foreground">{t.requirement}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Benefits */}
    <section className="py-12 md:py-20">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
          {benefits.map(({ icon: Icon, title, description }) => (
            <div key={title} className="p-5 rounded-2xl bg-card border border-border/50 space-y-3">
              <Icon className="w-6 h-6 text-accent" />
              <h3 className="font-heading text-sm font-bold text-foreground">{title}</h3>
              <p className="font-body text-xs text-muted-foreground">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section className="py-16 bg-dark-section">
      <div className="container mx-auto px-4 text-center space-y-6">
        <h2 className="font-heading text-3xl font-bold text-dark-section-foreground">Ready to Start Earning?</h2>
        <Link to="/affiliate">
          <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold px-8 py-6">
            Apply Now <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </Link>
      </div>
    </section>

    <LazySection minHeight="200px"><Footer /></LazySection>
  </div>
);

export default AffiliateShowcase;

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { useReferral } from "@/hooks/useReferral";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Gift, Copy, CheckCircle, Users, Crown, ArrowRight, Sparkles, Share2, Trophy,
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

const Referrals = () => {
  const navigate = useNavigate();
  const {
    loading, code, referralLink, referralCount, convertedCount,
    progressToNextReward, referralsNeeded, referralsPerReward,
    unredeemedRewards, rewards,
  } = useReferral();
  const [copied, setCopied] = useState(false);
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/login");
      } else {
        setAuthenticated(true);
      }
    });
  }, [navigate]);

  const handleCopy = async () => {
    if (!referralLink) return;
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopied(true);
      toast.success("Referral link copied!");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Could not copy link");
    }
  };

  if (authenticated === null || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const progressPercent = (progressToNextReward / referralsPerReward) * 100;

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Refer & Earn | Coach Lyman Leadership Network</title>
        <meta name="description" content="Invite friends to the Coach Lyman Leadership Network and earn free months of Premium membership." />
      </Helmet>
      <Header />
      <Breadcrumbs items={[{ label: "Network", href: "/network" }, { label: "Referrals" }]} />

      <main className="pt-4 pb-16">
        {/* Hero */}
        <section className="bg-gradient-to-br from-accent/10 via-secondary/5 to-accent/10 border-b border-border/30">
          <div className="container mx-auto px-4 py-12 md:py-20 text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <Badge variant="outline" className="text-accent border-accent/30 mb-4">
                <Gift className="w-3 h-3 mr-1" /> Referral Program
              </Badge>
              <h1 className="text-3xl md:text-5xl font-heading font-bold text-foreground mb-4">
                Invite Friends, Earn <span className="text-accent">Free Premium</span>
              </h1>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Share your unique link. When 3 friends join and subscribe, you earn a free month of Premium membership.
              </p>
            </motion.div>
          </div>
        </section>

        <div className="container mx-auto px-4 py-12 max-w-4xl">
          {/* Referral Link Card */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="border-2 border-accent/30 mb-8">
              <CardHeader className="text-center pb-2">
                <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto mb-3">
                  <Share2 className="w-7 h-7 text-accent" />
                </div>
                <CardTitle className="text-xl font-heading">Your Referral Link</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-muted rounded-xl px-4 py-3 text-sm font-mono text-muted-foreground truncate border border-border">
                    {referralLink || "Loading..."}
                  </div>
                  <Button
                    onClick={handleCopy}
                    variant="outline"
                    className={`shrink-0 h-12 px-5 transition-all ${copied ? "border-accent text-accent" : ""}`}
                  >
                    {copied ? <CheckCircle className="w-4 h-4 mr-1" /> : <Copy className="w-4 h-4 mr-1" />}
                    {copied ? "Copied!" : "Copy"}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground text-center">
                  Share this link with friends. When they sign up and subscribe, you both win.
                </p>
              </CardContent>
            </Card>
          </motion.div>

          {/* Stats Grid */}
          <div className="grid sm:grid-cols-3 gap-4 mb-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
              <Card className="text-center">
                <CardContent className="py-6">
                  <Users className="w-6 h-6 text-accent mx-auto mb-2" />
                  <p className="text-3xl font-heading font-bold text-foreground">{referralCount}</p>
                  <p className="text-sm text-muted-foreground">Total Referrals</p>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <Card className="text-center">
                <CardContent className="py-6">
                  <Crown className="w-6 h-6 text-accent mx-auto mb-2" />
                  <p className="text-3xl font-heading font-bold text-foreground">{convertedCount}</p>
                  <p className="text-sm text-muted-foreground">Subscribed</p>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
              <Card className="text-center">
                <CardContent className="py-6">
                  <Trophy className="w-6 h-6 text-accent mx-auto mb-2" />
                  <p className="text-3xl font-heading font-bold text-foreground">{unredeemedRewards}</p>
                  <p className="text-sm text-muted-foreground">Free Months Earned</p>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Progress Card */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className="mb-8">
              <CardContent className="py-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-heading font-semibold text-foreground">Progress to Next Reward</h3>
                  <Badge variant="outline" className="text-accent border-accent/30">
                    {progressToNextReward}/{referralsPerReward} referrals
                  </Badge>
                </div>
                <Progress value={progressPercent} className="h-3 mb-3" />
                <p className="text-sm text-muted-foreground">
                  {referralsNeeded === referralsPerReward
                    ? "Share your link to start earning free Premium months!"
                    : `${referralsNeeded} more converted referral${referralsNeeded > 1 ? "s" : ""} until your next free month!`}
                </p>
              </CardContent>
            </Card>
          </motion.div>

          {/* How It Works */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            <h2 className="text-2xl font-heading font-bold text-foreground text-center mb-6">How It Works</h2>
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              {[
                { step: "1", icon: Share2, title: "Share Your Link", desc: "Copy your unique referral link and send it to friends, colleagues, or your social network." },
                { step: "2", icon: Users, title: "Friends Join", desc: "When they sign up using your link, they're tracked as your referral automatically." },
                { step: "3", icon: Gift, title: "Earn Rewards", desc: "Once 3 referrals subscribe to Premium, you earn a free month. No limits!" },
              ].map((item, i) => (
                <Card key={i} className="text-center relative overflow-hidden">
                  <div className="absolute top-3 left-3 w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center text-accent font-bold text-sm">
                    {item.step}
                  </div>
                  <CardContent className="py-8 pt-14">
                    <item.icon className="w-8 h-8 text-accent mx-auto mb-3" />
                    <h3 className="font-heading font-semibold text-foreground mb-2">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </motion.div>

          {/* CTA */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            className="text-center"
          >
            <Button onClick={handleCopy} size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground">
              <Copy className="w-4 h-4 mr-2" />
              Copy Your Referral Link
            </Button>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Referrals;

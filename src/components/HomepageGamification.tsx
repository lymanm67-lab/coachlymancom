import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Flame, Trophy, Target, Award } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { fadeUp } from "@/lib/motion";

const HomepageGamification = () => {
  const [profile, setProfile] = useState<{
    streak: number;
    total_rejections: number;
    courage_index: number;
  } | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    async function load() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      setIsLoggedIn(true);

      const { data } = await supabase
        .from("courage_profiles")
        .select("current_streak, total_rejections_logged, courage_index")
        .eq("user_id", session.user.id)
        .maybeSingle();

      if (data) {
        setProfile({
          streak: data.current_streak || 0,
          total_rejections: data.total_rejections_logged || 0,
          courage_index: data.courage_index || 0,
        });
      }
    }
    load();
  }, []);

  if (!isLoggedIn || !profile) return null;

  const nextMilestone = [10, 25, 50, 100].find((m) => m > profile.total_rejections) || 100;
  const progress = Math.min((profile.total_rejections / nextMilestone) * 100, 100);

  return (
    <motion.section
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      className="py-10 bg-gradient-to-r from-accent/5 via-background to-primary/5"
      aria-label="Your progress"
    >
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto bg-card border border-border/50 rounded-2xl p-6 shadow-md">
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-accent" />
            <h3 className="font-heading font-bold text-foreground">Your Courage Progress</h3>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-5">
            <div className="text-center p-3 rounded-xl bg-muted/30">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Flame className="w-4 h-4 text-primary" />
                <span className="font-heading text-2xl font-bold text-foreground">{profile.streak}</span>
              </div>
              <p className="text-xs text-muted-foreground font-body">Day Streak</p>
            </div>
            <div className="text-center p-3 rounded-xl bg-muted/30">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Target className="w-4 h-4 text-accent" />
                <span className="font-heading text-2xl font-bold text-foreground">{profile.total_rejections}</span>
              </div>
              <p className="text-xs text-muted-foreground font-body">Rejections Logged</p>
            </div>
            <div className="text-center p-3 rounded-xl bg-muted/30">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Award className="w-4 h-4 text-secondary" />
                <span className="font-heading text-2xl font-bold text-foreground">{profile.courage_index}</span>
              </div>
              <p className="text-xs text-muted-foreground font-body">Courage Index</p>
            </div>
          </div>

          {/* Progress to next milestone */}
          <div className="mb-4">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-muted-foreground font-body">Next milestone: {nextMilestone} rejections</span>
              <span className="font-bold text-accent">{Math.round(progress)}%</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="h-full bg-gradient-to-r from-accent to-primary rounded-full"
              />
            </div>
          </div>

          <div className="flex gap-3 justify-center">
            <Link
              to="/rejection-advantage/journal"
              className="text-sm text-accent hover:underline font-body font-medium"
            >
              Log a rejection →
            </Link>
            <span className="text-border">|</span>
            <Link
              to="/rejection-advantage/leaderboard"
              className="text-sm text-muted-foreground hover:text-accent hover:underline font-body font-medium"
            >
              View leaderboard
            </Link>
          </div>
        </div>
      </div>
    </motion.section>
  );
};

export default HomepageGamification;

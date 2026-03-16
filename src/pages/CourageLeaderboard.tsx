import { Helmet } from "react-helmet-async";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import RRALayout from "@/components/rejection-advantage/RRALayout";
import { useCourageProfile, useRRAUser } from "@/hooks/useRejectionAdvantage";
import { Trophy, Crown, Medal, Star, Flame, Target, Zap, Shield } from "lucide-react";
import { motion } from "framer-motion";

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };
const stagger = { visible: { transition: { staggerChildren: 0.06 } } };

const RANK_ICONS = [Crown, Trophy, Medal];
const RANK_COLORS = ["text-amber-400", "text-zinc-300", "text-amber-700"];

export default function CourageLeaderboard() {
  const { userId } = useRRAUser();
  const { profile } = useCourageProfile();

  const { data: leaderboard = [], isLoading } = useQuery({
    queryKey: ["courage-leaderboard"],
    queryFn: async () => {
      const { data, error } = await supabase.from("courage_leaderboard").select("*");
      if (error) throw error;
      return data ?? [];
    },
  });

  const userRank = leaderboard.findIndex((e: any) => e.courage_index === profile?.courage_index) + 1;

  return (
    <RRALayout>
      <Helmet><title>Courage Leaderboard — The Rejection Advantage™</title></Helmet>

      <motion.div initial="hidden" animate="visible" variants={stagger} className="max-w-2xl mx-auto">
        <motion.div variants={fadeUp} className="mb-8 text-center">
          <Trophy className="w-10 h-10 text-amber-400 mx-auto mb-3" />
          <h1 className="text-3xl font-bold mb-1">Courage Leaderboard</h1>
          <p className="text-white/40 text-sm">Top courage builders in the community</p>
        </motion.div>

        {/* Your rank */}
        {userId && profile && (
          <motion.div variants={fadeUp} className="p-5 rounded-2xl border border-amber-500/20 bg-gradient-to-r from-amber-500/10 to-orange-500/5 mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="w-6 h-6 text-amber-400" />
              <div>
                <p className="font-bold">Your Rank</p>
                <p className="text-xs text-white/40">Courage Index: {profile.courage_index ?? 0}</p>
              </div>
            </div>
            <p className="text-3xl font-black text-amber-400">#{userRank > 0 ? userRank : "—"}</p>
          </motion.div>
        )}

        {/* Leaderboard */}
        {isLoading ? (
          <div className="text-center py-16 text-white/30">Loading...</div>
        ) : leaderboard.length === 0 ? (
          <div className="text-center py-16">
            <Target className="w-12 h-12 text-white/10 mx-auto mb-4" />
            <p className="text-white/30">No entries yet. Be the first to build your Courage Index!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {leaderboard.map((entry: any, i: number) => {
              const RankIcon = RANK_ICONS[i] || Star;
              const rankColor = RANK_COLORS[i] || "text-white/20";
              return (
                <motion.div
                  key={i}
                  variants={fadeUp}
                  className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                    i < 3 ? "border-amber-500/20 bg-amber-500/5" : "border-white/5 bg-white/[0.01]"
                  }`}
                >
                  <div className="w-8 text-center">
                    {i < 3 ? (
                      <RankIcon className={`w-5 h-5 ${rankColor} mx-auto`} />
                    ) : (
                      <span className="text-sm font-bold text-white/20">{i + 1}</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{entry.display_name || "Anonymous"}</p>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="text-[10px] text-white/30 flex items-center gap-1"><Target className="w-2.5 h-2.5" /> {entry.total_rejections_logged ?? 0} rejections</span>
                      <span className="text-[10px] text-white/30 flex items-center gap-1"><Flame className="w-2.5 h-2.5" /> {entry.current_streak ?? 0} streak</span>
                      <span className="text-[10px] text-white/30 flex items-center gap-1"><Zap className="w-2.5 h-2.5" /> {entry.total_missions_completed ?? 0} missions</span>
                    </div>
                  </div>
                  <p className="text-lg font-black text-amber-400">{entry.courage_index}</p>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    </RRALayout>
  );
}

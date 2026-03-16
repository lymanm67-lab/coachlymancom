import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import RRALayout from "@/components/rejection-advantage/RRALayout";
import { useCourageProfile, useRejectionJournal, useRRAUser } from "@/hooks/useRejectionAdvantage";
import { Progress } from "@/components/ui/progress";
import { Target, Award, Trophy, Medal, Star, Crown, LogIn } from "lucide-react";
import { motion } from "framer-motion";

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };
const stagger = { visible: { transition: { staggerChildren: 0.1 } } };

const MILESTONES = [
  { count: 10, label: "Courage Starter", icon: Star, color: "from-zinc-400 to-zinc-500", desc: "You've started facing fear head-on" },
  { count: 25, label: "Fear Challenger", icon: Medal, color: "from-amber-600 to-amber-700", desc: "Rejection is becoming familiar, not frightening" },
  { count: 50, label: "Resilience Builder", icon: Trophy, color: "from-amber-400 to-yellow-500", desc: "You're building real emotional armor" },
  { count: 100, label: "Bulletproof Leader", icon: Crown, color: "from-amber-300 to-orange-400", desc: "Rejection is now your competitive advantage" },
];

export default function RejectionsChallenge() {
  const { userId } = useRRAUser();
  const { profile } = useCourageProfile();
  const { entries } = useRejectionJournal();

  const totalRejections = profile?.challenge_rejections ?? entries.length;
  const progressPct = Math.min(100, (totalRejections / 100) * 100);

  if (!userId) {
    return (
      <RRALayout>
        <Helmet><title>100 Rejections Challenge — The Rejection Advantage™</title></Helmet>
        <div className="text-center py-24">
          <Target className="w-16 h-16 text-amber-400/30 mx-auto mb-6" />
          <h1 className="text-3xl font-bold mb-4">100 Rejections Challenge</h1>
          <p className="text-white/40 mb-8 max-w-md mx-auto">Collect 100 rejection experiences and transform fear into your greatest asset. Sign in to start tracking.</p>
          <Link to="/login"><button className="px-8 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold"><LogIn className="w-4 h-4 inline mr-2" />Sign In to Start</button></Link>
        </div>
      </RRALayout>
    );
  }

  const currentMilestone = [...MILESTONES].reverse().find(m => totalRejections >= m.count);
  const nextMilestone = MILESTONES.find(m => totalRejections < m.count) ?? MILESTONES[3];

  return (
    <RRALayout>
      <Helmet><title>100 Rejections Challenge — The Rejection Advantage™</title></Helmet>

      <motion.div initial="hidden" animate="visible" variants={stagger}>
        <motion.div variants={fadeUp} className="mb-8">
          <h1 className="text-3xl font-bold mb-1">100 Rejections Challenge</h1>
          <p className="text-white/40 text-sm">Every rejection is a rep. Collect 100 to earn your Resilience Certificate.</p>
        </motion.div>

        {/* Big Counter */}
        <motion.div variants={fadeUp} className="p-10 rounded-3xl border border-amber-500/20 bg-gradient-to-br from-amber-500/10 via-transparent to-transparent text-center mb-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,hsl(26,80%,50%/0.06),transparent_70%)]" />
          <div className="relative">
            <p className="text-8xl font-black mb-2">{totalRejections}</p>
            <p className="text-white/30">of 100 rejections collected</p>
            <div className="max-w-md mx-auto mt-6">
              <Progress value={progressPct} className="h-3 bg-white/10 [&>div]:bg-gradient-to-r [&>div]:from-amber-500 [&>div]:to-orange-500" />
            </div>
          </div>
        </motion.div>

        {/* Current Level */}
        {currentMilestone && (
          <motion.div variants={fadeUp} className="p-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 mb-8 flex items-center gap-4">
            <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${currentMilestone.color} flex items-center justify-center shrink-0`}>
              <currentMilestone.icon className="w-7 h-7 text-white" />
            </div>
            <div>
              <p className="font-bold text-lg">{currentMilestone.label}</p>
              <p className="text-white/40 text-sm">{currentMilestone.desc}</p>
            </div>
          </motion.div>
        )}

        {/* Milestones */}
        <motion.div variants={fadeUp} className="space-y-4 mb-8">
          <h3 className="font-bold text-lg">Milestones</h3>
          {MILESTONES.map(m => {
            const reached = totalRejections >= m.count;
            return (
              <div key={m.count} className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                reached ? "border-amber-500/30 bg-amber-500/5" : "border-white/5 bg-white/[0.01]"
              }`}>
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  reached ? `bg-gradient-to-br ${m.color}` : "bg-white/5"
                }`}>
                  <m.icon className={`w-5 h-5 ${reached ? "text-white" : "text-white/20"}`} />
                </div>
                <div className="flex-1">
                  <p className={`font-semibold ${reached ? "text-white" : "text-white/30"}`}>{m.count} Rejections — {m.label}</p>
                  <p className="text-xs text-white/20">{m.desc}</p>
                </div>
                {reached && <span className="text-amber-400 text-sm font-bold">✓ Unlocked</span>}
              </div>
            );
          })}
        </motion.div>

        {/* CTA */}
        <motion.div variants={fadeUp} className="text-center">
          <Link to="/rejection-advantage/journal">
            <button className="px-8 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold">
              Log a Rejection (+1 toward goal)
            </button>
          </Link>
        </motion.div>
      </motion.div>
    </RRALayout>
  );
}

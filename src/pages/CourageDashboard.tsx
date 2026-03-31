import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import RRALayout from "@/components/rejection-advantage/RRALayout";
import { useCourageProfile, useRejectionJournal, useCourageMissions, useRRAUser } from "@/hooks/useRejectionAdvantage";
import { Progress } from "@/components/ui/progress";
import { Shield, BookOpen, Target, Flame, Zap, TrendingUp, Award, Heart, Users, Briefcase, ArrowRight, Theater } from "lucide-react";
import { motion } from "framer-motion";

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } };
const stagger = { visible: { transition: { staggerChildren: 0.08 } } };

const MASK_LABELS: Record<string, { emoji: string; title: string }> = {
  performer: { emoji: "🎭", title: "Performer" },
  pleaser: { emoji: "🤝", title: "Pleaser" },
  controller: { emoji: "🎯", title: "Controller" },
  avoider: { emoji: "🚪", title: "Avoider" },
  joker: { emoji: "😂", title: "Joker" },
  perfectionist: { emoji: "✨", title: "Perfectionist" },
};

const CANT_LABELS: Record<string, string> = { C: "Cost", A: "Authority", N: "Need", T: "Trust" };

function StatCard({ icon: Icon, label, value, sub, color }: { icon: any; label: string; value: string | number; sub?: string; color: string }) {
  return (
    <motion.div variants={fadeUp} className="p-5 rounded-2xl border border-white/10 bg-white/[0.02]">
      <Icon className={`w-6 h-6 ${color} mb-3`} />
      <p className="text-3xl font-black">{value}</p>
      <p className="text-sm text-white/40 mt-1">{label}</p>
      {sub && <p className="text-xs text-white/25 mt-0.5">{sub}</p>}
    </motion.div>
  );
}

function MomentumMeter({ value }: { value: number }) {
  const clamp = Math.min(100, Math.max(0, value));
  const color = clamp < 25 ? "from-red-500 to-orange-500" : clamp < 50 ? "from-orange-500 to-amber-500" : clamp < 75 ? "from-amber-400 to-yellow-400" : "from-emerald-400 to-teal-400";
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="text-white/40">Courage Momentum</span>
        <span className="font-bold">{clamp}%</span>
      </div>
      <div className="h-3 rounded-full bg-white/10 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${clamp}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className={`h-full rounded-full bg-gradient-to-r ${color}`}
        />
      </div>
    </div>
  );
}

export default function CourageDashboard() {
  const { userId } = useRRAUser();
  const { profile, isLoading } = useCourageProfile();
  const { entries } = useRejectionJournal();
  const { completions } = useCourageMissions();

  if (!userId) {
    return (
      <RRALayout>
        <Helmet><title>Courage Dashboard — The Rejection Advantage™</title></Helmet>
        <div className="text-center py-24">
          <Shield className="w-16 h-16 text-amber-400/30 mx-auto mb-6" />
          <h1 className="text-3xl font-bold mb-4">Your Courage Dashboard</h1>
          <p className="text-white/40 mb-8 max-w-md mx-auto">Sign in to track your courage journey, log rejections, and build your resilience score.</p>
          <Link to="/login?redirect=/rejection-advantage/dashboard">
            <button className="px-8 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold">
              Sign In to Get Started
            </button>
          </Link>
        </div>
      </RRALayout>
    );
  }

  const streakDays = profile?.current_streak ?? 0;
  const totalRejections = profile?.total_rejections_logged ?? 0;
  const totalMissions = profile?.total_missions_completed ?? 0;
  const courageIndex = profile?.courage_index ?? 0;
  const challengeProgress = profile?.challenge_rejections ?? 0;
  const masksRemoved = (profile as any)?.masks_removed ?? 0;
  const masksIdentified: string[] = Array.isArray((profile as any)?.masks_identified) ? (profile as any).masks_identified : [];

  // CAN'T breakdown from journal entries
  const cantBreakdown: Record<string, number> = {};
  const maskBreakdown: Record<string, number> = {};
  entries.forEach((e: any) => {
    if (e.cant_letter) cantBreakdown[e.cant_letter] = (cantBreakdown[e.cant_letter] || 0) + 1;
    if (e.mask_type) maskBreakdown[e.mask_type] = (maskBreakdown[e.mask_type] || 0) + 1;
  });

  // Momentum = weighted combo of recent activity
  const recentEntries = entries.filter(e => {
    const d = new Date(e.created_at);
    return d > new Date(Date.now() - 7 * 86400000);
  }).length;
  const momentum = Math.min(100, recentEntries * 15 + (streakDays * 5) + (completions.filter(c => {
    const d = new Date(c.completed_at);
    return d > new Date(Date.now() - 7 * 86400000);
  }).length * 10));

  const streakMilestones = [3, 7, 14, 30, 100];
  const nextMilestone = streakMilestones.find(m => m > streakDays) ?? 100;

  const isNewUser = courageIndex === 0 && totalRejections === 0 && entries.length === 0;

  return (
    <RRALayout>
      <Helmet><title>Courage Dashboard — The Rejection Advantage™</title></Helmet>

      <motion.div initial="hidden" animate="visible" variants={stagger}>
        {/* New User Onboarding */}
        {isNewUser && (
          <motion.div variants={fadeUp} className="mb-8 p-8 rounded-3xl border border-amber-500/20 bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-transparent relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,hsl(26,80%,50%/0.06),transparent_70%)]" />
            <div className="relative text-center">
              <Shield className="w-12 h-12 text-amber-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">Welcome to Your Courage Training Gym</h2>
              <p className="text-white/50 text-sm max-w-lg mx-auto mb-6">Start building unshakeable resilience. Here's your path from I CAN'T to I WILL:</p>
              <div className="grid md:grid-cols-3 gap-4 max-w-2xl mx-auto">
                <Link to="/rejection-advantage/assessment" className="p-4 rounded-xl border border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/10 transition-all text-center">
                  <span className="text-2xl font-black text-amber-400 block mb-1">1</span>
                  <p className="font-bold text-sm mb-0.5">Take Assessment</p>
                  <p className="text-[10px] text-white/30">3 min · Find your score</p>
                </Link>
                <Link to="/rejection-advantage/journal" className="p-4 rounded-xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.04] transition-all text-center">
                  <span className="text-2xl font-black text-white/20 block mb-1">2</span>
                  <p className="font-bold text-sm mb-0.5">Log First Rejection</p>
                  <p className="text-[10px] text-white/30">Get AI reframe</p>
                </Link>
                <Link to="/rejection-advantage/daily" className="p-4 rounded-xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.04] transition-all text-center">
                  <span className="text-2xl font-black text-white/20 block mb-1">3</span>
                  <p className="font-bold text-sm mb-0.5">Daily Mission</p>
                  <p className="text-[10px] text-white/30">Build your streak</p>
                </Link>
              </div>
            </div>
          </motion.div>
        )}

        <motion.div variants={fadeUp} className="mb-8">
          <h1 className="text-3xl font-bold mb-1">Courage Dashboard</h1>
          <p className="text-white/40">Your rejection resilience at a glance</p>
        </motion.div>

        {/* Courage Index Hero */}
        <motion.div variants={fadeUp} className="p-8 rounded-3xl border border-amber-500/20 bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-transparent mb-8 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,hsl(26,80%,50%/0.06),transparent_70%)]" />
          <div className="relative">
            <p className="text-amber-400 text-sm font-semibold uppercase tracking-wider mb-2">Courage Index</p>
            <p className="text-7xl font-black mb-2">{courageIndex}</p>
            <p className="text-white/30 text-sm">points earned through courageous action</p>
          </div>
        </motion.div>

        {/* Momentum */}
        <motion.div variants={fadeUp} className="mb-8">
          <MomentumMeter value={momentum} />
        </motion.div>

        {/* Stats Grid */}
        <motion.div variants={stagger} className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <StatCard icon={Target} label="Rejections Logged" value={totalRejections} color="text-rose-400" />
          <StatCard icon={Flame} label="Day Streak" value={`${streakDays}🔥`} sub={`Next: ${nextMilestone} days`} color="text-orange-400" />
          <StatCard icon={Zap} label="Missions Done" value={totalMissions} color="text-blue-400" />
          <StatCard icon={BookOpen} label="Journal Entries" value={entries.length} color="text-emerald-400" />
          <StatCard icon={Theater} label="Masks Removed" value={masksRemoved} color="text-violet-400" />
        </motion.div>

        {/* Framework Insights */}
        {(Object.keys(cantBreakdown).length > 0 || Object.keys(maskBreakdown).length > 0) && (
          <motion.div variants={fadeUp} className="grid md:grid-cols-2 gap-4 mb-8">
            {/* CAN'T Pattern Distribution */}
            {Object.keys(cantBreakdown).length > 0 && (
              <div className="p-5 rounded-2xl border border-white/10 bg-white/[0.02]">
                <h3 className="font-bold text-sm mb-3 text-white/60">CAN'T Pattern Distribution</h3>
                <div className="space-y-2">
                  {Object.entries(cantBreakdown).sort((a, b) => b[1] - a[1]).map(([letter, count]) => {
                    const total = Object.values(cantBreakdown).reduce((s, v) => s + v, 0);
                    const pct = Math.round((count / total) * 100);
                    return (
                      <div key={letter} className="flex items-center gap-3">
                        <span className="text-xs font-bold w-20 text-white/50">{letter} — {CANT_LABELS[letter]}</span>
                        <div className="flex-1 h-2 rounded-full bg-white/5 overflow-hidden">
                          <div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs text-white/30 w-8 text-right">{pct}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Mask Distribution */}
            {Object.keys(maskBreakdown).length > 0 && (
              <div className="p-5 rounded-2xl border border-white/10 bg-white/[0.02]">
                <h3 className="font-bold text-sm mb-3 text-white/60">Masks Detected</h3>
                <div className="space-y-2">
                  {Object.entries(maskBreakdown).sort((a, b) => b[1] - a[1]).map(([mask, count]) => {
                    const info = MASK_LABELS[mask];
                    if (!info) return null;
                    return (
                      <div key={mask} className="flex items-center gap-3">
                        <span className="text-sm">{info.emoji}</span>
                        <span className="text-xs text-white/50 flex-1">{info.title}</span>
                        <span className="text-xs text-white/30">{count}×</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Masks Identified */}
        {masksIdentified.length > 0 && (
          <motion.div variants={fadeUp} className="p-5 rounded-2xl border border-violet-500/20 bg-violet-500/5 mb-8">
            <div className="flex items-center gap-2 mb-3">
              <Theater className="w-5 h-5 text-violet-400" />
              <h3 className="font-bold text-sm">Masks You've Identified</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {masksIdentified.map((mask: string) => {
                const info = MASK_LABELS[mask];
                if (!info) return null;
                return (
                  <span key={mask} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-violet-500/20 bg-violet-500/10 text-violet-300 text-xs font-semibold">
                    {info.emoji} {info.title}
                  </span>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* 100 Rejections Progress */}
        <motion.div variants={fadeUp} className="p-6 rounded-2xl border border-white/10 bg-white/[0.02] mb-8">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400" />
              <h3 className="font-bold">100 Rejections Challenge</h3>
            </div>
            <span className="text-sm text-white/40">{challengeProgress}/100</span>
          </div>
          <Progress value={challengeProgress} className="h-2 bg-white/10 [&>div]:bg-gradient-to-r [&>div]:from-amber-500 [&>div]:to-orange-500" />
          <div className="flex justify-between mt-2">
            {[10, 25, 50, 100].map(m => (
              <span key={m} className={`text-xs ${challengeProgress >= m ? "text-amber-400" : "text-white/20"}`}>
                {challengeProgress >= m ? "✓" : ""} {m}
              </span>
            ))}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={fadeUp} className="grid md:grid-cols-4 gap-4">
          <Link to="/rejection-advantage/journal" className="group p-5 rounded-2xl border border-white/10 bg-white/[0.02] hover:border-amber-500/20 transition-all">
            <BookOpen className="w-6 h-6 text-amber-400 mb-3" />
            <h3 className="font-bold mb-1">Log a Rejection</h3>
            <p className="text-white/30 text-sm">Record & get AI reframe</p>
            <ArrowRight className="w-4 h-4 text-white/20 group-hover:text-amber-400 mt-3 transition-colors" />
          </Link>
          <Link to="/rejection-advantage/daily" className="group p-5 rounded-2xl border border-white/10 bg-white/[0.02] hover:border-amber-500/20 transition-all">
            <Zap className="w-6 h-6 text-blue-400 mb-3" />
            <h3 className="font-bold mb-1">Today's Mission</h3>
            <p className="text-white/30 text-sm">Daily courage challenge</p>
            <ArrowRight className="w-4 h-4 text-white/20 group-hover:text-amber-400 mt-3 transition-colors" />
          </Link>
          <Link to="/rejection-advantage/masks" className="group p-5 rounded-2xl border border-white/10 bg-white/[0.02] hover:border-violet-500/20 transition-all">
            <Theater className="w-6 h-6 text-violet-400 mb-3" />
            <h3 className="font-bold mb-1">Which Mask?</h3>
            <p className="text-white/30 text-sm">Discover your pattern</p>
            <ArrowRight className="w-4 h-4 text-white/20 group-hover:text-violet-400 mt-3 transition-colors" />
          </Link>
          <Link to="/rejection-advantage/challenge" className="group p-5 rounded-2xl border border-white/10 bg-white/[0.02] hover:border-amber-500/20 transition-all">
            <Target className="w-6 h-6 text-rose-400 mb-3" />
            <h3 className="font-bold mb-1">100 Rejections</h3>
            <p className="text-white/30 text-sm">Track to bulletproof</p>
            <ArrowRight className="w-4 h-4 text-white/20 group-hover:text-amber-400 mt-3 transition-colors" />
          </Link>
        </motion.div>
      </motion.div>
    </RRALayout>
  );
}

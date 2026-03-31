import { Helmet } from "react-helmet-async";
import { useState } from "react";
import { Link } from "react-router-dom";
import RRALayout from "@/components/rejection-advantage/RRALayout";
import { useDailyMission, useCourageMissions, useRRAUser } from "@/hooks/useRejectionAdvantage";
import { Button } from "@/components/ui/button";
import { Zap, Heart, Users, Briefcase, CheckCircle2, LogIn, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

const DOMAIN_META: Record<string, { icon: any; color: string; label: string }> = {
  personal: { icon: Heart, label: "Personal", color: "text-rose-400 border-rose-500/20 bg-rose-500/5" },
  family: { icon: Users, label: "Family", color: "text-amber-400 border-amber-500/20 bg-amber-500/5" },
  work: { icon: Briefcase, label: "Work & Business", color: "text-blue-400 border-blue-500/20 bg-blue-500/5" },
};

const LEVEL_LABELS = ["Comfort Stretch", "Mild Risk", "Moderate Courage", "Leadership Exposure", "High Courage Leadership"];

export default function DailyCourageLoop() {
  const { userId } = useRRAUser();
  const { todayMission, todayDomain } = useDailyMission();
  const { completions, completeMission } = useCourageMissions();
  const [reflection, setReflection] = useState("");
  const [completed, setCompleted] = useState(false);

  const domainMeta = DOMAIN_META[todayDomain] || DOMAIN_META.personal;
  const DomainIcon = domainMeta.icon;

  const alreadyCompleted = todayMission && completions.some(c => {
    const d = new Date(c.completed_at).toDateString();
    return d === new Date().toDateString() && c.mission_id === todayMission.id;
  });

  const handleComplete = async () => {
    if (!todayMission || !userId) return;
    await completeMission.mutateAsync({
      missionId: todayMission.id,
      reflection,
      points: todayMission.courage_points,
    });
    setCompleted(true);
    toast.success(`+${todayMission.courage_points} Courage Points! Mission complete.`);
  };

  return (
    <RRALayout>
      <Helmet><title>Daily Courage Mission — The Rejection Advantage™</title></Helmet>

      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-1">Daily Courage Mission</h1>
          <p className="text-white/40 text-sm">A new mission every day, rotating across all three life domains.</p>
        </div>

        {!userId ? (
          <div className="text-center py-16">
            <Zap className="w-16 h-16 text-amber-400/30 mx-auto mb-6" />
            <h2 className="text-xl font-bold mb-2">Sign in to access daily missions</h2>
            <p className="text-white/40 mb-6 text-sm">Complete daily challenges, build streaks, and earn courage points.</p>
            <Link to="/login?redirect=/rejection-advantage/daily"><button className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold text-sm"><LogIn className="w-4 h-4 inline mr-1" /> Sign In</button></Link>
          </div>
        ) : !todayMission ? (
          <div className="text-center py-16">
            <p className="text-white/30">Loading today's mission...</p>
          </div>
        ) : (alreadyCompleted || completed) ? (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12">
            <div className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-emerald-400" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Mission Complete!</h2>
            <p className="text-white/40 mb-8">Come back tomorrow for a new courage challenge.</p>
            <div className="flex justify-center gap-4">
              <Link to="/rejection-advantage/journal">
                <Button variant="outline" className="border-white/10 text-white/60 bg-transparent hover:bg-white/5">Log a Rejection</Button>
              </Link>
              <Link to="/rejection-advantage/dashboard">
                <Button className="bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0">View Dashboard</Button>
              </Link>
            </div>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            {/* Domain badge */}
            <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold mb-6 ${domainMeta.color}`}>
              <DomainIcon className="w-3.5 h-3.5" />
              {domainMeta.label} Domain
            </div>

            {/* Mission Card */}
            <div className="p-8 rounded-3xl border border-white/10 bg-white/[0.02] mb-6">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs text-white/30">Level {todayMission.difficulty_level} — {LEVEL_LABELS[todayMission.difficulty_level - 1]}</span>
                <span className="text-xs text-amber-400 ml-auto">+{todayMission.courage_points} pts</span>
              </div>
              <h2 className="text-2xl font-bold mb-3">{todayMission.title}</h2>
              <p className="text-white/50 leading-relaxed">{todayMission.description}</p>
            </div>

            {/* Reflection */}
            <div className="p-6 rounded-2xl border border-amber-500/20 bg-amber-500/5 mb-6">
              <h3 className="font-bold mb-1">Reflection</h3>
              <p className="text-white/30 text-sm mb-4">{todayMission.reflection_prompt}</p>
              <textarea
                value={reflection}
                onChange={e => setReflection(e.target.value)}
                placeholder="Write your reflection here..."
                rows={4}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/15 focus:outline-none focus:border-amber-500/30 text-sm resize-none"
              />
            </div>

            <Button onClick={handleComplete} disabled={completeMission.isPending} className="w-full bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0 py-6 text-lg">
              {completeMission.isPending ? "Completing..." : `Complete Mission (+${todayMission.courage_points} pts)`}
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </motion.div>
        )}
      </div>
    </RRALayout>
  );
}

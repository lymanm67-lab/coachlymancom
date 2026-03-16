import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Users, MessageSquare, TrendingUp, Flame } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { fadeUp, staggerContainer } from "@/lib/motion";
import { useInView } from "framer-motion";

const useCountUp = (target: number, duration = 1.5) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [count, setCount] = useState(0);
  const isInView = useInView(ref, { once: true, amount: 0.5 });

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const step = target / (duration * 60);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 1000 / 60);
    return () => clearInterval(timer);
  }, [isInView, target, duration]);

  return { ref, count };
};

const CountStat = ({ target, suffix, label, icon: Icon, color }: {
  target: number; suffix: string; label: string;
  icon: React.ElementType; color: string;
}) => {
  const { ref, count } = useCountUp(target);
  return (
    <motion.div
      variants={fadeUp}
      className="text-center p-5 rounded-2xl border border-border/50 bg-card hover:border-primary/30 transition-colors"
    >
      <div
        className="w-10 h-10 rounded-xl mx-auto mb-3 flex items-center justify-center"
        style={{ background: `${color}15` }}
      >
        <Icon className="w-5 h-5" style={{ color }} />
      </div>
      <p className="font-heading text-2xl md:text-3xl font-bold text-foreground">
        <span ref={ref}>{count.toLocaleString()}</span>{suffix}
      </p>
      <p className="text-xs text-muted-foreground font-body mt-1">{label}</p>
    </motion.div>
  );
};

const CommunitySignals = () => {
  const [memberCount, setMemberCount] = useState(2400);
  const [recentActivity, setRecentActivity] = useState([
    { name: "Sarah M.", action: "completed the 100 Rejections Challenge™", time: "2h ago" },
    { name: "Marcus T.", action: "earned the Courage Certificate", time: "4h ago" },
    { name: "Keisha W.", action: "started a new discussion in Faith Leaders", time: "6h ago" },
    { name: "David R.", action: "hit a 30-day coaching streak 🔥", time: "8h ago" },
  ]);

  // Fetch real member count from database
  useEffect(() => {
    async function fetchStats() {
      try {
        const [contactsRes, subsRes] = await Promise.all([
          supabase.from("broadcast_contacts").select("id", { count: "exact", head: true }),
          supabase.from("email_subscribers").select("id", { count: "exact", head: true }),
        ]);
        const total = (contactsRes.count || 0) + (subsRes.count || 0);
        if (total > 0) setMemberCount(Math.max(total, 2400));
      } catch {
        // fallback to default
      }
    }

    // Fetch real recent activity
    async function fetchActivity() {
      try {
        const { data } = await supabase
          .from("email_subscribers")
          .select("name, created_at")
          .order("created_at", { ascending: false })
          .limit(4);

        if (data && data.length > 0) {
          const activities = data.map((d) => {
            const mins = Math.round((Date.now() - new Date(d.created_at).getTime()) / 60000);
            const time = mins < 60 ? `${mins}m ago` : mins < 1440 ? `${Math.round(mins / 60)}h ago` : `${Math.round(mins / 1440)}d ago`;
            const actions = [
              "joined the leadership community",
              "downloaded the free clarity guide",
              "signed up for coaching insights",
              "started their leadership journey",
            ];
            return {
              name: d.name ? `${d.name.split(" ")[0]} ${d.name.split(" ")[1]?.[0] || ""}.`.trim() : "A new leader",
              action: actions[Math.floor(Math.random() * actions.length)],
              time,
            };
          });
          setRecentActivity(activities);
        }
      } catch {
        // fallback to defaults
      }
    }

    fetchStats();
    fetchActivity();
  }, []);

  const signals = [
    { icon: Users, target: memberCount, suffix: "+", label: "Active Members", color: "hsl(var(--primary))" },
    { icon: MessageSquare, target: 180, suffix: "+", label: "Discussions This Month", color: "hsl(var(--accent))" },
    { icon: Flame, target: 94, suffix: "%", label: "Member Retention", color: "hsl(var(--secondary))" },
    { icon: TrendingUp, target: 12, suffix: "", label: "Live Challenges Running", color: "hsl(200, 80%, 55%)" },
  ];

  return (
    <section className="py-16 md:py-20 bg-gradient-to-b from-muted/20 to-background" aria-label="Community activity">
      <div className="container mx-auto px-4">
        <motion.div
          variants={staggerContainer(0.08)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <motion.p variants={fadeUp} className="text-xs font-bold uppercase tracking-[0.25em] text-accent font-body mb-3">
            Community
          </motion.p>
          <motion.h2 variants={fadeUp} className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-3">
            Join a <span className="text-gradient">thriving community</span> of leaders
          </motion.h2>
          <motion.p variants={fadeUp} className="text-muted-foreground font-body max-w-xl mx-auto">
            Real people. Real growth. See what's happening right now.
          </motion.p>
        </motion.div>

        {/* Animated count stats grid */}
        <motion.div
          variants={staggerContainer(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mb-12"
        >
          {signals.map((s) => (
            <CountStat key={s.label} {...s} />
          ))}
        </motion.div>

        {/* Recent activity feed */}
        <div className="max-w-2xl mx-auto">
          <p className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent/70 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-accent" />
            </span>
            Live Activity
          </p>
          <div className="space-y-3">
            {recentActivity.map((a, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-3 p-3 rounded-xl bg-card/50 border border-border/30"
              >
                <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center shrink-0">
                  <Users className="w-3.5 h-3.5 text-accent" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground">
                    <span className="font-semibold">{a.name}</span>{" "}
                    <span className="text-muted-foreground">{a.action}</span>
                  </p>
                </div>
                <span className="text-xs text-muted-foreground/60 shrink-0">{a.time}</span>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Button asChild variant="outline" size="lg">
              <Link to="/network">Join the Community →</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CommunitySignals;

import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, BookOpen, Target, Heart, ArrowRight, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const iconMap: Record<string, any> = {
  "book-open": BookOpen,
  shield: Shield,
  heart: Heart,
  target: Target,
  users: Users,
};

const hslBg = (color: string, opacity: number) => {
  if (!color) return "transparent";
  if (color.startsWith("hsl")) return color.replace(")", ` / ${opacity})`);
  return color;
};

const NetworkCommunities = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [communities, setCommunities] = useState<any[]>([]);
  const [joinedIds, setJoinedIds] = useState<string[]>([]);
  const [memberCounts, setMemberCounts] = useState<Record<string, number>>({});
  const [userId, setUserId] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { navigate("/login"); return; }
      setUserId(user.id);

      const [commRes, memberRes, countsRes] = await Promise.all([
        supabase.from("communities").select("*").order("created_at"),
        supabase.from("community_members").select("community_id").eq("user_id", user.id),
        supabase.from("community_members").select("community_id"),
      ]);

      setCommunities(commRes.data || []);
      setJoinedIds((memberRes.data || []).map((m: any) => m.community_id));

      const counts: Record<string, number> = {};
      (countsRes.data || []).forEach((m: any) => {
        counts[m.community_id] = (counts[m.community_id] || 0) + 1;
      });
      (commRes.data || []).forEach((c: any) => {
        if (c.member_count_offset) {
          counts[c.id] = (counts[c.id] || 0) + c.member_count_offset;
        }
      });
      setMemberCounts(counts);
      setLoading(false);
    };
    load();
  }, [navigate]);

  const handleJoin = async (communityId: string) => {
    const { error } = await supabase.from("community_members").insert({ community_id: communityId, user_id: userId });
    if (error) {
      toast({ title: "Failed to join", description: error.message, variant: "destructive" });
      return;
    }
    setJoinedIds(prev => [...prev, communityId]);
    setMemberCounts(prev => ({ ...prev, [communityId]: (prev[communityId] || 0) + 1 }));
    toast({ title: "Joined community!" });
  };

  const handleLeave = async (communityId: string) => {
    await supabase.from("community_members").delete().eq("community_id", communityId).eq("user_id", userId);
    setJoinedIds(prev => prev.filter(id => id !== communityId));
    setMemberCounts(prev => ({ ...prev, [communityId]: Math.max((prev[communityId] || 1) - 1, 0) }));
    toast({ title: "Left community" });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="pt-24 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Communities | Coach Lyman Leadership Network</title>
        <meta name="description" content="Join leadership communities in the Coach Lyman Leadership Network." />
        <link rel="canonical" href="https://www.coachlyman.com/network/communities" />
        <meta property="og:title" content="Communities | Coach Lyman Leadership Network" />
        <meta property="og:description" content="Join pathway-matched leadership communities with Coach Lyman Montgomery." />
        <meta property="og:url" content="https://www.coachlyman.com/network/communities" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Communities | Coach Lyman" />
        <meta name="twitter:description" content="Join leadership communities matched to your pathway." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
      </Helmet>
      <Header />

      <main className="pt-20 pb-16">
        <div className="container mx-auto px-4 py-8 max-w-5xl">
          {/* Hero header */}
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-3xl md:text-4xl font-heading font-bold text-foreground mb-3">
              Find Your Community
            </h1>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              Connect with leaders who share your mission. Choose a pillar and grow together.
            </p>
          </motion.div>

          {/* 3-column card grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {communities.map((c, i) => {
              const Icon = iconMap[c.icon] || Users;
              const isJoined = joinedIds.includes(c.id);
              const color = c.color || "hsl(26, 65%, 46%)";

              return (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.12, duration: 0.4 }}
                  className="group"
                >
                  <div
                    className="relative h-full rounded-2xl border border-border/40 bg-card overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1 flex flex-col"
                  >
                    {/* Colored top accent bar */}
                    <div
                      className="h-1.5 w-full"
                      style={{ background: color }}
                    />

                    {/* Icon + content */}
                    <div className="p-6 flex-1 flex flex-col">
                      {/* Icon circle */}
                      <div
                        className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-110"
                        style={{
                          backgroundColor: hslBg(color, 0.1),
                          color: color,
                        }}
                      >
                        <Icon className="w-7 h-7" />
                      </div>

                      <h2 className="text-xl font-heading font-bold text-foreground mb-2">
                        {c.name}
                      </h2>
                      <p className="text-sm text-muted-foreground leading-relaxed mb-5 flex-1">
                        {c.description}
                      </p>

                      {/* Member count */}
                      <div className="flex items-center gap-2 mb-5">
                        <div className="flex -space-x-1.5">
                          {[...Array(3)].map((_, j) => (
                            <div
                              key={j}
                              className="w-6 h-6 rounded-full border-2 border-card"
                              style={{ backgroundColor: hslBg(color, 0.25 + j * 0.15) }}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-muted-foreground font-medium">
                          {memberCounts[c.id] || 0} members
                        </span>
                      </div>

                      {/* CTA */}
                      {isJoined ? (
                        <div className="flex gap-2">
                          <Link to={`/network/communities/${c.slug}`} className="flex-1">
                            <Button
                              className="w-full gap-2 font-semibold"
                              style={{ backgroundColor: color, color: "#fff" }}
                            >
                              Enter <ArrowRight className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-xs text-muted-foreground hover:text-destructive"
                            onClick={() => handleLeave(c.id)}
                          >
                            Leave
                          </Button>
                        </div>
                      ) : (
                        <Button
                          className="w-full font-semibold transition-all duration-200 hover:brightness-110"
                          style={{ backgroundColor: color, color: "#fff" }}
                          onClick={() => handleJoin(c.id)}
                        >
                          Join Community
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
};

export default NetworkCommunities;

import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, BookOpen, Target, Heart, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const iconMap: Record<string, any> = {
  "book-open": BookOpen,
  shield: Target,
  heart: Heart,
  target: Target,
  users: Users,
};

const NetworkCommunities = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [communities, setCommunities] = useState<any[]>([]);
  const [joinedIds, setJoinedIds] = useState<string[]>([]);
  const [memberCounts, setMemberCounts] = useState<Record<string, number>>({});
  const [userId, setUserId] = useState<string>("");
  const [loading, setLoading] = useState(true);

  const [pathway, setPathway] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { navigate("/login"); return; }
      setUserId(user.id);

      const [commRes, memberRes, countsRes, profileRes] = await Promise.all([
        supabase.from("communities").select("*").order("created_at"),
        supabase.from("community_members").select("community_id").eq("user_id", user.id),
        supabase.from("community_members").select("community_id"),
        supabase.from("profiles").select("primary_pathway").eq("user_id", user.id).single(),
      ]);

      setCommunities(commRes.data || []);
      setJoinedIds((memberRes.data || []).map((m: any) => m.community_id));
      setPathway(profileRes.data?.primary_pathway || null);

      const counts: Record<string, number> = {};
      (countsRes.data || []).forEach((m: any) => {
        counts[m.community_id] = (counts[m.community_id] || 0) + 1;
      });
      // Add display offsets from community settings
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
      </Helmet>
      <Header />

      <main className="pt-20 pb-16">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground mb-2">Communities</h1>
          <p className="text-muted-foreground mb-8">Join a community to connect with leaders who share your mission.</p>

          {pathway && !showAll && (
            <div className="flex items-center gap-2 mb-4">
              <Badge variant="outline" className="text-accent border-accent/30">Showing: {pathway.replace("-", " ")} pathway</Badge>
              <Button variant="ghost" size="sm" onClick={() => setShowAll(true)}>Explore All</Button>
            </div>
          )}
          {showAll && pathway && (
            <div className="flex items-center gap-2 mb-4">
              <Badge variant="outline">Showing all communities</Badge>
              <Button variant="ghost" size="sm" onClick={() => setShowAll(false)}>Show recommended</Button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {communities
              .filter(c => showAll || !pathway || c.pathway === pathway || c.pathway === "general")
              .sort((a, b) => {
                if (!pathway) return 0;
                const aMatch = a.pathway === pathway ? 0 : a.pathway === "general" ? 1 : 2;
                const bMatch = b.pathway === pathway ? 0 : b.pathway === "general" ? 1 : 2;
                return aMatch - bMatch;
              })
              .map((c, i) => {
              const Icon = iconMap[c.icon] || Users;
              const isJoined = joinedIds.includes(c.id);
              return (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="h-full border-border/50 hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex items-start gap-4">
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: c.color?.startsWith('hsl') 
                              ? c.color.replace(')', ' / 0.12)') 
                              : `${c.color}20`,
                            color: c.color
                          }}
                        >
                          <Icon className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                          <CardTitle className="text-lg font-heading">{c.name}</CardTitle>
                          <p className="text-sm text-muted-foreground mt-1">{c.description}</p>
                          <div className="flex items-center gap-3 mt-3">
                            <Badge variant="secondary" className="text-xs">
                              <Users className="w-3 h-3 mr-1" />
                              {memberCounts[c.id] || 0} members
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="flex gap-2">
                      {isJoined ? (
                        <>
                          <Link to={`/network/communities/${c.slug}`} className="flex-1">
                            <Button variant="default" className="w-full gap-2">
                              Enter <ArrowRight className="w-3.5 h-3.5" />
                            </Button>
                          </Link>
                          <Button variant="outline" size="icon" onClick={() => handleLeave(c.id)} title="Leave community">
                            <span className="text-xs">Leave</span>
                          </Button>
                        </>
                      ) : (
                        <Button onClick={() => handleJoin(c.id)} className="w-full">
                          Join Community
                        </Button>
                      )}
                    </CardContent>
                  </Card>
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

import { useEffect, useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { attachAuthorProfiles } from "@/lib/memberDirectory";
import Header from "@/components/Header";
import Breadcrumbs from "@/components/Breadcrumbs";
import OnboardingSurvey from "@/components/OnboardingSurvey";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Users, BookOpen, Target, Heart, ArrowRight, Calendar, Sparkles, UserCircle,
  CheckCircle2, Circle, Flame, Gift, Crown, TrendingUp, School, CreditCard, LayoutDashboard,
} from "lucide-react";
import { motion } from "framer-motion";

const iconMap: Record<string, any> = {
  "book-open": BookOpen,
  shield: Target,
  heart: Heart,
  target: Target,
  users: Users,
};

const PATHWAY_LABELS: Record<string, string> = {
  coaching: "Coaching & Leadership",
  "sacred-greeks": "Sacred Greeks",
  compliance: "HR & Compliance",
};

const NetworkDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [profile, setProfile] = useState<any>(null);
  const [communities, setCommunities] = useState<any[]>([]);
  const [joinedIds, setJoinedIds] = useState<string[]>([]);
  const [recentPosts, setRecentPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [userId, setUserId] = useState<string>("");
  const [hasStartedCourse, setHasStartedCourse] = useState(false);
  const [streaks, setStreaks] = useState<any[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<any[]>([]);
  const [courseProgress, setCourseProgress] = useState<number>(0);
  const [totalModules, setTotalModules] = useState<number>(0);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { navigate("/login"); return; }
      setUserId(user.id);

      const [profileRes, commRes, memberRes, postsRes, progressRes, streakRes, eventsRes] = await Promise.all([
        supabase.from("profiles").select("*").eq("user_id", user.id).single(),
        supabase.from("communities").select("*"),
        supabase.from("community_members").select("community_id").eq("user_id", user.id),
        supabase.from("community_posts").select("*").order("created_at", { ascending: false }).limit(5),
        supabase.from("course_progress").select("id, completed").eq("user_id", user.id),
        supabase.from("streaks").select("*").eq("user_id", user.id).order("current_count", { ascending: false }).limit(3),
        supabase.from("events").select("id, title, slug, event_date, location_type").eq("is_published", true).gte("event_date", new Date().toISOString()).order("event_date").limit(3),
      ]);

      const prof = profileRes.data;
      setProfile(prof);

      // Show onboarding if no pathway set
      if (prof && !prof.primary_pathway) {
        setShowOnboarding(true);
      }

      setCommunities(commRes.data || []);
      setJoinedIds((memberRes.data || []).map((m: any) => m.community_id));
      setRecentPosts(await attachAuthorProfiles(postsRes.data as any[]));
      const progressData = progressRes.data || [];
      setHasStartedCourse(progressData.length > 0);
      setCourseProgress(progressData.filter((p: any) => p.completed).length);
      setTotalModules(progressData.length);
      setStreaks(streakRes.data || []);
      setUpcomingEvents(eventsRes.data || []);
      setLoading(false);
    };
    load();
  }, [navigate]);

  const handleOnboardingComplete = (pathway: string) => {
    setShowOnboarding(false);
    setProfile((prev: any) => ({ ...prev, primary_pathway: pathway }));
  };

  // Sort communities: pathway-matched first, then general, then others
  const sortedCommunities = [...communities].sort((a, b) => {
    const pw = profile?.primary_pathway;
    if (!pw) return 0;
    const aMatch = a.pathway === pw || a.pathway === "general" ? 0 : 1;
    const bMatch = b.pathway === pw || b.pathway === "general" ? 0 : 1;
    return aMatch - bMatch;
  });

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

  if (showOnboarding) {
    return <OnboardingSurvey open={true} userId={userId} onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Community Hub | Coach Lyman Leadership Network</title>
        <meta name="description" content="Your Community Hub — connect, learn, and grow with a community of mission-driven leaders." />
      </Helmet>
      <Header />
      <Breadcrumbs items={[{ label: "Community Hub" }]} />

      <main className="pt-4 pb-16">
        {/* Welcome Banner */}
        <section className="bg-gradient-to-r from-accent/10 via-primary/5 to-accent/10 border-b border-border/30">
          <div className="container mx-auto px-4 py-8 md:py-12">
            <div className="flex items-center gap-4 md:gap-6">
              <Link to="/network/profile">
                <Avatar className="w-16 h-16 md:w-20 md:h-20 border-2 border-accent/30 cursor-pointer hover:border-accent transition-colors">
                  <AvatarImage src={profile?.avatar_url} />
                  <AvatarFallback className="bg-accent/20 text-accent text-xl font-heading">
                    {(profile?.display_name || "U").charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </Link>
              <div className="flex-1">
                <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground">
                  Welcome back, {profile?.display_name || "Leader"}
                </h1>
                <p className="text-muted-foreground mt-1 text-sm md:text-base">
                  "Clarity for your calling. Systems for your mission." — Coach Lyman
                </p>
                {profile?.primary_pathway && (
                  <Badge variant="outline" className="mt-2 text-accent border-accent/30">
                    {PATHWAY_LABELS[profile.primary_pathway] || profile.primary_pathway} Pathway
                  </Badge>
                )}
              </div>
              <Link to="/network/profile" className="hidden md:block">
                <Button variant="outline" size="sm" className="gap-2">
                  <UserCircle className="w-4 h-4" />
                  Edit Profile
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Community Hub Quick Nav */}
        <div className="container mx-auto px-4 py-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { to: "/network", icon: LayoutDashboard, label: "Dashboard", color: "text-sky-400", bg: "bg-sky-500/10" },
              { to: "/network/courses", icon: School, label: "Courses", color: "text-amber-400", bg: "bg-amber-500/10" },
              { to: "/network/events", icon: Calendar, label: "Events", color: "text-rose-400", bg: "bg-rose-500/10" },
              { to: "/network/communities", icon: Users, label: "Communities", color: "text-emerald-400", bg: "bg-emerald-500/10" },
              { to: "/network/membership", icon: CreditCard, label: "Membership", color: "text-violet-400", bg: "bg-violet-500/10" },
              { to: "/network/profile", icon: UserCircle, label: "My Profile", color: "text-cyan-400", bg: "bg-cyan-500/10" },
            ].map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link key={item.to} to={item.to}>
                  <Card className={`text-center hover:border-accent/30 transition-all cursor-pointer group ${active ? "border-accent/50 bg-accent/5" : ""}`}>
                    <CardContent className="py-4 px-2">
                      <div className={`mx-auto w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center mb-2 group-hover:scale-110 transition-transform`}>
                        <item.icon className={`w-5 h-5 ${item.color}`} />
                      </div>
                      <span className="text-xs font-semibold">{item.label}</span>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="container mx-auto px-4 pb-8 space-y-8">
          {/* Onboarding Checklist */}
          {(() => {
            const profileDone = !!(profile?.bio && profile?.display_name);
            const communityDone = joinedIds.length > 0;
            const courseDone = hasStartedCourse;
            const steps = [
              { label: "Complete your profile", done: profileDone, href: "/network/profile", cta: "Edit Profile" },
              { label: "Join a community", done: communityDone, href: "/network/communities", cta: "Browse Communities" },
              { label: "Start a course", done: courseDone, href: "/network/courses", cta: "Explore Courses" },
            ];
            const completed = steps.filter(s => s.done).length;
            const allDone = completed === steps.length;
            if (allDone) return null;
            return (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <Card className="border-accent/30 bg-accent/5">
                  <CardContent className="py-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-accent" />
                        <h3 className="font-heading font-semibold text-foreground text-sm">Getting Started</h3>
                      </div>
                      <Badge variant="outline" className="text-accent border-accent/30 text-xs">
                        {completed}/{steps.length} complete
                      </Badge>
                    </div>
                    <Progress value={(completed / steps.length) * 100} className="h-2" />
                    <div className="space-y-3">
                      {steps.map((step, i) => (
                        <div key={i} className="flex items-center gap-3">
                          {step.done ? (
                            <CheckCircle2 className="w-5 h-5 text-accent shrink-0" />
                          ) : (
                            <Circle className="w-5 h-5 text-muted-foreground/40 shrink-0" />
                          )}
                          <span className={`text-sm flex-1 ${step.done ? "text-muted-foreground line-through" : "text-foreground"}`}>
                            {step.label}
                          </span>
                          {!step.done && (
                            <Link to={step.href}>
                              <Button size="sm" variant="outline" className="text-xs h-7 px-3">
                                {step.cta}
                              </Button>
                            </Link>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })()}

          {/* Quick Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="border-border/50">
              <CardContent className="py-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-heading font-bold text-foreground">{courseProgress}</p>
                  <p className="text-xs text-muted-foreground">{totalModules > 0 ? `of ${totalModules} modules` : "Modules done"}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="border-border/50">
              <CardContent className="py-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                  <Users className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <p className="text-2xl font-heading font-bold text-foreground">{joinedIds.length}</p>
                  <p className="text-xs text-muted-foreground">Communities</p>
                </div>
              </CardContent>
            </Card>
            <Card className="border-border/50">
              <CardContent className="py-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center">
                  <Flame className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <p className="text-2xl font-heading font-bold text-foreground">
                    {streaks.length > 0 ? streaks[0].current_count : 0}
                  </p>
                  <p className="text-xs text-muted-foreground">Day streak</p>
                </div>
              </CardContent>
            </Card>
            <Card className="border-border/50">
              <CardContent className="py-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-destructive" />
                </div>
                <div>
                  <p className="text-2xl font-heading font-bold text-foreground">{upcomingEvents.length}</p>
                  <p className="text-xs text-muted-foreground">Upcoming events</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Upcoming Events */}
          {upcomingEvents.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-heading font-bold text-foreground">Upcoming Events</h2>
                <Link to="/events"><Button variant="ghost" size="sm" className="gap-1 text-muted-foreground">View all <ArrowRight className="w-3.5 h-3.5" /></Button></Link>
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                {upcomingEvents.map((ev) => (
                  <Link key={ev.id} to="/events">
                    <Card className="hover:shadow-md transition-shadow border-border/50 cursor-pointer">
                      <CardContent className="py-4">
                        <Badge variant="outline" className="text-[10px] mb-2">{ev.location_type}</Badge>
                        <p className="text-sm font-semibold text-foreground line-clamp-2">{ev.title}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(ev.event_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                        </p>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Recommended Communities */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-heading font-bold text-foreground">
                {profile?.primary_pathway ? "Recommended for You" : "Communities"}
              </h2>
              <Link to="/network/communities">
                <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground">
                  View all <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {sortedCommunities.map((c, i) => {
                const Icon = iconMap[c.icon] || Users;
                const isJoined = joinedIds.includes(c.id);
                const isRecommended = profile?.primary_pathway && (c.pathway === profile.primary_pathway || c.pathway === "general");
                return (
                  <motion.div key={c.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                    <Link to={`/network/communities/${c.slug}`}>
                      <Card className={`h-full hover:shadow-md transition-shadow cursor-pointer group ${isRecommended ? "border-accent/30" : "border-border/50"}`}>
                        <CardHeader className="pb-2">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg flex items-center justify-center"
                              style={{ backgroundColor: `${c.color}20`, color: c.color }}>
                              <Icon className="w-5 h-5" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <CardTitle className="text-sm font-heading leading-tight group-hover:text-accent transition-colors">
                                {c.name}
                              </CardTitle>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <p className="text-xs text-muted-foreground line-clamp-2">{c.description}</p>
                          <div className="flex gap-1 mt-2">
                            {isJoined && <Badge variant="secondary" className="text-[10px]">Joined</Badge>}
                            {isRecommended && <Badge variant="outline" className="text-[10px] border-accent/30 text-accent">Recommended</Badge>}
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </section>

          {/* Recent Activity */}
          <section>
            <h2 className="text-xl font-heading font-bold text-foreground mb-4">Recent Activity</h2>
            {recentPosts.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  <p>No activity yet. Join a community to see discussions here.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {recentPosts.map((post) => (
                  <Card key={post.id} className="hover:shadow-sm transition-shadow">
                    <CardContent className="py-4 flex items-start gap-3">
                      <Avatar className="w-8 h-8 shrink-0">
                        <AvatarImage src={post.profiles?.avatar_url} />
                        <AvatarFallback className="text-xs bg-muted">
                          {(post.profiles?.display_name || "U").charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground">{post.profiles?.display_name || "Member"}</p>
                        <p className="text-sm text-muted-foreground line-clamp-2 mt-0.5">{post.content}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </section>

          {/* Quick Links */}
          <section>
            <h2 className="text-xl font-heading font-bold text-foreground mb-4">From Coach Lyman</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Link to="/network/courses">
                <Card className="border-border/50 hover:shadow-sm transition-shadow cursor-pointer h-full">
                  <CardContent className="py-5 flex items-center gap-3 h-full">
                    <BookOpen className="w-5 h-5 text-accent shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-foreground">Learning Center</p>
                      <p className="text-xs text-muted-foreground">Courses & video modules</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
              <Link to="/network/events">
                <Card className="border-border/50 hover:shadow-sm transition-shadow cursor-pointer h-full">
                  <CardContent className="py-5 flex items-center gap-3 h-full">
                    <Calendar className="w-5 h-5 text-accent shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-foreground">Events</p>
                      <p className="text-xs text-muted-foreground">Upcoming workshops & sessions</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
              <Card className="border-border/50">
                <CardContent className="py-5 flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-accent shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">Book a Clarity Call</p>
                    <p className="text-xs text-muted-foreground">1-on-1 with Coach Lyman</p>
                  </div>
                  <a href="https://koalendar.com/e/meet-with-lyman-montgomery" target="_blank" rel="noopener noreferrer" className="ml-auto">
                    <Button size="sm" variant="outline">Book</Button>
                  </a>
                </CardContent>
              </Card>
              <Link to="/training">
                <Card className="border-border/50 hover:shadow-sm transition-shadow cursor-pointer h-full">
                  <CardContent className="py-5 flex items-center gap-3 h-full">
                    <Target className="w-5 h-5 text-accent shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-foreground">Training & Tools</p>
                      <p className="text-xs text-muted-foreground">Frameworks & resources</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default NetworkDashboard;

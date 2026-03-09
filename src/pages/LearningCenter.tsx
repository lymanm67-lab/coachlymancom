import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { useSubscription, TIERS } from "@/hooks/useSubscription";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BookOpen, Play, Lock, Crown, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

interface Course {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  thumbnail_url: string | null;
  category: string;
  tier: string;
  sort_order: number;
  pathway: string;
}

interface ModuleCount {
  course_id: string;
  total: number;
  completed: number;
}

const LearningCenter = () => {
  const navigate = useNavigate();
  const { isPremium, subscribe, loading: subLoading } = useSubscription();
  const [courses, setCourses] = useState<Course[]>([]);
  const [moduleCounts, setModuleCounts] = useState<Record<string, ModuleCount>>({});
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [userPathway, setUserPathway] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { navigate("/login"); return; }
      setUserId(user.id);

      const { data: profileData } = await supabase
        .from("profiles").select("primary_pathway").eq("user_id", user.id).single();
      setUserPathway(profileData?.primary_pathway || null);

      const { data: coursesData } = await supabase
        .from("courses")
        .select("*")
        .eq("is_published", true)
        .order("sort_order");

      setCourses((coursesData as Course[]) || []);

      if (coursesData && coursesData.length > 0) {
        const courseIds = coursesData.map((c: Course) => c.id);
        const { data: modules } = await supabase
          .from("course_modules")
          .select("id, course_id")
          .in("course_id", courseIds);

        const { data: progress } = await supabase
          .from("course_progress")
          .select("module_id, completed")
          .eq("user_id", user.id)
          .eq("completed", true);

        const completedModuleIds = new Set((progress || []).map((p: any) => p.module_id));
        const counts: Record<string, ModuleCount> = {};
        for (const c of coursesData) {
          const courseModules = (modules || []).filter((m: any) => m.course_id === c.id);
          counts[c.id] = {
            course_id: c.id,
            total: courseModules.length,
            completed: courseModules.filter((m: any) => completedModuleIds.has(m.id)).length,
          };
        }
        setModuleCounts(counts);
      }

      setLoading(false);
    };
    load();
  }, [navigate]);

  const canAccess = (tier: string) => tier === "free" || isPremium;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Learning Center | Coach Lyman Leadership Network</title>
        <meta name="description" content="Access courses, video modules, and leadership training in the Coach Lyman Leadership Network Learning Center." />
        <link rel="canonical" href="https://www.coachlyman.com/network/courses" />
        <meta property="og:title" content="Learning Center | Coach Lyman Leadership Network" />
        <meta property="og:description" content="Courses, video modules, and leadership training from Dr. Lyman Montgomery." />
        <meta property="og:url" content="https://www.coachlyman.com/network/courses" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Learning Center | Coach Lyman" />
        <meta name="twitter:description" content="Leadership courses and training modules by Dr. Lyman Montgomery." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
        {courses.length > 0 && (
          <script type="application/ld+json">{JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            "name": "Coach Lyman Leadership Courses",
            "itemListElement": courses.map((c, i) => ({
              "@type": "ListItem",
              "position": i + 1,
              "item": {
                "@type": "Course",
                "name": c.title,
                "description": c.description || `${c.category} leadership course`,
                "url": `https://www.coachlyman.com/network/courses/${c.slug}`,
                "provider": {
                  "@type": "Organization",
                  "name": "Focused Driven Leadership Ecosystem",
                  "url": "https://coachlyman.com"
                },
                ...(c.thumbnail_url ? { image: c.thumbnail_url } : {}),
                "isAccessibleForFree": c.tier === "free",
              }
            }))
          })}</script>
        )}
      </Helmet>
      <Header />
      <Breadcrumbs items={[{ label: "Network", href: "/network" }, { label: "Learning Center" }]} />
      <main className="min-h-screen bg-background pt-4 pb-16">
        <div className="container max-w-6xl mx-auto px-4">
          {/* Hero */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-accent/10 text-accent px-4 py-2 rounded-full mb-4">
              <BookOpen className="w-4 h-4" />
              <span className="text-sm font-medium">Learning Center</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
              Grow Your Leadership
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Video courses and training modules designed to help you lead with faith, clarity, and purpose.
            </p>
          </motion.div>

          {/* Premium upsell */}
          {!subLoading && !isPremium && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
              className="mb-10 bg-gradient-to-r from-accent/10 to-primary/10 border border-accent/20 rounded-xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Crown className="w-8 h-8 text-accent" />
                <div>
                  <h3 className="font-semibold text-foreground">Unlock All Courses</h3>
                  <p className="text-sm text-muted-foreground">Upgrade to Premium for {TIERS.premium.price} and access every course and exclusive events.</p>
                </div>
              </div>
              <Button onClick={() => subscribe()} className="bg-accent hover:bg-accent/90 text-accent-foreground whitespace-nowrap">
                <Crown className="w-4 h-4 mr-2" /> Upgrade to Premium
              </Button>
            </motion.div>
          )}

          {/* Pathway filter */}
          {userPathway && (
            <div className="flex items-center gap-2 mb-6">
              {!showAll ? (
                <>
                  <Badge variant="outline" className="text-accent border-accent/30 capitalize">Showing: {userPathway.replace("-", " ")} pathway</Badge>
                  <Button variant="ghost" size="sm" onClick={() => setShowAll(true)}>Explore All</Button>
                </>
              ) : (
                <>
                  <Badge variant="outline">All courses</Badge>
                  <Button variant="ghost" size="sm" onClick={() => setShowAll(false)}>Show recommended</Button>
                </>
              )}
            </div>
          )}

          {/* Course grid */}
          {courses.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg">Courses are coming soon!</p>
              <p className="text-sm">Check back for new leadership training modules.</p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {courses
                .filter(c => showAll || !userPathway || c.pathway === userPathway || c.pathway === "general")
                .sort((a, b) => {
                  if (!userPathway) return 0;
                  const aMatch = a.pathway === userPathway ? 0 : a.pathway === "general" ? 1 : 2;
                  const bMatch = b.pathway === userPathway ? 0 : b.pathway === "general" ? 1 : 2;
                  return aMatch - bMatch;
                })
                .map((course, i) => {
                const counts = moduleCounts[course.id];
                const pct = counts && counts.total > 0 ? Math.round((counts.completed / counts.total) * 100) : 0;
                const locked = !canAccess(course.tier);

                return (
                  <motion.div key={course.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * i }}>
                    <Card className={`overflow-hidden h-full flex flex-col transition-shadow hover:shadow-lg ${locked ? "opacity-75" : ""}`}>
                      <div className="relative aspect-video bg-muted">
                        {course.thumbnail_url ? (
                          <img src={course.thumbnail_url} alt={course.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <BookOpen className="w-12 h-12 text-muted-foreground/30" />
                          </div>
                        )}
                        {locked && (
                          <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                            <Lock className="w-8 h-8 text-muted-foreground" />
                          </div>
                        )}
                        <div className="absolute top-2 right-2 flex gap-1">
                          <Badge variant={course.tier === "premium" ? "default" : "secondary"}>
                            {course.tier === "premium" ? <><Crown className="w-3 h-3 mr-1" /> Premium</> : "Free"}
                          </Badge>
                        </div>
                      </div>
                      <CardHeader className="pb-2">
                        <Badge variant="outline" className="w-fit mb-1 text-xs">{course.category}</Badge>
                        <CardTitle className="text-lg">{course.title}</CardTitle>
                        {course.description && <CardDescription className="line-clamp-2">{course.description}</CardDescription>}
                      </CardHeader>
                      <CardContent className="mt-auto space-y-3">
                        {counts && counts.total > 0 && (
                          <div className="space-y-1">
                            <div className="flex justify-between text-xs text-muted-foreground">
                              <span>{counts.completed}/{counts.total} modules</span>
                              <span>{pct}%</span>
                            </div>
                            <Progress value={pct} className="h-2" />
                          </div>
                        )}
                        {locked ? (
                          <Button onClick={() => subscribe()} className="w-full" variant="outline">
                            <Crown className="w-4 h-4 mr-2" /> Unlock with Premium
                          </Button>
                        ) : (
                          <Link to={`/network/courses/${course.slug}`}>
                            <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                              <Play className="w-4 h-4 mr-2" /> {pct > 0 ? "Continue" : "Start Course"}
                            </Button>
                          </Link>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
};

export default LearningCenter;

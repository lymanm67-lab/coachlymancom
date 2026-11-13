import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { useSubscription } from "@/hooks/useSubscription";
import { generateCertificatePDF } from "@/lib/certificate";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Play, CheckCircle, Circle, Lock, Crown, Clock, Award, Download } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

interface Course {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  tier: string;
  category: string;
}

interface Module {
  id: string;
  title: string;
  description: string | null;
  video_url: string | null;
  duration_minutes: number;
  sort_order: number;
  is_preview: boolean;
}

const CourseDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isPremium, subscribe } = useSubscription();
  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [activeModule, setActiveModule] = useState<Module | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [userName, setUserName] = useState("Leader");
  const [certificateNumber, setCertificateNumber] = useState<string | null>(null);
  const [generatingCert, setGeneratingCert] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { navigate("/login"); return; }
      setUserId(user.id);

      // Get display name
      const { data: profile } = await supabase.from("profiles").select("display_name").eq("user_id", user.id).single();
      if (profile?.display_name) setUserName(profile.display_name);

      const { data: courseData } = await supabase
        .from("courses")
        .select("*")
        .eq("slug", slug)
        .eq("is_published", true)
        .maybeSingle();

      if (!courseData) { navigate("/network/courses"); return; }
      setCourse(courseData as Course);

      // Lessons come from the server, which only includes premium video links for subscribers.
      const { data: lessonData } = await supabase.functions.invoke("course-content", {
        body: { course_id: courseData.id },
      });

      const mods = ((lessonData as { modules?: Module[] } | null)?.modules) || [];
      setModules(mods);
      if (mods.length > 0) setActiveModule(mods[0]);

      const { data: progress } = await supabase
        .from("course_progress")
        .select("module_id")
        .eq("user_id", user.id)
        .eq("completed", true);

      setCompletedIds(new Set((progress || []).map((p: any) => p.module_id)));

      // Check for existing certificate
      const { data: cert } = await supabase
        .from("certificates")
        .select("certificate_number")
        .eq("user_id", user.id)
        .eq("course_id", courseData.id)
        .maybeSingle();
      if (cert) setCertificateNumber(cert.certificate_number);

      setLoading(false);
    };
    load();
  }, [slug, navigate]);

  const canAccess = course && (course.tier === "free" || isPremium);

  const toggleComplete = async (moduleId: string) => {
    if (!userId) return;
    const isCompleted = completedIds.has(moduleId);

    if (isCompleted) {
      await supabase.from("course_progress").delete().eq("user_id", userId).eq("module_id", moduleId);
      setCompletedIds(prev => { const n = new Set(prev); n.delete(moduleId); return n; });
    } else {
      await supabase.from("course_progress").upsert({
        user_id: userId,
        module_id: moduleId,
        completed: true,
        completed_at: new Date().toISOString(),
      });
      const newCompleted = new Set(completedIds).add(moduleId);
      setCompletedIds(newCompleted);
      toast.success("Module completed! 🎉");

      // Auto-issue certificate when all modules done
      if (course && modules.length > 0 && newCompleted.size === modules.length && !certificateNumber) {
        const { data: cert } = await supabase
          .from("certificates")
          .insert({ user_id: userId, course_id: course.id })
          .select("certificate_number")
          .single();
        if (cert) {
          setCertificateNumber(cert.certificate_number);
          toast.success("🎓 Course completed! Your certificate is ready.");
        }
      }
    }
  };

  const handleDownloadCertificate = async () => {
    if (!course || !certificateNumber) return;
    setGeneratingCert(true);
    try {
      await generateCertificatePDF({
        memberName: userName,
        courseTitle: course.title,
        completionDate: new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
        certificateNumber,
      });
      toast.success("Certificate downloaded!");
    } catch {
      toast.error("Failed to generate certificate");
    } finally {
      setGeneratingCert(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!course) return null;

  const pct = modules.length > 0 ? Math.round((completedIds.size / modules.length) * 100) : 0;

  return (
    <>
      <Helmet>
        <title>{course.title} | Learning Center</title>
        <meta name="description" content={course.description || `Learn ${course.title} with Coach Lyman Montgomery`} />
        <link rel="canonical" href={`https://www.coachlyman.com/network/courses/${course.slug}`} />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Course",
          "name": course.title,
          "description": course.description || `Learn ${course.title} with Coach Lyman Montgomery`,
          "provider": {
            "@type": "Organization",
            "name": "Focused Driven Leadership Ecosystem",
            "url": "https://coachlyman.com"
          },
          "isAccessibleForFree": course.tier === "free",
          ...(modules.length > 0 ? {
            "hasCourseInstance": {
              "@type": "CourseInstance",
              "courseMode": "online",
              "instructor": {
                "@type": "Person",
                "name": "Dr. Lyman Montgomery"
              }
            }
          } : {})
        })}</script>
      </Helmet>
      <Header />
      <main className="min-h-screen bg-background pt-24 pb-16">
        <div className="container max-w-6xl mx-auto px-4">
          <Link to="/network/courses" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="w-4 h-4" /> Back to Courses
          </Link>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Video player area */}
            <div className="lg:col-span-2 space-y-4">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">{course.title}</h1>
                <div className="flex items-center gap-2 mb-4">
                  <Badge variant="outline">{course.category}</Badge>
                  <Badge variant={course.tier === "premium" ? "default" : "secondary"}>
                    {course.tier === "premium" ? <><Crown className="w-3 h-3 mr-1" /> Premium</> : "Free"}
                  </Badge>
                </div>
              </motion.div>

              {/* Video embed */}
              {activeModule && canAccess ? (
                <div className="aspect-video bg-black rounded-xl overflow-hidden">
                  {activeModule.video_url ? (
                    <iframe
                      src={activeModule.video_url}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      title={activeModule.title}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/60">
                      <div className="text-center">
                        <Play className="w-12 h-12 mx-auto mb-2" />
                        <p>Video coming soon</p>
                      </div>
                    </div>
                  )}
                </div>
              ) : !canAccess ? (
                <div className="aspect-video bg-muted rounded-xl flex items-center justify-center">
                  <div className="text-center space-y-3">
                    <Lock className="w-12 h-12 mx-auto text-muted-foreground" />
                    <p className="text-muted-foreground">This course requires a Premium membership</p>
                    <Button onClick={() => subscribe()} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                      <Crown className="w-4 h-4 mr-2" /> Upgrade to Premium
                    </Button>
                  </div>
                </div>
              ) : null}

              {activeModule && canAccess && (
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-semibold text-foreground">{activeModule.title}</h2>
                    {activeModule.description && <p className="text-sm text-muted-foreground mt-1">{activeModule.description}</p>}
                  </div>
                  <Button
                    variant={completedIds.has(activeModule.id) ? "default" : "outline"}
                    size="sm"
                    onClick={() => toggleComplete(activeModule.id)}
                  >
                    <CheckCircle className="w-4 h-4 mr-1" />
                    {completedIds.has(activeModule.id) ? "Completed" : "Mark Complete"}
                  </Button>
                </div>
              )}

              {course.description && (
                <Card className="mt-6">
                  <CardContent className="pt-6">
                    <h3 className="font-semibold mb-2">About This Course</h3>
                    <p className="text-muted-foreground whitespace-pre-line">{course.description}</p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Module sidebar */}
            <div className="space-y-4">
              <Card>
                <CardContent className="pt-6 space-y-4">
                  <h3 className="font-semibold">Course Progress</h3>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>{completedIds.size}/{modules.length} modules</span>
                      <span>{pct}%</span>
                    </div>
                    <Progress value={pct} className="h-2" />
                  </div>

                  {/* Certificate section */}
                  {pct === 100 && certificateNumber ? (
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                      className="p-4 rounded-xl bg-accent/10 border border-accent/20 text-center space-y-2">
                      <Award className="w-8 h-8 text-accent mx-auto" />
                      <p className="font-semibold text-sm text-foreground">Course Complete! 🎉</p>
                      <p className="text-xs text-muted-foreground">Certificate #{certificateNumber}</p>
                      <Button onClick={handleDownloadCertificate} disabled={generatingCert} size="sm" className="w-full gap-2 bg-accent hover:bg-accent/90 text-accent-foreground">
                        <Download className="w-3.5 h-3.5" />
                        {generatingCert ? "Generating..." : "Download Certificate"}
                      </Button>
                    </motion.div>
                  ) : modules.length > 0 ? (
                    <p className="text-xs text-muted-foreground">Complete all modules to earn your certificate.</p>
                  ) : null}
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <h3 className="font-semibold mb-3">Modules</h3>
                  <div className="space-y-1">
                    {modules.map((mod, i) => {
                      const isActive = activeModule?.id === mod.id;
                      const isCompleted = completedIds.has(mod.id);
                      const modLocked = !canAccess && !mod.is_preview;

                      return (
                        <button
                          key={mod.id}
                          onClick={() => !modLocked && setActiveModule(mod)}
                          disabled={modLocked}
                          className={`w-full flex items-center gap-3 p-3 rounded-lg text-left text-sm transition-colors ${
                            isActive ? "bg-accent/10 text-accent" : "hover:bg-muted"
                          } ${modLocked ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                        >
                          <div className="shrink-0">
                            {modLocked ? (
                              <Lock className="w-4 h-4 text-muted-foreground" />
                            ) : isCompleted ? (
                              <CheckCircle className="w-4 h-4 text-green-500" />
                            ) : (
                              <Circle className="w-4 h-4 text-muted-foreground" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="truncate font-medium">{i + 1}. {mod.title}</p>
                            {mod.duration_minutes > 0 && (
                              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                <Clock className="w-3 h-3" /> {mod.duration_minutes} min
                              </p>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default CourseDetail;

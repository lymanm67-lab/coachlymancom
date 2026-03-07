import { useState, useRef, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import {
  Link2, Send, Bot, Search, Globe, TrendingUp, CheckCircle, Clock,
  Loader2, ExternalLink, Zap, Target, MessageSquare, BarChart3,
  ArrowUpRight, Shield, BookOpen, Podcast, AlertCircle
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

/* ── Backlink Stats Card ── */
const StatCard = ({ label, value, icon: Icon, sub }: { label: string; value: string | number; icon: any; sub?: string }) => (
  <Card>
    <CardContent className="p-4 flex items-center gap-3">
      <div className="p-2 rounded-lg bg-accent/10"><Icon className="w-5 h-5 text-accent" /></div>
      <div>
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
        {sub && <p className="text-xs text-accent">{sub}</p>}
      </div>
    </CardContent>
  </Card>
);

const categoryColors: Record<string, string> = {
  directory: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  citation: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  content: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  profile: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  qa: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  pr: "bg-rose-100 text-rose-800 dark:bg-rose-900 dark:text-rose-200",
  podcast: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200",
  author: "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200",
};

const SEODashboard = ({ embedded }: { embedded?: boolean }) => {
  const { checking, isAdmin } = useRequireAdmin();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("backlinks");
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<{ role: string; content: string }[]>([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [keywordTopic, setKeywordTopic] = useState("");
  const [keywordResult, setKeywordResult] = useState<any>(null);
  const [competitorUrl, setCompetitorUrl] = useState("");
  const [competitorResult, setCompetitorResult] = useState<any>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chatMessages]);

  const { data: backlinkData, isLoading: statsLoading } = useQuery({
    queryKey: ["backlink-stats"],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke("backlink-engine", { body: { action: "get_stats" } });
      if (error) throw error;
      return data;
    },
    enabled: isAdmin,
  });

  const autoSubmit = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("backlink-engine", { body: { action: "auto_submit_batch" } });
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      toast.success(data.message);
      queryClient.invalidateQueries({ queryKey: ["backlink-stats"] });
    },
    onError: (err) => toast.error(err.message),
  });

  const submitSingle = useMutation({
    mutationFn: async (target_id: string) => {
      const { data, error } = await supabase.functions.invoke("backlink-engine", { body: { action: "submit", target_id } });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast.success("Submitted!");
      queryClient.invalidateQueries({ queryKey: ["backlink-stats"] });
    },
    onError: (err) => toast.error(err.message),
  });

  const verifySub = useMutation({
    mutationFn: async ({ submission_id, live_url }: { submission_id: string; live_url: string }) => {
      const { data, error } = await supabase.functions.invoke("backlink-engine", { body: { action: "verify", submission_id, live_url } });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast.success("Backlink verified!");
      queryClient.invalidateQueries({ queryKey: ["backlink-stats"] });
    },
    onError: (err) => toast.error(err.message),
  });

  const handleChat = async () => {
    if (!chatInput.trim()) return;
    const msg = chatInput.trim();
    setChatInput("");
    setChatMessages((prev) => [...prev, { role: "user", content: msg }]);
    setChatLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const { data, error } = await supabase.functions.invoke("backlink-engine", {
        body: { action: "seo_chat", message: msg, user_id: session?.user?.id },
      });
      if (error) throw error;
      setChatMessages((prev) => [...prev, { role: "assistant", content: data.response }]);
    } catch (err) {
      toast.error("Chat error: " + (err as Error).message);
    } finally {
      setChatLoading(false);
    }
  };

  const keywordResearch = useMutation({
    mutationFn: async (topic: string) => {
      const { data, error } = await supabase.functions.invoke("backlink-engine", { body: { action: "keyword_research", topic } });
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      setKeywordResult(data.research);
      toast.success("Keyword research complete!");
    },
    onError: (err) => toast.error(err.message),
  });

  const competitorAnalysis = useMutation({
    mutationFn: async (url: string) => {
      const { data, error } = await supabase.functions.invoke("backlink-engine", { body: { action: "competitor_analysis", competitor_url: url } });
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      setCompetitorResult(data.analysis);
      toast.success("Competitor analysis complete!");
    },
    onError: (err) => toast.error(err.message),
  });

  const stats = backlinkData?.stats || {};
  const targets = backlinkData?.targets || [];
  const submissions = backlinkData?.submissions || [];
  const submittedTargetIds = new Set(submissions.map((s: any) => s.target_id));
  const daProgress = Math.min(100, ((stats.monthlyDA || 0) / (stats.targetDA || 100)) * 100);

  if (checking || !isAdmin) {
    return <div className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (embedded) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3 mb-2">
          <BarChart3 className="w-6 h-6 text-accent" />
          <h2 className="text-2xl font-bold">SEO Command Center</h2>
        </div>
        {renderContent()}
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Helmet>
        <title>SEO Dashboard | CoachLyman</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <Header />

      <section className="pt-24 lg:pt-8 pb-6 bg-gradient-to-br from-accent/10 to-background">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="flex items-center gap-3 mb-2">
            <BarChart3 className="w-8 h-8 text-accent" />
            <h1 className="text-3xl font-bold">SEO Command Center</h1>
          </div>
          <p className="text-muted-foreground">Backlink autopilot, keyword research, competitor analysis & AI SEO assistant.</p>
        </div>
      </section>

      <div className="container mx-auto px-4 max-w-6xl pb-16">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6 flex-wrap">
            <TabsTrigger value="backlinks"><Link2 className="w-4 h-4 mr-1" />Backlinks</TabsTrigger>
            <TabsTrigger value="seo-chat"><Bot className="w-4 h-4 mr-1" />SEO Assistant</TabsTrigger>
            <TabsTrigger value="keywords"><Search className="w-4 h-4 mr-1" />Keywords</TabsTrigger>
            <TabsTrigger value="competitors"><Globe className="w-4 h-4 mr-1" />Competitors</TabsTrigger>
          </TabsList>

          {/* ── Backlinks Tab ── */}
          <TabsContent value="backlinks" className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard label="Monthly DA Earned" value={stats.monthlyDA || 0} icon={TrendingUp} sub={`Target: ${stats.targetDA || 100}`} />
              <StatCard label="Verified Backlinks" value={stats.verified || 0} icon={CheckCircle} />
              <StatCard label="Submitted" value={stats.submitted || 0} icon={Clock} />
              <StatCard label="Total DA" value={stats.totalDA || 0} icon={BarChart3} />
            </div>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Monthly DA Progress</CardTitle>
                  <Button onClick={() => autoSubmit.mutate()} disabled={autoSubmit.isPending} size="sm">
                    {autoSubmit.isPending ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Zap className="w-4 h-4 mr-1" />}
                    Auto-Submit All
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Progress value={daProgress} className="h-3" />
                <p className="text-sm text-muted-foreground mt-1">{stats.monthlyDA || 0} / {stats.targetDA || 100} DA this month</p>
              </CardContent>
            </Card>

            {/* Targets List */}
            <Card>
              <CardHeader><CardTitle className="text-lg">Backlink Targets ({targets.length})</CardTitle></CardHeader>
              <CardContent className="space-y-2 max-h-[500px] overflow-y-auto">
                {targets.map((t: any) => {
                  const sub = submissions.find((s: any) => s.target_id === t.id);
                  return (
                    <div key={t.id} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm truncate">{t.name}</span>
                            <Badge variant="outline" className={`text-[10px] ${categoryColors[t.category] || ""}`}>{t.category}</Badge>
                            <Badge variant="secondary" className="text-[10px]">DA {t.domain_authority}</Badge>
                          </div>
                          <a href={t.url} target="_blank" rel="noopener noreferrer" className="text-xs text-muted-foreground hover:text-accent flex items-center gap-1">
                            {t.url} <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {sub ? (
                          <Badge variant={sub.status === "verified" ? "default" : "secondary"} className="text-xs">
                            {sub.status === "verified" ? <CheckCircle className="w-3 h-3 mr-1" /> : <Clock className="w-3 h-3 mr-1" />}
                            {sub.status}
                          </Badge>
                        ) : (
                          <Button size="sm" variant="outline" onClick={() => submitSingle.mutate(t.id)} disabled={submitSingle.isPending}>
                            <ArrowUpRight className="w-3 h-3 mr-1" />Submit
                          </Button>
                        )}
                        {sub?.status === "submitted" && (
                          <Button size="sm" variant="ghost" onClick={() => verifySub.mutate({ submission_id: sub.id, live_url: t.url })}>
                            <CheckCircle className="w-3 h-3" />
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── SEO Chat Tab ── */}
          <TabsContent value="seo-chat">
            <Card className="h-[600px] flex flex-col">
              <CardHeader className="pb-2 border-b">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Bot className="w-5 h-5 text-accent" /> SEO Strategy Assistant
                </CardTitle>
                <CardDescription>Ask about keywords, competitors, content strategy, backlink opportunities, or technical SEO.</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
                {chatMessages.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    <Bot className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p className="font-medium">Start a conversation</p>
                    <div className="flex flex-wrap justify-center gap-2 mt-4">
                      {["What keywords should I target for coaching?", "Analyze my top competitors", "How can I improve my DA?", "Content strategy for Sacred Greeks"].map((q) => (
                        <Button key={q} variant="outline" size="sm" className="text-xs" onClick={() => { setChatInput(q); }}>
                          {q}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
                {chatMessages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[80%] rounded-lg p-3 text-sm whitespace-pre-wrap ${
                      m.role === "user" ? "bg-accent text-accent-foreground" : "bg-muted"
                    }`}>
                      {m.content}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-muted rounded-lg p-3"><Loader2 className="w-4 h-4 animate-spin" /></div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </CardContent>
              <div className="p-4 border-t flex gap-2">
                <Input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask about SEO strategy, keywords, competitors..."
                  onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleChat()}
                  disabled={chatLoading}
                />
                <Button onClick={handleChat} disabled={chatLoading || !chatInput.trim()}>
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          </TabsContent>

          {/* ── Keywords Tab ── */}
          <TabsContent value="keywords" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2"><Search className="w-5 h-5 text-accent" /> Search Term Research</CardTitle>
                <CardDescription>Enter a topic to discover long-tail keywords, questions people ask, and content angles.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-3">
                  <Input value={keywordTopic} onChange={(e) => setKeywordTopic(e.target.value)} placeholder="e.g. executive coaching for faith-driven leaders" className="flex-1" onKeyDown={(e) => e.key === "Enter" && keywordResearch.mutate(keywordTopic)} />
                  <Button onClick={() => keywordResearch.mutate(keywordTopic)} disabled={keywordResearch.isPending || !keywordTopic}>
                    {keywordResearch.isPending ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Search className="w-4 h-4 mr-1" />}
                    Research
                  </Button>
                </div>
              </CardContent>
            </Card>

            {keywordResult && !keywordResult.raw && (
              <div className="grid md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm">Primary Keyword</CardTitle></CardHeader>
                  <CardContent>
                    <p className="text-lg font-bold text-accent">{keywordResult.primary_keyword}</p>
                    <div className="flex gap-2 mt-2">
                      <Badge>{keywordResult.difficulty} difficulty</Badge>
                      <Badge variant="outline">{keywordResult.estimated_monthly_searches} searches/mo</Badge>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm">Recommended Title & Meta</CardTitle></CardHeader>
                  <CardContent>
                    <p className="font-medium text-sm">{keywordResult.recommended_title}</p>
                    <p className="text-xs text-muted-foreground mt-1">{keywordResult.recommended_meta}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm">Long-Tail Keywords</CardTitle></CardHeader>
                  <CardContent className="space-y-1">
                    {keywordResult.long_tail_keywords?.map((kw: string, i: number) => (
                      <Badge key={i} variant="secondary" className="mr-1 mb-1">{kw}</Badge>
                    ))}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm">Questions People Ask</CardTitle></CardHeader>
                  <CardContent className="space-y-1">
                    {keywordResult.questions_people_ask?.map((q: string, i: number) => (
                      <p key={i} className="text-sm text-muted-foreground">• {q}</p>
                    ))}
                  </CardContent>
                </Card>
                <Card className="md:col-span-2">
                  <CardHeader className="pb-2"><CardTitle className="text-sm">Content Angles</CardTitle></CardHeader>
                  <CardContent className="space-y-1">
                    {keywordResult.content_angles?.map((a: string, i: number) => (
                      <p key={i} className="text-sm">→ {a}</p>
                    ))}
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          {/* ── Competitors Tab ── */}
          <TabsContent value="competitors" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2"><Globe className="w-5 h-5 text-accent" /> Competitor Analysis</CardTitle>
                <CardDescription>Enter a competitor URL to analyze their SEO strategy and find gaps to exploit.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-3">
                  <Input value={competitorUrl} onChange={(e) => setCompetitorUrl(e.target.value)} placeholder="https://competitor-site.com" className="flex-1" onKeyDown={(e) => e.key === "Enter" && competitorAnalysis.mutate(competitorUrl)} />
                  <Button onClick={() => competitorAnalysis.mutate(competitorUrl)} disabled={competitorAnalysis.isPending || !competitorUrl}>
                    {competitorAnalysis.isPending ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Globe className="w-4 h-4 mr-1" />}
                    Analyze
                  </Button>
                </div>
              </CardContent>
            </Card>

            {competitorResult && !competitorResult.raw && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <h3 className="text-xl font-bold">{competitorResult.competitor_name}</h3>
                  <Badge>{competitorResult.competitor_niche}</Badge>
                  <Badge variant={competitorResult.threat_level === "high" ? "destructive" : competitorResult.threat_level === "medium" ? "default" : "secondary"}>
                    {competitorResult.threat_level} threat
                  </Badge>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader className="pb-2"><CardTitle className="text-sm text-emerald-600">Strengths</CardTitle></CardHeader>
                    <CardContent>{competitorResult.strengths?.map((s: string, i: number) => <p key={i} className="text-sm mb-1">✓ {s}</p>)}</CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2"><CardTitle className="text-sm text-amber-600">Weaknesses</CardTitle></CardHeader>
                    <CardContent>{competitorResult.weaknesses?.map((w: string, i: number) => <p key={i} className="text-sm mb-1">✗ {w}</p>)}</CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2"><CardTitle className="text-sm text-accent">Keyword Gaps</CardTitle></CardHeader>
                    <CardContent>{competitorResult.keyword_gaps?.map((k: string, i: number) => <Badge key={i} variant="secondary" className="mr-1 mb-1">{k}</Badge>)}</CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2"><CardTitle className="text-sm text-purple-600">Content Opportunities</CardTitle></CardHeader>
                    <CardContent>{competitorResult.content_opportunities?.map((c: string, i: number) => <p key={i} className="text-sm mb-1">→ {c}</p>)}</CardContent>
                  </Card>
                  <Card className="md:col-span-2">
                    <CardHeader className="pb-2"><CardTitle className="text-sm">Action Items</CardTitle></CardHeader>
                    <CardContent>{competitorResult.action_items?.map((a: string, i: number) => <p key={i} className="text-sm mb-1 font-medium">▸ {a}</p>)}</CardContent>
                  </Card>
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <Footer />
    </div>
  );
};

export default SEODashboard;

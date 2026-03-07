import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, BookOpen, Clock, TrendingUp, BarChart3, Calendar, Zap, Share2, Link2, CheckCircle2, ImageOff, Search, RefreshCw, Target } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, PieChart, Pie, Cell, Legend } from "recharts";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface ContentDashboardProps {
  posts: any[];
}

const NICHE_COLORS: Record<string, string> = {
  "Sacred Greeks": "hsl(var(--accent))",
  "Focused Driven Compliance": "hsl(var(--primary))",
  "Focused Driven Lifestyle Coaching": "hsl(var(--secondary))",
  "Leadership": "hsl(30, 80%, 55%)",
  "Personal Growth": "hsl(150, 60%, 45%)",
  "Focus & Productivity": "hsl(210, 70%, 50%)",
  "Faith & Identity": "hsl(270, 50%, 55%)",
};

const SHORT_NAMES: Record<string, string> = {
  "Sacred Greeks": "Sacred Greeks",
  "Focused Driven Compliance": "Compliance",
  "Focused Driven Lifestyle Coaching": "Lifestyle",
  "Leadership": "Leadership",
  "Personal Growth": "Growth",
  "Focus & Productivity": "Focus",
  "Faith & Identity": "Faith",
};

const ContentDashboard = ({ posts }: ContentDashboardProps) => {
  const { data: backlinkStats } = useQuery({
    queryKey: ["backlink-stats-dashboard"],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke("backlink-engine", {
        body: { action: "get_stats" },
      });
      if (error) return null;
      // Map API response shape to expected dashboard properties
      const targets = data?.targets || [];
      const submissions = data?.submissions || [];
      const verified = submissions.filter((s: any) => s.status === "verified");
      return {
        total_targets: targets.length,
        total_submissions: submissions.filter((s: any) => ["submitted", "verified"].includes(s.status)).length,
        verified_count: verified.length,
      };
    },
  });

  const published = useMemo(() => posts.filter((p) => p.status === "published"), [posts]);

  const stats = useMemo(() => {
    const totalWords = published.reduce((sum, p) => sum + (p.word_count || p.content?.split(/\s+/).length || 0), 0);
    const avgWords = published.length ? Math.round(totalWords / published.length) : 0;
    const avgReadTime = Math.max(1, Math.ceil(avgWords / 200));

    // Category counts
    const catMap: Record<string, number> = {};
    published.forEach((p) => {
      catMap[p.category] = (catMap[p.category] || 0) + 1;
    });
    const categoryData = Object.entries(catMap)
      .map(([name, count]) => ({ name, count, fill: NICHE_COLORS[name] || "hsl(var(--muted-foreground))" }))
      .sort((a, b) => b.count - a.count);

    // Monthly timeline
    const monthMap: Record<string, number> = {};
    published.forEach((p) => {
      const d = p.published_at ? new Date(p.published_at) : new Date(p.created_at);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      monthMap[key] = (monthMap[key] || 0) + 1;
    });
    const timelineData = Object.entries(monthMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12)
      .map(([month, count]) => ({
        month: new Date(month + "-01").toLocaleDateString("en-US", { month: "short", year: "2-digit" }),
        count,
      }));

    // Publishing streak & freshness
    const publishDates = new Set(
      published.map((p) => {
        const d = p.published_at ? new Date(p.published_at) : new Date(p.created_at);
        return d.toISOString().slice(0, 10);
      })
    );
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      if (publishDates.has(d.toISOString().slice(0, 10))) {
        streak++;
      } else if (i > 0) break;
    }

    const topCategory = categoryData[0]?.name || "—";
    const lastPublished = published
      .filter((p) => p.published_at)
      .sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime())[0];

    // Days since last publish
    const daysSincePublish = lastPublished
      ? Math.floor((today.getTime() - new Date(lastPublished.published_at).getTime()) / (1000 * 60 * 60 * 24))
      : null;

    // Posts per week (last 30 days)
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentPosts = published.filter((p) => new Date(p.published_at || p.created_at) >= thirtyDaysAgo).length;
    const postsPerWeek = (recentPosts / 4.3).toFixed(1);

    // Virality scores
    const scoredPosts = published.filter((p) => typeof p.virality_score === "number");
    const avgVirality = scoredPosts.length
      ? Math.round(scoredPosts.reduce((s, p) => s + p.virality_score, 0) / scoredPosts.length)
      : 0;
    const topViral = [...scoredPosts].sort((a, b) => (b.virality_score || 0) - (a.virality_score || 0)).slice(0, 5);

    // Syndication stats
    const syndicationMap: Record<string, number> = {};
    published.forEach((p) => {
      const platforms = (p.syndicated_to as string[]) || [];
      platforms.forEach((platform) => {
        syndicationMap[platform] = (syndicationMap[platform] || 0) + 1;
      });
    });
    const syndicationData = Object.entries(syndicationMap).map(([name, count]) => ({ name, count }));
    const totalSyndicated = published.filter((p) => (p.syndicated_to as string[])?.length > 0).length;

    // Niche distribution — show ALL categories, no "Other" bucket
    const nicheData = Object.entries(catMap).map(([name, value]) => ({
      name: SHORT_NAMES[name] || name,
      fullName: name,
      value,
      fill: NICHE_COLORS[name] || "hsl(var(--muted-foreground))",
    })).sort((a, b) => b.value - a.value);

    // Posts missing thumbnails
    const missingThumbnails = published.filter((p) => !p.image_url).length;

    // Top keywords
    const keywordMap: Record<string, number> = {};
    published.forEach((p) => {
      if (p.target_keyword) {
        const kw = p.target_keyword.toLowerCase().trim();
        keywordMap[kw] = (keywordMap[kw] || 0) + 1;
      }
    });
    const topKeywords = Object.entries(keywordMap)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 8)
      .map(([keyword, count]) => ({ keyword, count }));

    // Engagement by niche (avg virality per category)
    const PRIMARY_NICHES = ["Sacred Greeks", "Focused Driven Compliance", "Focused Driven Lifestyle Coaching"];
    const nicheEngagement = PRIMARY_NICHES.map((niche) => {
      const nichePosts = scoredPosts.filter((p) => p.category === niche);
      const avg = nichePosts.length
        ? Math.round(nichePosts.reduce((s, p) => s + p.virality_score, 0) / nichePosts.length)
        : 0;
      return {
        name: SHORT_NAMES[niche] || niche,
        avgVirality: avg,
        count: nichePosts.length,
        fill: NICHE_COLORS[niche],
      };
    });

    return {
      totalPosts: published.length,
      totalWords,
      avgWords,
      avgReadTime,
      categoryData,
      timelineData,
      streak,
      topCategory,
      lastPublished,
      daysSincePublish,
      postsPerWeek,
      drafts: posts.filter((p) => p.status === "draft").length,
      avgVirality,
      topViral,
      syndicationData,
      totalSyndicated,
      nicheData,
      missingThumbnails,
      topKeywords,
      nicheEngagement,
    };
  }, [published, posts]);

  return (
    <section className="py-6 border-b border-border bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 rounded-lg bg-accent/10">
              <BarChart3 className="w-5 h-5 text-accent" />
            </div>
            <h2 className="text-lg font-semibold">Content Analytics</h2>
          </div>

          {/* Stat Cards - Row 1 */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
              <CardContent className="pt-4 pb-3 px-4">
                <div className="flex items-center gap-2 text-primary text-xs mb-1">
                  <FileText className="w-3.5 h-3.5" />
                  Published
                </div>
                <p className="text-2xl font-bold">{stats.totalPosts}</p>
                <p className="text-xs text-muted-foreground">{stats.drafts} drafts</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-secondary/10 to-secondary/5 border-secondary/20">
              <CardContent className="pt-4 pb-3 px-4">
                <div className="flex items-center gap-2 text-secondary text-xs mb-1">
                  <BookOpen className="w-3.5 h-3.5" />
                  Total Words
                </div>
                <p className="text-2xl font-bold">{(stats.totalWords / 1000).toFixed(0)}k</p>
                <p className="text-xs text-muted-foreground">avg {stats.avgWords}/post</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-accent/10 to-accent/5 border-accent/20">
              <CardContent className="pt-4 pb-3 px-4">
                <div className="flex items-center gap-2 text-accent text-xs mb-1">
                  <Zap className="w-3.5 h-3.5" />
                  Avg Virality
                </div>
                <p className="text-2xl font-bold">{stats.avgVirality}<span className="text-sm font-normal text-muted-foreground">/100</span></p>
                <p className="text-xs text-muted-foreground">{stats.topViral.length} scored</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-secondary/10 to-accent/5 border-secondary/20">
              <CardContent className="pt-4 pb-3 px-4">
                <div className="flex items-center gap-2 text-secondary text-xs mb-1">
                  <Share2 className="w-3.5 h-3.5" />
                  Syndicated
                </div>
                <p className="text-2xl font-bold">{stats.totalSyndicated}</p>
                <p className="text-xs text-muted-foreground">
                  {stats.syndicationData.map((s) => s.name).join(", ") || "None yet"}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Row 2: Freshness, Missing Thumbnails, Backlinks */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="bg-gradient-to-br from-primary/10 to-accent/5 border-primary/20">
              <CardContent className="pt-4 pb-3 px-4">
                <div className="flex items-center gap-2 text-primary text-xs mb-1">
                  <RefreshCw className="w-3.5 h-3.5" />
                  Content Freshness
                </div>
                <p className="text-2xl font-bold">
                  {stats.daysSincePublish !== null ? `${stats.daysSincePublish}d` : "—"}
                </p>
                <p className="text-xs text-muted-foreground">{stats.postsPerWeek}/wk pace · {stats.streak}d streak</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-accent/10 to-secondary/5 border-accent/20">
              <CardContent className="pt-4 pb-3 px-4">
                <div className="flex items-center gap-2 text-accent text-xs mb-1">
                  <ImageOff className="w-3.5 h-3.5" />
                  Missing Thumbnails
                </div>
                <p className="text-2xl font-bold">{stats.missingThumbnails}</p>
                <p className="text-xs text-muted-foreground">
                  {stats.totalPosts ? Math.round(((stats.totalPosts - stats.missingThumbnails) / stats.totalPosts) * 100) : 0}% have images
                </p>
              </CardContent>
            </Card>
            {backlinkStats && (
              <>
                <Card className="bg-gradient-to-br from-primary/10 to-secondary/5 border-primary/20">
                  <CardContent className="pt-4 pb-3 px-4">
                    <div className="flex items-center gap-2 text-primary text-xs mb-1">
                      <Link2 className="w-3.5 h-3.5" />
                      Backlinks Submitted
                    </div>
                    <p className="text-2xl font-bold">
                      {backlinkStats.total_targets ? Math.round((backlinkStats.total_submissions / backlinkStats.total_targets) * 100) : 0}%
                    </p>
                    <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden mt-1">
                      <div
                        className="h-full bg-primary rounded-full transition-all"
                        style={{ width: `${backlinkStats.total_targets ? Math.min(100, (backlinkStats.total_submissions / backlinkStats.total_targets) * 100) : 0}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {backlinkStats.total_submissions || 0}/{backlinkStats.total_targets || 0} targets
                    </p>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-accent/10 to-primary/5 border-accent/20">
                  <CardContent className="pt-4 pb-3 px-4">
                    <div className="flex items-center gap-2 text-accent text-xs mb-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Backlinks Verified
                    </div>
                    <p className="text-2xl font-bold">
                      {backlinkStats.total_submissions ? Math.round((backlinkStats.verified_count / backlinkStats.total_submissions) * 100) : 0}%
                    </p>
                    <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden mt-1">
                      <div
                        className="h-full bg-accent rounded-full transition-all"
                        style={{ width: `${backlinkStats.total_submissions ? Math.min(100, (backlinkStats.verified_count / backlinkStats.total_submissions) * 100) : 0}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {backlinkStats.verified_count || 0}/{backlinkStats.total_submissions || 0} live
                    </p>
                  </CardContent>
                </Card>
              </>
            )}
          </div>

          {/* Charts Row */}
          <div className="grid md:grid-cols-3 gap-4">
            {/* Niche Distribution - fixed overflow */}
            <Card className="border-primary/20">
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-accent" />
                  Niche Distribution
                </CardTitle>
              </CardHeader>
              <CardContent className="px-2 pb-3">
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={stats.nicheData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      outerRadius={55}
                      innerRadius={25}
                      paddingAngle={2}
                    >
                      {stats.nicheData.map((entry, i) => (
                        <Cell key={i} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number, name: string) => {
                        const full = stats.nicheData.find((n) => n.name === name)?.fullName || name;
                        return [`${value} posts`, full];
                      }}
                      contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
                    />
                    <Legend
                      layout="horizontal"
                      verticalAlign="bottom"
                      wrapperStyle={{ fontSize: 10, paddingTop: 4 }}
                      formatter={(value) => <span className="text-muted-foreground">{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Posts by Category */}
            <Card className="border-secondary/20">
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-accent" />
                  Posts by Category
                </CardTitle>
              </CardHeader>
              <CardContent className="px-2 pb-3">
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={stats.categoryData.map(c => ({ ...c, name: SHORT_NAMES[c.name] || c.name }))} layout="vertical" margin={{ left: 10, right: 20, top: 5, bottom: 5 }}>
                    <XAxis type="number" tick={{ fontSize: 11 }} />
                    <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 10 }} />
                    <Tooltip contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                    <Bar dataKey="count" fill="hsl(var(--accent))" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Publishing Timeline */}
            <Card className="border-accent/20">
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-accent" />
                  Publishing Timeline
                </CardTitle>
              </CardHeader>
              <CardContent className="px-2 pb-3">
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={stats.timelineData} margin={{ left: 10, right: 20, top: 5, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                    <Line type="monotone" dataKey="count" stroke="hsl(var(--accent))" strokeWidth={2} dot={{ fill: "hsl(var(--accent))", r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Row 3: Keywords, Engagement by Niche, Top Viral, Syndication */}
          <div className="grid md:grid-cols-2 gap-4">
            {/* Top Keywords */}
            {stats.topKeywords.length > 0 && (
              <Card>
                <CardHeader className="pb-2 pt-4 px-4">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Search className="w-4 h-4 text-accent" />
                    Top Keywords
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-3 space-y-1.5">
                  {stats.topKeywords.map((kw) => (
                    <div key={kw.keyword} className="flex items-center justify-between text-sm">
                      <span className="truncate flex-1 mr-2 text-muted-foreground">{kw.keyword}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full"
                            style={{ width: `${Math.min(100, (kw.count / (stats.topKeywords[0]?.count || 1)) * 100)}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium w-6 text-right">{kw.count}</span>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Engagement by Niche */}
            <Card>
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Target className="w-4 h-4 text-accent" />
                  Engagement by Niche
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-3 space-y-3">
                {stats.nicheEngagement.map((n) => (
                  <div key={n.name}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="font-medium">{n.name}</span>
                      <span className="text-xs text-muted-foreground">{n.avgVirality}/100 avg · {n.count} scored</span>
                    </div>
                    <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${n.avgVirality}%`, backgroundColor: n.fill }}
                      />
                    </div>
                  </div>
                ))}
                {stats.nicheEngagement.every((n) => n.count === 0) && (
                  <p className="text-xs text-muted-foreground">No virality scores yet for primary niches</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Top Viral Posts & Syndication */}
          {(stats.topViral.length > 0 || stats.syndicationData.length > 0) && (
            <div className="grid md:grid-cols-2 gap-4">
              {stats.topViral.length > 0 && (
                <Card>
                  <CardHeader className="pb-2 pt-4 px-4">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <Zap className="w-4 h-4 text-accent" />
                      Top Viral Posts
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-3 space-y-2">
                    {stats.topViral.map((p: any) => (
                      <div key={p.id} className="flex items-center justify-between text-sm">
                        <span className="truncate flex-1 mr-2">{p.title}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          <Badge variant={p.virality_score >= 80 ? "default" : p.virality_score >= 60 ? "secondary" : "outline"}>
                            {p.virality_score}/100
                          </Badge>
                          {((p.syndicated_to as string[]) || []).map((s: string) => (
                            <Badge key={s} variant="outline" className="text-xs">{s}</Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              {stats.syndicationData.length > 0 && (
                <Card>
                  <CardHeader className="pb-2 pt-4 px-4">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <Share2 className="w-4 h-4 text-accent" />
                      Where Posted
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-3 space-y-3">
                    {stats.syndicationData.map((s) => (
                      <div key={s.name} className="flex items-center justify-between">
                        <span className="text-sm font-medium">{s.name}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-accent rounded-full"
                              style={{ width: `${Math.min(100, (s.count / stats.totalPosts) * 100)}%` }}
                            />
                          </div>
                          <span className="text-xs text-muted-foreground w-8 text-right">{s.count}</span>
                        </div>
                      </div>
                    ))}
                    <p className="text-xs text-muted-foreground pt-1">
                      {stats.totalSyndicated} of {stats.totalPosts} posts syndicated ({stats.totalPosts ? Math.round((stats.totalSyndicated / stats.totalPosts) * 100) : 0}%)
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ContentDashboard;

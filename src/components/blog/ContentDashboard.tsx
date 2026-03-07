import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, BookOpen, Clock, TrendingUp, BarChart3, Calendar } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from "recharts";

interface ContentDashboardProps {
  posts: any[];
}

const ContentDashboard = ({ posts }: ContentDashboardProps) => {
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
      .map(([name, count]) => ({ name, count }))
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

    // Publishing streak (consecutive days with published content)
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

    // Top category
    const topCategory = categoryData[0]?.name || "—";

    // Last published
    const lastPublished = published
      .filter((p) => p.published_at)
      .sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime())[0];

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
      drafts: posts.filter((p) => p.status === "draft").length,
    };
  }, [published, posts]);

  return (
    <section className="py-6 border-b border-border">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex items-center gap-2 mb-1">
            <BarChart3 className="w-5 h-5 text-accent" />
            <h2 className="text-lg font-semibold">Content Analytics</h2>
          </div>

          {/* Stat Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-4 pb-3 px-4">
                <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                  <FileText className="w-3.5 h-3.5" />
                  Published
                </div>
                <p className="text-2xl font-bold">{stats.totalPosts}</p>
                <p className="text-xs text-muted-foreground">{stats.drafts} drafts</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 pb-3 px-4">
                <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                  <BookOpen className="w-3.5 h-3.5" />
                  Total Words
                </div>
                <p className="text-2xl font-bold">{(stats.totalWords / 1000).toFixed(0)}k</p>
                <p className="text-xs text-muted-foreground">avg {stats.avgWords}/post</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 pb-3 px-4">
                <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                  <Clock className="w-3.5 h-3.5" />
                  Avg Read Time
                </div>
                <p className="text-2xl font-bold">{stats.avgReadTime} min</p>
                <p className="text-xs text-muted-foreground">Top: {stats.topCategory}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 pb-3 px-4">
                <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                  <TrendingUp className="w-3.5 h-3.5" />
                  Streak
                </div>
                <p className="text-2xl font-bold">{stats.streak} day{stats.streak !== 1 ? "s" : ""}</p>
                <p className="text-xs text-muted-foreground">
                  {stats.lastPublished
                    ? `Last: ${new Date(stats.lastPublished.published_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`
                    : "No posts yet"}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-accent" />
                  Posts by Category
                </CardTitle>
              </CardHeader>
              <CardContent className="px-2 pb-3">
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={stats.categoryData} layout="vertical" margin={{ left: 10, right: 20, top: 5, bottom: 5 }}>
                    <XAxis type="number" tick={{ fontSize: 11 }} />
                    <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
                    />
                    <Bar dataKey="count" fill="hsl(var(--accent))" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-accent" />
                  Publishing Timeline
                </CardTitle>
              </CardHeader>
              <CardContent className="px-2 pb-3">
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={stats.timelineData} margin={{ left: 10, right: 20, top: 5, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
                    />
                    <Line type="monotone" dataKey="count" stroke="hsl(var(--accent))" strokeWidth={2} dot={{ fill: "hsl(var(--accent))", r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContentDashboard;

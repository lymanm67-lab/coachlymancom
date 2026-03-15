import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, PieChart, Pie, Cell, Legend, AreaChart, Area } from "recharts";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { TrendingUp, Eye, Clock, BarChart3, Users, MousePointerClick, Loader2 } from "lucide-react";

const CHART_COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--accent))",
  "hsl(var(--secondary))",
  "hsl(30, 80%, 55%)",
  "hsl(150, 60%, 45%)",
  "hsl(210, 70%, 50%)",
];

export function PerformanceDashboard() {
  const { data: engagements = [], isLoading } = useQuery({
    queryKey: ["content-engagements-dashboard"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("content_engagements")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(1000);
      if (error) throw error;
      return data;
    },
  });

  const stats = useMemo(() => {
    const totalViews = engagements.filter(e => e.engagement_type === "view").length;
    const completes = engagements.filter(e => e.engagement_type === "complete").length;
    const shares = engagements.filter(e => e.engagement_type === "share").length;
    const downloads = engagements.filter(e => e.engagement_type === "download").length;
    const avgDuration = engagements.length > 0
      ? Math.round(engagements.reduce((sum, e) => sum + (e.duration_seconds || 0), 0) / engagements.length)
      : 0;
    const uniqueVisitors = new Set(engagements.map(e => e.visitor_id)).size;

    return { totalViews, completes, shares, downloads, avgDuration, uniqueVisitors };
  }, [engagements]);

  // Views over time (last 30 days)
  const viewsOverTime = useMemo(() => {
    const dayMap: Record<string, number> = {};
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      dayMap[d.toISOString().split("T")[0]] = 0;
    }
    engagements.forEach(e => {
      if (e.engagement_type === "view") {
        const day = new Date(e.created_at).toISOString().split("T")[0];
        if (dayMap[day] !== undefined) dayMap[day]++;
      }
    });
    return Object.entries(dayMap).map(([date, views]) => ({
      date: new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      views,
    }));
  }, [engagements]);

  // By content type
  const byContentType = useMemo(() => {
    const map: Record<string, number> = {};
    engagements.forEach(e => {
      map[e.content_type] = (map[e.content_type] || 0) + 1;
    });
    return Object.entries(map).map(([type, count]) => ({ type, count }));
  }, [engagements]);

  // By category
  const byCategory = useMemo(() => {
    const map: Record<string, number> = {};
    engagements.forEach(e => {
      const cat = e.content_category || "Uncategorized";
      map[cat] = (map[cat] || 0) + 1;
    });
    return Object.entries(map)
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [engagements]);

  // Top posts
  const topPosts = useMemo(() => {
    const map: Record<string, { title: string; views: number; completes: number }> = {};
    engagements.forEach(e => {
      if (!map[e.content_id]) map[e.content_id] = { title: e.content_title || e.content_id, views: 0, completes: 0 };
      if (e.engagement_type === "view") map[e.content_id].views++;
      if (e.engagement_type === "complete") map[e.content_id].completes++;
    });
    return Object.values(map).sort((a, b) => b.views - a.views).slice(0, 8);
  }, [engagements]);

  // Engagement by type
  const engagementByType = useMemo(() => {
    const map: Record<string, number> = {};
    engagements.forEach(e => {
      map[e.engagement_type] = (map[e.engagement_type] || 0) + 1;
    });
    return Object.entries(map).map(([type, count]) => ({ type, count }));
  }, [engagements]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Top-level stats */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
        {[
          { label: "Total Views", value: stats.totalViews, icon: Eye },
          { label: "Unique Visitors", value: stats.uniqueVisitors, icon: Users },
          { label: "Completions", value: stats.completes, icon: TrendingUp },
          { label: "Shares", value: stats.shares, icon: MousePointerClick },
          { label: "Downloads", value: stats.downloads, icon: BarChart3 },
          { label: "Avg Duration", value: `${stats.avgDuration}s`, icon: Clock },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className="pt-4 pb-3 text-center">
              <s.icon className="w-4 h-4 text-primary mx-auto mb-1" />
              <p className="text-xl font-bold">{s.value}</p>
              <p className="text-[9px] text-muted-foreground">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Views over time */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Views Over Time (30 Days)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={viewsOverTime}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Area type="monotone" dataKey="views" stroke="hsl(var(--primary))" fill="hsl(var(--primary) / 0.2)" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* By Category */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Engagement by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={byCategory}>
                <XAxis dataKey="category" tick={{ fontSize: 9 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Engagement types */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Engagement Types</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={engagementByType}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  dataKey="count"
                  nameKey="type"
                  label={({ type, count }) => `${type}: ${count}`}
                >
                  {engagementByType.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top posts table */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Top Performing Content</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-1">
            {topPosts.map((post, i) => (
              <div key={i} className="flex items-center gap-3 p-2 rounded hover:bg-muted/30">
                <span className="text-xs font-bold text-muted-foreground w-5">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{post.title}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0 text-xs text-muted-foreground">
                  <span>{post.views} views</span>
                  <span>{post.completes} completions</span>
                </div>
              </div>
            ))}
          </div>
          {topPosts.length === 0 && (
            <p className="text-center text-xs text-muted-foreground py-4">No engagement data yet</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

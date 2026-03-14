import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer } from "@/lib/motion";
import {
  Eye, MousePointerClick, Layers, TrendingUp, Loader2, Plus, Trash2,
  BarChart3, Filter, Users, Globe
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface Engagement {
  content_type: string;
  content_title: string;
  content_category: string;
  engagement_type: string;
  count: number;
}

interface Segment {
  id: string;
  name: string;
  slug: string;
  description: string;
  rules: any[];
  is_active: boolean;
}

const CONTENT_TYPES = ["blog", "podcast", "video", "assessment", "webinar", "course", "lead_magnet"];

const ContentRetargeting = () => {
  const [engagements, setEngagements] = useState<Engagement[]>([]);
  const [segments, setSegments] = useState<Segment[]>([]);
  const [loading, setLoading] = useState(true);
  const [contentFilter, setContentFilter] = useState("all");
  const [showCreateSegment, setShowCreateSegment] = useState(false);
  const [newSegment, setNewSegment] = useState({ name: "", slug: "", description: "", contentType: "blog", engagementType: "view" });
  const [totalViews, setTotalViews] = useState(0);
  const [uniqueVisitors, setUniqueVisitors] = useState(0);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Get engagement aggregates
      let query = supabase.from("content_engagements" as any)
        .select("content_type, content_title, content_category, engagement_type, visitor_id")
        .order("created_at", { ascending: false })
        .limit(1000);

      if (contentFilter !== "all") {
        query = query.eq("content_type", contentFilter);
      }

      const { data: rawEngagements } = await query;

      // Aggregate
      const agg: Record<string, Engagement> = {};
      const visitors = new Set<string>();
      (rawEngagements || []).forEach((e: any) => {
        visitors.add(e.visitor_id);
        const key = `${e.content_type}|${e.content_title || "untitled"}|${e.engagement_type}`;
        if (!agg[key]) {
          agg[key] = {
            content_type: e.content_type,
            content_title: e.content_title || "Untitled",
            content_category: e.content_category || "",
            engagement_type: e.engagement_type,
            count: 0,
          };
        }
        agg[key].count++;
      });

      setEngagements(Object.values(agg).sort((a, b) => b.count - a.count).slice(0, 50));
      setTotalViews(rawEngagements?.length || 0);
      setUniqueVisitors(visitors.size);

      // Get segments
      const { data: segs } = await supabase.from("retargeting_segments" as any).select("*").order("created_at", { ascending: false });
      setSegments((segs || []) as unknown as Segment[]);
    } catch (err: any) {
      toast({ title: "Failed to load data", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [contentFilter]);

  const handleCreateSegment = async () => {
    if (!newSegment.name || !newSegment.slug) return;
    try {
      await supabase.from("retargeting_segments" as any).insert({
        name: newSegment.name,
        slug: newSegment.slug,
        description: newSegment.description,
        rules: [{ content_type: newSegment.contentType, engagement_type: newSegment.engagementType }],
        is_active: true,
      });
      toast({ title: "Segment created" });
      setShowCreateSegment(false);
      setNewSegment({ name: "", slug: "", description: "", contentType: "blog", engagementType: "view" });
      fetchData();
    } catch (err: any) {
      toast({ title: "Failed", description: err.message, variant: "destructive" });
    }
  };

  const handleDeleteSegment = async (id: string) => {
    await supabase.from("retargeting_segments" as any).delete().eq("id", id);
    toast({ title: "Segment deleted" });
    fetchData();
  };

  const engagementColor = (type: string) => {
    switch (type) {
      case "complete": return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20";
      case "view": return "bg-blue-500/10 text-blue-600 border-blue-500/20";
      case "share": return "bg-purple-500/10 text-purple-600 border-purple-500/20";
      case "download": return "bg-amber-500/10 text-amber-600 border-amber-500/20";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const contentIcon = (type: string) => {
    switch (type) {
      case "blog": return "📝";
      case "podcast": return "🎙️";
      case "video": return "🎬";
      case "assessment": return "📊";
      case "webinar": return "🎯";
      case "course": return "📚";
      case "lead_magnet": return "🧲";
      default: return "📄";
    }
  };

  return (
    <>
      <Helmet>
        <title>Content Retargeting | Coach Lyman Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl font-bold flex items-center gap-2">
              <Layers className="w-6 h-6 text-accent" />
              Content Retargeting Engine
            </h1>
            <p className="text-sm text-muted-foreground">Track content engagement & build retargeting segments</p>
          </div>
          <div className="flex items-center gap-2">
            <Select value={contentFilter} onValueChange={setContentFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Content</SelectItem>
                {CONTENT_TYPES.map(t => (
                  <SelectItem key={t} value={t}>{t.replace("_", " ")}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Dialog open={showCreateSegment} onOpenChange={setShowCreateSegment}>
              <DialogTrigger asChild>
                <Button size="sm"><Plus className="w-3 h-3 mr-1" /> New Segment</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Retargeting Segment</DialogTitle>
                </DialogHeader>
                <div className="space-y-3">
                  <Input placeholder="Segment name" value={newSegment.name} onChange={e => setNewSegment(s => ({ ...s, name: e.target.value }))} />
                  <Input placeholder="slug (e.g. blog-readers)" value={newSegment.slug} onChange={e => setNewSegment(s => ({ ...s, slug: e.target.value }))} />
                  <Textarea placeholder="Description" value={newSegment.description} onChange={e => setNewSegment(s => ({ ...s, description: e.target.value }))} />
                  <div className="grid grid-cols-2 gap-2">
                    <Select value={newSegment.contentType} onValueChange={v => setNewSegment(s => ({ ...s, contentType: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {CONTENT_TYPES.map(t => <SelectItem key={t} value={t}>{t.replace("_", " ")}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <Select value={newSegment.engagementType} onValueChange={v => setNewSegment(s => ({ ...s, engagementType: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {["view", "complete", "share", "download", "scroll_50", "scroll_100"].map(t => (
                          <SelectItem key={t} value={t}>{t.replace("_", " ")}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button className="w-full" onClick={handleCreateSegment}>Create Segment</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-accent" />
          </div>
        ) : (
          <motion.div variants={staggerContainer()} initial="hidden" animate="visible" className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: "Total Engagements", value: totalViews, icon: Eye, color: "text-blue-500" },
                { label: "Unique Visitors", value: uniqueVisitors, icon: Users, color: "text-accent" },
                { label: "Content Types", value: new Set(engagements.map(e => e.content_type)).size, icon: Globe, color: "text-emerald-500" },
                { label: "Active Segments", value: segments.filter(s => s.is_active).length, icon: Filter, color: "text-purple-500" },
              ].map(card => (
                <motion.div key={card.label} variants={fadeUp}>
                  <Card className="border-border/50">
                    <CardContent className="p-4 text-center">
                      <card.icon className={`w-5 h-5 mx-auto mb-1 ${card.color}`} />
                      <p className="text-2xl font-heading font-bold">{card.value}</p>
                      <p className="text-xs text-muted-foreground">{card.label}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Retargeting Segments */}
            <motion.div variants={fadeUp}>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Filter className="w-4 h-4 text-accent" />
                    Retargeting Segments
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {segments.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">No segments created yet. Create one to start grouping visitors.</p>
                  ) : (
                    <div className="space-y-2">
                      {segments.map(seg => (
                        <div key={seg.id} className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-muted/20">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-sm">{seg.name}</span>
                              <Badge variant={seg.is_active ? "default" : "secondary"} className="text-[10px]">
                                {seg.is_active ? "Active" : "Inactive"}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5">{seg.description || "No description"}</p>
                            <div className="flex gap-1 mt-1">
                              {(seg.rules || []).map((rule: any, i: number) => (
                                <Badge key={i} variant="outline" className="text-[10px]">
                                  {rule.content_type} → {rule.engagement_type}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <Button size="icon" variant="ghost" className="text-destructive h-8 w-8" onClick={() => handleDeleteSegment(seg.id)}>
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Content Engagement Table */}
            <motion.div variants={fadeUp}>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-accent" />
                    Content Engagement Log
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {engagements.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-6">No engagement data yet. Content tracking will populate as visitors browse your site.</p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Content</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Engagement</TableHead>
                          <TableHead className="text-right">Count</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {engagements.map((e, i) => (
                          <TableRow key={i}>
                            <TableCell>
                              <span className="text-sm">{contentIcon(e.content_type)} {e.content_title}</span>
                              {e.content_category && (
                                <Badge variant="outline" className="ml-2 text-[10px]">{e.content_category}</Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary" className="text-[10px] capitalize">{e.content_type.replace("_", " ")}</Badge>
                            </TableCell>
                            <TableCell>
                              <Badge className={`text-[10px] capitalize ${engagementColor(e.engagement_type)}`}>
                                {e.engagement_type.replace("_", " ")}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right font-medium">{e.count}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </div>
    </>
  );
};

export default ContentRetargeting;

import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Loader2, Search, AlertTriangle, ExternalLink, Edit3, Download, Flame, Eye, MessageSquare, Wand2, Bookmark, BookmarkCheck, Trash2, Library, Target, Calendar, MessageCircle, Crosshair } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import ResponseBriefDialog from "@/components/marketing/ResponseBriefDialog";
import { LiveTrendsDialog } from "@/components/ai/LiveTrendsDialog";
import { QueryTerminal, type QueryBlock, type QueryTemplate, type QueryValueMap } from "@/components/marketing/research/QueryTerminal";

type Result = {
  video_id: string;
  title: string;
  channel: string;
  published_at: string;
  thumbnail: string;
  views: number;
  comments: number;
  likes: number;
  emotional_score: number;
  audience_score: number;
  response_score: number;
  priority: number;
  priority_label: string;
  segment: string;
  response_format: string;
  why_it_matters: string;
  suggested_angle: string;
  auto_triggers: string[];
  high_alert: boolean;
  url: string;
};

const scoreColor = (s: number) => {
  if (s >= 9) return "bg-red-500/20 text-red-300 border-red-500/40";
  if (s >= 7) return "bg-amber-500/20 text-amber-300 border-amber-500/40";
  if (s >= 5) return "bg-sky-500/20 text-sky-300 border-sky-500/40";
  return "bg-muted text-muted-foreground border-border";
};

const labelColor = (label: string) => {
  switch (label) {
    case "Immediate Response": return "bg-red-500 text-white";
    case "Respond Soon": return "bg-orange-500 text-white";
    case "Strong Opportunity": return "bg-amber-500 text-black";
    case "Worth Testing": return "bg-sky-500 text-white";
    case "Watchlist": return "bg-slate-500 text-white";
    default: return "bg-muted text-muted-foreground";
  }
};

const OPP_BLOCKS: QueryBlock[] = [
  {
    key: "profile",
    label: "Profile",
    icon: Target,
    pillar: "faith",
    description:
      "Picks the YouTube search recipe and scoring lens. Sacred Greeks pulls Black Greek-Letter denouncement and Christian fraternity testimony content. DODD pulls Ohio compliance, audit, and waiver content. Custom Query lets you define your own search from scratch.",
    options: [
      { value: "sacred_greeks", label: "Sacred Greeks (Faith)" },
      { value: "dodd", label: "DODD Compliance" },
      { value: "custom", label: "Custom Query" },
    ],
  },
  {
    key: "query",
    label: "Override Query",
    icon: Crosshair,
    pillar: "coaching",
    description:
      "Optional. Replaces the profile's default search with your exact phrase. Use this when you want to chase a specific angle (e.g., a testimony, a court case, a trending hashtag). Leave blank to use the profile's built-in query.",
    placeholder: "e.g. left my fraternity testimony",
  },
  {
    key: "days",
    label: "Window",
    icon: Calendar,
    pillar: "compliance",
    description:
      "How far back to search. 7 days catches breaking conversation; 30 days is the default sweet spot; 90–180 days surfaces evergreen testimonies and older audit stories.",
    options: [
      { value: "7", label: "Last 7 days" },
      { value: "30", label: "Last 30 days" },
      { value: "90", label: "Last 90 days" },
      { value: "180", label: "Last 180 days" },
    ],
  },
  {
    key: "comment",
    label: "Notes (saved with brief)",
    icon: MessageCircle,
    pillar: "neutral",
    description:
      "Optional context that gets attached to the response brief when you generate one. Use it for the angle you want, the CTA, who the video is for, or any constraints you want the AI to honor.",
    placeholder: "Optional context for the response brief…",
  },
];

const OPP_TEMPLATES: QueryTemplate[] = [
  { label: "Sacred Greeks · Last 30d", values: { profile: "sacred_greeks", days: "30" } },
  { label: "DODD Compliance · Last 7d", values: { profile: "dodd", days: "7" } },
  { label: "Fraternity Testimony · 90d", values: { profile: "custom", query: "left my fraternity testimony", days: "90" } },
  { label: "Ohio Waiver Audit · 30d", values: { profile: "custom", query: "Ohio DODD waiver audit findings", days: "30" } },
];

export default function ContentOpportunityEngine() {
  const [profile, setProfile] = useState<"dodd" | "sacred_greeks" | "custom">("sacred_greeks");
  const [query, setQuery] = useState("");
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const [filterTriggers, setFilterTriggers] = useState(false);
  const [filterHighOpp, setFilterHighOpp] = useState(false);
  const [editing, setEditing] = useState<Result | null>(null);
  const [briefFor, setBriefFor] = useState<Result | null>(null);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [savingId, setSavingId] = useState<string | null>(null);
  const [view, setView] = useState<"live" | "library">("live");
  const [library, setLibrary] = useState<Result[]>([]);
  const [libraryLoading, setLibraryLoading] = useState(false);

  const loadLibrary = async () => {
    setLibraryLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLibrary([]); return; }
      const { data } = await supabase
        .from("yt_opportunity_library")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      setLibrary((data as any[]) || []);
      setSavedIds(new Set((data || []).map((r: any) => r.video_id)));
    } finally {
      setLibraryLoading(false);
    }
  };

  // Initial load of saved IDs + library
  useEffect(() => { loadLibrary(); }, []);

  const saveToLibrary = async (r: Result) => {
    setSavingId(r.video_id);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Sign in required to save to library", {
          description: "Your session expired. Sign back in to bookmark this video.",
          action: {
            label: "Sign in",
            onClick: () => {
              const redirect = encodeURIComponent(window.location.pathname + window.location.search);
              window.location.href = `/auth?redirect=${redirect}`;
            },
          },
        });
        return;
      }
      const { error } = await supabase.from("yt_opportunity_library").upsert({
        user_id: user.id,
        video_id: r.video_id,
        profile,
        title: r.title,
        channel: r.channel,
        thumbnail: r.thumbnail,
        url: r.url,
        published_at: r.published_at,
        views: r.views,
        comments: r.comments,
        likes: r.likes,
        emotional_score: r.emotional_score,
        audience_score: r.audience_score,
        response_score: r.response_score,
        priority: r.priority,
        priority_label: r.priority_label,
        segment: r.segment,
        response_format: r.response_format,
        why_it_matters: r.why_it_matters,
        suggested_angle: r.suggested_angle,
        auto_triggers: r.auto_triggers,
        high_alert: r.high_alert,
      }, { onConflict: "user_id,video_id" });
      if (error) throw error;
      setSavedIds(prev => new Set(prev).add(r.video_id));
      await loadLibrary();
      setView("library");
      toast.success("Saved — switched to Library", {
        description: r.title?.slice(0, 80) || "Bookmark added",
      });
    } catch (e: any) {
      toast.error(e?.message || "Save failed");
    } finally {
      setSavingId(null);
    }
  };

  const removeFromList = async (r: Result) => {
    // Remove from current results view; if also saved, delete from library
    setResults(prev => prev.filter(x => x.video_id !== r.video_id));
    if (savedIds.has(r.video_id)) {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("yt_opportunity_library")
          .delete()
          .eq("user_id", user.id)
          .eq("video_id", r.video_id);
        setSavedIds(prev => { const n = new Set(prev); n.delete(r.video_id); return n; });
      }
    }
    toast.success("Removed");
  };

  const runSearch = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("youtube-opportunity-engine", {
        body: { profile, query: profile === "custom" ? query : undefined, days },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setResults(data.results || []);
      if (!data.results?.length) toast.info("No videos found for that search.");
    } catch (e: any) {
      const msg = e?.message || "Search failed";
      if (msg.includes("RATE_LIMIT")) toast.error("AI rate limit hit. Try again in a moment.");
      else if (msg.includes("PAYMENT_REQUIRED")) toast.error("Add AI credits in Workspace Settings → Usage.");
      else toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const saveOverride = async () => {
    if (!editing) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { toast.error("Sign in required"); return; }
    const { error } = await supabase.from("yt_opportunity_overrides").upsert({
      user_id: user.id,
      video_id: editing.video_id,
      video_title: editing.title,
      channel_title: editing.channel,
      emotional_score: editing.emotional_score,
      audience_score: editing.audience_score,
      response_score: editing.response_score,
      segment: editing.segment,
      response_format: editing.response_format,
      notes: (editing as any).notes || null,
    }, { onConflict: "user_id,video_id" });
    if (error) { toast.error(error.message); return; }
    setResults(prev => prev.map(r => r.video_id === editing.video_id ? editing : r));
    setEditing(null);
    toast.success("Override saved");
  };

  const exportCSV = () => {
    const headers = ["Title", "Channel", "Published", "Emotional", "Audience", "Response", "Priority", "Label", "Segment", "Format", "Why", "Angle", "URL"];
    const rows = filtered.map(r => [r.title, r.channel, r.published_at, r.emotional_score, r.audience_score, r.response_score, r.priority, r.priority_label, r.segment, r.response_format, r.why_it_matters, r.suggested_angle, r.url]);
    const csv = [headers, ...rows].map(row => row.map(c => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `content-opportunities-${profile}-${Date.now()}.csv`;
    a.click();
  };

  const filtered = results.filter(r => {
    if (filterTriggers && !r.high_alert) return false;
    if (filterHighOpp && r.response_score < 8) return false;
    return true;
  });

  const removeFromLibrary = async (videoId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { error } = await supabase.from("yt_opportunity_library")
      .delete().eq("user_id", user.id).eq("video_id", videoId);
    if (error) { toast.error(error.message); return; }
    setLibrary(prev => prev.filter(x => x.video_id !== videoId));
    setSavedIds(prev => { const n = new Set(prev); n.delete(videoId); return n; });
    toast.success("Removed from library");
  };

  const renderCard = (r: Result, source: "live" | "library") => (
    <Card key={r.video_id} id={`opp-${r.video_id}`} className={`p-4 border-border ${r.high_alert ? "ring-1 ring-red-500/40 bg-red-500/5" : "bg-card/60"}`}>
      <div className="flex gap-4">
        {r.thumbnail && (
          <img src={r.thumbnail} alt="" className="w-32 h-20 rounded object-cover shrink-0" loading="lazy" />
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="min-w-0">
              <h3 className="font-semibold text-foreground line-clamp-2">{r.title}</h3>
              <div className="text-xs text-muted-foreground mt-0.5">
                {r.channel} · {new Date(r.published_at).toLocaleDateString()} ·
                <Eye className="inline w-3 h-3 mx-1" />{(r.views || 0).toLocaleString()} ·
                <MessageSquare className="inline w-3 h-3 mx-1" />{(r.comments || 0).toLocaleString()}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {r.high_alert && (
                <Badge className="bg-red-500 text-white gap-1"><Flame className="w-3 h-3" />HIGH ALERT</Badge>
              )}
              <Badge className={labelColor(r.priority_label)}>{r.priority_label}</Badge>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-2">
            <Badge variant="outline" className={scoreColor(r.emotional_score)}>Emotional {r.emotional_score}</Badge>
            <Badge variant="outline" className={scoreColor(r.audience_score)}>Value {r.audience_score}</Badge>
            <Badge variant="outline" className={scoreColor(r.response_score)}>Response {r.response_score}</Badge>
            <Badge variant="outline" className="border-fuchsia-500/40 text-fuchsia-300">Priority {r.priority}</Badge>
            <Badge variant="secondary">{r.segment}</Badge>
            <Badge variant="secondary" className="bg-accent/10 text-accent">{r.response_format}</Badge>
          </div>

          {r.why_it_matters && (
            <p className="text-sm text-foreground/80 mb-1"><span className="text-muted-foreground">Why it matters:</span> {r.why_it_matters}</p>
          )}
          {r.suggested_angle && (
            <p className="text-sm text-foreground/80"><span className="text-muted-foreground">Angle:</span> {r.suggested_angle}</p>
          )}

          {(r.auto_triggers?.length ?? 0) > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {r.auto_triggers.slice(0, 6).map(t => (
                <span key={t} className="text-[10px] px-1.5 py-0.5 rounded bg-red-500/10 text-red-300 border border-red-500/30">{t}</span>
              ))}
            </div>
          )}

          <div className="flex gap-2 mt-3 flex-wrap">
            <Button size="sm" onClick={() => setBriefFor(r)} className="gap-1.5 bg-gradient-to-r from-fuchsia-600 to-violet-600 hover:opacity-90">
              <Wand2 className="w-3 h-3" /> Generate Response Brief
            </Button>
            <a href={r.url} target="_blank" rel="noreferrer">
              <Button size="sm" variant="outline" className="gap-1.5"><ExternalLink className="w-3 h-3" />Watch</Button>
            </a>
            {source === "live" ? (
              <Button
                size="sm"
                variant={savedIds.has(r.video_id) ? "secondary" : "outline"}
                onClick={() => saveToLibrary(r)}
                disabled={savingId === r.video_id || savedIds.has(r.video_id)}
                className="gap-1.5"
              >
                {savedIds.has(r.video_id)
                  ? <><BookmarkCheck className="w-3 h-3" /> Saved</>
                  : savingId === r.video_id
                    ? <><Loader2 className="w-3 h-3 animate-spin" /> Saving</>
                    : <><Bookmark className="w-3 h-3" /> Save to Library</>}
              </Button>
            ) : (
              <>
                <Badge variant="secondary" className="gap-1.5"><BookmarkCheck className="w-3 h-3" /> In Library</Badge>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setResults((prev) => {
                      const without = prev.filter((x) => x.video_id !== r.video_id);
                      return [r, ...without];
                    });
                    setView("live");
                    setTimeout(() => {
                      document.getElementById(`opp-${r.video_id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
                    }, 150);
                  }}
                  className="gap-1.5"
                >
                  <Search className="w-3 h-3" /> Open in research results
                </Button>
              </>
            )}
            <Button size="sm" variant="ghost" onClick={() => setEditing({ ...r })} className="gap-1.5">
              <Edit3 className="w-3 h-3" /> Adjust
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => source === "library" ? removeFromLibrary(r.video_id) : removeFromList(r)}
              className="gap-1.5 text-destructive hover:text-destructive hover:bg-destructive/10 ml-auto"
            >
              <Trash2 className="w-3 h-3" /> {source === "library" ? "Delete from Library" : "Delete"}
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );


  return (
    <div className="min-h-screen bg-background p-6">
      <Helmet>
        <title>Content Opportunity Engine | AI Marketing</title>
        <meta name="description" content="Strategic YouTube content decision dashboard for DODD compliance and Sacred Greeks lanes." />
      </Helmet>

      <header className="mb-6">
        <h1 className="font-heading text-3xl font-bold text-foreground">Content Opportunity Engine</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Score YouTube stories on emotional shift, audience value, and response opportunity. Decide what to respond to this week.
        </p>
      </header>

      {/* Block Query Terminal */}
      <div className="mb-4">
        <QueryTerminal
          title="OPPORTUNITY ENGINE"
          subtitle="Pick a profile and tune the search window"
          framePillar={profile === "sacred_greeks" ? "faith" : profile === "dodd" ? "compliance" : "neutral"}
          blocks={OPP_BLOCKS}
          templates={OPP_TEMPLATES}
          value={{
            profile,
            ...(query ? { query } : {}),
            days: String(days),
          }}
          onChange={(next) => {
            const p = (next.profile as "dodd" | "sacred_greeks" | "custom") || "sacred_greeks";
            setProfile(p);
            setQuery(next.query ?? "");
            setDays(Number(next.days) || 30);
          }}
          onSearch={runSearch}
          loading={loading}
          searchLabel="Run Engine"
        />

        {/* Filter chips row */}
        <div className="flex flex-wrap gap-2 mt-3">
          <Button size="sm" variant={filterTriggers ? "default" : "outline"} onClick={() => setFilterTriggers(v => !v)} className="gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" /> High Alert only
          </Button>
          <Button size="sm" variant={filterHighOpp ? "default" : "outline"} onClick={() => setFilterHighOpp(v => !v)}>
            Response Score 8+
          </Button>
          <LiveTrendsDialog
            topic={profile === "custom" ? (query || "general business coaching") : profile === "dodd" ? "DODD HCBS compliance, Ohio waiver providers" : "Sacred Greeks, Black Greek Letter Organizations and Christian faith"}
          />
          {results.length > 0 && (
            <Button size="sm" variant="outline" onClick={exportCSV} className="gap-1.5 ml-auto">
              <Download className="w-3.5 h-3.5" /> Export CSV
            </Button>
          )}
        </div>
      </div>

      {/* View tabs: Live results vs Saved Library */}
      <Tabs value={view} onValueChange={(v) => setView(v as "live" | "library")} className="w-full">
        <TabsList className="mb-3">
          <TabsTrigger value="live" className="gap-1.5">
            <Search className="w-3.5 h-3.5" /> Live Results {results.length > 0 && `(${filtered.length})`}
          </TabsTrigger>
          <TabsTrigger value="library" className="gap-1.5">
            <Library className="w-3.5 h-3.5" /> Saved Library ({library.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="live" className="mt-0">
          {filtered.length === 0 && !loading && (
            <Card className="p-12 text-center text-muted-foreground border-dashed">
              Run the engine to see scored opportunities.
            </Card>
          )}
          <div className="space-y-3">
            {filtered.map((r) => renderCard(r, "live"))}
          </div>
        </TabsContent>

        <TabsContent value="library" className="mt-0">
          {libraryLoading && (
            <Card className="p-12 text-center text-muted-foreground border-dashed">
              <Loader2 className="w-5 h-5 animate-spin inline mr-2" /> Loading saved videos...
            </Card>
          )}
          {!libraryLoading && library.length === 0 && (
            <Card className="p-12 text-center border-dashed bg-card/40">
              <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Bookmark className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Your Saved Library is empty</h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto mb-5">
                Run the engine on the <span className="text-foreground font-medium">Live Results</span> tab, then click
                <span className="inline-flex items-center gap-1 mx-1 px-1.5 py-0.5 rounded border border-border bg-muted/40 text-foreground">
                  <Bookmark className="w-3 h-3" /> Save to Library
                </span>
                on any video card to bookmark it here. Saved videos persist across sessions and can be reopened in the research view anytime.
              </p>
              <Button onClick={() => setView("live")} className="gap-1.5">
                <Search className="w-3.5 h-3.5" /> Go to results
              </Button>
            </Card>
          )}
          <div className="space-y-3">
            {library.map((r) => renderCard(r, "library"))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Edit dialog */}
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Adjust scores</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground line-clamp-2">{editing.title}</p>
              {(["emotional_score", "audience_score", "response_score"] as const).map(key => (
                <div key={key}>
                  <label className="text-xs uppercase text-muted-foreground">{key.replace("_score", "")} (1-10)</label>
                  <Input type="number" min={1} max={10} value={editing[key]}
                    onChange={(e) => setEditing({ ...editing, [key]: Number(e.target.value) })} />
                </div>
              ))}
              <div>
                <label className="text-xs uppercase text-muted-foreground">Segment</label>
                <Input value={editing.segment} onChange={(e) => setEditing({ ...editing, segment: e.target.value })} />
              </div>
              <div>
                <label className="text-xs uppercase text-muted-foreground">Response format</label>
                <Select value={editing.response_format} onValueChange={(v) => setEditing({ ...editing, response_format: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["Quick Hit", "Standard Response", "Deep Dive", "Livestream Discussion", "YouTube Short", "Community Post", "Podcast Topic", "Ignore"].map(f => (
                      <SelectItem key={f} value={f}>{f}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs uppercase text-muted-foreground">Notes</label>
                <Textarea placeholder="great for podcast, too weak for YouTube, etc."
                  value={(editing as any).notes || ""}
                  onChange={(e) => setEditing({ ...editing, notes: e.target.value } as any)} />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button onClick={saveOverride}>Save Override</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {briefFor && (
        <ResponseBriefDialog
          open={!!briefFor}
          onClose={() => setBriefFor(null)}
          videoId={briefFor.video_id}
          videoTitle={briefFor.title}
          channel={briefFor.channel}
          profile={profile}
        />
      )}
    </div>
  );
}

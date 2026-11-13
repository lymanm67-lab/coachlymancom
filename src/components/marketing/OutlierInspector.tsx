import { useState } from "react";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Search, ExternalLink, Copy, Wand2, TrendingUp, LayoutGrid, List, Lightbulb } from "lucide-react";
import { toast } from "sonner";
import { ChannelTracker, TitleScore, NicheExplorer } from "./YouTubeGrowthTools";

type Video = {
  id: string; title: string; channel: string; thumbnail?: string; publishedAt: string;
  views: number; channelMedian: number; score: number; subscribers: number;
};

const fmt = (n: number) => Intl.NumberFormat("en", { notation: "compact" }).format(n);

export default function OutlierInspector({ onUseHook }: { onUseHook?: (text: string) => void }) {
  const [topic, setTopic] = useState("leadership");
  const [window, setWindow] = useState("month");
  const [minScore, setMinScore] = useState("3");
  const [loading, setLoading] = useState(false);
  const [videos, setVideos] = useState<Video[] | null>(null);
  const [view, setView] = useState<"cards" | "thumbs">("cards");
  const [ideas, setIdeas] = useState<{ title: string; hook: string; angle: string }[] | null>(null);
  const [ideaLoading, setIdeaLoading] = useState(false);
  const clean = (t: string) => new DOMParser().parseFromString(t, "text/html").body.textContent || t;
  const genIdeas = async () => {
    if (!videos?.length) return;
    if (!confirm(`Generate 10 ideas from ${Math.min(videos.length, 15)} outliers? This uses 1 AI request.`)) return;
    setIdeaLoading(true);
    const { data, error } = await supabase.functions.invoke("youtube-outlier-ideas", {
      body: { topic: topic.trim(), titles: videos.slice(0, 15).map((v) => ({ title: clean(v.title), score: v.score, channel: v.channel })) },
    });
    setIdeaLoading(false);
    if (error) {
      let msg = error.message;
      if (error instanceof FunctionsHttpError) { try { const j = await error.context.json(); msg = typeof j.error === "string" ? j.error : JSON.stringify(j.error); } catch {} }
      return toast.error(msg);
    }
    setIdeas(data.ideas);
  };
  const [meta, setMeta] = useState<{ scanned: number; cached: boolean } | null>(null);

  const run = async () => {
    if (topic.trim().length < 2) return toast.error("Enter a topic");
    setLoading(true);
    const { data, error } = await supabase.functions.invoke("youtube-outliers", {
      body: { topic: topic.trim(), window, minScore: Number(minScore) },
    });
    setLoading(false);
    if (error) {
      let msg = error.message;
      if (error instanceof FunctionsHttpError) {
        try { const j = await error.context.json(); msg = typeof j.error === "string" ? j.error : JSON.stringify(j.error); } catch {}
      }
      return toast.error(msg);
    }
    setVideos(data.videos);
    setIdeas(null);
    setMeta({ scanned: data.scanned, cached: data.cached });
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-accent" /> YouTube Outlier Inspector
        </h2>
        <p className="text-sm text-muted-foreground mt-1">Find videos beating their channel's typical views. Score = views ÷ channel median of the last 15 uploads.</p>
      </div>

      <NicheExplorer onPick={(n) => { setTopic(n); globalThis.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }); }} />

      <div className="grid lg:grid-cols-2 gap-4">
        <TitleScore />
        <ChannelTracker />
      </div>

      <div className="flex flex-wrap gap-2">
        <Input value={topic} onChange={(e) => setTopic(e.target.value)} onKeyDown={(e) => e.key === "Enter" && run()}
          placeholder="leadership, small business finance..." className="flex-1 min-w-[220px]" aria-label="Topic" />
        <Select value={window} onValueChange={setWindow}>
          <SelectTrigger className="w-36" aria-label="Time window"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="week">Past week</SelectItem>
            <SelectItem value="month">Past month</SelectItem>
            <SelectItem value="quarter">Past 3 months</SelectItem>
          </SelectContent>
        </Select>
        <Select value={minScore} onValueChange={setMinScore}>
          <SelectTrigger className="w-28" aria-label="Minimum score"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="1">1x+</SelectItem>
            <SelectItem value="2">2x+</SelectItem>
            <SelectItem value="3">3x+</SelectItem>
            <SelectItem value="5">5x+</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={run} disabled={loading} className="gap-2 bg-accent hover:bg-accent/90 text-accent-foreground">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />} Find outliers
        </Button>
      </div>

      {meta && (
        <p className="text-xs text-muted-foreground">
          Scanned {meta.scanned} top videos{meta.cached ? " (saved result, no quota used)" : ""}. {videos?.length ?? 0} outliers.
        </p>
      )}

      {videos && videos.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant={view === "cards" ? "default" : "outline"} className="gap-1" onClick={() => setView("cards")}><List className="w-4 h-4" /> Details</Button>
          <Button size="sm" variant={view === "thumbs" ? "default" : "outline"} className="gap-1" onClick={() => setView("thumbs")}><LayoutGrid className="w-4 h-4" /> Thumbnails</Button>
          <Button size="sm" onClick={genIdeas} disabled={ideaLoading} className="gap-1 ml-auto bg-accent hover:bg-accent/90 text-accent-foreground">
            {ideaLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lightbulb className="w-4 h-4" />} Generate 10 ideas
          </Button>
        </div>
      )}

      {ideas && (
        <div className="rounded-xl border border-border bg-card p-4 space-y-3">
          <h3 className="font-semibold text-card-foreground flex items-center gap-2"><Lightbulb className="w-4 h-4 text-accent" /> Ideas for your audience</h3>
          {ideas.map((i, n) => (
            <div key={n} className="border-t border-border pt-3 flex gap-3 items-start">
              <div className="flex-1">
                <p className="font-semibold text-card-foreground">{n + 1}. {i.title}</p>
                <p className="text-sm text-card-foreground mt-1">{i.hook}</p>
                <p className="text-xs text-muted-foreground mt-1">Borrows: {i.angle}</p>
              </div>
              <Button size="sm" variant="outline" className="gap-1" onClick={() => onUseHook?.(`Title: ${i.title}\n\nHook: ${i.hook}\n\nWrite the full script for entrepreneurs and founders.`)}><Wand2 className="w-3.5 h-3.5" /> Use</Button>
            </div>
          ))}
        </div>
      )}

      {view === "thumbs" && videos && videos.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {videos.map((v) => (
            <div key={v.id} className="group relative rounded-lg overflow-hidden border border-border">
              {v.thumbnail && <img src={v.thumbnail.replace(/(mq|hq|sd)default/, "hqdefault")} alt={clean(v.title)} className="w-full aspect-video object-cover" loading="lazy" />}
              <Badge className="absolute top-2 left-2 bg-accent text-accent-foreground font-bold">{v.score}x</Badge>
              <div className="absolute inset-0 bg-background/90 opacity-0 group-hover:opacity-100 transition-opacity p-3 flex flex-col justify-between">
                <p className="text-xs font-semibold text-foreground line-clamp-3">{clean(v.title)}</p>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="flex-1 text-xs" onClick={() => {
                    navigator.clipboard.writeText(`Thumbnail style reference (${v.score}x outlier): ${v.thumbnail}\nTitle: ${clean(v.title)}`);
                    toast.success("Thumbnail reference copied. Paste it into your thumbnail maker.");
                  }}><Copy className="w-3 h-3" /> Use style</Button>
                  <Button size="sm" variant="ghost" asChild aria-label="Open on YouTube"><a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noreferrer"><ExternalLink className="w-3 h-3" /></a></Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {videos && videos.length === 0 && (
        <div className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
          No outliers at this score. Lower the minimum score or widen the time window.
        </div>
      )}

      {view === "cards" && <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {videos?.map((v) => (
          <div key={v.id} className="rounded-xl border border-border bg-card overflow-hidden flex flex-col">
            <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noreferrer" className="relative block">
              {v.thumbnail && <img src={v.thumbnail} alt="" className="w-full aspect-video object-cover" loading="lazy" />}
              <Badge className="absolute top-2 left-2 bg-accent text-accent-foreground text-sm font-bold">{v.score}x</Badge>
            </a>
            <div className="p-4 flex-1 flex flex-col gap-2">
              <p className="font-semibold text-card-foreground leading-snug line-clamp-2">{new DOMParser().parseFromString(v.title, "text/html").body.textContent || v.title}</p>
              <p className="text-xs text-muted-foreground">{v.channel} · {fmt(v.subscribers)} subs · {new Date(v.publishedAt).toLocaleDateString()}</p>
              <p className="text-sm text-card-foreground">{fmt(v.views)} views <span className="text-muted-foreground">vs {fmt(v.channelMedian)} typical</span></p>
              <div className="mt-auto flex gap-2 pt-2">
                <Button size="sm" variant="outline" className="gap-1 flex-1" onClick={() => {
                  const t = new DOMParser().parseFromString(v.title, "text/html").body.textContent || v.title;
                  onUseHook?.(`Outlier hook (${v.score}x on ${v.channel}): "${t}"\n\nWrite our own version of this angle for entrepreneurs and founders.`);
                }}><Wand2 className="w-3.5 h-3.5" /> Use this hook</Button>
                <Button size="sm" variant="ghost" aria-label="Copy title" onClick={() => {
                  navigator.clipboard.writeText(new DOMParser().parseFromString(v.title, "text/html").body.textContent || v.title);
                  toast.success("Title copied");
                }}><Copy className="w-3.5 h-3.5" /></Button>
                <Button size="sm" variant="ghost" asChild aria-label="Open on YouTube">
                  <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noreferrer"><ExternalLink className="w-3.5 h-3.5" /></a>
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>}
    </div>
  );
}

import { useState } from "react";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Search, ExternalLink, Copy, Wand2, TrendingUp } from "lucide-react";
import { toast } from "sonner";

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

      {videos && videos.length === 0 && (
        <div className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
          No outliers at this score. Lower the minimum score or widen the time window.
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {videos?.map((v) => (
          <div key={v.id} className="rounded-xl border border-border bg-card overflow-hidden flex flex-col">
            <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noreferrer" className="relative block">
              {v.thumbnail && <img src={v.thumbnail} alt="" className="w-full aspect-video object-cover" loading="lazy" />}
              <Badge className="absolute top-2 left-2 bg-accent text-accent-foreground text-sm font-bold">{v.score}x</Badge>
            </a>
            <div className="p-4 flex-1 flex flex-col gap-2">
              <p className="font-semibold text-card-foreground leading-snug line-clamp-2" dangerouslySetInnerHTML={{ __html: v.title }} />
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
      </div>
    </div>
  );
}

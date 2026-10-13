import { useEffect, useState } from "react";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Trash2, Radar, Gauge, Copy, Compass, ExternalLink } from "lucide-react";
import { toast } from "sonner";

const errMsg = async (error: any) => {
  if (error instanceof FunctionsHttpError) {
    try { const j = await error.context.json(); return typeof j.error === "string" ? j.error : JSON.stringify(j.error); } catch {}
  }
  return error.message;
};
const fmt = (n: number) => Intl.NumberFormat("en", { notation: "compact" }).format(n);

export function ChannelTracker() {
  const [channels, setChannels] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  const load = async () => {
    const { data } = await supabase.from("youtube_tracked_channels").select("*").order("created_at");
    setChannels(data ?? []);
  };
  useEffect(() => { load(); }, []);

  const call = async (body: any, label: string) => {
    setBusy(label);
    const { data, error } = await supabase.functions.invoke("youtube-channel-tracker", { body });
    setBusy(null);
    if (error) { toast.error(await errMsg(error)); return null; }
    return data;
  };

  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-4">
      <div>
        <h3 className="font-semibold text-card-foreground flex items-center gap-2"><Radar className="w-4 h-4 text-accent" /> Channel tracker</h3>
        <p className="text-xs text-muted-foreground mt-1">Every Monday you get an email when a tracked channel's new video gets 3x or more its usual views.</p>
      </div>
      <div className="flex gap-2">
        <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="youtube.com/@channelname" aria-label="Channel link" />
        <Button disabled={!!busy} className="gap-1" onClick={async () => {
          const d = await call({ action: "add", channel: input }, "add");
          if (d) { toast.success(`Tracking ${d.title}`); setInput(""); load(); }
        }}>{busy === "add" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Track</Button>
        <Button variant="outline" disabled={!!busy || !channels.length} onClick={async () => {
          const d = await call({ action: "scan" }, "scan");
          if (d) { toast.success(`Checked ${d.scanned} channels. ${d.alerts.length} new videos taking off.`); load(); }
        }}>{busy === "scan" ? <Loader2 className="w-4 h-4 animate-spin" /> : null} Check now</Button>
      </div>
      {!channels.length && <p className="text-sm text-muted-foreground">No channels tracked yet.</p>}
      <div className="space-y-3">
        {channels.map((c) => (
          <div key={c.id} className="border-t border-border pt-3">
            <div className="flex items-center gap-3">
              {c.thumbnail && <img src={c.thumbnail} alt="" className="w-8 h-8 rounded-full" />}
              <div className="flex-1">
                <p className="text-sm font-semibold text-card-foreground">{c.title}</p>
                <p className="text-xs text-muted-foreground">{fmt(c.subscribers ?? 0)} subs · {c.last_checked_at ? `checked ${new Date(c.last_checked_at).toLocaleDateString()}` : "not checked yet"}</p>
              </div>
              <Button size="sm" variant="ghost" aria-label={`Stop tracking ${c.title}`} onClick={async () => { if (await call({ action: "remove", id: c.id }, "rm")) load(); }}><Trash2 className="w-4 h-4" /></Button>
            </div>
            {(c.last_alerts ?? []).map((a: any) => (
              <a key={a.id} href={`https://www.youtube.com/watch?v=${a.id}`} target="_blank" rel="noreferrer" className="mt-2 ml-11 flex items-center gap-2 text-sm text-card-foreground hover:underline">
                <Badge className="bg-accent text-accent-foreground">{a.score}x</Badge> {a.title}
              </a>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function TitleScore() {
  const [title, setTitle] = useState("");
  const [keyword, setKeyword] = useState("");
  const [tags, setTags] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [res, setRes] = useState<any>(null);

  const run = async () => {
    if (title.trim().length < 3) return toast.error("Enter a title");
    setLoading(true);
    const { data, error } = await supabase.functions.invoke("youtube-title-score", { body: { title, keyword, tags, description } });
    setLoading(false);
    if (error) return toast.error(await errMsg(error));
    setRes(data);
  };
  const sub: [string, string][] = [["search", "Search match"], ["curiosity", "Click appeal"], ["clarity", "Clarity"], ["metadata", "Tags and description"]];

  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-4">
      <div>
        <h3 className="font-semibold text-card-foreground flex items-center gap-2"><Gauge className="w-4 h-4 text-accent" /> Title and keyword score</h3>
        <p className="text-xs text-muted-foreground mt-1">Check before you upload. Uses 1 AI request; the same text again within 24 hours is free.</p>
      </div>
      <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Your video title" aria-label="Video title" />
      <Input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Main search term (optional), e.g. entrepreneur mindset" aria-label="Main search term" />
      <Input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="Tags, separated by commas (optional)" aria-label="Tags" />
      <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description (optional)" rows={3} aria-label="Description" />
      <Button onClick={run} disabled={loading} className="gap-2 bg-accent hover:bg-accent/90 text-accent-foreground">
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Gauge className="w-4 h-4" />} Score it
      </Button>
      {res && (
        <div className="space-y-3 border-t border-border pt-4">
          <p className="text-3xl font-bold text-card-foreground">{Math.round(res.overall)}<span className="text-base text-muted-foreground">/100</span></p>
          <div className="grid grid-cols-2 gap-2">
            {sub.map(([k, l]) => (
              <div key={k} className="text-sm"><span className="text-muted-foreground">{l}:</span> <b className="text-card-foreground">{Math.round(res.subscores?.[k] ?? 0)}</b></div>
            ))}
          </div>
          {res.searches?.length > 0 && <p className="text-xs text-muted-foreground">People search: {res.searches.join(", ")}</p>}
          <ul className="list-disc pl-5 text-sm text-card-foreground space-y-1">{res.tips?.map((t: string, i: number) => <li key={i}>{t}</li>)}</ul>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-card-foreground">Better titles</p>
            {res.titles?.map((t: string, i: number) => (
              <div key={i} className="flex items-center gap-2 text-sm text-card-foreground">
                <span className="flex-1">{t}</span>
                <Button size="sm" variant="ghost" aria-label="Copy title" onClick={() => { navigator.clipboard.writeText(t); toast.success("Copied"); }}><Copy className="w-3.5 h-3.5" /></Button>
              </div>
            ))}
          </div>
          {res.suggestedTags?.length > 0 && <p className="text-xs text-muted-foreground">Suggested tags: {res.suggestedTags.join(", ")}</p>}
        </div>
      )}
    </div>
  );
}

export function NicheExplorer({ onPick }: { onPick?: (niche: string) => void }) {
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [res, setRes] = useState<{ niches: any[]; cached: boolean } | null>(null);
  const run = async () => {
    if (topic.trim().length < 2) return toast.error("Enter a broad topic");
    setLoading(true);
    const { data, error } = await supabase.functions.invoke("youtube-niche-explorer", { body: { topic: topic.trim() } });
    setLoading(false);
    if (error) return toast.error(await errMsg(error));
    setRes(data);
  };
  const bar = (v: number) => <div className="h-1.5 w-full rounded bg-muted"><div className="h-1.5 rounded bg-accent" style={{ width: `${v}%` }} /></div>;
  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-4">
      <div>
        <h3 className="font-semibold text-card-foreground flex items-center gap-2"><Compass className="w-4 h-4 text-accent" /> Niche explorer</h3>
        <p className="text-xs text-muted-foreground mt-1">Type a broad topic. Each related niche is scored on demand (views on recent top videos and how much people search it) versus coverage (how many videos already exist). Higher opportunity = more demand, less competition.</p>
      </div>
      <div className="flex gap-2">
        <Input value={topic} onChange={(e) => setTopic(e.target.value)} onKeyDown={(e) => e.key === "Enter" && run()} placeholder="small business, leadership, faith..." aria-label="Broad topic" />
        <Button onClick={run} disabled={loading} className="gap-1 bg-accent hover:bg-accent/90 text-accent-foreground">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Compass className="w-4 h-4" />} Explore
        </Button>
      </div>
      {res && res.niches.length === 0 && <p className="text-sm text-muted-foreground">No related niches found. Try a different or broader word.</p>}
      {res && res.niches.length > 0 && (
        <div className="space-y-3">
          {res.cached && <p className="text-xs text-muted-foreground">Saved result, no quota used.</p>}
          {res.niches.map((n) => (
            <div key={n.niche} className="border-t border-border pt-3 grid sm:grid-cols-[1fr_auto] gap-3 items-center">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <Badge className="bg-accent text-accent-foreground">{n.opportunity}</Badge>
                  <p className="font-semibold text-card-foreground">{n.niche}</p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs text-muted-foreground">
                  <div>Demand {n.demand} · {fmt(n.medianViews)} typical views{bar(n.demand)}</div>
                  <div>Coverage {n.saturation} · {fmt(n.coverage)} videos{bar(n.saturation)}</div>
                </div>
              </div>
              <div className="flex gap-1">
                <Button size="sm" variant="outline" onClick={() => onPick?.(n.niche)}>Find outliers</Button>
                {n.topVideoId && <Button size="sm" variant="ghost" asChild aria-label="Top video"><a href={`https://www.youtube.com/watch?v=${n.topVideoId}`} target="_blank" rel="noreferrer"><ExternalLink className="w-3.5 h-3.5" /></a></Button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

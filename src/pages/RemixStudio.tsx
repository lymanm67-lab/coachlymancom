import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Copy, Sparkles, Link2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const PLATFORMS = [
  { id: "linkedin", label: "LinkedIn" },
  { id: "twitter", label: "X / Twitter Thread" },
  { id: "instagram", label: "Instagram Caption" },
  { id: "facebook", label: "Facebook" },
  { id: "threads", label: "Threads" },
  { id: "tiktok_hook", label: "TikTok Hook + Script" },
  { id: "youtube_short", label: "YouTube Short Script" },
  { id: "blog_intro", label: "Blog Intro + Outline" },
];

const TONES = [
  { id: "neutral", label: "Direct (Default)" },
  { id: "faith-driven, encouraging, scripture-aware", label: "Faith Pillar" },
  { id: "compliance-focused, authoritative, fact-led", label: "Compliance Pillar" },
  { id: "coaching, motivating, transformation-focused", label: "Coaching Pillar" },
];

const RemixStudio = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const [input, setInput] = useState("");
  const [selected, setSelected] = useState<string[]>(["linkedin", "twitter", "instagram"]);
  const [tone, setTone] = useState("neutral");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Record<string, string> | null>(null);

  if (checking || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const togglePlatform = (id: string) => {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  };

  const run = async (confirmed = false) => {
    if (!input.trim() || input.trim().length < 5) {
      toast({ title: "Add a URL or text", description: "Paste a YouTube link, article URL, or your own text.", variant: "destructive" });
      return;
    }
    if (selected.length === 0) {
      toast({ title: "Pick a platform", variant: "destructive" });
      return;
    }
    setLoading(true);
    setResults(null);
    try {
      const { data, error } = await supabase.functions.invoke("content-remix", {
        body: { input, platforms: selected, tone, confirmed },
      });
      if (error) throw error;
      if (data?.requires_confirmation) {
        const ok = window.confirm(`${data.message}\n\nProceed?`);
        if (ok) {
          await run(true);
          return;
        }
        return;
      }
      if (data?.error) {
        toast({ title: "Remix failed", description: data.error, variant: "destructive" });
        return;
      }
      setResults(data.remixes ?? {});
      toast({ title: "Remix complete", description: `Generated ${Object.keys(data.remixes ?? {}).length} posts.` });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      toast({ title: "Error", description: msg, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const copy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: `${label} copied` });
  };

  return (
    <div className="min-h-screen bg-background p-6 lg:p-8">
      <Helmet>
        <title>Remix Studio | Repurpose Content for Every Platform</title>
        <meta name="description" content="Paste a YouTube URL, article, or text and instantly generate platform-tailored social posts." />
      </Helmet>

      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex items-center gap-3">
          <Sparkles className="w-7 h-7 text-primary" />
          <div>
            <h1 className="font-heading text-3xl font-bold text-foreground">Remix Studio</h1>
            <p className="text-sm text-muted-foreground">Paste a YouTube URL, article URL, or text. Get posts tailored to every platform.</p>
          </div>
        </div>

        <Card className="p-6 mb-6">
          <Label className="text-sm font-semibold mb-2 block">Source</Label>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste a YouTube link, article URL, or your raw text here..."
            rows={5}
            className="mb-4"
          />
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
            <Link2 className="w-3 h-3" />
            <span>Supports YouTube URLs, article URLs, or any raw text.</span>
          </div>

          <Label className="text-sm font-semibold mb-2 block">Output Platforms</Label>
          <div className="flex flex-wrap gap-2 mb-4">
            {PLATFORMS.map((p) => (
              <Badge
                key={p.id}
                variant={selected.includes(p.id) ? "default" : "outline"}
                className="cursor-pointer px-3 py-1.5 text-xs"
                onClick={() => togglePlatform(p.id)}
              >
                {p.label}
              </Badge>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <Label className="text-sm font-semibold mb-2 block">Tone</Label>
              <Select value={tone} onValueChange={setTone}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {TONES.map((t) => <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button onClick={() => run(false)} disabled={loading} size="lg" className="w-full md:w-auto">
            {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Remixing...</> : <><Sparkles className="w-4 h-4 mr-2" /> Remix Content</>}
          </Button>
        </Card>

        {results && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(results).map(([platform, content]) => {
              const meta = PLATFORMS.find((p) => p.id === platform);
              return (
                <Card key={platform} className="p-4 flex flex-col">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-heading font-bold text-foreground">{meta?.label ?? platform}</h3>
                    <Button size="sm" variant="ghost" onClick={() => copy(content, meta?.label ?? platform)}>
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                  <Textarea
                    value={content}
                    onChange={(e) => setResults({ ...results, [platform]: e.target.value })}
                    rows={12}
                    className="text-sm font-mono flex-1"
                  />
                  <div className="text-xs text-muted-foreground mt-2">{content.length} chars</div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default RemixStudio;

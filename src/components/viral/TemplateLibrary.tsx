import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2, Copy, Send, Star, Search, Sparkles } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

type Template = {
  id: string;
  platform: string;
  category: string;
  title: string;
  body: string;
  tags: string[];
  pillar: string;
  is_featured: boolean;
};

const PLATFORMS = ["all", "instagram", "tiktok", "linkedin", "x", "facebook", "youtube_short"];
const CATEGORIES = ["all", "hook", "caption", "cta", "script"];
const PILLARS = ["all", "general", "coaching", "compliance", "faith"];

const FAV_KEY = "viral-template-favs";

function extractPlaceholders(body: string): string[] {
  const matches = body.match(/\{([^}]+)\}/g) || [];
  return Array.from(new Set(matches.map(m => m.slice(1, -1))));
}

function fillBody(body: string, values: Record<string, string>): string {
  return body.replace(/\{([^}]+)\}/g, (_, k) => values[k]?.trim() || `{${k}}`);
}

const TemplateLibrary = () => {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [platform, setPlatform] = useState("all");
  const [category, setCategory] = useState("all");
  const [pillar, setPillar] = useState("all");
  const [q, setQ] = useState("");
  const [active, setActive] = useState<Template | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [favs, setFavs] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem(FAV_KEY) || "[]"); } catch { return []; }
  });

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("viral_templates")
        .select("id,platform,category,title,body,tags,pillar,is_featured")
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false });
      setTemplates((data ?? []) as Template[]);
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(() => {
    const ql = q.toLowerCase();
    return templates.filter(t =>
      (platform === "all" || t.platform === platform) &&
      (category === "all" || t.category === category) &&
      (pillar === "all" || t.pillar === pillar) &&
      (!ql || t.title.toLowerCase().includes(ql) || t.body.toLowerCase().includes(ql) || t.tags.some(x => x.includes(ql)))
    );
  }, [templates, platform, category, pillar, q]);

  const toggleFav = (id: string) => {
    setFavs(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
      localStorage.setItem(FAV_KEY, JSON.stringify(next));
      return next;
    });
  };

  const openTemplate = (t: Template) => {
    setActive(t);
    const init: Record<string, string> = {};
    extractPlaceholders(t.body).forEach(p => (init[p] = ""));
    setValues(init);
  };

  const filledText = active ? fillBody(active.body, values) : "";

  const copy = async () => {
    await navigator.clipboard.writeText(filledText);
    toast({ title: "Copied to clipboard" });
  };

  const schedule = () => {
    sessionStorage.setItem("scheduler_prefill", JSON.stringify({ content: filledText, platform: active?.platform }));
    navigate("/admin/scheduler");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search templates..." value={q} onChange={e => setQ(e.target.value)} />
        </div>
      </div>

      <div className="space-y-2">
        <FilterRow label="Platform" options={PLATFORMS} value={platform} onChange={setPlatform} />
        <FilterRow label="Category" options={CATEGORIES} value={category} onChange={setCategory} />
        <FilterRow label="Pillar" options={PILLARS} value={pillar} onChange={setPillar} />
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground py-12 text-center">No templates match.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(t => (
            <Card
              key={t.id}
              className="p-4 cursor-pointer hover:border-primary/40 transition-colors flex flex-col gap-2"
              onClick={() => openTemplate(t)}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap gap-1">
                  <Badge variant="outline" className="text-[10px]">{t.platform}</Badge>
                  <Badge variant="secondary" className="text-[10px]">{t.category}</Badge>
                  {t.is_featured && <Badge className="text-[10px] bg-amber-500/20 text-amber-600 border-amber-500/30">Featured</Badge>}
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); toggleFav(t.id); }}
                  className="text-muted-foreground hover:text-amber-400"
                  aria-label="Favorite"
                >
                  <Star className={`w-4 h-4 ${favs.includes(t.id) ? "fill-amber-400 text-amber-400" : ""}`} />
                </button>
              </div>
              <h4 className="font-heading font-bold text-sm">{t.title}</h4>
              <p className="text-xs text-muted-foreground line-clamp-3 whitespace-pre-wrap">{t.body}</p>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!active} onOpenChange={(v) => !v && setActive(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              {active?.title}
            </DialogTitle>
          </DialogHeader>
          {active && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1">
                <Badge variant="outline">{active.platform}</Badge>
                <Badge variant="secondary">{active.category}</Badge>
                <Badge variant="outline">{active.pillar}</Badge>
                {active.tags.map(t => <Badge key={t} variant="outline" className="text-[10px]">#{t}</Badge>)}
              </div>

              {extractPlaceholders(active.body).length > 0 && (
                <div className="space-y-2">
                  <Label className="text-xs uppercase text-muted-foreground">Fill in</Label>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {extractPlaceholders(active.body).map(p => (
                      <div key={p}>
                        <Label className="text-xs">{p}</Label>
                        <Input
                          value={values[p] ?? ""}
                          onChange={e => setValues(v => ({ ...v, [p]: e.target.value }))}
                          placeholder={p.replace(/_/g, " ")}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <Label className="text-xs uppercase text-muted-foreground">Preview</Label>
                <Textarea value={filledText} onChange={e => { /* read only preview, but allow edits if user wants */ }} rows={6} className="mt-1" />
              </div>

              <div className="flex flex-wrap gap-2 justify-end">
                <Button variant="outline" onClick={copy}><Copy className="w-4 h-4 mr-1" /> Copy</Button>
                <Button onClick={schedule}><Send className="w-4 h-4 mr-1" /> Send to Scheduler</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

const FilterRow = ({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) => (
  <div className="flex items-center gap-2 flex-wrap">
    <span className="text-xs text-muted-foreground w-16">{label}:</span>
    {options.map(o => (
      <Badge
        key={o}
        variant={value === o ? "default" : "outline"}
        className="cursor-pointer capitalize"
        onClick={() => onChange(o)}
      >
        {o.replace("_", " ")}
      </Badge>
    ))}
  </div>
);

export default TemplateLibrary;

import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import {
  Users, Brain, Share2, AlertTriangle, ShieldAlert, Sparkles,
  Zap, Search, PlayCircle, Award, Sparkle, Loader2, Trash2, Plus, Download,
  Target, Briefcase, MapPin, Globe, FileText, Link2, Tag,
} from "lucide-react";
import { QueryTerminal, QueryBlock, QueryTemplate, QueryValueMap } from "@/components/marketing/research/QueryTerminal";

type Persona = {
  id: string;
  name: string;
  niche: string | null;
  offer_type: string | null;
  source_url: string | null;
  ai_summary: string | null;
  demographics: any;
  psychographics: any;
  socialgraphics: any;
  pain_points: any[];
  fears: any[];
  aspirations: any[];
  buying_triggers: any[];
  search_behavior: any;
  content_consumption: any;
  trusted_sources: any;
  updated_at: string;
};

const STARTER_PRESETS = {
  coach: {
    niche: "Executive & life coaches scaling past $100K/yr",
    offer_type: "1:1 coaching + group program",
    notes: "ICF-trained or self-taught coaches running solo practices, want to add leveraged income.",
  },
  author: {
    niche: "Non-fiction authors building authority platforms",
    offer_type: "Book launch + speaking + course",
    notes: "Self-published or hybrid authors turning books into businesses.",
  },
  consultant: {
    niche: "Independent B2B consultants ($150K-$500K rev)",
    offer_type: "Retainer + productized services",
    notes: "Solo consultants in marketing, ops, HR, or strategy looking to systemize delivery.",
  },
};

const list = (arr?: any[]) => Array.isArray(arr) ? arr : [];
const obj = (o?: any) => o && typeof o === "object" ? o : {};

const Empty = () => (
  <p className="text-sm text-muted-foreground italic">No data yet. Generate or add insights.</p>
);

const Pill = ({ children, tone = "default" }: { children: React.ReactNode; tone?: "default" | "danger" | "warn" | "success" | "info" }) => {
  const tones = {
    default: "bg-muted/40 text-muted-foreground border-border",
    danger: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    warn: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    success: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    info: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  };
  return <span className={`inline-block text-xs px-2 py-1 rounded-md border ${tones[tone]}`}>{children}</span>;
};

export const AudienceIntelligence = () => {
  const { toast } = useToast();
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [authed, setAuthed] = useState<boolean | null>(null);

  const [niche, setNiche] = useState("");
  const [offerType, setOfferType] = useState("");
  const [notes, setNotes] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [name, setName] = useState("");
  const [locationScope, setLocationScope] = useState<"national" | "international" | "states" | "cities">("national");
  const [locationDetail, setLocationDetail] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setAuthed(!!data.user);
      if (data.user) loadPersonas();
    });
  }, []);

  const loadPersonas = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("audience_personas")
      .select("*")
      .order("updated_at", { ascending: false });
    setLoading(false);
    if (error) { toast({ title: "Load failed", description: error.message, variant: "destructive" }); return; }
    setPersonas((data as any) || []);
    if (data && data.length && !activeId) setActiveId(data[0].id);
  };

  const usePreset = (key: keyof typeof STARTER_PRESETS) => {
    const p = STARTER_PRESETS[key];
    setNiche(p.niche); setOfferType(p.offer_type); setNotes(p.notes);
    setName(`${key.charAt(0).toUpperCase() + key.slice(1)} ICP — ${new Date().toLocaleDateString()}`);
  };

  const generate = async () => {
    if (!niche.trim()) { toast({ title: "Niche required", description: "Describe who you serve.", variant: "destructive" }); return; }
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) { toast({ title: "Sign in required", description: "Log in to save personas.", variant: "destructive" }); return; }

    setGenerating(true);
    setProgress(5);
    // Simulate progress: ramps to ~90% over ~50s, then completes when done
    const startedAt = Date.now();
    const timer = setInterval(() => {
      const elapsed = (Date.now() - startedAt) / 1000;
      // asymptotic curve toward 90
      const next = Math.min(90, 5 + 85 * (1 - Math.exp(-elapsed / 18)));
      setProgress(next);
    }, 400);

    const locationStr = locationScope === "national"
      ? "National (United States)"
      : locationScope === "international"
        ? `International${locationDetail ? `: ${locationDetail}` : " (global, multi-country)"}`
        : locationScope === "states"
          ? `US States${locationDetail ? `: ${locationDetail}` : " (specify states)"}`
          : `Cities/Metros${locationDetail ? `: ${locationDetail}` : ""}`;

    try {
      const { data, error } = await supabase.functions.invoke("audience-intelligence", {
        body: { niche, offer_type: offerType, audience_notes: notes, source_url: sourceUrl || undefined, location: locationStr },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      setProgress(95);
      const persona = data.persona;
      const insertName = name.trim() || `${niche.slice(0, 40)} — ${new Date().toLocaleDateString()}`;

      const { data: inserted, error: insErr } = await supabase
        .from("audience_personas")
        .insert({
          user_id: userData.user.id,
          name: insertName,
          niche, offer_type: offerType || null, source_url: sourceUrl || null,
          ai_summary: persona.ai_summary || null,
          demographics: persona.demographics || {},
          psychographics: persona.psychographics || {},
          socialgraphics: persona.socialgraphics || {},
          pain_points: persona.pain_points || [],
          fears: persona.fears || [],
          aspirations: persona.aspirations || [],
          buying_triggers: persona.buying_triggers || [],
          search_behavior: persona.search_behavior || {},
          content_consumption: persona.content_consumption || {},
          trusted_sources: persona.trusted_sources || {},
        })
        .select()
        .single();
      if (insErr) throw insErr;

      setProgress(100);
      toast({ title: "Persona built", description: "Saved to your audience library." });
      setPersonas((p) => [inserted as any, ...p]);
      setActiveId((inserted as any).id);
      setNiche(""); setOfferType(""); setNotes(""); setSourceUrl(""); setName(""); setLocationDetail("");
    } catch (e: any) {
      toast({ title: "Generation failed", description: e.message || "Try again", variant: "destructive" });
    } finally {
      clearInterval(timer);
      setGenerating(false);
      setTimeout(() => setProgress(0), 600);
    }
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from("audience_personas").delete().eq("id", id);
    if (error) { toast({ title: "Delete failed", description: error.message, variant: "destructive" }); return; }
    setPersonas((p) => p.filter((x) => x.id !== id));
    if (activeId === id) setActiveId(personas.find((x) => x.id !== id)?.id || null);
    toast({ title: "Deleted" });
  };

  const exportJSON = (p: Persona) => {
    const blob = new Blob([JSON.stringify(p, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement("a"), { href: url, download: `persona_${p.name.replace(/\W+/g, "_")}.json` }).click();
    URL.revokeObjectURL(url);
  };

  const active = personas.find((p) => p.id === activeId);

  return (
    <div className="space-y-6">
      {/* Builder — Block Query Terminal */}
      <PersonaQueryTerminal
        name={name}
        niche={niche}
        offerType={offerType}
        notes={notes}
        sourceUrl={sourceUrl}
        locationScope={locationScope}
        locationDetail={locationDetail}
        setName={setName}
        setNiche={setNiche}
        setOfferType={setOfferType}
        setNotes={setNotes}
        setSourceUrl={setSourceUrl}
        setLocationScope={setLocationScope}
        setLocationDetail={setLocationDetail}
        onGenerate={generate}
        generating={generating}
        progress={progress}
        authed={authed}
      />

      {/* Library + viewer */}
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading personas…</p>
      ) : personas.length === 0 ? (
        <Card><CardContent className="p-6 text-center text-sm text-muted-foreground">
          No personas yet. Use the builder above to create your first ICP dossier.
        </CardContent></Card>
      ) : (
        <div className="grid md:grid-cols-[260px_1fr] gap-4">
          {/* Library */}
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Your Personas ({personas.length})</CardTitle></CardHeader>
            <CardContent className="p-2 space-y-1 max-h-[600px] overflow-y-auto">
              {personas.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setActiveId(p.id)}
                  className={`w-full text-left p-2 rounded-md border text-xs transition ${activeId === p.id ? "bg-violet-500/15 border-violet-500/40" : "border-border hover:bg-muted/30"}`}
                >
                  <p className="font-semibold text-foreground truncate">{p.name}</p>
                  <p className="text-muted-foreground truncate">{p.niche}</p>
                </button>
              ))}
            </CardContent>
          </Card>

          {/* Viewer */}
          {active && (
            <Card>
              <CardHeader className="pb-3 flex-row items-start justify-between gap-3">
                <div>
                  <CardTitle className="text-base">{active.name}</CardTitle>
                  {active.ai_summary && <p className="text-xs text-muted-foreground mt-1 max-w-2xl">{active.ai_summary}</p>}
                  <div className="flex flex-wrap gap-1 mt-2">
                    {active.niche && <Pill tone="info">{active.niche}</Pill>}
                    {active.offer_type && <Pill tone="success">{active.offer_type}</Pill>}
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" onClick={() => exportJSON(active)} className="gap-1"><Download className="w-3 h-3" /></Button>
                  <Button size="sm" variant="ghost" onClick={() => remove(active.id)} className="gap-1 text-rose-400 hover:text-rose-300"><Trash2 className="w-3 h-3" /></Button>
                </div>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="demographics" className="space-y-3">
                  <TabsList className="flex-wrap h-auto gap-1">
                    <TabsTrigger value="demographics" className="text-xs"><Users className="w-3 h-3 mr-1" /> Demo</TabsTrigger>
                    <TabsTrigger value="psycho" className="text-xs"><Brain className="w-3 h-3 mr-1" /> Psycho</TabsTrigger>
                    <TabsTrigger value="social" className="text-xs"><Share2 className="w-3 h-3 mr-1" /> Social</TabsTrigger>
                    <TabsTrigger value="pains" className="text-xs"><AlertTriangle className="w-3 h-3 mr-1" /> Pains</TabsTrigger>
                    <TabsTrigger value="fears" className="text-xs"><ShieldAlert className="w-3 h-3 mr-1" /> Fears</TabsTrigger>
                    <TabsTrigger value="aspire" className="text-xs"><Sparkles className="w-3 h-3 mr-1" /> Aspire</TabsTrigger>
                    <TabsTrigger value="triggers" className="text-xs"><Zap className="w-3 h-3 mr-1" /> Triggers</TabsTrigger>
                    <TabsTrigger value="search" className="text-xs"><Search className="w-3 h-3 mr-1" /> Search</TabsTrigger>
                    <TabsTrigger value="content" className="text-xs"><PlayCircle className="w-3 h-3 mr-1" /> Content</TabsTrigger>
                    <TabsTrigger value="trust" className="text-xs"><Award className="w-3 h-3 mr-1" /> Trust</TabsTrigger>
                  </TabsList>

                  <TabsContent value="demographics">
                    <KVGrid data={obj(active.demographics)} />
                  </TabsContent>

                  <TabsContent value="psycho" className="space-y-3">
                    {(() => { const p = obj(active.psychographics); return (
                      <>
                        <ListBlock label="Values" items={p.values} tone="success" />
                        <ListBlock label="Beliefs" items={p.beliefs} tone="info" />
                        <ListBlock label="Personality Traits" items={p.personality_traits} />
                        {p.lifestyle && <KV label="Lifestyle" value={p.lifestyle} />}
                        {p.self_identity && <KV label="Self-Identity" value={p.self_identity} />}
                      </>
                    ); })()}
                  </TabsContent>

                  <TabsContent value="social" className="space-y-3">
                    {(() => { const s = obj(active.socialgraphics); return (
                      <>
                        <ListBlock label="Active Platforms" items={s.platforms_active} tone="info" />
                        <ListBlock label="Communities" items={s.communities} tone="success" />
                        <ListBlock label="Influencers Followed" items={s.influencers_followed} />
                        {s.engagement_style && <KV label="Engagement Style" value={s.engagement_style} />}
                      </>
                    ); })()}
                  </TabsContent>

                  <TabsContent value="pains" className="space-y-2">
                    {list(active.pain_points).length === 0 ? <Empty /> : list(active.pain_points).map((p: any, i) => (
                      <div key={i} className="p-3 rounded-md border border-border bg-muted/20">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <p className="text-sm font-medium text-foreground">{p.pain}</p>
                          <Pill tone={p.severity === "critical" || p.severity === "high" ? "danger" : "warn"}>{p.severity}</Pill>
                        </div>
                        {p.quote && <p className="text-xs italic text-muted-foreground">"{p.quote}"</p>}
                      </div>
                    ))}
                  </TabsContent>

                  <TabsContent value="fears" className="space-y-2">
                    {list(active.fears).length === 0 ? <Empty /> : list(active.fears).map((f: any, i) => (
                      <div key={i} className="p-3 rounded-md border border-rose-500/20 bg-rose-500/5">
                        <p className="text-sm font-medium text-foreground">{f.fear}</p>
                        {f.root_cause && <p className="text-xs text-muted-foreground mt-1">Root: {f.root_cause}</p>}
                      </div>
                    ))}
                  </TabsContent>

                  <TabsContent value="aspire" className="space-y-2">
                    {list(active.aspirations).length === 0 ? <Empty /> : list(active.aspirations).map((a: any, i) => (
                      <div key={i} className="p-3 rounded-md border border-emerald-500/20 bg-emerald-500/5">
                        <p className="text-sm font-medium text-foreground">{a.aspiration}</p>
                        {a.why_it_matters && <p className="text-xs text-muted-foreground mt-1">Why: {a.why_it_matters}</p>}
                      </div>
                    ))}
                  </TabsContent>

                  <TabsContent value="triggers" className="space-y-2">
                    {list(active.buying_triggers).length === 0 ? <Empty /> : list(active.buying_triggers).map((t: any, i) => (
                      <div key={i} className="p-3 rounded-md border border-amber-500/20 bg-amber-500/5">
                        <p className="text-sm font-medium text-foreground">{t.trigger}</p>
                        {t.context && <p className="text-xs text-muted-foreground mt-1"><span className="text-amber-400">When:</span> {t.context}</p>}
                        {t.best_offer_response && <p className="text-xs text-muted-foreground mt-1"><span className="text-emerald-400">Respond with:</span> {t.best_offer_response}</p>}
                      </div>
                    ))}
                  </TabsContent>

                  <TabsContent value="search" className="space-y-3">
                    {(() => { const s = obj(active.search_behavior); return (
                      <>
                        <ListBlock label="Top Search Queries" items={s.top_queries} tone="info" />
                        <ListBlock label="YouTube Searches" items={s.youtube_searches} tone="danger" />
                        <ListBlock label="Question Formats" items={s.question_formats} />
                        {s.intent_breakdown && <KV label="Intent Breakdown" value={s.intent_breakdown} />}
                      </>
                    ); })()}
                  </TabsContent>

                  <TabsContent value="content" className="space-y-3">
                    {(() => { const c = obj(active.content_consumption); return (
                      <>
                        <ListBlock label="YouTube Channels" items={c.youtube_channels} tone="danger" />
                        <ListBlock label="Podcasts" items={c.podcasts} tone="info" />
                        <ListBlock label="Newsletters" items={c.newsletters} tone="success" />
                        <ListBlock label="Books" items={c.books} />
                        <ListBlock label="Preferred Formats" items={c.content_formats_preferred} />
                        {c.consumption_times && <KV label="When They Consume" value={c.consumption_times} />}
                      </>
                    ); })()}
                  </TabsContent>

                  <TabsContent value="trust" className="space-y-3">
                    {(() => { const t = obj(active.trusted_sources); return (
                      <>
                        <ListBlock label="Media Outlets" items={t.media_outlets} tone="info" />
                        <ListBlock label="Authority Figures" items={t.authority_figures} tone="success" />
                        <ListBlock label="Certifications & Orgs" items={t.certifications_orgs} />
                        <ListBlock label="Review Sites" items={t.review_sites} />
                        <ListBlock label="Trust Signals That Convert" items={t.trust_signals_that_convert} tone="warn" />
                      </>
                    ); })()}
                  </TabsContent>
                </Tabs>

                <div className="mt-6 pt-4 border-t border-border">
                  <p className="text-xs font-semibold text-foreground mb-1.5">Sources & Methodology</p>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    This dossier is synthesized by Google Gemini 2.5 Pro using your niche, offer type, geographic scope, and notes as input.
                    The model draws on its pretraining corpus (public web pages, forums, podcasts, books, news, social platforms, and review sites indexed through its training cutoff)
                    to surface representative platforms, communities, influencers, search queries, and trust signals.
                    {active.source_url && <> When a competitor or reference URL is supplied, that page is fetched live via Firecrawl and injected as additional grounding context.</>}
                    {" "}Outputs are pattern-based estimates, not measured analytics. Validate critical claims (specific subreddits, group sizes, influencer reach, pricing) against
                    primary sources such as Meta Ad Library, Google Trends, SparkToro, Reddit search, YouTube analytics, Apple/Spotify podcast charts, and direct customer interviews before committing budget.
                  </p>
                  <p className="text-[10px] text-muted-foreground/70 mt-2">
                    Generated {new Date(active.updated_at).toLocaleString()} • Model: google/gemini-2.5-pro • Scope: {active.niche || "n/a"}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};

const KV = ({ label, value }: { label: string; value: string }) => (
  <div className="text-sm"><span className="font-semibold text-foreground">{label}:</span> <span className="text-muted-foreground">{value}</span></div>
);

const KVGrid = ({ data }: { data: Record<string, any> }) => {
  const entries = Object.entries(data).filter(([, v]) => v);
  if (entries.length === 0) return <Empty />;
  return (
    <div className="grid sm:grid-cols-2 gap-2">
      {entries.map(([k, v]) => (
        <div key={k} className="p-2 rounded-md border border-border bg-muted/20">
          <p className="text-xs text-muted-foreground capitalize">{k.replace(/_/g, " ")}</p>
          <p className="text-sm text-foreground">{String(v)}</p>
        </div>
      ))}
    </div>
  );
};

const ListBlock = ({ label, items, tone }: { label: string; items?: any[]; tone?: "default" | "danger" | "warn" | "success" | "info" }) => {
  const arr = list(items);
  if (arr.length === 0) return null;
  return (
    <div>
      <p className="text-xs font-semibold text-foreground mb-1.5">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {arr.map((x, i) => <Pill key={i} tone={tone}>{typeof x === "string" ? x : JSON.stringify(x)}</Pill>)}
      </div>
    </div>
  );
};

/* -------------------- Persona Query Terminal -------------------- */

type PersonaTerminalProps = {
  name: string; niche: string; offerType: string; notes: string; sourceUrl: string;
  locationScope: "national" | "international" | "states" | "cities";
  locationDetail: string;
  setName: (v: string) => void; setNiche: (v: string) => void; setOfferType: (v: string) => void;
  setNotes: (v: string) => void; setSourceUrl: (v: string) => void;
  setLocationScope: (v: "national" | "international" | "states" | "cities") => void;
  setLocationDetail: (v: string) => void;
  onGenerate: () => void;
  generating: boolean; progress: number; authed: boolean | null;
};

const PERSONA_BLOCKS: QueryBlock[] = [
  { key: "name", label: "Persona Name", icon: Tag, pillar: "neutral", placeholder: "e.g. Executive Coach $200K" },
  { key: "niche", label: "Niche / Audience", icon: Target, pillar: "faith", placeholder: "Who you serve (required)" },
  { key: "offer", label: "Offer Type", icon: Briefcase, pillar: "coaching", options: [
    { value: "1:1 coaching" }, { value: "Group program" }, { value: "Course" },
    { value: "Mastermind" }, { value: "Retainer" }, { value: "Productized service" },
    { value: "Book + speaking" }, { value: "Membership" },
  ]},
  { key: "location", label: "Location Scope", icon: MapPin, pillar: "compliance", options: [
    { value: "national", label: "National (US)" },
    { value: "international", label: "International" },
    { value: "states", label: "US States" },
    { value: "cities", label: "Cities / Metros" },
  ]},
  { key: "geo", label: "Geo Detail", icon: Globe, pillar: "compliance", placeholder: "e.g. California, Atlanta, UK" },
  { key: "notes", label: "Notes / Promise", icon: FileText, pillar: "neutral", placeholder: "Price point, transformation promise" },
  { key: "source", label: "Competitor URL", icon: Link2, pillar: "neutral", placeholder: "https://…" },
];

const PERSONA_TEMPLATES: QueryTemplate[] = [
  { label: "Executive Coach", values: {
    name: "Executive Coach ICP", niche: "Executive & life coaches scaling past $100K/yr",
    offer: "Group program", location: "national",
    notes: "ICF-trained or self-taught coaches running solo practices.",
  }},
  { label: "DODD Agency Owner", values: {
    name: "DODD Agency Owner", niche: "Ohio DODD agency owners managing direct-care staff",
    offer: "Retainer", location: "states", geo: "Ohio",
    notes: "Burned out by compliance audits, needs a system.",
  }},
  { label: "Faith Leader / Pastor", values: {
    name: "Faith Leader Pastor", niche: "Black church pastors and youth ministry leaders engaging Greek-letter members",
    offer: "Course", location: "national",
    notes: "Bridges faith and Greek life; needs theology-grounded content.",
  }},
  { label: "Independent Consultant", values: {
    name: "B2B Consultant", niche: "Independent B2B consultants ($150K-$500K rev)",
    offer: "Productized service", location: "national",
    notes: "Wants to systemize delivery and add leverage.",
  }},
];

function PersonaQueryTerminal(props: PersonaTerminalProps) {
  const values: QueryValueMap = {
    ...(props.name && { name: props.name }),
    ...(props.niche && { niche: props.niche }),
    ...(props.offerType && { offer: props.offerType }),
    ...(props.locationScope && { location: props.locationScope }),
    ...(props.locationDetail && { geo: props.locationDetail }),
    ...(props.notes && { notes: props.notes }),
    ...(props.sourceUrl && { source: props.sourceUrl }),
  };

  const handleChange = (next: QueryValueMap) => {
    props.setName(next.name ?? "");
    props.setNiche(next.niche ?? "");
    props.setOfferType(next.offer ?? "");
    props.setNotes(next.notes ?? "");
    props.setSourceUrl(next.source ?? "");
    props.setLocationDetail(next.geo ?? "");
    const loc = (next.location as PersonaTerminalProps["locationScope"]) || "national";
    props.setLocationScope(loc);
  };

  return (
    <div className="space-y-3">
      <QueryTerminal
        title="PERSONA QUERY TERMINAL"
        subtitle="Build a 10-block ICP dossier in under 60 seconds"
        blocks={PERSONA_BLOCKS}
        templates={PERSONA_TEMPLATES}
        value={values}
        onChange={handleChange}
        framePillar="faith"
        searchLabel={props.generating ? "Building dossier…" : "Generate Persona"}
        loading={props.generating || props.authed === false}
        onSearch={() => props.onGenerate()}
      />
      {props.generating && (
        <div className="flex items-center gap-2 px-1">
          <Progress value={props.progress} className="h-2 flex-1" />
          <span className="text-xs text-muted-foreground tabular-nums w-10 text-right">{Math.round(props.progress)}%</span>
        </div>
      )}
      {props.authed === false && (
        <p className="text-xs text-amber-400 px-1">Sign in to save personas to your library.</p>
      )}
    </div>
  );
}

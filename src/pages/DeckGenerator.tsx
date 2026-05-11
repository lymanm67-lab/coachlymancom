import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { BackToERPButton } from "@/components/bopa/BackToERPButton";
import { Presentation, Loader2, Sparkles, ChevronLeft, ChevronRight } from "lucide-react";

interface Slide { type: string; headline: string; subhead?: string; bullets?: string[]; note?: string; }
interface DeckData { title: string; subtitle?: string; slides: Slide[]; }
interface DeckRow { id: string; title: string; outline_input: string | null; deck_json: DeckData | null; created_at: string; }

const DeckGenerator = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const { toast } = useToast();
  const [outline, setOutline] = useState("");
  const [audience, setAudience] = useState("");
  const [goal, setGoal] = useState("");
  const [busy, setBusy] = useState(false);
  const [decks, setDecks] = useState<DeckRow[]>([]);
  const [active, setActive] = useState<DeckRow | null>(null);
  const [slideIdx, setSlideIdx] = useState(0);

  const load = async () => {
    const { data } = await supabase.from("generated_decks").select("*").order("created_at", { ascending: false }).limit(25);
    setDecks((data || []) as unknown as DeckRow[]);
  };
  useEffect(() => { if (isAdmin) load(); }, [isAdmin]);

  const generate = async () => {
    if (outline.length < 30) {
      toast({ title: "Outline too short", description: "At least 30 characters.", variant: "destructive" });
      return;
    }
    if (!confirm("Generate deck? This uses 1 AI call (counts toward daily quota of 100).")) return;
    setBusy(true);
    try {
      const { data, error } = await supabase.functions.invoke("deck-generate", {
        body: { outline, audience, goal },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const deckData = data as DeckData;
      const { data: row, error: insErr } = await supabase.from("generated_decks").insert({
        user_id: user.id,
        title: deckData.title,
        outline_input: outline,
        audience: audience || null,
        goal: goal || null,
        deck_json: deckData as any,
      }).select().single();
      if (insErr) throw insErr;
      setActive(row as unknown as DeckRow);
      setSlideIdx(0);
      toast({ title: "Deck ready", description: `${(data as DeckData).slides.length} slides generated.` });
      await load();
    } catch (e: any) {
      toast({ title: "Failed", description: e.message, variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  const exportPrint = () => window.print();

  if (checking) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin" /></div>;
  if (!isAdmin) return null;

  const slide = active?.deck_json?.slides[slideIdx];

  return (
    <div className="min-h-screen bg-background">
      <Helmet><title>Slide Deck Generator | Coach Lyman</title></Helmet>
      <BackToERPButton />
      <div className="container mx-auto px-4 py-10 max-w-6xl print:max-w-none print:p-0">
        <header className="mb-6 print:hidden">
          <div className="flex items-center gap-3 mb-1">
            <Presentation className="w-7 h-7 text-amber-400" />
            <h1 className="text-3xl font-bold">Slide Deck Generator</h1>
          </div>
          <p className="text-muted-foreground">Outline → conversion-optimized deck in 90 seconds (NotebookLM + Codia AI workflow).</p>
        </header>

        <div className="grid lg:grid-cols-2 gap-6 print:hidden">
          <Card>
            <CardHeader><CardTitle className="text-lg">New Deck</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div><Label>Outline *</Label><Textarea rows={8} value={outline} onChange={e => setOutline(e.target.value)} placeholder="Paste your outline. Bullet points work great." /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Audience</Label><Input value={audience} onChange={e => setAudience(e.target.value)} placeholder="Coaches" /></div>
                <div><Label>Goal</Label><Input value={goal} onChange={e => setGoal(e.target.value)} placeholder="Book calls" /></div>
              </div>
              <Button onClick={generate} disabled={busy} className="w-full bg-amber-500 hover:bg-amber-600 text-black">
                {busy ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating...</> : <><Sparkles className="w-4 h-4 mr-2" /> Generate Deck</>}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-lg">Recent Decks</CardTitle></CardHeader>
            <CardContent className="space-y-2 max-h-[420px] overflow-y-auto">
              {decks.length === 0 && <p className="text-sm text-muted-foreground">None yet.</p>}
              {decks.map(d => (
                <button key={d.id} onClick={() => { setActive(d); setSlideIdx(0); }} className={`w-full text-left p-3 rounded-lg border transition ${active?.id === d.id ? "border-amber-400 bg-amber-500/5" : "border-border hover:bg-muted"}`}>
                  <p className="font-medium text-sm">{d.title}</p>
                  <p className="text-xs text-muted-foreground">{new Date(d.created_at).toLocaleString()}</p>
                </button>
              ))}
            </CardContent>
          </Card>
        </div>

        {active?.deck_json && slide && (
          <div className="mt-8">
            <div className="flex items-center justify-between mb-3 print:hidden">
              <p className="text-sm text-muted-foreground">Slide {slideIdx + 1} of {active.deck_json.slides.length}</p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setSlideIdx(i => Math.max(0, i - 1))} disabled={slideIdx === 0}><ChevronLeft className="w-4 h-4" /></Button>
                <Button size="sm" variant="outline" onClick={() => setSlideIdx(i => Math.min(active.deck_json!.slides.length - 1, i + 1))} disabled={slideIdx === active.deck_json.slides.length - 1}><ChevronRight className="w-4 h-4" /></Button>
                <Button size="sm" variant="outline" onClick={exportPrint}>Print / PDF</Button>
              </div>
            </div>

            <div className="aspect-[16/9] bg-gradient-to-br from-slate-900 to-slate-800 border border-amber-500/20 rounded-2xl p-12 flex flex-col justify-center text-white shadow-2xl">
              <span className="text-xs uppercase tracking-widest text-amber-400 mb-4">{slide.type}</span>
              <h2 className="text-5xl font-bold leading-tight">{slide.headline}</h2>
              {slide.subhead && <p className="text-2xl text-slate-300 mt-4">{slide.subhead}</p>}
              {slide.bullets && (
                <ul className="mt-6 space-y-3">
                  {slide.bullets.map((b, i) => <li key={i} className="text-xl flex gap-3"><span className="text-amber-400">▸</span>{b}</li>)}
                </ul>
              )}
            </div>
            {slide.note && <p className="mt-3 text-sm text-muted-foreground italic print:hidden"><strong>Speaker note:</strong> {slide.note}</p>}
          </div>
        )}
      </div>
    </div>
  );
};

export default DeckGenerator;

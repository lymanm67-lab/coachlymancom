import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Sparkles } from "lucide-react";
import { THEMES } from "@/lib/slides/themes";
import { blankSlide } from "@/lib/slides/schema";
import { streamGenerate, generateSlideImage } from "@/lib/slides/api";
import { useToast } from "@/hooks/use-toast";

type Step = "form" | "confirm" | "running";

export function CreateDeckDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const nav = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState<Step>("form");
  const [source, setSource] = useState("");
  const [audience, setAudience] = useState("");
  const [goal, setGoal] = useState("");
  const [tone, setTone] = useState("professional");
  const [count, setCount] = useState(10);
  const [theme, setTheme] = useState("focusos");
  const [images, setImages] = useState(true);
  const [progress, setProgress] = useState({ pct: 0, label: "" });
  const [error, setError] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);

  const createBlank = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data, error } = await supabase.from("generated_decks").insert({ user_id: user.id, title: "Untitled deck", theme, slides: [blankSlide("title"), blankSlide("bullets")] as any }).select("id").single();
    if (error) { toast({ title: "Could not create deck", description: error.message, variant: "destructive" }); return; }
    onOpenChange(false);
    nav(`/admin/slides/${data.id}`);
  };

  const run = async () => {
    setStep("running"); setError(null);
    const ctrl = new AbortController(); abort.current = ctrl;
    const expected = count * 450;
    try {
      setProgress({ pct: 3, label: "Writing your slides..." });
      const deck = await streamGenerate({ source, audience, goal, tone, slideCount: count, images }, ctrl.signal, (chars) =>
        setProgress({ pct: Math.min(85, 5 + (chars / expected) * 80), label: "Writing your slides..." }));
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Please sign in again.");
      setProgress({ pct: 88, label: "Saving deck..." });
      const { data: row, error: e } = await supabase.from("generated_decks").insert({
        user_id: user.id, title: deck.title, theme, slides: deck.slides as any, outline_input: source, audience: audience || null, goal: goal || null,
        settings: { tone, slideCount: count, images, missingFacts: deck.missingFacts } as any,
      }).select("id").single();
      if (e) throw e;
      if (images) {
        const imgSlides = deck.slides.filter((s) => (s as any).image && (s as any).image.alt).slice(0, 5);
        let slides = deck.slides; let failed = 0;
        for (let i = 0; i < imgSlides.length; i++) {
          if (ctrl.signal.aborted) break;
          setProgress({ pct: 90 + (i / imgSlides.length) * 9, label: `Creating photo ${i + 1} of ${imgSlides.length}...` });
          const s = imgSlides[i] as any;
          try {
            const r = await generateSlideImage(row.id, `${s.image.alt || s.title}. ${s.title}`, ctrl.signal);
            slides = slides.map((x) => (x.id === s.id ? ({ ...x, image: { ...(x as any).image, path: r.path } } as any) : x));
          } catch { failed++; }
        }
        await supabase.from("generated_decks").update({ slides: slides as any, revision: 2 }).eq("id", row.id);
        if (failed) toast({ title: `${failed} photo(s) could not be created`, description: "You can regenerate them in the editor." });
      }
      if (deck.missingFacts.length) toast({ title: "Some facts need your input", description: deck.missingFacts.slice(0, 3).join("; ") });
      onOpenChange(false); setStep("form");
      nav(`/admin/slides/${row.id}`);
    } catch (err: any) {
      if (ctrl.signal.aborted) { setStep("form"); return; }
      setError(err.message || "Generation failed"); setStep("confirm");
    }
  };

  const imgCost = images ? " plus 1 per photo (up to 5)" : "";

  return (
    <Dialog open={open} onOpenChange={(o) => { if (step !== "running") onOpenChange(o); }}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create with AI</DialogTitle>
          <DialogDescription>Paste a topic, notes, an outline or survey results. Your material is used as content only.</DialogDescription>
        </DialogHeader>

        {step === "form" && (
          <div className="space-y-4">
            <div><Label htmlFor="src">Topic or source material</Label><Textarea id="src" rows={7} value={source} onChange={(e) => setSource(e.target.value)} placeholder="Example: Leadership survey results from 6 managers..." /></div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div><Label htmlFor="aud">Audience</Label><Input id="aud" value={audience} onChange={(e) => setAudience(e.target.value)} placeholder="Museum leadership team" /></div>
              <div><Label htmlFor="goal">Goal</Label><Input id="goal" value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="Agree on 90 day actions" /></div>
              <div><Label>Tone</Label>
                <Select value={tone} onValueChange={setTone}><SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{["professional", "inspiring", "friendly", "formal", "bold"].map((t) => <SelectItem key={t} value={t}>{t[0].toUpperCase() + t.slice(1)}</SelectItem>)}</SelectContent></Select></div>
              <div><Label>Theme</Label>
                <Select value={theme} onValueChange={setTheme}><SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{THEMES.map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent></Select></div>
              <div><Label htmlFor="cnt">Slides (5 to 20)</Label><Input id="cnt" type="number" min={5} max={20} value={count} onChange={(e) => setCount(Math.max(5, Math.min(20, Number(e.target.value) || 5)))} /></div>
              <div className="flex items-center gap-3 pt-6"><Switch id="img" checked={images} onCheckedChange={setImages} /><Label htmlFor="img">AI photos</Label></div>
            </div>
            <DialogFooter className="gap-2 sm:justify-between">
              <Button variant="ghost" onClick={createBlank}>Start blank instead</Button>
              <Button disabled={source.trim().length < 20} onClick={() => setStep("confirm")}><Sparkles className="w-4 h-4 mr-2" />Review</Button>
            </DialogFooter>
          </div>
        )}

        {step === "confirm" && (
          <div className="space-y-3 text-sm">
            {error && <div role="alert" className="rounded-md border border-destructive/50 bg-destructive/10 p-3 text-destructive">{error} Your inputs are kept, so you can try again.</div>}
            <ul className="space-y-1">
              <li><b>Slides:</b> {count}</li>
              <li><b>Theme:</b> {THEMES.find((t) => t.id === theme)?.name}</li>
              <li><b>Tone:</b> {tone}</li>
              <li><b>Audience:</b> {audience || "General business"}</li>
              <li><b>Goal:</b> {goal || "Inform and persuade"}</li>
              <li><b>AI photos:</b> {images ? "On" : "Off"}</li>
              <li><b>Source:</b> {source.length.toLocaleString()} characters</li>
            </ul>
            <p className="text-muted-foreground">Uses 1 AI request{imgCost} from your daily limit of 100. Identical requests within 24 hours are free. Failed or cancelled requests do not count.</p>
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => setStep("form")}>Back</Button>
              <Button onClick={run}><Sparkles className="w-4 h-4 mr-2" />{error ? "Try again" : "Generate deck"}</Button>
            </DialogFooter>
          </div>
        )}

        {step === "running" && (
          <div className="space-y-4 py-4" aria-live="polite">
            <div className="flex items-center gap-2 text-sm"><Loader2 className="w-4 h-4 animate-spin" />{progress.label}</div>
            <Progress value={progress.pct} />
            <DialogFooter><Button variant="outline" onClick={() => abort.current?.abort()}>Cancel</Button></DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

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
import { Headphones, Sparkles, TrendingUp, Loader2 } from "lucide-react";

interface Review {
  id: string;
  closer_name: string | null;
  call_date: string | null;
  overall_score: number | null;
  feedback: string | null;
  next_drill: string | null;
  close_outcome: string | null;
  rubric_scores: Record<string, number> | null;
  created_at: string;
}

const RUBRIC_LABELS: Record<string, string> = {
  rapport: "Rapport",
  discovery: "Discovery",
  objection_handling: "Objection Handling",
  close_strength: "Close Strength",
  talk_ratio: "Talk Ratio",
};

const SalesCoach = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const { toast } = useToast();
  const [closerName, setCloserName] = useState("");
  const [callDate, setCallDate] = useState(new Date().toISOString().slice(0, 10));
  const [outcomeHint, setOutcomeHint] = useState("");
  const [transcript, setTranscript] = useState("");
  const [busy, setBusy] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selected, setSelected] = useState<Review | null>(null);

  const loadReviews = async () => {
    const { data, error } = await supabase
      .from("sales_call_reviews")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) {
      console.error(error);
      return;
    }
    setReviews((data || []) as unknown as Review[]);
  };

  useEffect(() => {
    if (isAdmin) loadReviews();
  }, [isAdmin]);

  const analyze = async () => {
    if (transcript.trim().length < 50) {
      toast({ title: "Transcript too short", description: "Paste at least a few sentences of the call.", variant: "destructive" });
      return;
    }
    setBusy(true);
    try {
      const { data, error } = await supabase.functions.invoke("sales-coach-analyze", {
        body: { transcript, closer_name: closerName || null, call_outcome_hint: outcomeHint || null },
      });
      if (error) throw error;
      if ((data as { error?: string })?.error) throw new Error((data as { error: string }).error);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not signed in");

      const { data: row, error: insErr } = await supabase
        .from("sales_call_reviews")
        .insert({
          user_id: user.id,
          closer_name: closerName || null,
          call_date: callDate || null,
          transcript,
          rubric_scores: data.rubric_scores,
          overall_score: data.overall_score,
          feedback: data.feedback,
          next_drill: data.next_drill,
          close_outcome: data.close_outcome,
        })
        .select()
        .single();
      if (insErr) throw insErr;

      toast({ title: "Call analyzed", description: `Overall score: ${data.overall_score}/10` });
      setTranscript("");
      setOutcomeHint("");
      setSelected(row as unknown as Review);
      loadReviews();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Analysis failed";
      toast({ title: "Failed", description: msg, variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  const trend = (() => {
    const last = [...reviews].reverse().filter((r) => r.overall_score != null);
    if (last.length < 2) return null;
    const first = last[0].overall_score!;
    const recent = last[last.length - 1].overall_score!;
    return recent - first;
  })();

  if (checking || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-section">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>AI Sales Coach | Coach Lyman</title>
        <meta name="description" content="Score sales call transcripts with the COD rubric. Get rapport, discovery, objection-handling, and close-strength feedback in seconds." />
      </Helmet>
      <div className="min-h-screen bg-dark-section text-foreground p-6 md:p-10">
        <div className="max-w-7xl mx-auto space-y-6">
          <header>
            <div className="flex items-center gap-2 text-amber-400 text-sm font-semibold mb-1">
              <Headphones className="w-4 h-4" /> AI Sales Coach
            </div>
            <h1 className="text-3xl md:text-4xl font-heading font-bold">Score Every Sales Call</h1>
            <p className="text-muted-foreground text-sm mt-1 max-w-2xl">
              Paste a call transcript. Get a COD-style rubric breakdown, direct feedback, and a concrete drill for the next call. Track close-rate trends over time.
            </p>
          </header>

          <div className="grid md:grid-cols-3 gap-4">
            <Card className="bg-card/40 border-border/40">
              <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Total Reviews</CardTitle></CardHeader>
              <CardContent className="text-3xl font-bold">{reviews.length}</CardContent>
            </Card>
            <Card className="bg-card/40 border-border/40">
              <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Average Score</CardTitle></CardHeader>
              <CardContent className="text-3xl font-bold">
                {reviews.length > 0
                  ? (reviews.reduce((s, r) => s + (r.overall_score || 0), 0) / reviews.filter((r) => r.overall_score != null).length || 0).toFixed(1)
                  : "0.0"}
                <span className="text-base text-muted-foreground">/10</span>
              </CardContent>
            </Card>
            <Card className="bg-card/40 border-border/40">
              <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground flex items-center gap-1"><TrendingUp className="w-4 h-4" /> Trend</CardTitle></CardHeader>
              <CardContent className="text-3xl font-bold">
                {trend == null ? "—" : trend >= 0 ? `+${trend.toFixed(1)}` : trend.toFixed(1)}
              </CardContent>
            </Card>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-card/40 border-border/40">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Sparkles className="w-5 h-5 text-amber-400" /> Analyze Call</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="closer">Closer Name</Label>
                    <Input id="closer" value={closerName} onChange={(e) => setCloserName(e.target.value)} placeholder="e.g. Lyman" />
                  </div>
                  <div>
                    <Label htmlFor="date">Call Date</Label>
                    <Input id="date" type="date" value={callDate} onChange={(e) => setCallDate(e.target.value)} />
                  </div>
                </div>
                <div>
                  <Label htmlFor="outcome">Outcome (optional)</Label>
                  <Input id="outcome" value={outcomeHint} onChange={(e) => setOutcomeHint(e.target.value)} placeholder="closed_won / closed_lost / follow_up" />
                </div>
                <div>
                  <Label htmlFor="transcript">Transcript</Label>
                  <Textarea
                    id="transcript"
                    value={transcript}
                    onChange={(e) => setTranscript(e.target.value)}
                    placeholder="Paste the full call transcript here..."
                    rows={12}
                    className="font-mono text-xs"
                  />
                  <p className="text-xs text-muted-foreground mt-1">{transcript.length.toLocaleString()} chars (min 50, max ~60k)</p>
                </div>
                <Button onClick={analyze} disabled={busy} className="w-full bg-amber-500 hover:bg-amber-600 text-black font-semibold">
                  {busy ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Scoring...</> : "Score This Call"}
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-card/40 border-border/40">
              <CardHeader><CardTitle>Recent Reviews</CardTitle></CardHeader>
              <CardContent className="space-y-2 max-h-[640px] overflow-y-auto">
                {reviews.length === 0 && <p className="text-sm text-muted-foreground">No reviews yet. Paste your first transcript to start.</p>}
                {reviews.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setSelected(r)}
                    className={`w-full text-left p-3 rounded-lg border transition ${selected?.id === r.id ? "border-amber-400 bg-amber-400/5" : "border-border/40 bg-card/60 hover:border-border"}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-medium text-sm">{r.closer_name || "Unknown closer"}</div>
                      <div className="text-amber-400 font-bold">{r.overall_score?.toFixed(1) ?? "—"}/10</div>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {r.call_date || new Date(r.created_at).toLocaleDateString()} · {r.close_outcome || "unknown"}
                    </div>
                  </button>
                ))}
              </CardContent>
            </Card>
          </div>

          {selected && (
            <Card className="bg-card/40 border-amber-400/30">
              <CardHeader>
                <CardTitle>{selected.closer_name || "Unknown"} · {selected.call_date || new Date(selected.created_at).toLocaleDateString()}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {selected.rubric_scores &&
                    Object.entries(selected.rubric_scores).map(([k, v]) => (
                      <div key={k} className="bg-card/60 border border-border/40 rounded-lg p-3">
                        <div className="text-xs text-muted-foreground">{RUBRIC_LABELS[k] || k}</div>
                        <div className="text-2xl font-bold text-amber-400">{Number(v).toFixed(1)}</div>
                      </div>
                    ))}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-amber-400 mb-1">Feedback</h3>
                  <p className="whitespace-pre-wrap text-sm">{selected.feedback}</p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-amber-400 mb-1">Next Drill</h3>
                  <p className="text-sm">{selected.next_drill}</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
        <BackToERPButton />
      </div>
    </>
  );
};

export default SalesCoach;

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Loader2, Sparkles, AlertCircle, TrendingUp, Send, History } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";

type Critique = {
  hook_score: number;
  retention_risk_seconds: number;
  caption_critique: string;
  cta_strength: "weak" | "okay" | "strong";
  top_3_fixes: string[];
  rewritten_hook: string;
  predicted_performance: "low" | "medium" | "high";
  why: string;
};

type Run = {
  id: string;
  platform: string;
  goal: string;
  result: Critique;
  created_at: string;
  cache_hit: boolean;
};

const PLATFORMS = ["instagram", "tiktok", "linkedin", "x", "facebook", "youtube_short"];
const GOALS = ["views", "saves", "comments", "conversions"];

const ViralCoach = () => {
  const navigate = useNavigate();
  const [platform, setPlatform] = useState("instagram");
  const [goal, setGoal] = useState("views");
  const [script, setScript] = useState("");
  const [thumbUrl, setThumbUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<Critique | null>(null);
  const [history, setHistory] = useState<Run[]>([]);

  const loadHistory = async () => {
    const { data } = await supabase
      .from("viral_coach_runs")
      .select("id,platform,goal,result,created_at,cache_hit")
      .order("created_at", { ascending: false })
      .limit(10);
    setHistory((data ?? []) as Run[]);
  };

  useEffect(() => { loadHistory(); }, []);

  const handleAnalyze = () => {
    if (!script.trim() && !thumbUrl.trim() && !videoUrl.trim()) {
      toast({ title: "Add a script, thumbnail, or video URL first.", variant: "destructive" });
      return;
    }
    setConfirming(true);
  };

  const runAnalysis = async () => {
    setConfirming(false);
    setRunning(true);
    setResult(null);
    try {
      const { data, error } = await supabase.functions.invoke("viral-coach", {
        body: {
          platform, goal,
          script_text: script.trim() || undefined,
          thumbnail_url: thumbUrl.trim() || undefined,
          video_url: videoUrl.trim() || undefined,
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setResult(data.result);
      if (data.cached) toast({ title: "Cached result (free)" });
      loadHistory();
    } catch (e) {
      toast({ title: "Coach failed", description: e instanceof Error ? e.message : "Unknown", variant: "destructive" });
    } finally {
      setRunning(false);
    }
  };

  const useRewrittenHook = () => {
    if (!result) return;
    sessionStorage.setItem("scheduler_prefill", JSON.stringify({ content: result.rewritten_hook, platform }));
    navigate("/admin/scheduler");
  };

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="p-5 space-y-4 lg:col-span-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" />
          <h3 className="font-heading font-bold">Viral AI Coach</h3>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <Label className="text-xs">Platform</Label>
            <div className="flex flex-wrap gap-1 mt-1">
              {PLATFORMS.map(p => (
                <Badge key={p} variant={platform === p ? "default" : "outline"} className="cursor-pointer capitalize" onClick={() => setPlatform(p)}>
                  {p.replace("_", " ")}
                </Badge>
              ))}
            </div>
          </div>
          <div>
            <Label className="text-xs">Goal</Label>
            <div className="flex flex-wrap gap-1 mt-1">
              {GOALS.map(g => (
                <Badge key={g} variant={goal === g ? "default" : "outline"} className="cursor-pointer capitalize" onClick={() => setGoal(g)}>
                  {g}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        <div>
          <Label className="text-xs">Script / Caption</Label>
          <Textarea rows={5} placeholder="Paste your draft script or caption..." value={script} onChange={e => setScript(e.target.value)} />
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <Label className="text-xs">Thumbnail URL (optional)</Label>
            <Input placeholder="https://..." value={thumbUrl} onChange={e => setThumbUrl(e.target.value)} />
          </div>
          <div>
            <Label className="text-xs">Video URL (optional)</Label>
            <Input placeholder="https://..." value={videoUrl} onChange={e => setVideoUrl(e.target.value)} />
          </div>
        </div>

        <Button onClick={handleAnalyze} disabled={running} className="w-full">
          {running ? <><Loader2 className="w-4 h-4 mr-1 animate-spin" /> Analyzing...</> : <><Sparkles className="w-4 h-4 mr-1" /> Get Critique</>}
        </Button>

        {result && <ResultCard result={result} onUseHook={useRewrittenHook} />}
      </Card>

      <Card className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-muted-foreground" />
          <h4 className="font-heading text-sm font-bold">Recent Critiques</h4>
        </div>
        {history.length === 0 ? (
          <p className="text-xs text-muted-foreground">No critiques yet.</p>
        ) : history.map(r => (
          <div key={r.id} className="border-l-2 border-primary/30 pl-2 py-1">
            <div className="flex items-center gap-1 flex-wrap">
              <Badge variant="outline" className="text-[10px]">{r.platform}</Badge>
              <Badge variant="secondary" className="text-[10px]">{r.goal}</Badge>
              {r.cache_hit && <Badge className="text-[10px] bg-muted">cached</Badge>}
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Hook {r.result?.hook_score}/10 · {r.result?.predicted_performance} predicted
            </p>
            <p className="text-[10px] text-muted-foreground">{new Date(r.created_at).toLocaleString()}</p>
          </div>
        ))}
      </Card>

      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent>
          <DialogHeader><DialogTitle>Run Viral Coach?</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">
            This uses 1 of your 20 daily AI credits. Identical inputs in the next 24 hours will be free (cached).
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirming(false)}>Cancel</Button>
            <Button onClick={runAnalysis}>Run</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const ResultCard = ({ result, onUseHook }: { result: Critique; onUseHook: () => void }) => {
  const perfColor = result.predicted_performance === "high" ? "text-green-500" : result.predicted_performance === "medium" ? "text-amber-500" : "text-red-500";
  return (
    <Card className="p-4 mt-3 bg-muted/20 space-y-3">
      <div className="grid grid-cols-3 gap-3 text-center">
        <Stat label="Hook Score" value={`${result.hook_score}/10`} />
        <Stat label="Drop-off Risk" value={`${result.retention_risk_seconds}s`} />
        <Stat label="Predicted" value={result.predicted_performance} className={`capitalize ${perfColor}`} />
      </div>
      <div>
        <Label className="text-xs uppercase text-muted-foreground">Why</Label>
        <p className="text-sm">{result.why}</p>
      </div>
      <div>
        <Label className="text-xs uppercase text-muted-foreground">Caption Critique</Label>
        <p className="text-sm whitespace-pre-wrap">{result.caption_critique}</p>
      </div>
      <div>
        <Label className="text-xs uppercase text-muted-foreground">CTA strength: <span className="capitalize text-foreground">{result.cta_strength}</span></Label>
      </div>
      <div>
        <Label className="text-xs uppercase text-muted-foreground flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Top 3 Fixes</Label>
        <ol className="text-sm list-decimal pl-5 space-y-1 mt-1">
          {result.top_3_fixes.map((f, i) => <li key={i}>{f}</li>)}
        </ol>
      </div>
      <div className="border-t pt-3">
        <Label className="text-xs uppercase text-muted-foreground flex items-center gap-1"><TrendingUp className="w-3 h-3" /> Rewritten Hook</Label>
        <p className="text-sm font-medium mt-1">{result.rewritten_hook}</p>
        <Button size="sm" className="mt-2" onClick={onUseHook}><Send className="w-3.5 h-3.5 mr-1" /> Use in Scheduler</Button>
      </div>
    </Card>
  );
};

const Stat = ({ label, value, className = "" }: { label: string; value: string | number; className?: string }) => (
  <div>
    <p className="text-[10px] uppercase text-muted-foreground">{label}</p>
    <p className={`text-xl font-bold font-heading ${className}`}>{value}</p>
  </div>
);

export default ViralCoach;

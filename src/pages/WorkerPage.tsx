import { useEffect, useState } from "react";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { useParams, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Copy, Check, Save, Loader2, AlertTriangle, BookOpen } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import { useIsMobile } from "@/hooks/use-mobile";
import ImageGenerator from "@/components/ImageGenerator";

interface WorkerDef {
  id: string;
  name: string;
  slug: string;
  description: string;
  template_json: any;
}

const WorkerPage = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const isMobile = useIsMobile();

  const [worker, setWorker] = useState<WorkerDef | null>(null);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [fetchingWorker, setFetchingWorker] = useState(true);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const fetchWorker = async () => {
      const { data } = await supabase.from("workers").select("*").eq("slug", slug).single();
      if (data) setWorker(data);
      setFetchingWorker(false);
    };
    fetchWorker();
  }, [slug]);

  const handleRun = async () => {
    if (!worker) return;
    setLoading(true);
    setResult(null);
    setSaved(false);

    try {
      // Create worker run
      const { data: session } = await supabase.auth.getSession();
      const userId = session?.session?.user?.id;

      let runId: string | undefined;
      if (userId) {
        const { data: run } = await supabase.from("worker_runs").insert({
          user_id: userId,
          worker_id: worker.id,
          trigger: "manual",
          inputs,
          status: "running",
        }).select("id").single();
        runId = run?.id;
      }

      // Route each worker to its real backend
      let response;
      if (worker.slug === "research-analyst") {
        response = await supabase.functions.invoke("research-analyst", { body: { inputs, run_id: runId } });
      } else if (worker.slug === "deep-thinker") {
        response = await supabase.functions.invoke("deep-thinker", { body: { inputs, run_id: runId } });
      } else if (worker.slug === "agentic-tasker") {
        const prompt = [inputs.objective, inputs.context].filter(Boolean).join("\n\nContext:\n");
        response = await supabase.functions.invoke("manus-task", {
          body: { action: "create", prompt, mode: inputs.mode || "fast" },
        });
      } else if (worker.slug === "funnel-architect") {
        response = await supabase.functions.invoke("funnel-architect", { body: { inputs, run_id: runId } });
      } else if (worker.slug === "brand-voice-editor") {
        response = await supabase.functions.invoke("brand-voice-editor", { body: { inputs, run_id: runId } });
      } else if (worker.slug === "seo-strategist") {
        response = await supabase.functions.invoke("seo-strategist", { body: { inputs, run_id: runId } });
      } else if (worker.slug === "data-insights") {
        response = await supabase.functions.invoke("data-insights", { body: { inputs, run_id: runId } });
      } else {
        response = await supabase.functions.invoke("ai-worker", {
          body: { worker_slug: worker.slug, inputs, run_id: runId },
        });
      }

      if (response.error) throw new Error(response.error.message);

      // Manus returns { ok, status, data: {...} } — surface the task info
      if (worker.slug === "agentic-tasker") {
        const d: any = response.data;
        setResult({
          status: d?.ok ? "Task launched" : "Failed to launch task",
          task_id: d?.data?.taskId || d?.data?.id || "(see Manus admin panel)",
          raw_response: typeof d?.data === "string" ? d.data : JSON.stringify(d?.data ?? {}, null, 2),
        });
      } else {
        setResult(response.data);
      }

      if (response.data?.safety_triggered) {
        toast({
          title: "Safety Notice",
          description: "Your wellbeing matters. Please reach out to a professional if you're in crisis.",
          variant: "destructive",
        });
      }
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const copyField = (key: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedField(key);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleSave = async () => {
    toast({ title: "Saved", description: "Output saved to your history." });
    setSaved(true);
  };

  if (checking || !isAdmin || fetchingWorker) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!worker) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Worker not found.</p>
      </div>
    );
  }

  const template = worker.template_json as any;

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{worker.name} | Clarity Suite</title>
      </Helmet>
      {isMobile && <Header />}

      <div className="max-w-3xl mx-auto px-4 py-8">
        <Button variant="ghost" onClick={() => navigate("/ai-workers")} className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Clarity Suite
        </Button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">{worker.name}</h1>
          <p className="text-muted-foreground">{worker.description}</p>
        </div>

        {/* Intake Form */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-lg">What do you need?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {renderIntakeFields(worker.slug, template, inputs, setInputs)}

            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={inputs.faith_mode === "true"}
                  onChange={(e) => setInputs({ ...inputs, faith_mode: e.target.checked ? "true" : "false" })}
                  className="rounded"
                />
                Enable faith mode
              </label>
            </div>

            <Button onClick={handleRun} disabled={loading} className="w-full" size="lg">
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              {loading ? "Thinking..." : "Get My Next Step"}
            </Button>
          </CardContent>
        </Card>

        {/* Results */}
        {result && !result.safety_triggered && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Your Results</CardTitle>
              <Button variant="outline" size="sm" onClick={handleSave} disabled={saved}>
                {saved ? <Check className="w-4 h-4 mr-1" /> : <Save className="w-4 h-4 mr-1" />}
                {saved ? "Saved" : "Save"}
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(result).map(([key, value]) => {
                if (key === "raw_response" || !value) return null;
                const label = key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
                const displayValue = Array.isArray(value)
                  ? (value as string[]).map((v, i) => `${i + 1}. ${v}`).join("\n")
                  : String(value);

                return (
                  <div key={key} className="p-4 rounded-lg bg-muted/50 border">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-muted-foreground">{label}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyField(key, displayValue)}
                        className="h-7 px-2"
                      >
                        {copiedField === key ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      </Button>
                    </div>
                    <p className="text-sm whitespace-pre-wrap">{displayValue}</p>
                  </div>
                );
              })}

              {result.raw_response && (
                <div className="p-4 rounded-lg bg-muted/50 border">
                  <p className="text-sm whitespace-pre-wrap">{result.raw_response}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {result?.safety_triggered && (
          <Card className="border-destructive">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-destructive shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold mb-2">{result.clarity_statement}</p>
                  <p className="text-sm mb-4">{result.next_action}</p>
                  <div className="text-xs text-muted-foreground">
                    A coach has been notified for follow-up.
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Image Generator for Content Studio */}
        {worker.slug === "content-studio" && (
          <div className="mt-8">
            <ImageGenerator />
          </div>
        )}
      </div>
    </div>
  );
};

function renderIntakeFields(
  slug: string,
  template: any,
  inputs: Record<string, string>,
  setInputs: (v: Record<string, string>) => void
) {
  switch (slug) {
    case "clarity-pathfinder":
      return (
        <>
          <SelectField
            label="What are you dealing with today?"
            options={template.dealing_with_options || []}
            value={inputs.dealing_with || ""}
            onChange={(v) => setInputs({ ...inputs, dealing_with: v })}
          />
          <SelectField
            label="Time available"
            options={template.time_options || []}
            value={inputs.time_available || ""}
            onChange={(v) => setInputs({ ...inputs, time_available: v })}
          />
          <SelectField
            label="Desired outcome"
            options={template.outcome_options || []}
            value={inputs.desired_outcome || ""}
            onChange={(v) => setInputs({ ...inputs, desired_outcome: v })}
          />
          <div>
            <label className="text-sm font-medium mb-1 block">Any additional context? (optional)</label>
            <Textarea
              value={inputs.context || ""}
              onChange={(e) => setInputs({ ...inputs, context: e.target.value })}
              placeholder="Share what's on your mind..."
              rows={3}
            />
          </div>
        </>
      );

    case "session-prep":
      return (
        <>
          <SelectField
            label="Phase"
            options={["Before Session (Prep)", "After Session (Debrief)"]}
            value={inputs.phase || ""}
            onChange={(v) => setInputs({ ...inputs, phase: v.includes("Before") ? "before" : "after" })}
          />
          <div>
            <label className="text-sm font-medium mb-1 block">
              {inputs.phase === "after" ? "What happened in the session?" : "What do you want from this session?"}
            </label>
            <Textarea
              value={inputs.context || ""}
              onChange={(e) => setInputs({ ...inputs, context: e.target.value })}
              placeholder={inputs.phase === "after" ? "Key takeaways, decisions made..." : "Goals, challenges to discuss..."}
              rows={4}
            />
          </div>
        </>
      );

    case "mask-breaker":
      return (
        <>
          <SelectField
            label="Which mask resonates most?"
            options={template.masks || []}
            value={inputs.mask || ""}
            onChange={(v) => setInputs({ ...inputs, mask: v })}
          />
          <div>
            <label className="text-sm font-medium mb-1 block">What situation brought this up?</label>
            <Textarea
              value={inputs.situation || ""}
              onChange={(e) => setInputs({ ...inputs, situation: e.target.value })}
              placeholder="Describe the moment or pattern..."
              rows={3}
            />
          </div>
        </>
      );

    case "discipline-builder":
      return (
        <>
          <div>
            <label className="text-sm font-medium mb-1 block">What goal are you building discipline around?</label>
            <Textarea
              value={inputs.goal || ""}
              onChange={(e) => setInputs({ ...inputs, goal: e.target.value })}
              placeholder="e.g., Morning routine, writing habit, fitness..."
              rows={2}
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">What's your biggest distraction or friction point?</label>
            <Textarea
              value={inputs.friction || ""}
              onChange={(e) => setInputs({ ...inputs, friction: e.target.value })}
              placeholder="e.g., Phone scrolling, snooze button..."
              rows={2}
            />
          </div>
        </>
      );

    case "content-studio":
      return (
        <>
          <SelectField
            label="Content type"
            options={["30-60s Reel Script", "2-min Teaching Outline", "Email/Newsletter Draft", "Carousel Outline"]}
            value={inputs.content_type || ""}
            onChange={(v) => setInputs({ ...inputs, content_type: v })}
          />
          <div>
            <label className="text-sm font-medium mb-1 block">Topic or theme</label>
            <Textarea
              value={inputs.topic || ""}
              onChange={(e) => setInputs({ ...inputs, topic: e.target.value })}
              placeholder="What should this content be about?"
              rows={3}
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Target audience</label>
            <Textarea
              value={inputs.audience || ""}
              onChange={(e) => setInputs({ ...inputs, audience: e.target.value })}
              placeholder="Who is this for?"
              rows={2}
            />
          </div>
        </>
      );

    case "research-analyst":
      return (
        <>
          <div>
            <label className="text-sm font-medium mb-1 block">Research topic</label>
            <Textarea
              value={inputs.topic || ""}
              onChange={(e) => setInputs({ ...inputs, topic: e.target.value })}
              placeholder="e.g., 2026 outlook for small-business AI tools"
              rows={2}
            />
          </div>
          <SelectField
            label="Recency"
            options={["day", "week", "month", "year"]}
            value={inputs.recency || "month"}
            onChange={(v) => setInputs({ ...inputs, recency: v })}
          />
          <div>
            <label className="text-sm font-medium mb-1 block">Additional context (optional)</label>
            <Textarea
              value={inputs.context || ""}
              onChange={(e) => setInputs({ ...inputs, context: e.target.value })}
              placeholder="Audience, angle, must-include sources..."
              rows={3}
            />
          </div>
        </>
      );

    case "deep-thinker":
      return (
        <>
          <div>
            <label className="text-sm font-medium mb-1 block">Problem to think through</label>
            <Textarea
              value={inputs.problem || ""}
              onChange={(e) => setInputs({ ...inputs, problem: e.target.value })}
              placeholder="The decision, trade-off, or strategic question..."
              rows={3}
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Context (optional)</label>
            <Textarea
              value={inputs.context || ""}
              onChange={(e) => setInputs({ ...inputs, context: e.target.value })}
              placeholder="Constraints, stakeholders, prior attempts..."
              rows={3}
            />
          </div>
        </>
      );

    case "agentic-tasker":
      return (
        <>
          <div>
            <label className="text-sm font-medium mb-1 block">Task objective</label>
            <Textarea
              value={inputs.objective || ""}
              onChange={(e) => setInputs({ ...inputs, objective: e.target.value })}
              placeholder="What should the agent do end-to-end?"
              rows={3}
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Context / constraints (optional)</label>
            <Textarea
              value={inputs.context || ""}
              onChange={(e) => setInputs({ ...inputs, context: e.target.value })}
              placeholder="URLs, accounts, do/don't, deliverables..."
              rows={3}
            />
          </div>
          <SelectField
            label="Mode"
            options={["fast", "quality"]}
            value={inputs.mode || "fast"}
            onChange={(v) => setInputs({ ...inputs, mode: v })}
          />
        </>
      );

    case "funnel-architect":
      return (
        <>
          <div>
            <label className="text-sm font-medium mb-1 block">Offer / product</label>
            <Textarea value={inputs.offer || ""} onChange={(e) => setInputs({ ...inputs, offer: e.target.value })} placeholder="What are you selling?" rows={2} />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Target audience</label>
            <Textarea value={inputs.audience || ""} onChange={(e) => setInputs({ ...inputs, audience: e.target.value })} placeholder="Who is it for?" rows={2} />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Price point (optional)</label>
            <Textarea value={inputs.price || ""} onChange={(e) => setInputs({ ...inputs, price: e.target.value })} placeholder="$497, $2k, monthly..." rows={1} />
          </div>
          <SelectField label="Primary goal" options={["lead generation", "direct sale", "webinar registration", "book a call"]} value={inputs.goal || ""} onChange={(v) => setInputs({ ...inputs, goal: v })} />
        </>
      );

    case "brand-voice-editor":
      return (
        <>
          <SelectField label="Channel" options={["email", "ad copy", "landing page", "social post", "sales script", "general"]} value={inputs.channel || ""} onChange={(v) => setInputs({ ...inputs, channel: v })} />
          <div>
            <label className="text-sm font-medium mb-1 block">Paste copy to rewrite</label>
            <Textarea value={inputs.source || ""} onChange={(e) => setInputs({ ...inputs, source: e.target.value })} placeholder="Your draft, AI slop, or competitor copy you want in the Coach Lyman voice..." rows={6} />
          </div>
        </>
      );

    case "seo-strategist":
      return (
        <>
          <div>
            <label className="text-sm font-medium mb-1 block">Topic or core keyword</label>
            <Textarea value={inputs.topic || ""} onChange={(e) => setInputs({ ...inputs, topic: e.target.value })} placeholder="e.g., compliance training for small business" rows={2} />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Audience (optional)</label>
            <Textarea value={inputs.audience || ""} onChange={(e) => setInputs({ ...inputs, audience: e.target.value })} placeholder="Who are you trying to reach?" rows={2} />
          </div>
          <SelectField label="Search intent" options={["informational", "commercial", "transactional", "navigational"]} value={inputs.intent || ""} onChange={(v) => setInputs({ ...inputs, intent: v })} />
        </>
      );

    case "data-insights":
      return (
        <>
          <div>
            <label className="text-sm font-medium mb-1 block">Paste data (CSV, JSON, or notes)</label>
            <Textarea value={inputs.dataset || ""} onChange={(e) => setInputs({ ...inputs, dataset: e.target.value })} placeholder="Paste rows, metrics, or any structured notes..." rows={8} />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Question (optional)</label>
            <Textarea value={inputs.question || ""} onChange={(e) => setInputs({ ...inputs, question: e.target.value })} placeholder="What do you want to learn from this?" rows={2} />
          </div>
        </>
      );

    default:
      return (
        <div>
          <label className="text-sm font-medium mb-1 block">What do you need help with?</label>
          <Textarea
            value={inputs.context || ""}
            onChange={(e) => setInputs({ ...inputs, context: e.target.value })}
            rows={4}
          />
        </div>
      );
  }
}

function SelectField({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="text-sm font-medium mb-2 block">{label}</label>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={opt}
            onClick={() => onChange(opt)}
            className={`px-3 py-1.5 rounded-full text-sm border transition-all ${
              value === opt
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-muted/50 hover:bg-muted border-border"
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

export default WorkerPage;

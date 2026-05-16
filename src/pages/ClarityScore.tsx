import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Sparkles, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";

type Answers = {
  stage: string;
  pillar: string;
  offer: string;
  audience: string[];
  revenue: string;
  blocker: string;
  email: string;
  name: string;
};

const initial: Answers = {
  stage: "", pillar: "", offer: "", audience: [], revenue: "", blocker: "", email: "", name: "",
};

const STAGES = ["Idea", "Stuck", "Launched", "Scaling"];
const PILLARS = ["Faith", "Compliance", "Coaching", "Finance"];
const AUDIENCES = ["Founders", "Coaches", "Faith leaders", "Corporate teams", "Students", "Other"];
const REVENUES = [
  { v: "0",     label: "Pre-revenue" },
  { v: "<1k",   label: "Under $1k / mo" },
  { v: "1-5k",  label: "$1k - $5k / mo" },
  { v: "5-25k", label: "$5k - $25k / mo" },
  { v: "25k+",  label: "$25k+ / mo" },
];
const BLOCKERS = [
  "I can't describe my offer clearly",
  "I don't know who my buyer is",
  "I'm not converting leads",
  "I don't have a system to scale",
  "I lack courage to launch",
];

export default function ClarityScore() {
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [a, setA] = useState<Answers>(initial);
  const [loading, setLoading] = useState(false);

  const totalSteps = 7;
  const progress = useMemo(() => Math.round(((step) / totalSteps) * 100), [step]);

  const canNext = () => {
    switch (step) {
      case 0: return !!a.stage;
      case 1: return !!a.pillar;
      case 2: return a.offer.trim().length >= 10;
      case 3: return a.audience.length > 0;
      case 4: return !!a.revenue;
      case 5: return !!a.blocker;
      case 6: return /\S+@\S+\.\S+/.test(a.email);
      default: return true;
    }
  };

  const submit = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("clarity-score-grade", { body: a });
      if (error) throw error;
      if (!data?.share_token) throw new Error("No result returned");
      nav(`/clarity-score/result/${data.share_token}`);
    } catch (e: any) {
      console.error(e);
      toast.error(e?.message ?? "Could not score your answers. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const next = () => {
    if (step === totalSteps - 1) return submit();
    setStep((s) => Math.min(s + 1, totalSteps - 1));
  };

  return (
    <div className="min-h-screen bg-dark-section text-dark-section-foreground">
      <Helmet>
        <title>Founder Clarity Score | 60-second quiz | Coach Lyman</title>
        <meta name="description" content="Score your business idea or offer in 60 seconds. Get a personalized report and the next step to launch a profitable funnel." />
        <link rel="canonical" href="https://www.coachlyman.com/clarity-score" />
      </Helmet>

      <div className="mx-auto max-w-2xl px-6 py-16">
        <div className="mb-8 flex items-center gap-2 text-sm uppercase tracking-widest text-amber-400">
          <Sparkles className="h-4 w-4" />
          Founder Clarity Score™
        </div>
        <h1 className="mb-4 text-3xl md:text-5xl font-bold leading-tight">
          Score your offer in 60 seconds.
        </h1>
        <p className="mb-8 text-base text-dark-section-foreground/70">
          Seven quick questions. AI-graded. Get a personalized report and the exact next step to launch a profitable funnel.
        </p>

        <Progress value={progress} className="mb-8 h-2" />

        <Card className="border-white/10 bg-white/5 p-6 backdrop-blur">
          {step === 0 && (
            <Step title="Where are you right now?">
              <ChoiceGrid value={a.stage} options={STAGES} onPick={(v) => setA({ ...a, stage: v })} />
            </Step>
          )}
          {step === 1 && (
            <Step title="Which pillar fits your business best?">
              <ChoiceGrid value={a.pillar} options={PILLARS} onPick={(v) => setA({ ...a, pillar: v })} />
            </Step>
          )}
          {step === 2 && (
            <Step title="Describe your offer in one sentence." help="Who it's for, what it does, the result.">
              <Textarea
                value={a.offer}
                onChange={(e) => setA({ ...a, offer: e.target.value })}
                placeholder="I help X do Y so they can Z..."
                className="min-h-32 bg-white/5 text-base"
                maxLength={500}
              />
              <div className="mt-1 text-right text-xs text-dark-section-foreground/50">{a.offer.length}/500</div>
            </Step>
          )}
          {step === 3 && (
            <Step title="Who's your buyer?" help="Pick all that apply.">
              <div className="flex flex-wrap gap-2">
                {AUDIENCES.map((opt) => {
                  const on = a.audience.includes(opt);
                  return (
                    <button
                      key={opt}
                      onClick={() =>
                        setA({
                          ...a,
                          audience: on ? a.audience.filter((x) => x !== opt) : [...a.audience, opt],
                        })
                      }
                      className={`rounded-full border px-4 py-2 text-sm transition ${
                        on
                          ? "border-amber-400 bg-amber-400/10 text-amber-300"
                          : "border-white/15 bg-white/5 hover:bg-white/10"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </Step>
          )}
          {step === 4 && (
            <Step title="Current monthly revenue?">
              <div className="grid gap-2">
                {REVENUES.map((r) => (
                  <button
                    key={r.v}
                    onClick={() => setA({ ...a, revenue: r.v })}
                    className={`rounded-lg border px-4 py-3 text-left transition ${
                      a.revenue === r.v
                        ? "border-amber-400 bg-amber-400/10"
                        : "border-white/15 bg-white/5 hover:bg-white/10"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </Step>
          )}
          {step === 5 && (
            <Step title="What's your biggest blocker right now?">
              <div className="grid gap-2">
                {BLOCKERS.map((b) => (
                  <button
                    key={b}
                    onClick={() => setA({ ...a, blocker: b })}
                    className={`rounded-lg border px-4 py-3 text-left transition ${
                      a.blocker === b
                        ? "border-amber-400 bg-amber-400/10"
                        : "border-white/15 bg-white/5 hover:bg-white/10"
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </Step>
          )}
          {step === 6 && (
            <Step title="Where should we send your report?">
              <div className="space-y-3">
                <div>
                  <Label htmlFor="name">Your name</Label>
                  <Input id="name" value={a.name} onChange={(e) => setA({ ...a, name: e.target.value })}
                    className="bg-white/5" placeholder="Pat Founder" />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={a.email} onChange={(e) => setA({ ...a, email: e.target.value })}
                    className="bg-white/5" placeholder="you@yourcompany.com" required />
                </div>
                <p className="text-xs text-dark-section-foreground/50">
                  We'll email you the report and a link you can come back to anytime. No spam.
                </p>
              </div>
            </Step>
          )}

          <div className="mt-6 flex items-center justify-between">
            <Button
              variant="ghost"
              disabled={step === 0 || loading}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="text-dark-section-foreground/70 hover:text-dark-section-foreground"
            >
              Back
            </Button>
            <Button onClick={next} disabled={!canNext() || loading} size="lg" className="gap-2">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {step === totalSteps - 1 ? "Reveal my score" : "Next"}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </Button>
          </div>
        </Card>

        <p className="mt-6 text-center text-xs text-dark-section-foreground/50">
          Free. 60 seconds. AI-graded by Coach Lyman's Clarity Engine.
        </p>
      </div>
    </div>
  );
}

function Step({ title, help, children }: { title: string; help?: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="mb-1 text-xl font-semibold">{title}</h2>
      {help && <p className="mb-4 text-sm text-dark-section-foreground/60">{help}</p>}
      <div className={help ? "" : "mt-4"}>{children}</div>
    </div>
  );
}

function ChoiceGrid({ value, options, onPick }: { value: string; options: string[]; onPick: (v: string) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {options.map((opt) => (
        <button
          key={opt}
          onClick={() => onPick(opt)}
          className={`rounded-lg border px-4 py-4 text-sm font-medium transition ${
            value === opt
              ? "border-amber-400 bg-amber-400/10 text-amber-200"
              : "border-white/15 bg-white/5 hover:bg-white/10"
          }`}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { Brain, Workflow, Clock, Target, ShieldCheck, ArrowRight, ArrowLeft, CheckCircle2 } from "lucide-react";

const PAGE_URL = "https://www.coachlyman.com/ai-command-center";

const PILLARS = [
  {
    icon: Brain,
    title: "Trained on your business",
    body: "Your voice, offers, clients, pricing, and processes live in one place so answers come back in your language instead of generic AI language.",
  },
  {
    icon: Workflow,
    title: "Built around your workflows",
    body: "Content, follow up, proposals, onboarding, and reporting run as repeatable plays, not one off prompts you rewrite every week.",
  },
  {
    icon: Clock,
    title: "Bandwidth back",
    body: "Repeatable work gets handled so your attention returns to the work only you can do: strategy, relationships, and delivery.",
  },
  {
    icon: Target,
    title: "Highest return first",
    body: "We start where AI saves the most hours or creates the most revenue, so the first win funds the rest of the build.",
  },
];

const STEPS = [
  {
    key: "business",
    title: "Your business",
    fields: [
      { name: "company_name", label: "Business name", required: true, placeholder: "Focused Driven Coaching" },
      { name: "contact_name", label: "Your name", required: true, placeholder: "First and last name" },
      { name: "email", label: "Email", required: true, type: "email", placeholder: "you@company.com" },
      { name: "phone", label: "Phone (optional)", placeholder: "(555) 555-5555" },
      { name: "team_size", label: "Team size", placeholder: "Just me, 2 to 5, 6 to 20, 20 plus" },
    ],
  },
  {
    key: "friction",
    title: "Where the time goes",
    fields: [
      { name: "admin_hours", label: "Hours per week lost to admin and repeatable work", placeholder: "10" },
      { name: "biggest_bottleneck", label: "Your biggest bottleneck right now", area: true, placeholder: "Follow up falls through after discovery calls." },
      { name: "tools_today", label: "Tools you already pay for", area: true, placeholder: "Email platform, CRM, scheduler, ChatGPT, and so on" },
    ],
  },
  {
    key: "outcome",
    title: "The outcome you want",
    fields: [
      { name: "first_win", label: "If one thing ran itself in 30 days, what would it be?", area: true, placeholder: "Weekly content and podcast follow up" },
      { name: "revenue_goal", label: "Revenue or capacity goal for the next 12 months", placeholder: "Add 10 clients without adding staff" },
      { name: "plan_interest", label: "Which best describes you?", placeholder: "Coach, consultant, author, speaker, provider agency" },
    ],
  },
];

type Answers = Record<string, string>;

export default function AICommandCenter() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const current = STEPS[step];
  const set = (name: string, value: string) => setAnswers((a) => ({ ...a, [name]: value }));

  const missing = current.fields.filter((f: any) => f.required && !answers[f.name]?.trim());

  const next = () => {
    if (missing.length) {
      toast({ title: "A few fields are needed", description: missing.map((f: any) => f.label).join(", "), variant: "destructive" });
      return;
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const submit = async () => {
    if (missing.length) {
      toast({ title: "A few fields are needed", description: missing.map((f: any) => f.label).join(", "), variant: "destructive" });
      return;
    }
    setSaving(true);
    const summary = Object.entries(answers)
      .filter(([k]) => !["company_name", "contact_name", "email", "phone", "team_size", "plan_interest"].includes(k))
      .map(([k, v]) => `${k.replace(/_/g, " ")}: ${v}`)
      .join("\n");

    const { error } = await (supabase as any).from("enterprise_leads").insert({
      company_name: answers.company_name,
      contact_name: answers.contact_name,
      email: answers.email,
      phone: answers.phone || null,
      team_size: answers.team_size || null,
      plan_interest: answers.plan_interest || "AI Command Center",
      message: `AI Command Center onboarding\n${summary}`,
    });
    setSaving(false);

    if (error) {
      toast({ title: "Something went wrong", description: error.message, variant: "destructive" });
      return;
    }
    setDone(true);
  };

  return (
    <main className="min-h-screen bg-dark-section text-dark-section-foreground">
      <Helmet>
        <title>AI Command Center | Build AI Around Your Business</title>
        <meta
          name="description"
          content="The AI Command Center trains AI on your business, voice, offers, clients, and processes so repeatable work runs itself and you get your bandwidth back."
        />
        <link rel="canonical" href={PAGE_URL} />
      </Helmet>

      <section className="border-b border-white/10">
        <div className="container mx-auto px-4 py-14 md:py-20">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-400/10 border border-teal-400/30 text-teal-300 text-xs font-bold uppercase tracking-widest mb-5">
            <Brain className="w-3.5 h-3.5" /> AI Command Center
          </div>
          <h1 className="text-3xl md:text-5xl font-bold max-w-3xl leading-tight">
            You did not build your business to become its admin
          </h1>
          <p className="mt-5 max-w-2xl text-white/70 text-lg">
            Opening a chat window and asking random questions is not a system. An AI Command Center is trained on your
            business so the repeatable work runs the same way every time, and your attention goes back to the work only
            you can do.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#onboarding">
              <Button size="lg" className="gap-2">
                Start the onboarding <ArrowRight className="w-4 h-4" />
              </Button>
            </a>
            <a href="/podcast/i-cant-to-i-will/episodes">
              <Button size="lg" variant="outline" className="gap-2 border-white/20 bg-transparent hover:bg-white/10">
                Hear the podcast conversation
              </Button>
            </a>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-14">
        <h2 className="text-2xl md:text-3xl font-bold">What makes it different</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {PILLARS.map((p) => (
            <Card key={p.title} className="bg-white/5 border-white/10">
              <CardContent className="p-6">
                <p.icon className="w-6 h-6 text-teal-300" />
                <h3 className="mt-4 text-lg font-bold text-white">{p.title}</h3>
                <p className="mt-2 text-sm text-white/70 leading-relaxed">{p.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-y border-white/10 bg-white/5">
        <div className="container mx-auto px-4 py-14">
          <h2 className="text-2xl md:text-3xl font-bold">How the build runs</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-4">
            {[
              { n: "1", t: "Map", d: "We map where your hours go and where AI has the highest return." },
              { n: "2", t: "Train", d: "We load your voice, offers, clients, and processes into one command center." },
              { n: "3", t: "Automate", d: "We turn your top three repeatable workflows into standing plays." },
              { n: "4", t: "Scale", d: "We measure hours saved and revenue influenced, then add the next play." },
            ].map((s) => (
              <div key={s.n} className="rounded-2xl border border-white/10 bg-dark-section/60 p-6">
                <div className="w-9 h-9 rounded-full bg-teal-400/15 border border-teal-400/30 flex items-center justify-center text-teal-300 font-bold">
                  {s.n}
                </div>
                <h3 className="mt-4 font-bold text-white">{s.t}</h3>
                <p className="mt-2 text-sm text-white/70 leading-relaxed">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="onboarding" className="container mx-auto px-4 py-16">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold">Client onboarding</h2>
          <p className="mt-3 text-white/70">
            Three short steps. This is the same intake we use to decide where your first AI win should be.
          </p>

          {done ? (
            <Card className="mt-8 bg-white/5 border-white/10">
              <CardContent className="p-8 text-center">
                <CheckCircle2 className="w-10 h-10 text-teal-300 mx-auto" />
                <h3 className="mt-4 text-xl font-bold text-white">Onboarding received</h3>
                <p className="mt-2 text-white/70">
                  I will review your answers and come back with the highest return starting point for your command
                  center.
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card className="mt-8 bg-white/5 border-white/10">
              <CardContent className="p-6 md:p-8">
                <div className="flex items-center gap-2">
                  {STEPS.map((s, i) => (
                    <div
                      key={s.key}
                      className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-teal-400" : "bg-white/15"}`}
                      aria-hidden
                    />
                  ))}
                </div>
                <div className="mt-2 text-xs uppercase tracking-widest text-teal-300 font-bold">
                  Step {step + 1} of {STEPS.length} · {current.title}
                </div>

                <div className="mt-6 space-y-5">
                  {current.fields.map((f: any) => (
                    <div key={f.name} className="space-y-2">
                      <Label htmlFor={f.name} className="text-white/80">
                        {f.label}
                      </Label>
                      {f.area ? (
                        <Textarea
                          id={f.name}
                          rows={3}
                          placeholder={f.placeholder}
                          value={answers[f.name] ?? ""}
                          onChange={(e) => set(f.name, e.target.value)}
                          className="bg-dark-section/60 border-white/15"
                        />
                      ) : (
                        <Input
                          id={f.name}
                          type={f.type ?? "text"}
                          placeholder={f.placeholder}
                          value={answers[f.name] ?? ""}
                          onChange={(e) => set(f.name, e.target.value)}
                          className="bg-dark-section/60 border-white/15"
                        />
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-8 flex items-center justify-between gap-3">
                  <Button
                    variant="ghost"
                    className="gap-2 text-white/70 hover:text-white hover:bg-white/10"
                    onClick={() => setStep((s) => Math.max(0, s - 1))}
                    disabled={step === 0}
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </Button>
                  {step < STEPS.length - 1 ? (
                    <Button className="gap-2" onClick={next}>
                      Continue <ArrowRight className="w-4 h-4" />
                    </Button>
                  ) : (
                    <Button className="gap-2" onClick={submit} disabled={saving}>
                      {saving ? "Sending..." : "Submit onboarding"}
                    </Button>
                  )}
                </div>

                <p className="mt-6 flex items-start gap-2 text-xs text-white/50">
                  <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0" />
                  Your answers are used only to prepare your command center plan.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </section>
    </main>
  );
}

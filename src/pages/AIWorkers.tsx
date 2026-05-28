import { useEffect, useState } from "react";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Compass, ClipboardList, ShieldOff, Target, PenTool, Loader2, MousePointerClick, Sparkles, ArrowRight, PlayCircle, Lightbulb, Search, Brain, Bot } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/Header";
import { useIsMobile } from "@/hooks/use-mobile";

const iconMap: Record<string, any> = {
  compass: Compass,
  "clipboard-list": ClipboardList,
  "shield-off": ShieldOff,
  target: Target,
  "pen-tool": PenTool,
  search: Search,
  brain: Brain,
  bot: Bot,
};

const colorMap: Record<string, string> = {
  "clarity-pathfinder": "from-blue-500/20 to-blue-600/10 border-blue-500/30",
  "session-prep": "from-emerald-500/20 to-emerald-600/10 border-emerald-500/30",
  "mask-breaker": "from-amber-500/20 to-amber-600/10 border-amber-500/30",
  "discipline-builder": "from-purple-500/20 to-purple-600/10 border-purple-500/30",
  "content-studio": "from-rose-500/20 to-rose-600/10 border-rose-500/30",
  "research-analyst": "from-cyan-500/20 to-cyan-600/10 border-cyan-500/30",
  "deep-thinker": "from-indigo-500/20 to-indigo-600/10 border-indigo-500/30",
  "agentic-tasker": "from-fuchsia-500/20 to-fuchsia-600/10 border-fuchsia-500/30",
};


interface Worker {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
}

const AIWorkers = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [loading, setLoading] = useState(true);
  const isMobile = useIsMobile();

  useEffect(() => {
    const fetchWorkers = async () => {
      const { data } = await supabase.from("workers").select("*").eq("active", true);
      if (data) setWorkers(data);
      setLoading(false);
    };
    fetchWorkers();
  }, []);

  if (checking || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Clarity Suite | CoachLyman</title>
        <meta name="description" content="AI-powered coaching tools to help you gain clarity, build discipline, and lead with integrity." />
        <link rel="canonical" href="https://www.coachlyman.com/ai-workers" />
      </Helmet>
      {isMobile && <Header />}

      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-3">Clarity Suite</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Your personal coaching team — clear answers, steady guidance, concrete next steps.
          </p>
        </div>

        {/* How to use Clarity Suite */}
        <section className="mb-16">
          <div className="text-center mb-8">
            <Badge variant="secondary" className="mb-3">How it works</Badge>
            <h2 className="text-3xl font-bold mb-2">How to use Clarity Suite</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Four simple steps. Pick a tool, answer a few prompts, get a clear next step you can act on today.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: MousePointerClick, title: "1. Pick a tool", desc: "Choose the worker that matches what you're stuck on right now." },
              { icon: ClipboardList, title: "2. Answer prompts", desc: "Share quick context: situation, time available, desired outcome." },
              { icon: Sparkles, title: "3. Run it", desc: "Get a focused result built on Coach Lyman's coaching frameworks." },
              { icon: ArrowRight, title: "4. Take the next step", desc: "Copy, save to history, and act. Come back tomorrow with progress." },
            ].map((step) => (
              <Card key={step.title} className="bg-muted/30 border-border/50">
                <CardHeader className="space-y-2">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <step.icon className="w-5 h-5 text-primary" />
                  </div>
                  <CardTitle className="text-base">{step.title}</CardTitle>
                  <CardDescription className="text-sm">{step.desc}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {workers.map((worker) => {
              const IconComp = iconMap[worker.icon] || Compass;
              const colors = colorMap[worker.slug] || "from-gray-500/20 to-gray-600/10 border-gray-500/30";
              const modelMap: Record<string, string> = {
                "clarity-pathfinder": "GPT-5",
                "session-prep": "Gemini 3 Flash",
                "mask-breaker": "GPT-5",
                "discipline-builder": "Gemini 3 Flash",
                "content-studio": "Gemini 2.5 Pro",
                "research-analyst": "Perplexity",
                "deep-thinker": "Claude",
                "agentic-tasker": "Manus",
              };

              const modelLabel = modelMap[worker.slug] || "Gemini 3 Flash";
              return (
                <Link key={worker.id} to={`/clarity-suite/${worker.slug}`}>
                  <Card className={`group cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-lg bg-gradient-to-br ${colors} border`}>
                    <CardHeader className="space-y-3">
                      <div className="w-12 h-12 rounded-xl bg-background/80 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <IconComp className="w-6 h-6 text-foreground" />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <CardTitle className="text-xl">{worker.name}</CardTitle>
                        <Badge variant="outline" className="text-[10px] font-mono shrink-0">
                          <Sparkles className="w-3 h-3 mr-1" /> {modelLabel}
                        </Badge>
                      </div>
                      <CardDescription className="text-sm leading-relaxed">
                        {worker.description}
                      </CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              );
            })}
          </div>

        )}

        {/* Example scenarios */}
        <section className="mt-20">
          <div className="text-center mb-8">
            <Badge variant="secondary" className="mb-3">Examples</Badge>
            <h2 className="text-3xl font-bold mb-2">Real scenarios, real prompts</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Not sure which worker to pick? Match your situation to one of these.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {[
              {
                worker: "Clarity Pathfinder",
                slug: "clarity-pathfinder",
                situation: "You have 30 minutes between calls and three priorities competing for attention.",
                inputs: [
                  { k: "Dealing with", v: "Decision paralysis on what to ship next" },
                  { k: "Time available", v: "30 minutes" },
                  { k: "Desired outcome", v: "Pick one priority and start" },
                ],
                outcome: "A single, sized-to-fit next step plus a 2-line rationale you can act on before the next call.",
              },
              {
                worker: "Session Prep Coach",
                slug: "session-prep",
                situation: "Coaching call in 20 minutes. You want to walk in focused, not winging it.",
                inputs: [
                  { k: "Phase", v: "Before Session (Prep)" },
                  { k: "Context", v: "Need to discuss pricing pushback from a new enterprise lead" },
                ],
                outcome: "A GROW-framework brief: goal, current reality, options, and the one commitment to lock in.",
              },
              {
                worker: "Mask Breaker",
                slug: "mask-breaker",
                situation: "You keep saying yes when you mean no, and resentment is building.",
                inputs: [
                  { k: "Mask", v: "The People Pleaser" },
                  { k: "Situation", v: "Agreed to a discount I didn't want to give to keep the client happy" },
                ],
                outcome: "Name the mask, the cost, and one honest step to remove it this week.",
              },
              {
                worker: "Discipline Builder",
                slug: "discipline-builder",
                situation: "You want a real morning routine, but the snooze button keeps winning.",
                inputs: [
                  { k: "Goal", v: "5 AM wake-up plus 20 minutes of writing" },
                  { k: "Friction", v: "Phone next to the bed, late-night scrolling" },
                ],
                outcome: "A friction-removal plan plus a 7-day streak tracker idea you can start tonight.",
              },
              {
                worker: "Content Studio",
                slug: "content-studio",
                situation: "Your audience is quiet. You need a post that actually starts a conversation.",
                inputs: [
                  { k: "Content type", v: "30-60s Reel Script" },
                  { k: "Topic", v: "Why most founders confuse busy with productive" },
                  { k: "Audience", v: "Solo founders doing 200K to 1M in revenue" },
                ],
                outcome: "A hook, three-beat script, and call-to-action ready to record or schedule.",
              },
            ].map((scn) => (
              <Card key={scn.slug} className="bg-muted/20 border-border/50">
                <CardHeader>
                  <div className="flex items-center justify-between mb-1">
                    <CardTitle className="text-lg">{scn.worker}</CardTitle>
                    <Link to={`/clarity-suite/${scn.slug}`} className="text-xs text-primary hover:underline flex items-center gap-1">
                      Try it <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                  <CardDescription className="italic">"{scn.situation}"</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Sample inputs</p>
                    <div className="space-y-1.5">
                      {scn.inputs.map((i) => (
                        <div key={i.k} className="text-sm flex gap-2">
                          <span className="text-muted-foreground min-w-[110px]">{i.k}:</span>
                          <span className="text-foreground">{i.v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="pt-3 border-t border-border/50">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1 flex items-center gap-1">
                      <Lightbulb className="w-3 h-3" /> What you'll get
                    </p>
                    <p className="text-sm">{scn.outcome}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Demo with populated data */}
        <section className="mt-20 mb-12">
          <div className="text-center mb-8">
            <Badge variant="secondary" className="mb-3">Live demo</Badge>
            <h2 className="text-3xl font-bold mb-2">See a populated run</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Here is what a real Clarity Pathfinder result looks like with the sample inputs above.
            </p>
          </div>
          <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/30 max-w-3xl mx-auto">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-background/80 flex items-center justify-center">
                  <PlayCircle className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <CardTitle className="text-lg">Clarity Pathfinder — Demo Output</CardTitle>
                  <CardDescription>Inputs: Decision paralysis / 30 min / Pick one priority</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Clarity Statement</p>
                <p className="text-sm">You don't have a priority problem. You have a finishing problem. Ship the one item closest to revenue.</p>
              </div>
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Next Action (do this in the next 30 minutes)</p>
                <p className="text-sm">Open the proposal for the enterprise lead, write the pricing page, and send it. Nothing else opens until that email is out.</p>
              </div>
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Why this works</p>
                <ol className="text-sm space-y-1 list-decimal list-inside text-foreground/90">
                  <li>Revenue-adjacent work compounds. Polish doesn't.</li>
                  <li>A 30-minute window is enough to finish, not to start something new.</li>
                  <li>One closed loop today rebuilds momentum for tomorrow.</li>
                </ol>
              </div>
              <div className="flex justify-end">
                <Link to="/clarity-suite/clarity-pathfinder" className="text-sm text-primary hover:underline inline-flex items-center gap-1">
                  Run your own <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
};

export default AIWorkers;

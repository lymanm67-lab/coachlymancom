import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScoreRadar } from "@/components/clarity/ScoreRadar";
import { Sparkles, ArrowRight, Loader2, Trophy, Share2 } from "lucide-react";
import { toast } from "sonner";

interface ClarityRow {
  id: string;
  email: string;
  name: string | null;
  pillar: string;
  total_score: number;
  tier: string;
  dimension_scores: Record<string, number>;
  recommendations: Array<{ title: string; href: string; reason: string }>;
  ai_feedback: string | null;
  share_token: string;
  created_at: string;
}

const TIER_COPY: Record<string, { headline: string; sub: string; color: string }> = {
  Spark:    { headline: "Your spark is real. Now build the engine.",   sub: "You're at the start of the curve. Focus on clarity and your first paying buyer.", color: "text-orange-300" },
  Builder:  { headline: "You're building. Tighten the offer.",          sub: "You have momentum. The next move is sharper positioning and a real funnel.",   color: "text-amber-300" },
  Operator: { headline: "You're operating. Time to scale.",             sub: "Solid foundation. Install systems so you stop being the bottleneck.",          color: "text-emerald-300" },
  Scaler:   { headline: "You're a Scaler. Let's compound.",             sub: "You don't need more tactics. You need leverage and senior advisory.",         color: "text-cyan-300" },
};

export default function ClarityScoreResult() {
  const { token } = useParams<{ token: string }>();
  const [row, setRow] = useState<ClarityRow | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      if (!token) return;
      const { data, error } = await supabase.rpc("get_clarity_score_by_token" as any, { _token: token });
      if (error) console.error(error);
      const row = Array.isArray(data) ? data[0] : data;
      setRow((row ?? null) as any);
      setLoading(false);
    })();
  }, [token]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-dark-section text-dark-section-foreground">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }
  if (!row) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-dark-section text-dark-section-foreground">
        <div className="text-center">
          <h1 className="text-2xl font-semibold">Result not found</h1>
          <p className="mt-2 text-dark-section-foreground/60">This link may have expired.</p>
          <Link to="/clarity-score"><Button className="mt-4">Take the quiz</Button></Link>
        </div>
      </div>
    );
  }

  const tier = TIER_COPY[row.tier] ?? TIER_COPY.Spark;
  const shareUrl = typeof window !== "undefined" ? window.location.href : "";

  return (
    <div className="min-h-screen bg-dark-section text-dark-section-foreground">
      <Helmet>
        <title>{`Founder Clarity Score: ${row.total_score}/100 (${row.tier}) | Coach Lyman`}</title>
        <meta name="description" content={`${row.name ?? "Founder"}'s clarity score: ${row.total_score}/100. Tier: ${row.tier}.`} />
        <meta property="og:title" content={`Founder Clarity Score: ${row.total_score}/100`} />
      </Helmet>

      <div className="mx-auto max-w-4xl px-6 py-16">
        <div className="mb-6 flex items-center gap-2 text-sm uppercase tracking-widest text-amber-400">
          <Sparkles className="h-4 w-4" /> Your Founder Clarity Score™
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <Card className="border-white/10 bg-white/5 p-8 backdrop-blur">
            <div className="flex items-baseline gap-2">
              <span className="text-7xl font-bold tabular-nums">{row.total_score}</span>
              <span className="text-2xl text-dark-section-foreground/40">/100</span>
            </div>
            <div className={`mt-2 flex items-center gap-2 text-lg font-semibold ${tier.color}`}>
              <Trophy className="h-5 w-5" /> {row.tier}
            </div>
            <h1 className="mt-4 text-2xl font-bold">{tier.headline}</h1>
            <p className="mt-2 text-dark-section-foreground/70">{tier.sub}</p>
            {row.ai_feedback && (
              <div className="mt-4 rounded-lg border border-amber-400/30 bg-amber-400/5 p-4 text-sm">
                <div className="mb-1 text-xs uppercase tracking-wider text-amber-400">Coach Lyman's read</div>
                {row.ai_feedback}
              </div>
            )}
          </Card>

          <Card className="border-white/10 bg-white/5 p-8 backdrop-blur">
            <h2 className="mb-4 text-lg font-semibold">Your 5-dimension breakdown</h2>
            <ScoreRadar scores={row.dimension_scores} />
          </Card>
        </div>

        <div className="mt-10">
          <h2 className="mb-4 text-xl font-semibold">Your next 3 moves</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {row.recommendations?.map((r, i) => (
              <Card key={i} className="flex flex-col border-white/10 bg-white/5 p-6 backdrop-blur">
                <div className="text-xs uppercase tracking-wider text-amber-400">Step {i + 1}</div>
                <h3 className="mt-2 text-lg font-semibold">{r.title}</h3>
                <p className="mt-2 flex-1 text-sm text-dark-section-foreground/70">{r.reason}</p>
                <Link to={r.href} className="mt-4">
                  <Button variant="secondary" className="w-full gap-2">
                    Explore <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </Card>
            ))}
          </div>
        </div>

        <Card className="mt-10 border-amber-400/30 bg-gradient-to-br from-amber-400/10 to-transparent p-8">
          <div className="flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-bold">Launch a full offer funnel in under an hour.</h2>
              <p className="mt-1 text-dark-section-foreground/70">Use the Offer Launchpad to ship a deck, funnel page, VSL script and email sequence from one prompt.</p>
            </div>
            <Link to="/launchpad">
              <Button size="lg" className="gap-2">Open the Launchpad <ArrowRight className="h-4 w-4" /></Button>
            </Link>
          </div>
        </Card>

        <div className="mt-8 flex items-center justify-center gap-2 text-sm text-dark-section-foreground/60">
          <Share2 className="h-4 w-4" />
          <button
            onClick={() => { navigator.clipboard.writeText(shareUrl); toast.success("Link copied"); }}
            className="underline hover:text-dark-section-foreground"
          >
            Copy share link
          </button>
        </div>
      </div>
    </div>
  );
}

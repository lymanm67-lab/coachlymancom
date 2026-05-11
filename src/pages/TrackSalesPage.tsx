import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, BookOpen, Headphones, HelpCircle, Award, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { FinancingCalculator } from "@/components/FinancingCalculator";

type Track = {
  id: string;
  title: string;
  slug: string;
  pillar: string;
  description: string | null;
  hero_image_url: string | null;
  price_cents: number;
  stripe_price_id: string | null;
  modules: Array<{ type: "audio" | "ebook" | "quiz"; title: string; ref?: string }>;
  outcomes: string[];
  duration_minutes: number | null;
  level: string | null;
  certificate_template: string | null;
};

const moduleIcon = (type: string) => {
  if (type === "audio") return <Headphones className="h-4 w-4 text-primary" />;
  if (type === "ebook") return <BookOpen className="h-4 w-4 text-primary" />;
  return <HelpCircle className="h-4 w-4 text-primary" />;
};

const TrackSalesPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [track, setTrack] = useState<Track | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    if (!slug) return;
    supabase
      .from("learning_tracks")
      .select("*")
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle()
      .then(({ data }) => {
        setTrack(data as unknown as unknown as Track | null);
        setLoading(false);
      });
  }, [slug]);

  const handleEnroll = async () => {
    if (!track) return;
    setEnrolling(true);
    try {
      const { data: session } = await supabase.auth.getSession();
      if (!session?.session) {
        navigate(`/login?redirect=/tracks/${slug}`);
        return;
      }

      // If free track, enroll directly
      if (track.price_cents === 0) {
        const { error } = await supabase.functions.invoke("enroll-in-track", {
          body: { track_id: track.id },
        });
        if (error) throw error;
        toast.success("Enrolled. Redirecting...");
        navigate(`/learn/${track.slug}`);
        return;
      }

      // Paid → Stripe checkout
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: {
          priceId: track.stripe_price_id || undefined,
          amount_cents: track.stripe_price_id ? undefined : track.price_cents,
          description: track.title,
          mode: "payment",
          success_url: `${window.location.origin}/learn/${track.slug}?enrolled=1`,
          cancel_url: window.location.href,
          enable_bnpl: true,
        },
      });
      if (error) throw error;
      if (data?.url) window.location.href = data.url;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to start checkout");
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-section flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!track) {
    return (
      <div className="min-h-screen bg-dark-section flex flex-col items-center justify-center text-center p-6">
        <h1 className="text-3xl font-bold text-foreground mb-2">Track not found</h1>
        <Button asChild variant="outline">
          <Link to="/tracks">Browse all tracks</Link>
        </Button>
      </div>
    );
  }

  const priceUsd = track.price_cents / 100;

  return (
    <div className="min-h-screen bg-dark-section">
      <div className="max-w-5xl mx-auto px-6 py-12">
        <Badge variant="outline" className="mb-4 capitalize">{track.pillar} Pillar</Badge>
        <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">{track.title}</h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-3xl">{track.description}</p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {track.hero_image_url && (
              <div className="aspect-video rounded-xl overflow-hidden">
                <img src={track.hero_image_url} alt={track.title} className="w-full h-full object-cover" />
              </div>
            )}

            {Array.isArray(track.outcomes) && track.outcomes.length > 0 && (
              <Card className="bg-card/50">
                <CardContent className="p-6">
                  <h2 className="text-xl font-bold mb-4">What you will learn</h2>
                  <ul className="space-y-2">
                    {track.outcomes.map((o, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-foreground/90">{o}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            <Card className="bg-card/50">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold mb-4">Modules ({track.modules.length})</h2>
                <ol className="space-y-3">
                  {track.modules.map((m, i) => (
                    <li key={i} className="flex items-center gap-3 p-3 rounded-lg bg-background/50">
                      <span className="text-sm font-bold text-muted-foreground w-6">{i + 1}</span>
                      {moduleIcon(m.type)}
                      <span className="text-foreground flex-1">{m.title}</span>
                      <Badge variant="outline" className="text-xs capitalize">{m.type}</Badge>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>

            {track.certificate_template && (
              <Card className="bg-gradient-to-br from-primary/10 to-accent/10 border-primary/30">
                <CardContent className="p-6 flex items-center gap-4">
                  <Award className="h-10 w-10 text-primary" />
                  <div>
                    <h3 className="font-bold text-foreground">Certificate of Completion</h3>
                    <p className="text-sm text-muted-foreground">
                      Earn a shareable certificate when you finish all modules.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-4">
            <Card className="bg-card/50 sticky top-6">
              <CardContent className="p-6 space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Investment</p>
                  <p className="text-4xl font-bold text-foreground">
                    {priceUsd === 0 ? "Free" : `$${priceUsd.toLocaleString()}`}
                  </p>
                </div>
                <Button
                  size="lg"
                  className="w-full"
                  onClick={handleEnroll}
                  disabled={enrolling}
                >
                  {enrolling ? <Loader2 className="h-4 w-4 animate-spin" /> : priceUsd === 0 ? "Enroll free" : "Enroll now"}
                </Button>
                {priceUsd > 0 && (
                  <p className="text-xs text-center text-muted-foreground">
                    Secure checkout. Pay-in-4 and Affirm available.
                  </p>
                )}
              </CardContent>
            </Card>
            {priceUsd >= 50 && <FinancingCalculator priceUsd={priceUsd} />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackSalesPage;

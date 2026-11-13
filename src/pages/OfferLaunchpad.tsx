import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import LaunchpadForm, { LaunchpadFormValues } from "@/components/launchpad/LaunchpadForm";
import LaunchpadResults, { LaunchpadBundle } from "@/components/launchpad/LaunchpadResults";
import { Card, CardContent } from "@/components/ui/card";
import { Rocket, Clock, Sparkles } from "lucide-react";
import UnrestrictedLengthSection from "@/components/positioning/UnrestrictedLengthSection";

export default function OfferLaunchpad() {
  const [loading, setLoading] = useState(false);
  const [bundle, setBundle] = useState<LaunchpadBundle | null>(null);
  const [elapsed, setElapsed] = useState<number | null>(null);

  const handleSubmit = async (values: LaunchpadFormValues) => {
    setLoading(true);
    setBundle(null);
    setElapsed(null);
    const t0 = Date.now();
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.info("Please sign in or create a free account to get your preview.");
        window.location.assign("/login?redirect=/launchpad");
        return;
      }
      const { data, error } = await supabase.functions.invoke("offer-launchpad", {
        body: { ...values, mode: "preview" },
      });
      if (error) throw error;
      const payload = data as { bundle: LaunchpadBundle; elapsed_seconds: number };
      setBundle(payload.bundle);
      setElapsed(payload.elapsed_seconds ?? Math.round((Date.now() - t0) / 1000));
      toast.success("Preview ready");
    } catch (e) {
      const msg = (e as Error)?.message ?? "Generation failed";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>{`Offer Launchpad: Build your full funnel in under an hour | Coach Lyman`}</title>
        <meta name="description" content="Describe your offer once, get a deck, funnel page, VSL hook, and asset plan. Free preview, no credit card." />
        <link rel="canonical" href="https://www.coachlyman.com/launchpad" />
      </Helmet>

      <main className="min-h-screen bg-background pb-16">
        <section className="bg-dark-section text-white">
          <div className="container mx-auto px-4 py-16">
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/20 px-3 py-1 text-sm">
                <Sparkles className="h-4 w-4" /> Offer Launchpad
              </div>
              <h1 className="mb-4 text-4xl font-bold md:text-5xl">
                Describe your offer once. Launch the full funnel in under an hour.
              </h1>
              <p className="text-lg text-white/80">
                One form. Real assets. Pitch deck outline, funnel landing copy, VSL script, 5-email nurture, social posts, and an ROI calculator preset. Get the free preview right now.
              </p>
              <div className="mt-6 flex flex-wrap gap-4 text-sm text-white/70">
                <div className="flex items-center gap-2"><Clock className="h-4 w-4" /> ~60 seconds to preview</div>
                <div className="flex items-center gap-2"><Rocket className="h-4 w-4" /> Pillar-aware (Faith, Compliance, Coaching, Finance)</div>
              </div>
            </motion.div>
          </div>
        </section>

        <section className="container mx-auto -mt-10 max-w-3xl px-4">
          <Card className="shadow-xl">
            <CardContent className="p-6 md:p-8">
              <LaunchpadForm mode="preview" onSubmit={handleSubmit} loading={loading} />
            </CardContent>
          </Card>
        </section>

        {bundle ? (
          <section className="container mx-auto mt-10 max-w-3xl px-4">
            {elapsed != null && (
              <p className="mb-4 text-sm text-muted-foreground">
                Generated in {elapsed}s. Want the full bundle (funnel copy, full VSL, emails, social, ROI preset)? Book a strategy call or upgrade in your account.
              </p>
            )}
            <LaunchpadResults bundle={bundle} mode="preview" />
          </section>
        ) : null}

        <UnrestrictedLengthSection />
      </main>
    </>
  );
}

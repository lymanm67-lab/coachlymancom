import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import LaunchpadForm, { LaunchpadFormValues } from "@/components/launchpad/LaunchpadForm";
import LaunchpadResults, { LaunchpadBundle } from "@/components/launchpad/LaunchpadResults";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

export default function OfferLaunchpadAdmin() {
  const { checking, isAdmin } = useRequireAdmin();
  const [loading, setLoading] = useState(false);
  const [bundle, setBundle] = useState<LaunchpadBundle | null>(null);
  const [elapsed, setElapsed] = useState<number | null>(null);

  if (checking) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }
  if (!isAdmin) return null;

  const handleSubmit = async (values: LaunchpadFormValues) => {
    if (!confirm("Generate the full asset bundle? This uses 1 AI call (cached 24h for identical inputs).")) return;
    setLoading(true);
    setBundle(null);
    setElapsed(null);
    try {
      const { data, error } = await supabase.functions.invoke("offer-launchpad", {
        body: { ...values, mode: "full" },
      });
      if (error) throw error;
      const payload = data as { bundle: LaunchpadBundle; elapsed_seconds: number };
      setBundle(payload.bundle);
      setElapsed(payload.elapsed_seconds);
      toast.success("Asset bundle generated");
    } catch (e) {
      toast.error((e as Error)?.message ?? "Generation failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>{`Offer Launchpad (Admin) | Coach Lyman`}</title>
      </Helmet>

      <main className="container mx-auto max-w-4xl px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Offer Launchpad</h1>
          <p className="mt-2 text-muted-foreground">
            Single-prompt asset bundle generator. Outputs deck outline, funnel copy, full VSL script, 5-email nurture, 3 social posts, and ROI preset. Pillar-aware. Cached 24h.
          </p>
        </div>

        <Card>
          <CardContent className="p-6 md:p-8">
            <LaunchpadForm mode="full" onSubmit={handleSubmit} loading={loading} />
          </CardContent>
        </Card>

        {bundle ? (
          <div className="mt-10">
            {elapsed != null && (
              <p className="mb-4 text-sm text-muted-foreground">
                Generated in {elapsed}s. Copy each asset and feed it into the matching builder (DeckGenerator, Funnels Admin, VSL Production, Broadcasts, Social Creator, ROI Calculators).
              </p>
            )}
            <LaunchpadResults bundle={bundle} mode="full" />
          </div>
        ) : null}
      </main>
    </>
  );
}

import { Helmet } from "react-helmet-async";
import { Check, Headphones, Sparkles, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { useAudioSubscription } from "@/hooks/useAudioLibrary";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const plans = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "",
    icon: Headphones,
    color: "border-emerald-500/30",
    features: [
      "Selected free audio lessons",
      "Daily Wisdom previews",
      "Basic listening experience",
    ],
    cta: "Current Plan",
    disabled: true,
  },
  {
    id: "standard",
    name: "Standard",
    price: "$19",
    period: "/month",
    icon: Sparkles,
    color: "border-blue-500/30",
    popular: true,
    features: [
      "Full Audio Wisdom Library access",
      "All coaching lessons & devotionals",
      "Daily Wisdom with Dr. Lyman",
      "Bookmarks & history tracking",
      "Offline downloads",
      "Playback speed controls",
    ],
    cta: "Subscribe Now",
    disabled: false,
  },
  {
    id: "premium",
    name: "Premium",
    price: "$39",
    period: "/month",
    icon: Crown,
    color: "border-amber-500/30",
    features: [
      "Everything in Standard",
      "Exclusive audiobook releases",
      "Private coaching audio sessions",
      "Early access to new content",
      "Priority support",
      "Community Q&A recordings",
    ],
    cta: "Go Premium",
    disabled: false,
  },
];

const AudioLibrarySubscribe = () => {
  const { tier } = useAudioSubscription();

  const handleSubscribe = async (planId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error("Please sign in to subscribe");
      return;
    }

    // TODO: Create Stripe checkout session for the selected plan
    toast.info("Subscription checkout coming soon. Contact us to get started!");
  };

  return (
    <>
      <Helmet>
        <title>Subscribe to Audio Wisdom Library | Coach Lyman</title>
        <meta name="description" content="Get unlimited access to leadership audiobooks, coaching lessons, and daily wisdom narrated by Dr. Lyman Montgomery." />
      </Helmet>

      <div className="min-h-screen bg-background">
        <section className="bg-gradient-to-br from-dark-section via-dark-section to-accent/10 text-dark-section-foreground py-16 px-4">
          <div className="max-w-5xl mx-auto">
            <Breadcrumbs items={[
              { label: "Home", href: "/" },
              { label: "Audio Library", href: "/audio-library" },
              { label: "Subscribe" },
            ]} />
            <div className="text-center mt-8 space-y-4">
              <h1 className="text-3xl md:text-4xl font-display font-bold">Choose Your Listening Plan</h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Unlock the full Audio Wisdom Library and learn from Dr. Lyman Montgomery's voice-narrated leadership insights, audiobooks, and coaching lessons.
              </p>
            </div>
          </div>
        </section>

        <div className="max-w-5xl mx-auto px-4 py-12">
          <div className="grid md:grid-cols-3 gap-6">
            {plans.map((plan) => {
              const Icon = plan.icon;
              const isCurrent = tier === plan.id;
              return (
                <Card
                  key={plan.id}
                  className={cn(
                    "relative overflow-hidden transition-all hover:shadow-lg",
                    plan.color,
                    plan.popular && "ring-2 ring-accent shadow-lg scale-[1.02]"
                  )}
                >
                  {plan.popular && (
                    <div className="absolute top-0 right-0">
                      <Badge className="rounded-none rounded-bl-lg bg-accent text-accent-foreground px-3 py-1">
                        Most Popular
                      </Badge>
                    </div>
                  )}
                  <CardHeader className="pb-2">
                    <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mb-3">
                      <Icon className="w-6 h-6 text-accent" />
                    </div>
                    <CardTitle className="text-xl font-display">{plan.name}</CardTitle>
                    <div className="flex items-baseline gap-1 mt-2">
                      <span className="text-3xl font-bold">{plan.price}</span>
                      <span className="text-muted-foreground">{plan.period}</span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ul className="space-y-3">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-sm">
                          <Check className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                    <Button
                      className={cn("w-full", plan.popular && "bg-accent text-accent-foreground hover:bg-accent/90")}
                      variant={plan.popular ? "default" : "outline"}
                      disabled={isCurrent || plan.disabled}
                      onClick={() => handleSubscribe(plan.id)}
                    >
                      {isCurrent ? "Current Plan" : plan.cta}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
};

export default AudioLibrarySubscribe;

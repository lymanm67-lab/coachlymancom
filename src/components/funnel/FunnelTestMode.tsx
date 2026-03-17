import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { SkipForward } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface FunnelTestModeProps {
  slug: string;
  currentStep: "landing" | "suite" | "offer" | "vip" | "thank-you";
}

const steps = [
  { key: "landing", label: "Landing", path: "" },
  { key: "suite", label: "Suite", path: "/suite" },
  { key: "offer", label: "OTM Offer", path: "/offer" },
  { key: "vip", label: "Downsell/VIP", path: "/vip" },
  { key: "thank-you", label: "Thank You", path: "/thank-you" },
] as const;

const FunnelTestMode = ({ slug, currentStep }: FunnelTestModeProps) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isAdmin, setIsAdmin] = useState(false);
  const [checked, setChecked] = useState(false);

  const isTestMode = searchParams.get("test") === "1";

  useEffect(() => {
    let cancelled = false;
    const check = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session || cancelled) { setChecked(true); return; }
        const { data } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", session.user.id)
          .eq("role", "admin")
          .maybeSingle();
        if (!cancelled && data) setIsAdmin(true);
      } finally {
        if (!cancelled) setChecked(true);
      }
    };
    check();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) check();
    });
    return () => { cancelled = true; subscription.unsubscribe(); };
  }, []);

  // Set session storage for downstream funnel pages
  useEffect(() => {
    if (isTestMode && isAdmin) {
      sessionStorage.setItem("funnel_slug", slug);
      sessionStorage.setItem("funnel_email", "test@example.com");
      sessionStorage.setItem("funnel_name", "Test User");
    }
  }, [isTestMode, isAdmin, slug]);

  // Show test bar if admin AND ?test=1 is in URL
  if (!checked || !isAdmin || !isTestMode) return null;

  const currentIndex = steps.findIndex((s) => s.key === currentStep);

  return (
    <div className="fixed top-2 left-1/2 -translate-x-1/2 z-[9999] bg-destructive/90 backdrop-blur-sm text-destructive-foreground px-4 py-2 rounded-full shadow-lg flex items-center gap-3 text-xs font-body">
      <span className="font-semibold">🧪 TEST MODE</span>
      <div className="flex items-center gap-1">
        {steps.map((step, i) => (
          <button
            key={step.key}
            onClick={() => navigate(`/funnel/${slug}${step.path}?test=1`)}
            className={`px-2 py-1 rounded text-xs transition-colors ${
              step.key === currentStep
                ? "bg-white/30 font-bold"
                : "hover:bg-white/20"
            }`}
          >
            {i + 1}. {step.label}
          </button>
        ))}
      </div>
      {currentIndex < steps.length - 1 && (
        <Button
          size="sm"
          variant="secondary"
          className="h-6 text-xs px-2"
          onClick={() => {
            const next = steps[currentIndex + 1];
            navigate(`/funnel/${slug}${next.path}?test=1`);
          }}
        >
          <SkipForward className="w-3 h-3 mr-1" />
          Next
        </Button>
      )}
    </div>
  );
};

export default FunnelTestMode;

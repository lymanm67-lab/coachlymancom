import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { SkipForward } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface FunnelTestModeProps {
  slug: string;
  currentStep: "landing" | "offer" | "vip" | "thank-you";
}

const steps = [
  { key: "landing", label: "Landing", path: "" },
  { key: "offer", label: "OTM Offer", path: "/offer" },
  { key: "vip", label: "Downsell/VIP", path: "/vip" },
  { key: "thank-you", label: "Thank You", path: "/thank-you" },
] as const;

const FunnelTestMode = ({ slug, currentStep }: FunnelTestModeProps) => {
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const check = async () => {
      // Wait for auth to be ready
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", session.user.id)
        .eq("role", "admin")
        .maybeSingle();
      if (data) setIsAdmin(true);
    };
    check();

    // Also listen for auth state changes (handles new tab scenarios)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) check();
    });
    return () => subscription.unsubscribe();
  }, []);

  if (!isAdmin) return null;

  const currentIndex = steps.findIndex((s) => s.key === currentStep);

  return (
    <div className="fixed top-2 left-1/2 -translate-x-1/2 z-[9999] bg-destructive/90 backdrop-blur-sm text-destructive-foreground px-4 py-2 rounded-full shadow-lg flex items-center gap-3 text-xs font-body">
      <span className="font-semibold">🧪 TEST MODE</span>
      <div className="flex items-center gap-1">
        {steps.map((step, i) => (
          <button
            key={step.key}
            onClick={() => {
              sessionStorage.setItem("funnel_slug", slug);
              sessionStorage.setItem("funnel_email", "test@example.com");
              sessionStorage.setItem("funnel_name", "Test User");
              navigate(`/funnel/${slug}${step.path}`);
            }}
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
            sessionStorage.setItem("funnel_slug", slug);
            sessionStorage.setItem("funnel_email", "test@example.com");
            sessionStorage.setItem("funnel_name", "Test User");
            const next = steps[currentIndex + 1];
            navigate(`/funnel/${slug}${next.path}`);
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

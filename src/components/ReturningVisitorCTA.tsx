import { useEffect, useState, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, X, Sparkles, BookOpen, Shield, Target, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";

interface VisitorProfile {
  visits: number;
  lastVisit: string;
  pagesViewed: string[];
  segment: string | null;
  hasAssessment: boolean;
  hasFunnelLead: boolean;
}

function getVisitorProfile(): VisitorProfile {
  try {
    const raw = localStorage.getItem("cl_visitor_profile");
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return { visits: 0, lastVisit: "", pagesViewed: [], segment: null, hasAssessment: false, hasFunnelLead: false };
}

function saveVisitorProfile(profile: VisitorProfile) {
  localStorage.setItem("cl_visitor_profile", JSON.stringify(profile));
}

const PILLAR_CTA: Record<string, { label: string; path: string; icon: typeof Sparkles; color: string }> = {
  finance: { label: "Take Control of Your Finances", path: "/prism-budget", icon: DollarSign, color: "bg-accent" },
  coaching: { label: "Continue Your Coaching Journey", path: "/focus-driven-coaching", icon: Target, color: "bg-accent" },
  compliance: { label: "Continue Your Compliance Path", path: "/focused-driven-compliance", icon: Shield, color: "bg-emerald-600" },
  faith: { label: "Explore Sacred Greeks™", path: "/sacred-greeks", icon: BookOpen, color: "bg-violet-600" },
};

function detectPillar(pages: string[]): string | null {
  const scores: Record<string, number> = { finance: 0, coaching: 0, compliance: 0, faith: 0 };
  for (const p of pages) {
    if (p.includes("prism") || p.includes("budget") || p.includes("financial")) scores.finance += 3;
    else if (p.includes("compliance") || p.includes("dodd") || p.includes("scorecard") || p.includes("accelerator")) scores.compliance += 2;
    else if (p.includes("sacred") || p.includes("faith") || p.includes("pastoral")) scores.faith += 2;
    else if (p.includes("coaching") || p.includes("leadership") || p.includes("rejection") || p.includes("engage")) scores.coaching += 2;
    else scores.coaching += 0.5;
  }
  const top = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
  return top[1] > 0 ? top[0] : null;
}

export default function ReturningVisitorCTA() {
  const location = useLocation();
  const navigate = useNavigate();
  const [dismissed, setDismissed] = useState(false);
  const [profile, setProfile] = useState<VisitorProfile | null>(null);

  useEffect(() => {
    const p = getVisitorProfile();
    const now = new Date().toISOString();
    const currentPath = location.pathname;

    // Don't track admin pages or giveaway routes
    if (currentPath.startsWith("/admin") || currentPath.startsWith("/login") || currentPath.startsWith("/sigma")) return;

    const pages = p.pagesViewed || [];
    if (!pages.includes(currentPath)) pages.push(currentPath);

    const segment = sessionStorage.getItem("audience_segment") || p.segment;

    const updated: VisitorProfile = {
      visits: p.visits + 1,
      lastVisit: now,
      pagesViewed: pages.slice(-20), // keep last 20
      segment,
      hasAssessment: p.hasAssessment || currentPath.includes("results") || currentPath.includes("scorecard"),
      hasFunnelLead: p.hasFunnelLead || currentPath.includes("thank-you"),
    };

    saveVisitorProfile(updated);
    setProfile(updated);
  }, [location.pathname]);

  const cta = useMemo(() => {
    if (!profile || profile.visits < 3) return null; // Only show for returning visitors
    if (dismissed) return null;

    // If they've already converted, don't show
    if (profile.hasFunnelLead) return null;

    // Detect their interest pillar
    const pillar = profile.segment || detectPillar(profile.pagesViewed);
    if (!pillar || !PILLAR_CTA[pillar]) return null;

    return PILLAR_CTA[pillar];
  }, [profile, dismissed]);

  // Don't show on admin/funnel thank-you/giveaway pages
  if (location.pathname === "/" || location.pathname.startsWith("/admin") || location.pathname.startsWith("/sigma") || location.pathname.includes("thank-you")) return null;

  if (!cta) return null;

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ delay: 2, type: "spring", stiffness: 300, damping: 30 }}
          className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:max-w-sm z-50"
        >
          <div className="bg-card border border-border/60 rounded-xl p-4 shadow-2xl backdrop-blur-sm">
            <button
              onClick={() => setDismissed(true)}
              className="absolute top-2 right-2 p-1 rounded-full hover:bg-muted/50 text-muted-foreground"
              aria-label="Dismiss personalized suggestion"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${cta.color}/15 shrink-0`}>
                <cta.icon className={`w-5 h-5 text-accent`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-muted-foreground mb-0.5">Welcome back 👋</p>
                <p className="text-sm font-semibold text-foreground leading-snug">{cta.label}</p>
              </div>
            </div>

            <Button
              onClick={() => { setDismissed(true); navigate(cta.path); }}
              size="sm"
              className="w-full mt-3 bg-accent hover:bg-accent/90 text-accent-foreground font-bold text-xs"
            >
              Continue <ArrowRight className="w-3 h-3 ml-1" />
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

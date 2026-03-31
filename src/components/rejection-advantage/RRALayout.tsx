import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Shield, BookOpen, Target, Zap, LayoutDashboard, ArrowLeft, LogIn, Theater, Swords, Headphones, Trophy, Award, Calculator, MessageSquare, Send } from "lucide-react";
import { useRRAUser } from "@/hooks/useRejectionAdvantage";

const NAV_ITEMS = [
  { path: "/rejection-advantage/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "/rejection-advantage/journal", label: "Journal", icon: BookOpen },
  { path: "/rejection-advantage/simulator", label: "Simulator", icon: Swords },
  { path: "/rejection-advantage/shield", label: "Shield Coach", icon: Shield },
  { path: "/rejection-advantage/wisdom", label: "Audio", icon: Headphones },
  { path: "/rejection-advantage/challenge", label: "100 Rejections", icon: Target },
  { path: "/rejection-advantage/leaderboard", label: "Leaderboard", icon: Trophy },
  { path: "/rejection-advantage/certificate", label: "Certificate", icon: Award },
  { path: "/rejection-advantage/daily", label: "Daily", icon: Zap },
  { path: "/rejection-advantage/value-score", label: "Value Score", icon: Calculator },
  { path: "/rejection-advantage/scenarios", label: "Scenarios", icon: MessageSquare },
  { path: "/rejection-advantage/cold-leads", label: "Cold Leads", icon: Send },
  { path: "/rejection-advantage/masks", label: "Masks", icon: Theater },
];

export default function RRALayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { userId } = useRRAUser();

  return (
    <div className="min-h-screen bg-[hsl(225,30%,6%)] text-white">
      {/* Top Nav */}
      <nav className="fixed top-0 w-full z-50 backdrop-blur-xl bg-[hsl(225,30%,6%)/0.85] border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/rejection-advantage" className="text-white/40 hover:text-white/70 transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <Link to="/rejection-advantage" className="font-bold text-sm tracking-tight">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">REJECTION ADVANTAGE</span>
            </Link>
          </div>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map(item => {
              const active = location.pathname === item.path;
              return (
                <Link key={item.path} to={item.path}>
                  <button className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    active ? "bg-amber-500/15 text-amber-400" : "text-white/40 hover:text-white/70 hover:bg-white/5"
                  }`}>
                    <item.icon className="w-3.5 h-3.5" />
                    {item.label}
                  </button>
                </Link>
              );
            })}
          </div>

          {!userId && (
            <Link to={`/login?redirect=${encodeURIComponent(window.location.pathname)}`}>
              <Button size="sm" variant="outline" className="border-white/10 text-white/60 bg-transparent hover:bg-white/5 text-xs">
                <LogIn className="w-3 h-3 mr-1" /> Sign In
              </Button>
            </Link>
          )}
        </div>

        {/* Mobile nav */}
        <div className="md:hidden flex overflow-x-auto px-4 pb-2 gap-1 scrollbar-hide">
          {NAV_ITEMS.map(item => {
            const active = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path}>
                <button className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  active ? "bg-amber-500/15 text-amber-400" : "text-white/30 hover:text-white/60"
                }`}>
                  <item.icon className="w-3 h-3" />
                  {item.label}
                </button>
              </Link>
            );
          })}
        </div>
      </nav>

      <main className="pt-20 md:pt-16 pb-16 px-4 max-w-5xl mx-auto">
        {children}
      </main>
    </div>
  );
}

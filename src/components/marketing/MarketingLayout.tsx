import { Link, useLocation, Outlet } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Rocket, Zap, MessageSquare, Calendar,
  Users, Settings, ChevronLeft, Plus, FileText, Globe,
  Palette, BookmarkPlus, Target, Share2, Wrench, BarChart3, Flame, Brain, Video
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";

const navItems = [
  { to: "/admin/marketing", icon: LayoutDashboard, label: "Dashboard", color: "text-sky-400" },
  { to: "/admin/marketing/team", icon: Users, label: "Team", color: "text-violet-400" },
  { to: "/admin/marketing/campaigns", icon: Rocket, label: "Campaigns", color: "text-rose-400" },
  { to: "/admin/marketing/content-studio", icon: FileText, label: "Content Studio", color: "text-amber-400" },
  { to: "/admin/marketing/launch-center", icon: Target, label: "Launch Center", color: "text-red-400" },
  { to: "/admin/marketing/automation", icon: Zap, label: "Automation", color: "text-yellow-400" },
  { to: "/admin/marketing/feedback", icon: MessageSquare, label: "Feedback", color: "text-emerald-400" },
  { to: "/admin/marketing/weekly", icon: Calendar, label: "Weekly Plan", color: "text-blue-400" },
  { to: "/admin/marketing/translation", icon: Globe, label: "Translation", color: "text-teal-400" },
  { to: "/admin/marketing/assets", icon: Palette, label: "Assets", color: "text-pink-400" },
  { to: "/admin/marketing/prompts", icon: BookmarkPlus, label: "Prompt Vault", color: "text-orange-400" },
  { to: "/admin/marketing/social-workflows", icon: Share2, label: "Social Workflows", color: "text-indigo-400" },
  { to: "/admin/marketing/ai-toolbox", icon: Wrench, label: "AI Toolbox", color: "text-cyan-400" },
  { to: "/admin/marketing/market-research", icon: BarChart3, label: "Market Intelligence", color: "text-fuchsia-400" },
  { to: "/admin/marketing/opportunity-engine", icon: Flame, label: "Opportunity Engine", color: "text-red-400" },
  { to: "/admin/marketing/research", icon: Brain, label: "AI Research Hub", color: "text-emerald-400" },
  { to: "/admin/marketing/avatar-studio", icon: Video, label: "AI Avatar Studio", color: "text-purple-400" },
  { to: "/admin/marketing/settings", icon: Settings, label: "Settings", color: "text-slate-400" },
];

const MarketingLayout = () => {
  useRequireAdmin();
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card flex flex-col shrink-0 sticky top-0 h-screen">
        <div className="p-4 border-b border-border">
          <Link to="/admin" className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors mb-3">
            <ChevronLeft className="w-3 h-3" />
            Back to Admin
          </Link>
          <h1 className="font-heading text-lg font-bold text-foreground leading-tight">
            AI Marketing Dept
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">Dr. Lyman Montgomery</p>
        </div>

        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.to || (item.to !== "/admin/marketing" && pathname.startsWith(item.to));
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all",
                  isActive
                    ? "bg-accent/10 text-accent"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                )}
              >
                <Icon className={cn("w-4 h-4 shrink-0", isActive ? "text-accent" : item.color)} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-border">
          <Link to="/admin/marketing/campaigns/new">
            <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-2">
              <Plus className="w-4 h-4" />
              New Campaign
            </Button>
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-h-screen overflow-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default MarketingLayout;

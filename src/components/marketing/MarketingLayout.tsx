import { Link, useLocation, Outlet } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Rocket, Zap, MessageSquare, Calendar,
  Users, Settings, ChevronLeft, Plus, FileText, Globe,
  Palette, BookmarkPlus, Target, Share2, Wrench
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";

const navItems = [
  { to: "/admin/marketing", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/admin/marketing/team", icon: Users, label: "Team" },
  { to: "/admin/marketing/campaigns", icon: Rocket, label: "Campaigns" },
  { to: "/admin/marketing/content-studio", icon: FileText, label: "Content Studio" },
  { to: "/admin/marketing/launch-center", icon: Target, label: "Launch Center" },
  { to: "/admin/marketing/automation", icon: Zap, label: "Automation" },
  { to: "/admin/marketing/feedback", icon: MessageSquare, label: "Feedback" },
  { to: "/admin/marketing/weekly", icon: Calendar, label: "Weekly Plan" },
  { to: "/admin/marketing/translation", icon: Globe, label: "Translation" },
  { to: "/admin/marketing/assets", icon: Palette, label: "Assets" },
  { to: "/admin/marketing/prompts", icon: BookmarkPlus, label: "Prompt Vault" },
  { to: "/admin/marketing/social-workflows", icon: Share2, label: "Social Workflows" },
  { to: "/admin/marketing/ai-toolbox", icon: Wrench, label: "AI Toolbox" },
  { to: "/admin/marketing/settings", icon: Settings, label: "Settings" },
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
                <Icon className="w-4 h-4 shrink-0" />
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

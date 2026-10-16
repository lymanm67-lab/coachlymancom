import { Link, useLocation, useNavigate } from "react-router-dom";
import { Mic, LayoutDashboard, Palette, Plus, LogOut, Rss, BarChart3, BookOpen, Circle, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";

const NAV = [
  { to: "/podcastos", label: "Episodes", icon: LayoutDashboard },
  { to: "/podcastos/record", label: "Record", icon: Circle },
  { to: "/podcastos/brands", label: "Brand profiles", icon: Palette },
  { to: "/podcastos/guests", label: "Guests and approvals", icon: Users },
  { to: "/podcastos/shows", label: "Shows and RSS", icon: Rss },
  { to: "/podcastos/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/podcastos/guide", label: "How to", icon: BookOpen },
];


export default function StudioShell({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b bg-dark-section text-dark-section-foreground">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4">
          <Link to="/podcastos" className="flex items-center gap-2 font-heading text-lg">
            <Mic className="h-5 w-5 text-primary" />
            PodcastOS Studio
          </Link>
          <nav className="ml-4 hidden items-center gap-1 sm:flex">
            {NAV.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className={cn(
                  "flex items-center gap-2 rounded-md px-3 py-1.5 text-sm opacity-80 hover:opacity-100",
                  pathname === to && "bg-white/10 opacity-100",
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="border-white/20 bg-transparent text-dark-section-foreground hover:bg-white/10"
              onClick={() => navigate("/podcastos/record")}
            >
              <Circle className="mr-1 h-3 w-3 fill-destructive text-destructive" />
              Record
            </Button>
            <Button size="sm" onClick={() => navigate("/podcastos/new")}>
              <Plus className="mr-1 h-4 w-4" />
              New episode
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="text-dark-section-foreground hover:bg-white/10"
              onClick={async () => {
                await supabase.auth.signOut();
                navigate("/login");
              }}
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8">{children}</main>
    </div>
  );
}

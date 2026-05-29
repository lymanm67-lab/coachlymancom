import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Home, Calendar, FileText, BookOpen, StickyNote, UserCircle, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { usePortalUser } from "@/hooks/usePortalData";
import { Helmet } from "react-helmet-async";

const tabs = [
  { to: "/portal", label: "Home", icon: Home, end: true },
  { to: "/portal/sessions", label: "Sessions", icon: Calendar },
  { to: "/portal/documents", label: "Documents", icon: FileText },
  { to: "/portal/learning", label: "Learning", icon: BookOpen },
  { to: "/portal/notes", label: "Notes", icon: StickyNote },
  { to: "/portal/account", label: "Account", icon: UserCircle },
];

export default function PortalLayout() {
  const { user, loading } = usePortalUser();
  const navigate = useNavigate();

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate("/login", { replace: true });
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-muted-foreground">Loading your portal...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Your Portal | Coach Lyman</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/75">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-white font-bold text-sm">
              {user.displayName.charAt(0).toUpperCase()}
            </div>
            <div className="leading-tight">
              <div className="font-heading text-sm font-semibold">Hi, {user.displayName}</div>
              <div className="text-xs text-muted-foreground">{user.email}</div>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={signOut}>
            <LogOut className="w-4 h-4 mr-1" /> Sign out
          </Button>
        </div>

        <nav className="container mx-auto px-2 overflow-x-auto">
          <ul className="flex gap-1 min-w-max">
            {tabs.map((t) => (
              <li key={t.to}>
                <NavLink
                  to={t.to}
                  end={t.end}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                      isActive
                        ? "border-primary text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`
                  }
                >
                  <t.icon className="w-4 h-4" />
                  {t.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-5xl">
        <Outlet context={{ user }} />
      </main>
    </div>
  );
}

import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Home, BookOpen, Shield, Users, Mic, HelpCircle, Calendar,
  Linkedin, Youtube, Instagram, Podcast, ExternalLink,
  Bot, Target, Settings, ImageIcon, Video, FolderOpen,
  CreditCard, Receipt, LogOut, Newspaper, Globe, PenLine, Mail,
  Sparkles, GraduationCap, Compass, Heart, BarChart3,
  BookMarked, Headphones, Calculator, FileDown, Layers,
  LayoutDashboard, UserCircle, School, Gift, AppWindow,
  Workflow, PieChart, Wand2, AudioLines, Presentation, ShieldCheck, FileText,
} from "lucide-react";
import { toast } from "sonner";
import logo from "@/assets/coachlyman-logo-new.png";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton,
  SidebarMenuItem, SidebarSeparator,
} from "@/components/ui/sidebar";

/* ── Icon color classes by section ── */
const iconColors = {
  discover: "text-sky-400",
  pathways: "text-amber-400",
  community: "text-emerald-400",
  resources: "text-violet-400",
  admin: "text-rose-400",
};

/* ── DISCOVER: First-time visitor essentials ── */
const discoverNav = [
  { title: "Home", url: "/", icon: Home, color: iconColors.discover },
  { title: "Start Here", url: "/start-here", icon: Compass, color: iconColors.discover },
  { title: "About & Press", url: "/press", icon: Newspaper, color: iconColors.discover },
  { title: "Blog", url: "/blog", icon: PenLine, color: iconColors.discover },
  { title: "Books", url: "/books", icon: BookMarked, color: iconColors.discover },
  { title: "Podcast", url: "/podcast", icon: Headphones, color: iconColors.discover },
  { title: "Results", url: "/results", icon: BarChart3, color: iconColors.discover },
  { title: "FAQs", url: "/faqs", icon: HelpCircle, color: iconColors.discover },
];

/* ── PATHWAYS: Brand pillars + apps ── */
const servicesNav = [
  { title: "Focused Driven Coaching", url: "/focus-driven-coaching", icon: Compass, color: "text-amber-400" },
  { title: "Coaching for Coaches", url: "/coaching-for-coaches", icon: Presentation, color: "text-amber-400" },
  { title: "Sacred Greeks", url: "/sacred-greeks", icon: Heart, color: "text-rose-400" },
  { title: "Sacred Not Sinful", url: "/sacred-not-sinful", icon: BookOpen, color: "text-rose-400" },
  { title: "Compliance & HR", url: "/focused-driven-compliance", icon: Shield, color: "text-emerald-400" },
  { title: "Training & Tools", url: "/training", icon: GraduationCap, color: "text-violet-400" },
];

/* ── COMMUNITY: Member-only platform ── */
const communityNav = [
  { title: "Dashboard", url: "/network", icon: LayoutDashboard, color: iconColors.community },
  { title: "My Profile", url: "/network/profile", icon: UserCircle, color: iconColors.community },
  { title: "Communities", url: "/network/communities", icon: Users, color: iconColors.community },
  { title: "Courses", url: "/network/courses", icon: School, color: iconColors.community },
  { title: "Events", url: "/network/events", icon: Calendar, color: iconColors.community },
  { title: "Membership", url: "/network/membership", icon: CreditCard, color: iconColors.community },
  { title: "Refer & Earn", url: "/network/referrals", icon: Gift, color: "text-amber-400" },
];

/* ── APPS: Tools & utilities ── */
const appsNav = [
  { title: "FocusOS", url: "/focusos-app", icon: Target, color: "text-cyan-400" },
  { title: "FocusOS HR", url: "/focusos-hr", icon: ShieldCheck, color: "text-cyan-400" },
  { title: "Prism Budget", url: "/prism-budget", icon: PieChart, color: "text-cyan-400" },
  { title: "FocusOS Capital", url: "/financial-command-center", icon: BarChart3, color: "text-cyan-400" },
  { title: "Clarity", url: "/clarity-app", icon: Wand2, color: "text-cyan-400" },
  { title: "Sacred Greeks Life", url: "/sacredgreeks-site", icon: Heart, color: "text-cyan-400" },
];

/* ── RESOURCES: Quick utilities ── */
const resourcesNav = [
  { title: "Free Guide", url: "/free-guide", icon: FileDown, color: iconColors.resources },
  { title: "ROI Calculator", url: "/roi-calculator", icon: Calculator, color: iconColors.resources },
  { title: "Quizzes", url: "/quizzes", icon: Sparkles, color: iconColors.resources },
  { title: "Price Sheet", url: "/price-sheet", icon: Layers, color: iconColors.resources },
  { title: "Webinar", url: "/webinar", icon: Presentation, color: iconColors.resources },
  { title: "Pay Now", url: "/pay", icon: CreditCard, color: iconColors.resources },
];

/* ── ADMIN: Consolidated admin hub ── */
const adminNav = [
  { title: "Admin Hub", url: "/admin", icon: Settings, color: iconColors.admin },
  { title: "Content Studio", url: "/content-admin", icon: PenLine, color: iconColors.admin },
  { title: "Proposals", url: "/admin/proposals", icon: FileText, color: iconColors.admin },
  { title: "Clients & Invoices", url: "/clients", icon: Receipt, color: iconColors.admin },
];

const socialLinks = [
  { href: "https://www.linkedin.com/in/coachlyman", icon: Linkedin, label: "LinkedIn" },
  { href: "https://www.instagram.com/coachlyman", icon: Instagram, label: "Instagram" },
  { href: "https://x.com/Lymanmontgomery", label: "X", customIcon: true },
  { href: "https://www.youtube.com/@coachlyman", icon: Youtube, label: "YouTube" },
  { href: "https://sacredgreeks.jellypod.com", icon: Podcast, label: "Podcast" },
];

export function AppSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;
  const [isAdmin, setIsAdmin] = useState(false);
  const [roleLoading, setRoleLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const checkAdmin = async (userIdFromEvent?: string | null) => {
      setRoleLoading(true);
      const resolvedUserId = userIdFromEvent ?? (await supabase.auth.getSession()).data.session?.user?.id ?? null;

      if (!resolvedUserId) {
        if (!cancelled) { setIsAdmin(false); setIsAuthenticated(false); setRoleLoading(false); }
        return;
      }

      if (!cancelled) setIsAuthenticated(true);

      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", resolvedUserId)
        .eq("role", "admin")
        .maybeSingle();

      if (!cancelled) { setIsAdmin(!!data); setRoleLoading(false); }
    };

    void checkAdmin();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      void checkAdmin(session?.user?.id ?? null);
    });

    return () => { cancelled = true; subscription.unsubscribe(); };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out successfully");
    navigate("/");
  };

  const isActive = (path: string) => currentPath === path || (path !== "/" && currentPath.startsWith(path));

  const renderNavItem = (item: { title: string; url: string; icon: any; color?: string; external?: boolean }) => (
    <SidebarMenuItem key={item.title + item.url}>
      <SidebarMenuButton asChild isActive={!item.external && isActive(item.url)} tooltip={item.title}>
        {item.external ? (
          <a href={item.url} target="_blank" rel="noopener noreferrer">
            <item.icon className={`shrink-0 ${item.color || ""}`} />
            <span>{item.title}</span>
            <ExternalLink className="ml-auto h-3 w-3 opacity-40 shrink-0" />
          </a>
        ) : (
          <Link to={item.url}>
            <item.icon className={`shrink-0 ${item.color || ""}`} />
            <span>{item.title}</span>
          </Link>
        )}
      </SidebarMenuButton>
    </SidebarMenuItem>
  );

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border bg-dark-section text-dark-section-foreground" aria-label="Main navigation">
      <SidebarHeader className="px-4 py-5 border-b border-white/10 bg-dark-section">
        <Link to="/" className="flex items-center gap-2 group">
          <img src={logo} alt="CoachLyman.com" className="h-8 w-auto group-data-[collapsible=icon]:h-6 transition-transform duration-300 group-hover:scale-105" width={160} height={32} />
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-1 bg-dark-section text-dark-section-foreground">
        {/* Discover */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-[11px] uppercase tracking-[0.12em] text-sky-400/70 font-body font-semibold">Discover</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{discoverNav.map(renderNavItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator className="opacity-30" />

        {/* Pathways */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-[11px] uppercase tracking-[0.12em] text-amber-400/70 font-body font-semibold">Pathways</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{servicesNav.map(renderNavItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator className="opacity-30" />

        {/* Community — show to all but most useful for members */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-[11px] uppercase tracking-[0.12em] text-emerald-400/70 font-body font-semibold">Community</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {!isAuthenticated && (
                <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive={isActive("/join")} tooltip="Join the Network">
                    <Link to="/join">
                      <Users className={`shrink-0 ${iconColors.community}`} />
                      <span>Join the Network</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
              {isAuthenticated && communityNav.map(renderNavItem)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator className="opacity-30" />

        {/* Apps — auth-only */}
        {isAuthenticated && (
          <>
            <SidebarSeparator className="opacity-30" />
            <SidebarGroup>
              <SidebarGroupLabel className="text-[11px] uppercase tracking-[0.12em] text-cyan-400/70 font-body font-semibold">Apps</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>{appsNav.map(renderNavItem)}</SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        )}

        <SidebarSeparator className="opacity-30" />

        {/* Resources */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-[11px] uppercase tracking-[0.12em] text-violet-400/70 font-body font-semibold">Resources</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{resourcesNav.map(renderNavItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Admin */}
        {!roleLoading && isAdmin && (
          <>
            <SidebarSeparator className="opacity-30" />
            <SidebarGroup>
              <SidebarGroupLabel className="text-[11px] uppercase tracking-[0.12em] text-rose-400/70 font-body font-semibold">Admin</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>{adminNav.map(renderNavItem)}</SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        )}
      </SidebarContent>

      <SidebarFooter className="p-3 border-t border-white/10 bg-dark-section">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Book a Clarity Call">
              <a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer" className="!bg-accent/10 !text-accent hover:!bg-accent/20 font-semibold transition-colors duration-200">
                <Calendar className="shrink-0" />
                <span className="font-semibold font-body">Book a Clarity Call</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
          {!isAuthenticated && (
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={isActive("/login")} tooltip="Sign In / Join">
                <Link to="/login" className="!text-accent font-semibold">
                  <LogOut className="shrink-0 rotate-180" />
                  <span>Sign In / Join</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
          {isAuthenticated && (
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Sign Out" onClick={handleLogout} className="text-muted-foreground hover:text-destructive transition-colors duration-200">
                <LogOut className="shrink-0" />
                <span>Sign Out</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
        </SidebarMenu>

        <div className="flex items-center justify-center gap-3 mt-2 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:gap-2">
          {socialLinks.map((link) => (
            <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" className="text-sidebar-foreground/40 hover:text-accent transition-colors duration-200" title={link.label}>
              {link.customIcon ? (
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              ) : (
                link.icon && <link.icon className="w-4 h-4" />
              )}
            </a>
          ))}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Home, BookOpen, Shield, Users, Mic, HelpCircle, ClipboardList, Calendar,
  Linkedin, Youtube, Instagram, Podcast, ExternalLink, FileText, Bot, Target,
  Clock, Settings, ImageIcon, Video, FolderOpen, CreditCard, Receipt, LogOut,
  Newspaper, Globe, PenLine, Sparkles, GraduationCap, Zap,
} from "lucide-react";
import { toast } from "sonner";
import logo from "@/assets/coachlyman-logo.png";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton,
  SidebarMenuItem, SidebarSeparator,
} from "@/components/ui/sidebar";

/* ── Explore: primary visitor navigation ── */
const exploreNav = [
  { title: "Home", url: "/", icon: Home },
  { title: "Sacred Greeks", url: "/sacred-greeks", icon: BookOpen },
  { title: "Books", url: "/books", icon: BookOpen },
  { title: "Blog", url: "/blog", icon: PenLine },
  { title: "Press & Media", url: "/press", icon: Newspaper },
  { title: "Medium Articles", url: "https://medium.com/@Lymanmontgomery", icon: PenLine, external: true },
  { title: "FAQs", url: "/faqs", icon: HelpCircle },
  { title: "Training & Tools", url: "/training", icon: GraduationCap },
];

/* ── Ecosystem: core brand pillars ── */
const ecosystemNav = [
  { title: "Focused Driven Coaching", url: "/focus-driven-coaching", icon: Target },
  { title: "Sacred Greeks", url: "/sacred-greeks", icon: BookOpen },
  { title: "Focused Driven Compliance", url: "/focused-driven-compliance", icon: Shield },
];

/* ── Apps: embedded app pages ── */
const appsNav = [
  { title: "FocusOS App", url: "/focusos-app", icon: Target },
  { title: "Sacred Greeks Life App", url: "/sacredgreeks-site", icon: Globe },
  { title: "Focused Driven Clarity App", url: "/clarity-app", icon: Bot },
];

/* ── Quick Links: utilities ── */
const quickLinksNav = [
  { title: "Quizzes", url: "/quizzes", icon: ClipboardList },
  { title: "Free Guide", url: "/free-guide", icon: Sparkles },
  { title: "Speaking & Workshops", url: "/#training", icon: Mic },
  { title: "Pay Now", url: "/pay", icon: CreditCard },
];

const adminNav = [
  { title: "Admin Dashboard", url: "/admin", icon: Settings },
  { title: "Invoices", url: "/invoices", icon: Receipt },
  { title: "Clients", url: "/clients", icon: Users },
  { title: "Image Generator", url: "/image-generator", icon: ImageIcon },
  { title: "Video Generator", url: "/video-generator", icon: Video },
  { title: "Media Gallery", url: "/media-gallery", icon: FolderOpen },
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

  const renderNavItem = (item: { title: string; url: string; icon: any; external?: boolean }) => (
    <SidebarMenuItem key={item.title}>
      <SidebarMenuButton
        asChild
        isActive={!item.external && isActive(item.url)}
        tooltip={item.title}
        className={`transition-all duration-200 ${!item.external && isActive(item.url) ? '!bg-primary/15 !text-primary font-semibold border-l-2 border-primary' : 'hover:!bg-primary/5'}`}
      >
        {item.external ? (
          <a href={item.url} target="_blank" rel="noopener noreferrer">
            <item.icon className="shrink-0" />
            <span>{item.title}</span>
            <ExternalLink className="ml-auto h-3 w-3 opacity-40 shrink-0" />
          </a>
        ) : (
          <Link to={item.url}>
            <item.icon className="shrink-0" />
            <span>{item.title}</span>
          </Link>
        )}
      </SidebarMenuButton>
    </SidebarMenuItem>
  );

  return (
    <Sidebar collapsible="icon" className="border-r border-border bg-card" aria-label="Main navigation">
      <SidebarHeader className="p-4 border-b border-border">
        <Link to="/" className="flex items-center gap-2">
          <img src={logo} alt="CoachLyman.com" className="h-10 w-auto group-data-[collapsible=icon]:h-7" />
        </Link>
      </SidebarHeader>

      <SidebarContent>
        {/* Explore */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-bold uppercase tracking-[0.15em] text-primary/70">Explore</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{exploreNav.map(renderNavItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        {/* Ecosystem */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-bold uppercase tracking-[0.15em] text-primary/70">Ecosystem</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{ecosystemNav.map(renderNavItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        {/* Apps */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-bold uppercase tracking-[0.15em] text-primary/70">Apps</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{appsNav.map(renderNavItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        {/* Quick Links */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-bold uppercase tracking-[0.15em] text-primary/70">Quick Links</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{quickLinksNav.map(renderNavItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Admin */}
        {!roleLoading && isAdmin && (
          <>
            <SidebarSeparator />
            <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-bold uppercase tracking-[0.15em] text-secondary/70">Admin</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>{adminNav.map(renderNavItem)}</SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        )}
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Book a Clarity Call">
              <a
                href="https://calendly.com/coachlyman"
                target="_blank"
                rel="noopener noreferrer"
                className="!bg-gradient-to-r !from-primary !to-secondary !text-primary-foreground hover:!shadow-[var(--shadow-glow)] transition-all"
              >
                <Zap className="shrink-0" />
                <span className="font-bold">Book a Clarity Call</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
          {isAuthenticated && (
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Sign Out" onClick={handleLogout} className="text-muted-foreground hover:text-destructive">
                <LogOut className="shrink-0" />
                <span>Sign Out</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
        </SidebarMenu>

        <div className="flex items-center justify-center gap-3 mt-3 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:gap-2">
          {socialLinks.map((link) => (
            <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors" title={link.label}>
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

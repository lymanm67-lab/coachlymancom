import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import {
  Home, BookOpen, Shield, Users, Mic, HelpCircle, Calendar,
  Linkedin, Youtube, Instagram, Podcast, ExternalLink,
  Bot, Target, Settings, ImageIcon, Video, FolderOpen,
  CreditCard, Receipt, LogOut, Newspaper, Globe, PenLine, Mail,
  Sparkles, GraduationCap, Compass, Heart, BarChart3,
  BookMarked, Headphones, Calculator, FileDown, Layers,
  LayoutDashboard, TrendingUp, UserCircle, School, Gift, AppWindow,
  Workflow, PieChart, Wand2, AudioLines, Presentation, ShieldCheck, FileText,
  ShoppingBag, Flame, FileSignature, Rocket, SearchCheck, Scissors, Clapperboard,
} from "lucide-react";
import { toast } from "sonner";
import logo from "@/assets/coachlyman-logo-new.png";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton,
  SidebarMenuItem, SidebarMenuSub, SidebarMenuSubItem, SidebarMenuSubButton, SidebarSeparator,
} from "@/components/ui/sidebar";

/* ── Icon color classes by section ── */
const iconColors = {
  explore: "text-sky-400",
  media: "text-indigo-400",
  community: "text-emerald-400",
  apps: "text-cyan-400",
  resources: "text-violet-400",
  admin: "text-rose-400",
};

/* ── NAVIGATE: Entry points ── */
const navigateNav = [
  { title: "Home", url: "/", icon: Home, color: iconColors.explore },
  { title: "Start Here", url: "/start-here", icon: Compass, color: iconColors.explore },
  { title: "Products & Services", url: "/products", icon: ShoppingBag, color: "text-accent" },
];

/* ── SERVICES: Core offerings ── */
const servicesNav = [
  { title: "Coaching", url: "/focus-driven-coaching", icon: Target, color: "text-amber-400" },
  { title: "Faith-based Leadership", url: "/sacred-greeks", icon: Heart, color: "text-rose-400" },
  { title: "Compliance & HR", url: "/focused-driven-compliance", icon: Shield, color: "text-emerald-400" },
];

/* ── MEDIA & EVENTS (lighter commitment — comes before Learn) ── */
const mediaNav = [
  { title: "Blog", url: "/blog", icon: PenLine, color: iconColors.media },
  {
    title: "Podcast",
    url: "/podcast",
    icon: Headphones,
    color: iconColors.media,
    submenu: [
      { title: "Sacred Greeks", url: "/podcast/sacred-greeks" },
      { title: "I Can't to I Will", url: "/podcast/i-cant-to-i-will" },
      { title: "Be a Guest", url: "/podcast/i-cant-to-i-will/be-a-guest" },
    ],
  },
  { title: "Audio Library", url: "/audio-library", icon: AudioLines, color: "text-amber-400" },
  { title: "Press & Media", url: "/press", icon: Newspaper, color: iconColors.media },
  { title: "Events", url: "/webinar", icon: Presentation, color: iconColors.media },
];

/* ── LEARN: Deeper educational content ── */
const learnNav = [
  { title: "Learning Academy", url: "/training", icon: GraduationCap, color: "text-violet-400" },
  { title: "Books", url: "/books", icon: BookMarked, color: iconColors.media },
];

/* ── RESOURCES: Lead magnets & tools ── */
const resourcesNav = [
  { title: "🎁 Welcome Gifts", url: "/gifts", icon: Gift, color: "text-accent" },
  { title: "Free Guide", url: "/free-guide", icon: FileDown, color: iconColors.resources },
  { title: "Free Resources", url: "/free-resources", icon: AppWindow, color: iconColors.resources },
  { title: "Rejection Advantage™", url: "/rejection-advantage", icon: Flame, color: "text-orange-400" },
  { title: "ROI Calculator", url: "/roi-calculator", icon: Calculator, color: iconColors.resources },
  { title: "Price Sheet", url: "/price-sheet", icon: Layers, color: iconColors.resources },
];

/* ── APPS: Tools & utilities (auth-only) ── */
const appsNav = [
  { title: "ERP", url: "/admin/erp", icon: LayoutDashboard, color: iconColors.admin },
  { title: "ScreenDrop", url: "/admin/quick-send", icon: Video, color: "text-pink-400" },
  { title: "WebinarOS", url: "/admin/webinaros", icon: Presentation, color: iconColors.apps },
  { title: "FocusOS", url: "/focusos-app", icon: Target, color: iconColors.apps },
  { title: "FocusOS HR", url: "/focusos-hr", icon: ShieldCheck, color: iconColors.apps },
  { title: "Prism Budget", url: "/prism-budget", icon: PieChart, color: iconColors.apps },
  { title: "FocusOS Capital", url: "/financial-command-center", icon: BarChart3, color: iconColors.apps },
  { title: "Clarity", url: "/clarity-app", icon: Wand2, color: iconColors.apps },
  { title: "Sacred Greeks Life", url: "/sacredgreeks-site", icon: Heart, color: iconColors.apps },
  { title: "StoryCast Academy", url: "https://story-casting-academy.lovable.app", icon: Clapperboard, color: iconColors.apps, external: true },
];

/* ── ADMIN: Content tools ── */
const adminContentNav = [
  { title: "Business OS", url: "/admin/erp", icon: LayoutDashboard, color: iconColors.admin },
  { title: "Admin Dashboard", url: "/admin/dashboard", icon: LayoutDashboard, color: iconColors.admin },
  { title: "Site Directory", url: "/directory", icon: Compass, color: iconColors.admin },
  { title: "Clarity Score", url: "/clarity-score", icon: Sparkles, color: iconColors.admin },
  { title: "Offer Launchpad", url: "/admin/offer-launchpad", icon: Rocket, color: iconColors.admin },
  { title: "Brand Voice", url: "/admin/brand-voice", icon: Mic, color: iconColors.admin },
  { title: "Content Studio", url: "/content-admin", icon: PenLine, color: iconColors.admin },
  { title: "YouTube Outliers", url: "/admin/marketing/creation?tab=outliers", icon: TrendingUp, color: iconColors.admin },
  { title: "Slide Studio", url: "/admin/slides", icon: Presentation, color: iconColors.admin },
  { title: "Marketing Dept", url: "/admin/marketing", icon: Sparkles, color: iconColors.admin },
  { title: "Find Speaking Gigs", url: "/admin/pass/opportunities?find=1", icon: SearchCheck, color: iconColors.admin },
  { title: "Clip Studio", url: "/clip-studio", icon: Scissors, color: iconColors.admin },
];

/* ── ADMIN: Business operations ── */
const adminBizNav = [
  {
    title: "Documents Center",
    url: "/admin/documents",
    icon: FileText,
    color: iconColors.admin,
    submenu: [
      { title: "Proposals", url: "/admin/documents?tab=proposals" },
      { title: "Agreements", url: "/admin/documents?tab=agreements" },
      { title: "Promissory Notes", url: "/admin/documents?tab=promissory" },
      { title: "Loan Portfolio", url: "/admin/documents?tab=portfolio" },
    ],
  },
  { title: "Clients & Invoices", url: "/clients", icon: Receipt, color: iconColors.admin },
  { title: "Affiliates", url: "/admin/affiliates", icon: Gift, color: iconColors.admin },
  { title: "AI Workers", url: "/ai-workers", icon: Bot, color: iconColors.admin },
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
        {/* Navigate */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-[11px] uppercase tracking-[0.12em] text-sky-400/70 font-body font-semibold">Navigate</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{navigateNav.map(renderNavItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator className="opacity-30" />

        {/* Services */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-[11px] uppercase tracking-[0.12em] text-amber-400/70 font-body font-semibold">Services</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{servicesNav.map(renderNavItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator className="opacity-30" />

        {/* Media & Events (lighter commitment — before Learn) */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-[11px] uppercase tracking-[0.12em] text-indigo-400/70 font-body font-semibold">Media & Events</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mediaNav.map((item) =>
                item.submenu ? (
                  <Collapsible key={item.title} asChild defaultOpen={currentPath.startsWith(item.url)} className="group/collapsible">
                    <SidebarMenuItem>
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton isActive={isActive(item.url)} tooltip={item.title} className="cursor-pointer">
                          <item.icon className={`shrink-0 ${item.color || ""}`} />
                          <span>{item.title}</span>
                          <ChevronRight className="ml-auto h-3.5 w-3.5 transition-transform group-data-[state=open]/collapsible:rotate-90" />
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <SidebarMenuSub>
                          {item.submenu.map((sub) => (
                            <SidebarMenuSubItem key={sub.title}>
                              <SidebarMenuSubButton asChild isActive={currentPath + location.search === sub.url}>
                                <Link to={sub.url}>{sub.title}</Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </SidebarMenuItem>
                  </Collapsible>
                ) : (
                  renderNavItem(item)
                )
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator className="opacity-30" />

        {/* Learn (deeper commitment) */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-[11px] uppercase tracking-[0.12em] text-violet-400/70 font-body font-semibold">Learn</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{learnNav.map(renderNavItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator className="opacity-30" />

        {/* Community Hub */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-[11px] uppercase tracking-[0.12em] text-emerald-400/70 font-body font-semibold">Community</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {!isAuthenticated ? (
                <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive={isActive("/join")} tooltip="Join the Network">
                    <Link to="/join">
                      <Users className={`shrink-0 ${iconColors.community}`} />
                      <span>Join the Network</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ) : (
                <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive={isActive("/network")} tooltip="Community Hub">
                    <Link to="/network">
                      <Users className={`shrink-0 ${iconColors.community}`} />
                      <span>Community Hub</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={isActive("/ebn")} tooltip="EBN">
                  <Link to="/ebn">
                    <School className={`shrink-0 ${iconColors.community}`} />
                    <span>EBN</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator className="opacity-30" />

        {/* Apps — auth-only */}
        {isAuthenticated && (
          <>
            <SidebarGroup>
              <SidebarGroupLabel className="text-[11px] uppercase tracking-[0.12em] text-cyan-400/70 font-body font-semibold">Apps</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>{appsNav.map(renderNavItem)}</SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
            <SidebarSeparator className="opacity-30" />
          </>
        )}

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
              <SidebarGroupLabel className="text-[11px] uppercase tracking-[0.12em] text-rose-400/70 font-body font-semibold">Admin · Content</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>{adminContentNav.map(renderNavItem)}</SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
            <SidebarGroup>
              <SidebarGroupLabel className="text-[11px] uppercase tracking-[0.12em] text-rose-400/70 font-body font-semibold">Admin · Business</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {adminBizNav.map((item) =>
                    item.submenu ? (
                      <Collapsible key={item.title} asChild defaultOpen={currentPath.startsWith(item.url)} className="group/collapsible">
                        <SidebarMenuItem>
                          <CollapsibleTrigger asChild>
                            <SidebarMenuButton isActive={isActive(item.url)} tooltip={item.title} className="cursor-pointer">
                              <item.icon className={`shrink-0 ${item.color || ""}`} />
                              <span>{item.title}</span>
                              <ChevronRight className="ml-auto h-3.5 w-3.5 transition-transform group-data-[state=open]/collapsible:rotate-90" />
                            </SidebarMenuButton>
                          </CollapsibleTrigger>
                          <CollapsibleContent>
                            <SidebarMenuSub>
                              {item.submenu.map((sub) => (
                                <SidebarMenuSubItem key={sub.title}>
                                  <SidebarMenuSubButton asChild isActive={currentPath + location.search === sub.url.replace(window.location.origin, "")}>
                                    <Link to={sub.url}>{sub.title}</Link>
                                  </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                              ))}
                            </SidebarMenuSub>
                          </CollapsibleContent>
                        </SidebarMenuItem>
                      </Collapsible>
                    ) : (
                      renderNavItem(item)
                    )
                  )}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        )}
      </SidebarContent>

      <SidebarFooter className="p-3 border-t border-white/10 bg-dark-section">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Book a Clarity Call">
              <a href="https://koalendar.com/e/meet-with-lyman-montgomery" target="_blank" rel="noopener noreferrer" className="!bg-accent/10 !text-accent hover:!bg-accent/20 font-semibold transition-colors duration-200">
                <Calendar className="shrink-0" />
                <span className="font-semibold font-body">Book a Clarity Call</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
          {isAuthenticated && (
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Pay Now">
                <Link to="/pay" className="text-muted-foreground hover:text-foreground transition-colors duration-200">
                  <CreditCard className="shrink-0" />
                  <span>Pay Now</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
          {!isAuthenticated ? (
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={isActive("/login")} tooltip="Sign In / Join">
                <Link to="/login" className="!text-accent font-semibold">
                  <LogOut className="shrink-0 rotate-180" />
                  <span>Sign In / Join</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ) : (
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
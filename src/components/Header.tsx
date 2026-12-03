import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Menu, Calendar, Linkedin, Youtube, Instagram, Podcast, ArrowLeft, Phone, LogIn, CreditCard, User, Users, RotateCcw, GraduationCap } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAudienceSegment } from "@/hooks/useAudienceSegment";
import { segmentNav } from "@/lib/segmentContent";

import { ThemeToggle } from "@/components/ThemeToggle";
import { GlobalSearch } from "@/components/GlobalSearch";
import { NotificationBell } from "@/components/NotificationBell";
import logo from "@/assets/coachlyman-logo-new.png";

const CALENDLY_URL = "https://koalendar.com/e/meet-with-lyman-montgomery";

// Fallback nav for when no segment is set
const defaultNavigateLinks = [
  { to: "/", label: "Home" },
  { to: "/start-here", label: "Start Here" },
  { to: "/about", label: "About" },
  { to: "/products", label: "Products & Services" },
];
const defaultServicesLinks = [
  { to: "/focus-driven-coaching", label: "Coaching" },
  { to: "/sacred-greeks", label: "Faith-based Leadership" },
  { to: "/focused-driven-compliance", label: "Compliance & HR" },
];
const defaultMediaLinks = [
  { to: "/blog", label: "Blog" },
  { to: "/podcast", label: "Podcast" },
  { to: "/audio-library", label: "Audio Library" },
  { to: "/press", label: "Press & Media" },
  { to: "/webinar", label: "Events" },
];

const learnLinks = [
  { to: "/training", label: "Learning Academy" },
  { to: "/books", label: "Books" },
];

const appsLinks = [
  { to: "/focusos-app", label: "FocusOS" },
  { to: "/focusos-hr", label: "FocusOS HR" },
  { to: "/prism-budget", label: "Prism Budget" },
  { to: "/financial-command-center", label: "FocusOS Capital" },
  { to: "/clarity-app", label: "Clarity" },
  { to: "/sacredgreeks-site", label: "Sacred Greeks Life" },
  { to: "https://story-casting-academy.lovable.app", label: "StoryCast Academy", external: true },
  { to: "/affiliate/dashboard", label: "Affiliates" },
];

const socialLinks = [
  { href: "https://www.linkedin.com/in/coachlyman", icon: Linkedin, label: "LinkedIn" },
  { href: "https://www.instagram.com/coachlyman", icon: Instagram, label: "Instagram" },
  { href: "https://x.com/Lymanmontgomery", label: "X", customIcon: true },
  { href: "https://www.youtube.com/@coachlyman", icon: Youtube, label: "YouTube" },
  { href: "https://sacredgreeks.jellypod.com", icon: Podcast, label: "Podcast" },
];

const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === "/";
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const { segment, reset } = useAudienceSegment();

  // Get segment-specific nav or fallback
  const nav = segment ? segmentNav[segment] : null;
  const navigateLinks = nav?.navigate ?? defaultNavigateLinks;
  const servicesLinks = nav?.services ?? defaultServicesLinks;
  const mediaLinks = nav?.media ?? defaultMediaLinks;

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setIsLoggedIn(!!data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_e, session) => {
      setIsLoggedIn(!!session);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const isActive = (path: string) =>
    location.pathname === path || (path !== "/" && location.pathname.startsWith(path));

  const renderLinks = (links: { to: string; label: string; external?: boolean }[]) =>
    links.map((link) => {
      const active = !link.external && isActive(link.to);
      return (
        <DropdownMenuItem key={link.to} asChild>
          {link.external ? (
            <a href={link.to} target="_blank" rel="noopener noreferrer">
              {link.label}
            </a>
          ) : (
            <Link to={link.to} aria-current={active ? "page" : undefined} className={active ? "font-semibold text-foreground" : ""}>
              {link.label}
            </Link>
          )}
        </DropdownMenuItem>
      );
    });

  const handleChangePath = () => {
    reset();
    navigate("/gateway");
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:z-[100] focus:top-2 focus:left-2 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md focus:shadow-lg"
      >
        Skip to main content
      </a>
      <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-border/50 lg:hidden" role="banner">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            {!isHome && (
              <Button
                variant="ghost"
                size="icon"
                className="hover:bg-muted"
                onClick={() => navigate(-1)}
                aria-label="Go back"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
            )}
            <Link to="/" className="flex items-center gap-2 group">
              <img
                src={logo}
                alt="CoachLyman.com – home"
                className="h-10 w-auto transition-transform duration-300 group-hover:scale-105"
                width={152}
                height={40}
              />
            </Link>
          </div>

          <div className="flex items-center gap-1">
            <a
              href={CALENDLY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="sm:inline-flex hidden"
            >
              <Button size="sm" className="bg-dark-section text-dark-section-foreground hover:bg-dark-section/90 font-semibold text-xs h-8 px-3 gap-1.5 shadow-sm">
                <Phone className="w-3.5 h-3.5" />
                Book a Call
              </Button>
            </a>
            <GlobalSearch />
            <NotificationBell />
            <ThemeToggle className="hover:bg-muted" />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative overflow-hidden hover:bg-muted"
                  aria-label="Open navigation menu"
                >
                  <Menu className="w-6 h-6" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-56 max-h-[80vh] overflow-y-auto"
              >
                {/* Navigate */}
                <DropdownMenuLabel className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground/70">
                  Navigate
                </DropdownMenuLabel>
                {renderLinks(navigateLinks)}

                <DropdownMenuSeparator />

                {/* Services */}
                <DropdownMenuLabel className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground/70">
                  Services
                </DropdownMenuLabel>
                {renderLinks(servicesLinks)}

                <DropdownMenuSeparator />

                {/* Media & Events */}
                <DropdownMenuLabel className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground/70">
                  Media & Events
                </DropdownMenuLabel>
                {renderLinks(mediaLinks)}

                {/* Community Hub */}
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to={isLoggedIn ? "/network" : "/join"} className="gap-2">
                    <Users className="w-4 h-4" />
                    {isLoggedIn ? "Community Hub" : "Join Community"}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/ebn" className="gap-2">
                    <GraduationCap className="w-4 h-4" />
                    EBN
                  </Link>
                </DropdownMenuItem>

                {/* Apps — auth only */}
                {isLoggedIn && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground/70">
                      Apps
                    </DropdownMenuLabel>
                    {renderLinks(appsLinks)}
                  </>
                )}

                <DropdownMenuSeparator />

                {/* Account */}
                {!isLoggedIn ? (
                  <DropdownMenuItem asChild>
                    <Link to="/login" className="font-semibold text-foreground gap-2">
                      <LogIn className="w-4 h-4" />
                      Sign In / Join
                    </Link>
                  </DropdownMenuItem>
                ) : (
                  <>
                    <DropdownMenuItem asChild>
                      <Link to="/pay" className="gap-2">
                        <CreditCard className="w-4 h-4" />
                        Pay Now
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/network/profile" className="gap-2">
                        <User className="w-4 h-4" />
                        My Profile
                      </Link>
                    </DropdownMenuItem>
                  </>
                )}

                <DropdownMenuSeparator />

                {/* Change My Path */}
                {segment && (
                  <DropdownMenuItem onClick={handleChangePath} className="gap-2 text-accent cursor-pointer">
                    <RotateCcw className="w-4 h-4" />
                    Change My Path
                  </DropdownMenuItem>
                )}

                {segment && <DropdownMenuSeparator />}

                {/* CTA */}
                <div className="p-2">
                  <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" className="block">
                    <Button className="w-full bg-dark-section text-dark-section-foreground hover:bg-dark-section/90 font-semibold h-9 text-xs shadow-sm">
                      <Calendar className="w-3.5 h-3.5 mr-1.5" />
                      Book a Clarity Call
                    </Button>
                  </a>
                </div>

                {/* Socials */}
                <div className="flex items-center justify-center gap-3 px-2 pb-2">
                  {socialLinks.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-foreground transition-colors"
                      aria-label={link.label}
                    >
                      {link.customIcon ? (
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                        </svg>
                      ) : (
                        link.icon && <link.icon className="w-4 h-4" aria-hidden="true" />
                      )}
                    </a>
                  ))}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
      </header>
    </>
  );
};

export default Header;

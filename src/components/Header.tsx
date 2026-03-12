import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Menu, Calendar, Linkedin, Youtube, Instagram, Podcast, ArrowLeft, Phone } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { ThemeToggle } from "@/components/ThemeToggle";
import { GlobalSearch } from "@/components/GlobalSearch";
import { NotificationBell } from "@/components/NotificationBell";
import logo from "@/assets/coachlyman-logo-new.png";

const CALENDLY_URL = "https://calendly.com/coachlyman";

const navSections = [
  {
    label: "Explore",
    links: [
      { to: "/", label: "Home" },
      { to: "/sacred-greeks", label: "Sacred Greeks" },
      { to: "/podcast", label: "Podcast" },
      { to: "/books", label: "Books" },
      { to: "/blog", label: "Blog" },
      { to: "/example-articles", label: "SEO Articles" },
      { to: "/press", label: "Press & Media" },
      { to: "/training", label: "Training & Tools" },
      { to: "/faqs", label: "FAQs" },
    ],
  },
  {
    label: "Ecosystem",
    links: [
      { to: "/focus-driven-coaching", label: "Focused Driven Coaching" },
      { to: "/focused-driven-compliance", label: "Focused Driven Compliance" },
      { href: "https://www.focusosapp.com", label: "FocusOS Coaching ↗" },
      { href: "https://www.focusoshr.com", label: "FocusOS HR ↗" },
      { href: "https://www.sacredgreekslife.com", label: "Sacred Greeks Life ↗" },
      { href: "https://medium.com/@Lymanmontgomery", label: "Medium Articles ↗" },
    ],
  },
  {
    label: "Quick Links",
    links: [
      { to: "/quizzes", label: "Quizzes" },
      { to: "/free-guide", label: "Free Guide" },
      { to: "/pay", label: "Pay Now" },
    ],
  },
];

const socialLinks = [
  { href: "https://www.linkedin.com/in/coachlyman", icon: Linkedin, label: "LinkedIn" },
  { href: "https://www.instagram.com/coachlyman", icon: Instagram, label: "Instagram" },
  { href: "https://x.com/Lymanmontgomery", label: "X", customIcon: true },
  { href: "https://www.youtube.com/@coachlyman", icon: Youtube, label: "YouTube" },
  { href: "https://sacredgreeks.jellypod.com", icon: Podcast, label: "Podcast" },
];

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === "/";

  const handleLinkClick = () => setIsOpen(false);

  const openCalendly = () => {
    window.open(CALENDLY_URL, "_blank", "noopener,noreferrer");
  };

  const isActive = (path: string) =>
    location.pathname === path || (path !== "/" && location.pathname.startsWith(path));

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
                className="hover:bg-accent/10"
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
              <Button size="sm" className="btn-premium font-semibold text-xs h-8 px-3 gap-1.5">
                <Phone className="w-3.5 h-3.5" />
                Book a Call
              </Button>
            </a>
            <GlobalSearch />
            <NotificationBell />
            <ThemeToggle className="hover:bg-accent/10" />
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative overflow-hidden hover:bg-accent/10"
                  aria-label="Open navigation menu"
                >
                  <Menu className="w-6 h-6" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-[320px] sm:w-[380px] p-0 bg-background/95 backdrop-blur-xl border-l border-border/50"
              >
                <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                <div className="flex flex-col h-full">
                  {/* Logo header */}
                  <div className="flex items-center p-5 border-b border-border/50">
                    <img src={logo} alt="CoachLyman.com" className="h-10 w-auto" width={152} height={40} />
                  </div>

                  {/* Nav sections */}
                  <nav className="flex-1 overflow-y-auto py-2" aria-label="Mobile navigation">
                    {navSections.map((section) => (
                      <div key={section.label} className="mb-1">
                        <div className="px-5 pt-4 pb-1.5">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-muted-foreground/70 font-body">
                            {section.label}
                          </span>
                        </div>
                        <ul>
                          {section.links.map((link) => {
                            const active = link.to ? isActive(link.to) : false;
                            return (
                              <li key={link.label}>
                                {link.to ? (
                                  <Link
                                    to={link.to}
                                    onClick={handleLinkClick}
                                    aria-current={active ? "page" : undefined}
                                    className={`flex items-center gap-3 px-5 py-2.5 min-h-[44px] text-[15px] font-medium transition-all duration-200 active:scale-[0.98] ${
                                      active
                                        ? "text-accent bg-accent/8 border-l-2 border-accent"
                                        : "text-foreground/80 hover:text-foreground hover:bg-muted/50 border-l-2 border-transparent"
                                    }`}
                                  >
                                    <span>{link.label}</span>
                                    {active && (
                                      <ChevronRight className="w-3.5 h-3.5 ml-auto text-accent/60" />
                                    )}
                                  </Link>
                                ) : (
                                  <a
                                    href={link.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={handleLinkClick}
                                    className="flex items-center gap-3 px-5 py-2.5 text-[14px] text-foreground/60 hover:text-foreground hover:bg-muted/50 transition-all duration-200 border-l-2 border-transparent"
                                  >
                                    <span>{link.label}</span>
                                  </a>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </nav>

                  {/* CTA + Socials footer */}
                  <div className="p-5 border-t border-border/50 bg-muted/20">
                    <Button
                      className="w-full btn-premium font-semibold h-11 text-[15px]"
                      onClick={() => {
                        handleLinkClick();
                        openCalendly();
                      }}
                    >
                      <Calendar className="w-4 h-4 mr-2" />
                      Book a Clarity Call
                    </Button>

                    <ul className="flex items-center justify-center gap-4 mt-4 list-none" aria-label="Social media links">
                      {socialLinks.map((link) => (
                        <li key={link.label}>
                          <a
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-muted-foreground hover:text-accent transition-colors duration-200"
                            aria-label={link.label}
                          >
                            {link.customIcon ? (
                              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                              </svg>
                            ) : (
                              link.icon && <link.icon className="w-5 h-5" aria-hidden="true" />
                            )}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
      </header>
    </>
  );
};

export default Header;

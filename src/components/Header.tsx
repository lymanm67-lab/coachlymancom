import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Calendar, Linkedin, Youtube, Instagram, Podcast, Zap } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import logo from "@/assets/coachlyman-logo.png";

const CALENDLY_URL = "https://calendly.com/coachlyman";

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLinkClick = () => {
    setIsOpen(false);
  };

  const openCalendly = () => {
    window.open(CALENDLY_URL, "_blank", "noopener,noreferrer");
  };

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 backdrop-blur-md lg:hidden transition-all duration-300 ${scrolled ? 'bg-foreground/95 border-b border-foreground/20 shadow-lg' : 'bg-foreground/70 border-b border-transparent'}`}>
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="CoachLyman.com" className="h-10 w-auto brightness-0 invert" />
          </Link>

          {/* Mobile Navigation */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-background hover:bg-background/10">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[350px] p-0 bg-foreground border-foreground/20">
              <div className="flex flex-col h-full">
                <div className="flex items-center justify-between p-4 border-b border-background/10">
                  <img src={logo} alt="CoachLyman.com" className="h-10 w-auto brightness-0 invert" />
                </div>
                
                <nav className="flex-1 p-4 overflow-y-auto" aria-label="Mobile navigation">
                  <ul className="space-y-1">
                    {[
                      { to: "/", label: "Home", delay: 0 },
                      { to: "/sacred-greeks", label: "Sacred Greeks", delay: 30 },
                      { to: "/books", label: "Books", delay: 60 },
                      { to: "/blog", label: "Blog", delay: 90 },
                      { to: "/press", label: "Press & Media", delay: 120 },
                      { to: "/faqs", label: "FAQs", delay: 150 },
                    ].map((item) => {
                      const isActive = item.to === "/" ? location.pathname === "/" : location.pathname.startsWith(item.to);
                      return (
                      <li key={item.to} className="animate-fade-in" style={{ animationDelay: `${item.delay}ms` }}>
                        <Link to={item.to} onClick={handleLinkClick} className={`block px-4 py-3 rounded-xl transition-all duration-200 font-medium active:scale-[0.98] ${isActive ? 'bg-primary/15 text-primary font-semibold border-l-2 border-primary' : 'text-background/80 hover:bg-background/10 hover:text-background'}`}>
                          {item.label}
                        </Link>
                      </li>
                      );
                    })}
                    
                    <li className="pt-4 pb-1 px-4">
                      <span className="text-xs font-bold text-primary uppercase tracking-[0.15em]">Ecosystem</span>
                    </li>
                    {[
                      { href: "https://www.focusosapp.com", label: "FocusOS Coaching ↗", delay: 180 },
                      { href: "https://www.sacredgreekslife.com", label: "Sacred Greeks Life ↗", delay: 210 },
                    ].map((item) => (
                      <li key={item.href} className="animate-fade-in" style={{ animationDelay: `${item.delay}ms` }}>
                        <a href={item.href} target="_blank" rel="noopener noreferrer" onClick={handleLinkClick} className="block px-4 py-3 rounded-xl text-background/50 hover:bg-background/10 hover:text-background/80 transition-all duration-200 text-sm pl-8 active:scale-[0.98]">
                          {item.label}
                        </a>
                      </li>
                    ))}
                    <li className="animate-fade-in" style={{ animationDelay: '240ms' }}>
                      <Link to="/focused-driven-compliance" onClick={handleLinkClick} className="block px-4 py-3 rounded-xl text-background/50 hover:bg-background/10 hover:text-background/80 transition-all duration-200 text-sm pl-8 active:scale-[0.98]">
                        FocusOS & Compliance
                      </Link>
                    </li>
                    <li className="animate-fade-in" style={{ animationDelay: '270ms' }}>
                      <a href="https://medium.com/@Lymanmontgomery" target="_blank" rel="noopener noreferrer" onClick={handleLinkClick} className="block px-4 py-3 rounded-xl text-background/50 hover:bg-background/10 hover:text-background/80 transition-all duration-200 text-sm pl-8 active:scale-[0.98]">
                        Medium Articles ↗
                      </a>
                    </li>
                  </ul>
                </nav>
                
                <div className="p-4 border-t border-background/10">
                  <Button 
                    className="w-full bg-gradient-to-r from-primary to-secondary text-primary-foreground font-bold shadow-[var(--shadow-glow)]"
                    onClick={() => { handleLinkClick(); openCalendly(); }}
                  >
                    <Zap className="w-4 h-4 mr-2" />
                    Book a Clarity Call
                  </Button>
                  
                  <div className="flex items-center justify-center gap-4 mt-4">
                    {[
                      { href: "https://www.linkedin.com/in/coachlyman", icon: Linkedin },
                      { href: "https://www.instagram.com/coachlyman", icon: Instagram },
                      { href: "https://www.youtube.com/@coachlyman", icon: Youtube },
                      { href: "https://sacredgreeks.jellypod.com", icon: Podcast },
                    ].map((link) => (
                      <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className="text-background/30 hover:text-primary transition-colors">
                        <link.icon className="w-5 h-5" />
                      </a>
                    ))}
                    <a href="https://x.com/Lymanmontgomery" target="_blank" rel="noopener noreferrer" className="text-background/30 hover:text-primary transition-colors">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                    </a>
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};

export default Header;

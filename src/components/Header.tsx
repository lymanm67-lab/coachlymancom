import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Calendar, Linkedin, Youtube, Instagram, Podcast } from "lucide-react";
import { Link } from "react-router-dom";
import logo from "@/assets/coachlyman-logo.png";

const CALENDLY_URL = "https://calendly.com/coachlyman";

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);

  const handleLinkClick = () => {
    setIsOpen(false);
  };

  const openCalendly = () => {
    window.open(CALENDLY_URL, "_blank", "noopener,noreferrer");
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-b border-border lg:hidden">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="CoachLyman.com" className="h-10 w-auto" />
          </Link>

          {/* Mobile Navigation */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[350px] p-0 transition-transform duration-300 ease-out">
              <div className="flex flex-col h-full">
                <div className="flex items-center justify-between p-4 border-b border-border">
                  <img src={logo} alt="CoachLyman.com" className="h-10 w-auto" />
                </div>
                
                <nav className="flex-1 p-4 overflow-y-auto" aria-label="Mobile navigation">
                  <ul className="space-y-1">
                    <li className="animate-fade-in" style={{ animationDelay: '0ms' }}>
                      <Link to="/" onClick={handleLinkClick} className="block px-4 py-3 rounded-lg text-foreground hover:bg-muted transition-all duration-200 font-medium active:scale-[0.98]">
                        Home
                      </Link>
                    </li>
                    <li className="animate-fade-in" style={{ animationDelay: '30ms' }}>
                      <Link to="/sacred-greeks" onClick={handleLinkClick} className="block px-4 py-3 rounded-lg text-foreground hover:bg-muted transition-all duration-200 font-medium active:scale-[0.98]">
                        Sacred Greeks
                      </Link>
                    </li>
                    <li className="animate-fade-in" style={{ animationDelay: '60ms' }}>
                      <Link to="/books" onClick={handleLinkClick} className="block px-4 py-3 rounded-lg text-foreground hover:bg-muted transition-all duration-200 font-medium active:scale-[0.98]">
                        Books
                      </Link>
                    </li>
                    <li className="animate-fade-in" style={{ animationDelay: '90ms' }}>
                      <Link to="/blog" onClick={handleLinkClick} className="block px-4 py-3 rounded-lg text-foreground hover:bg-muted transition-all duration-200 font-medium active:scale-[0.98]">
                        Blog
                      </Link>
                    </li>
                    <li className="animate-fade-in" style={{ animationDelay: '120ms' }}>
                      <Link to="/press" onClick={handleLinkClick} className="block px-4 py-3 rounded-lg text-foreground hover:bg-muted transition-all duration-200 font-medium active:scale-[0.98]">
                        Press & Media
                      </Link>
                    </li>
                    <li className="animate-fade-in" style={{ animationDelay: '150ms' }}>
                      <Link to="/faqs" onClick={handleLinkClick} className="block px-4 py-3 rounded-lg text-foreground hover:bg-muted transition-all duration-200 font-medium active:scale-[0.98]">
                        FAQs
                      </Link>
                    </li>
                    
                    <li className="pt-2 pb-1 px-4"><span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Ecosystem</span></li>
                    <li className="animate-fade-in" style={{ animationDelay: '180ms' }}>
                      <a href="https://www.focusosapp.com" target="_blank" rel="noopener noreferrer" onClick={handleLinkClick} className="block px-4 py-3 rounded-lg text-foreground/70 hover:bg-muted transition-all duration-200 text-sm pl-8 active:scale-[0.98]">
                        FocusOS Coaching ↗
                      </a>
                    </li>
                    <li className="animate-fade-in" style={{ animationDelay: '210ms' }}>
                      <a href="https://www.sacredgreekslife.com" target="_blank" rel="noopener noreferrer" onClick={handleLinkClick} className="block px-4 py-3 rounded-lg text-foreground/70 hover:bg-muted transition-all duration-200 text-sm pl-8 active:scale-[0.98]">
                        Sacred Greeks Life ↗
                      </a>
                    </li>
                    <li className="animate-fade-in" style={{ animationDelay: '240ms' }}>
                      <Link to="/focused-driven-compliance" onClick={handleLinkClick} className="block px-4 py-3 rounded-lg text-foreground/70 hover:bg-muted transition-all duration-200 text-sm pl-8 active:scale-[0.98]">
                        FocusOS & Compliance
                      </Link>
                    </li>
                    <li className="animate-fade-in" style={{ animationDelay: '270ms' }}>
                      <a href="https://medium.com/@Lymanmontgomery" target="_blank" rel="noopener noreferrer" onClick={handleLinkClick} className="block px-4 py-3 rounded-lg text-foreground/70 hover:bg-muted transition-all duration-200 text-sm pl-8 active:scale-[0.98]">
                        Medium Articles ↗
                      </a>
                    </li>
                  </ul>
                </nav>
                
                <div className="p-4 border-t border-border bg-muted/30">
                  <Button 
                    className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold"
                    onClick={() => { handleLinkClick(); openCalendly(); }}
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    Book a Clarity Call
                  </Button>
                  
                  <div className="flex items-center justify-center gap-4 mt-4">
                    <a href="https://www.linkedin.com/in/coachlyman" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-accent transition-colors">
                      <Linkedin className="w-5 h-5" />
                    </a>
                    <a href="https://www.instagram.com/coachlyman" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-accent transition-colors">
                      <Instagram className="w-5 h-5" />
                    </a>
                    <a href="https://x.com/Lymanmontgomery" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-accent transition-colors">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                    </a>
                    <a href="https://www.youtube.com/@coachlyman" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-accent transition-colors">
                      <Youtube className="w-5 h-5" />
                    </a>
                    <a href="https://sacredgreeks.jellypod.com" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-accent transition-colors" title="Podcast">
                      <Podcast className="w-5 h-5" />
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

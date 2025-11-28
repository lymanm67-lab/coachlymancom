import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Target, Heart, Shield, BookOpen, Calendar, FileText } from "lucide-react";
import logo from "@/assets/coachlyman-logo.png";

const navLinks = [
  { href: "#what-we-do", label: "Services", icon: Target },
  { href: "#about", label: "About", icon: Heart },
  { href: "#training", label: "Speaking", icon: Shield },
  { href: "/blog", label: "Blog", icon: FileText },
  { href: "/sacred-not-sinful", label: "Sacred Not Sinful", icon: BookOpen },
];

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
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <a href="/" className="flex items-center">
            <img src={logo} alt="CoachLyman.com" className="h-10 w-auto" />
          </a>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a 
                key={link.href}
                href={link.href} 
                className="text-foreground hover:text-accent transition-colors font-medium"
              >
                {link.label}
              </a>
            ))}
          </nav>
          
          <div className="flex items-center gap-4">
            <Button 
              onClick={openCalendly}
              className="hidden sm:flex bg-accent hover:bg-accent/90 text-white font-semibold"
            >
              <Calendar className="w-4 h-4 mr-2" />
              Book Clarity Call
            </Button>
            
            {/* Mobile Navigation */}
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[350px] p-0">
                <div className="flex flex-col h-full">
                  {/* Mobile Header */}
                  <div className="flex items-center justify-between p-4 border-b border-border">
                    <img src={logo} alt="CoachLyman.com" className="h-8 w-auto" />
                  </div>
                  
                  {/* Mobile Navigation Links */}
                  <nav className="flex-1 p-4">
                    <ul className="space-y-2">
                      {navLinks.map((link, index) => {
                        const Icon = link.icon;
                        return (
                          <li key={link.href}>
                            <a
                              href={link.href}
                              onClick={handleLinkClick}
                              className="flex items-center gap-3 px-4 py-3 rounded-lg text-foreground hover:bg-accent/10 hover:text-accent transition-all font-medium"
                              style={{ animationDelay: `${index * 50}ms` }}
                            >
                              <Icon className="w-5 h-5 text-accent" />
                              {link.label}
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </nav>
                  
                  {/* Mobile CTA */}
                  <div className="p-4 border-t border-border bg-muted/30">
                    <Button 
                      className="w-full bg-accent hover:bg-accent/90 text-white font-semibold"
                      onClick={() => {
                        handleLinkClick();
                        openCalendly();
                      }}
                    >
                      <Calendar className="w-4 h-4 mr-2" />
                      Book Clarity Call
                    </Button>
                    <p className="text-xs text-muted-foreground text-center mt-3">
                      Focus is Freedom.
                    </p>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Menu, Calendar, ChevronDown, Linkedin, Youtube, Instagram } from "lucide-react";
import { Link } from "react-router-dom";
import logo from "@/assets/coachlyman-logo.png";

const CALENDLY_URL = "https://calendly.com/coachlyman";

const servicesDropdown = [
  { href: "/focus-driven-coaching", label: "Focused Driven Coaching™" },
  { href: "/sacred-greeks", label: "Sacred Greeks Movement™" },
  { href: "/focused-driven-compliance", label: "Focused Driven Compliance™" },
];

const aboutDropdown = [
  { href: "#about", label: "About Dr. Lyman" },
  { href: "#training", label: "Speaking & Workshops" },
];

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);

  const handleLinkClick = () => {
    setIsOpen(false);
  };

  const openCalendly = () => {
    window.open(CALENDLY_URL, "_blank", "noopener,noreferrer");
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="CoachLyman.com" className="h-12 w-auto" />
          </Link>
          
          {/* Desktop Navigation */}
          <NavigationMenu className="hidden lg:flex">
            <NavigationMenuList className="gap-1">
              <NavigationMenuItem>
                <Link to="/" className="px-4 py-2 text-foreground hover:text-accent transition-colors font-medium">
                  Home
                </Link>
              </NavigationMenuItem>
              
              <NavigationMenuItem>
                <NavigationMenuTrigger className="bg-transparent hover:bg-transparent hover:text-accent data-[state=open]:bg-transparent font-medium">
                  Services
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="w-[280px] p-2">
                    {servicesDropdown.map((item) => (
                      <li key={item.href}>
                        <NavigationMenuLink asChild>
                          <Link
                            to={item.href}
                            className="block px-4 py-3 text-sm hover:bg-muted rounded-md transition-colors"
                          >
                            {item.label}
                          </Link>
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <a href="#contact" className="px-4 py-2 text-foreground hover:text-accent transition-colors font-medium">
                  Connect
                </a>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuTrigger className="bg-transparent hover:bg-transparent hover:text-accent data-[state=open]:bg-transparent font-medium">
                  About
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="w-[240px] p-2">
                    {aboutDropdown.map((item) => (
                      <li key={item.href}>
                        <NavigationMenuLink asChild>
                          <a
                            href={item.href}
                            className="block px-4 py-3 text-sm hover:bg-muted rounded-md transition-colors"
                          >
                            {item.label}
                          </a>
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <Link to="/blog" className="px-4 py-2 text-foreground hover:text-accent transition-colors font-medium">
                  Blog
                </Link>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <Link to="/sacred-not-sinful" className="px-4 py-2 text-foreground hover:text-accent transition-colors font-medium">
                  Books
                </Link>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
          
          <div className="hidden lg:flex items-center gap-4">
            {/* Social Icons */}
            <div className="flex items-center gap-3">
              <a 
                href="https://www.linkedin.com/in/coachlyman" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-foreground/70 hover:text-accent transition-colors"
              >
                <Linkedin className="w-5 h-5" />
              </a>
              <a 
                href="https://www.instagram.com/coachlyman" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-foreground/70 hover:text-accent transition-colors"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a 
                href="https://www.youtube.com/@coachlyman" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-foreground/70 hover:text-accent transition-colors"
              >
                <Youtube className="w-5 h-5" />
              </a>
            </div>
          </div>
          
          {/* Mobile Navigation */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[350px] p-0">
              <div className="flex flex-col h-full">
                {/* Mobile Header */}
                <div className="flex items-center justify-between p-4 border-b border-border">
                  <img src={logo} alt="CoachLyman.com" className="h-10 w-auto" />
                </div>
                
                {/* Mobile Navigation Links */}
                <nav className="flex-1 p-4 overflow-y-auto">
                  <ul className="space-y-1">
                    <li>
                      <Link
                        to="/"
                        onClick={handleLinkClick}
                        className="block px-4 py-3 rounded-lg text-foreground hover:bg-muted transition-all font-medium"
                      >
                        Home
                      </Link>
                    </li>
                    
                    <li className="pt-2">
                      <span className="px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Services
                      </span>
                      <ul className="mt-2 space-y-1">
                        {servicesDropdown.map((item) => (
                          <li key={item.href}>
                            <Link
                              to={item.href}
                              onClick={handleLinkClick}
                              className="block px-4 py-2 rounded-lg text-foreground/80 hover:bg-muted hover:text-accent transition-all text-sm"
                            >
                              {item.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </li>

                    <li>
                      <a
                        href="#contact"
                        onClick={handleLinkClick}
                        className="block px-4 py-3 rounded-lg text-foreground hover:bg-muted transition-all font-medium"
                      >
                        Connect
                      </a>
                    </li>

                    <li>
                      <a
                        href="#about"
                        onClick={handleLinkClick}
                        className="block px-4 py-3 rounded-lg text-foreground hover:bg-muted transition-all font-medium"
                      >
                        About
                      </a>
                    </li>

                    <li>
                      <Link
                        to="/blog"
                        onClick={handleLinkClick}
                        className="block px-4 py-3 rounded-lg text-foreground hover:bg-muted transition-all font-medium"
                      >
                        Blog
                      </Link>
                    </li>

                    <li>
                      <Link
                        to="/sacred-not-sinful"
                        onClick={handleLinkClick}
                        className="block px-4 py-3 rounded-lg text-foreground hover:bg-muted transition-all font-medium"
                      >
                        Books
                      </Link>
                    </li>
                  </ul>
                </nav>
                
                {/* Mobile CTA */}
                <div className="p-4 border-t border-border bg-muted/30">
                  <Button 
                    className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold"
                    onClick={() => {
                      handleLinkClick();
                      openCalendly();
                    }}
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    Book a Clarity Call
                  </Button>
                  
                  {/* Mobile Social Icons */}
                  <div className="flex items-center justify-center gap-4 mt-4">
                    <a 
                      href="https://www.linkedin.com/in/coachlyman" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-accent transition-colors"
                    >
                      <Linkedin className="w-5 h-5" />
                    </a>
                    <a 
                      href="https://www.instagram.com/coachlyman" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-accent transition-colors"
                    >
                      <Instagram className="w-5 h-5" />
                    </a>
                    <a 
                      href="https://www.youtube.com/@coachlyman" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-accent transition-colors"
                    >
                      <Youtube className="w-5 h-5" />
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
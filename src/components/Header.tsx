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
                <Link to="/sacred-greeks" className="px-4 py-2 text-foreground hover:text-accent transition-colors font-medium">
                  Sacred Greeks
                </Link>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <Link to="/focused-driven-compliance" className="px-4 py-2 text-foreground hover:text-accent transition-colors font-medium">
                  FocusOS and Compliance
                </Link>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <a href="https://www.focuseddriven.com" target="_blank" rel="noopener noreferrer" className="px-4 py-2 text-foreground hover:text-accent transition-colors font-medium">
                  Coaching
                </a>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuTrigger className="bg-transparent hover:bg-transparent hover:text-accent data-[state=open]:bg-transparent font-medium">
                  Speaking and Media
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="w-[260px] p-2">
                    <li>
                      <NavigationMenuLink asChild>
                        <a href="#training" className="block px-4 py-3 text-sm hover:bg-muted rounded-md transition-colors">
                          Speaking and Workshops
                        </a>
                      </NavigationMenuLink>
                    </li>
                    <li>
                      <NavigationMenuLink asChild>
                        <Link to="/blog" className="block px-4 py-3 text-sm hover:bg-muted rounded-md transition-colors">
                          Blog
                        </Link>
                      </NavigationMenuLink>
                    </li>
                    <li>
                      <NavigationMenuLink asChild>
                        <Link to="/sacred-not-sinful" className="block px-4 py-3 text-sm hover:bg-muted rounded-md transition-colors">
                          Books
                        </Link>
                      </NavigationMenuLink>
                    </li>
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <Link to="/faqs" className="px-4 py-2 text-foreground hover:text-accent transition-colors font-medium">
                  FAQs
                </Link>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <Link to="/quizzes" className="px-4 py-2 text-foreground hover:text-accent transition-colors font-medium">
                  Quizzes
                </Link>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <Link to="/#about" className="px-4 py-2 text-foreground hover:text-accent transition-colors font-medium">
                  About Dr. Lyman
                </Link>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
          
          <div className="hidden lg:flex items-center gap-4">
            <div className="flex items-center gap-3">
              <a href="https://www.linkedin.com/in/coachlyman" target="_blank" rel="noopener noreferrer" className="text-foreground/70 hover:text-accent transition-colors">
                <Linkedin className="w-5 h-5" />
              </a>
              <a href="https://www.instagram.com/coachlyman" target="_blank" rel="noopener noreferrer" className="text-foreground/70 hover:text-accent transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="https://x.com/Lymanmontgomery" target="_blank" rel="noopener noreferrer" className="text-foreground/70 hover:text-accent transition-colors">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
              </a>
              <a href="https://www.youtube.com/@coachlyman" target="_blank" rel="noopener noreferrer" className="text-foreground/70 hover:text-accent transition-colors">
                <Youtube className="w-5 h-5" />
              </a>
              <a href="https://sacredgreeks.jellypod.com" target="_blank" rel="noopener noreferrer" className="text-foreground/70 hover:text-accent transition-colors" title="Podcast">
                <Podcast className="w-5 h-5" />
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
                <div className="flex items-center justify-between p-4 border-b border-border">
                  <img src={logo} alt="CoachLyman.com" className="h-10 w-auto" />
                </div>
                
                <nav className="flex-1 p-4 overflow-y-auto">
                  <ul className="space-y-1">
                    <li>
                      <Link to="/" onClick={handleLinkClick} className="block px-4 py-3 rounded-lg text-foreground hover:bg-muted transition-all font-medium">
                        Home
                      </Link>
                    </li>
                    <li>
                      <Link to="/sacred-greeks" onClick={handleLinkClick} className="block px-4 py-3 rounded-lg text-foreground hover:bg-muted transition-all font-medium">
                        Sacred Greeks
                      </Link>
                    </li>
                    <li>
                      <Link to="/focused-driven-compliance" onClick={handleLinkClick} className="block px-4 py-3 rounded-lg text-foreground hover:bg-muted transition-all font-medium">
                        FocusOS and Compliance
                      </Link>
                    </li>
                    <li>
                      <a href="https://www.focuseddriven.com" target="_blank" rel="noopener noreferrer" onClick={handleLinkClick} className="block px-4 py-3 rounded-lg text-foreground hover:bg-muted transition-all font-medium">
                        Coaching
                      </a>
                    </li>
                    <li>
                      <Link to="/faqs" onClick={handleLinkClick} className="block px-4 py-3 rounded-lg text-foreground hover:bg-muted transition-all font-medium">
                        FAQs
                      </Link>
                    </li>
                    <li>
                      <Link to="/quizzes" onClick={handleLinkClick} className="block px-4 py-3 rounded-lg text-foreground hover:bg-muted transition-all font-medium">
                        Quizzes
                      </Link>
                    </li>
                    <li>
                      <a href="#training" onClick={handleLinkClick} className="block px-4 py-3 rounded-lg text-foreground hover:bg-muted transition-all font-medium">
                        Speaking and Media
                      </a>
                    </li>
                    <li>
                      <Link to="/#about" onClick={handleLinkClick} className="block px-4 py-3 rounded-lg text-foreground hover:bg-muted transition-all font-medium">
                        About Dr. Lyman
                      </Link>
                    </li>
                    <li>
                      <Link to="/blog" onClick={handleLinkClick} className="block px-4 py-3 rounded-lg text-foreground/70 hover:bg-muted transition-all text-sm pl-8">
                        Blog
                      </Link>
                    </li>
                    <li>
                      <Link to="/sacred-not-sinful" onClick={handleLinkClick} className="block px-4 py-3 rounded-lg text-foreground/70 hover:bg-muted transition-all text-sm pl-8">
                        Books
                      </Link>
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

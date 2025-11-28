import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import logo from "@/assets/coachlyman-logo.png";

const Header = () => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <a href="/" className="flex items-center">
            <img src={logo} alt="CoachLyman.com" className="h-10 w-auto" />
          </a>
          
          <nav className="hidden md:flex items-center gap-8">
            <a href="#what-we-do" className="text-foreground hover:text-accent transition-colors font-medium">
              Services
            </a>
            <a href="#about" className="text-foreground hover:text-accent transition-colors font-medium">
              About
            </a>
            <a href="#training" className="text-foreground hover:text-accent transition-colors font-medium">
              Speaking
            </a>
            <a href="/sacred-not-sinful" className="text-foreground hover:text-accent transition-colors font-medium">
              Sacred Not Sinful
            </a>
          </nav>
          
          <div className="flex items-center gap-4">
            <Button className="bg-accent hover:bg-accent/90 text-white font-semibold">
              Book Clarity Call
            </Button>
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;

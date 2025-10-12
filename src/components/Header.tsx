import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";

const Header = () => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            {/* Logo/Brand */}
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-accent to-accent/70 flex items-center justify-center">
              <span className="text-white font-bold text-xl">C</span>
            </div>
            <a href="/" className="text-2xl font-bold text-foreground">
              COACHLYMAN.COM
            </a>
          </div>
          
          <nav className="hidden md:flex items-center gap-8">
            <a href="#what-we-do" className="text-foreground hover:text-accent transition-colors font-medium">
              What We Do
            </a>
            <a href="#training" className="text-foreground hover:text-accent transition-colors font-medium">
              Training
            </a>
            <a href="#about" className="text-foreground hover:text-accent transition-colors font-medium">
              About Us
            </a>
            <a href="#blog" className="text-foreground hover:text-accent transition-colors font-medium">
              Blog
            </a>
            <a href="/sacred-not-sinful" className="text-foreground hover:text-accent transition-colors font-medium">
              Sacred Not Sinful
            </a>
          </nav>
          
          <div className="flex items-center gap-4">
            <Button className="bg-accent hover:bg-accent/90 text-white font-semibold">
              Book Consultation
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

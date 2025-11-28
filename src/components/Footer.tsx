import { Linkedin, Twitter, Mail, Youtube } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-muted/30 border-t border-border">
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-accent to-accent/70 flex items-center justify-center">
                <span className="text-white font-bold text-xl">C</span>
              </div>
              <h3 className="text-xl font-bold text-foreground">
                COACHLYMAN.COM
              </h3>
            </div>
            <p className="text-muted-foreground">
              Clarity for your calling, your agency, and your influence.
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-muted-foreground hover:text-accent transition-colors">
                <Linkedin className="w-5 h-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-accent transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-accent transition-colors">
                <Youtube className="w-5 h-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-accent transition-colors">
                <Mail className="w-5 h-5" />
              </a>
            </div>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4 text-foreground">Services</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-muted-foreground hover:text-accent transition-colors">Focused Driven Coaching</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-accent transition-colors">Sacred Greeks Movement</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-accent transition-colors">Focused Driven Compliance</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-accent transition-colors">Shattered Masks Journey</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4 text-foreground">Resources</h4>
            <ul className="space-y-2">
              <li><a href="#about" className="text-muted-foreground hover:text-accent transition-colors">About Dr. Lyman</a></li>
              <li><a href="#training" className="text-muted-foreground hover:text-accent transition-colors">Speaking & Workshops</a></li>
              <li><a href="/sacred-not-sinful" className="text-muted-foreground hover:text-accent transition-colors">Sacred Not Sinful Book</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-accent transition-colors">Training Catalog</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4 text-foreground">Other Ventures</h4>
            <ul className="space-y-2">
              <li><a href="https://www.sacredgreeks.com" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-accent transition-colors">SacredGreeks.com</a></li>
              <li><a href="https://www.focuseddrivencompliance.com" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-accent transition-colors">FocusedDrivenCompliance.com</a></li>
              <li><a href="https://www.shatteredmasks.com" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-accent transition-colors">ShatteredMasks.com</a></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-border mt-8 pt-8 text-center text-muted-foreground text-sm">
          <p>&copy; {new Date().getFullYear()} CoachLyman.com. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

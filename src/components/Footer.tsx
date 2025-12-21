import { Linkedin, Youtube, Mail, Instagram, Podcast } from "lucide-react";
import { Link } from "react-router-dom";
import logo from "@/assets/coachlyman-logo.png";

const Footer = () => {
  return (
    <footer className="bg-dark-section text-dark-section-foreground">
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <Link to="/" className="block">
              <img src={logo} alt="CoachLyman.com" className="h-12 w-auto brightness-0 invert" />
            </Link>
            <p className="text-dark-section-foreground/70 font-body">
              Clarity for your calling, your agency, and your influence.
            </p>
            <div className="flex gap-4">
              <a 
                href="https://www.linkedin.com/in/coachlyman" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-dark-section-foreground/60 hover:text-accent transition-colors"
              >
                <Linkedin className="w-5 h-5" />
              </a>
              <a 
                href="https://www.instagram.com/coachlyman" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-dark-section-foreground/60 hover:text-accent transition-colors"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a 
                href="https://www.youtube.com/@coachlyman" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-dark-section-foreground/60 hover:text-accent transition-colors"
              >
                <Youtube className="w-5 h-5" />
              </a>
              <a 
                href="mailto:info@coachlyman.com" 
                className="text-dark-section-foreground/60 hover:text-accent transition-colors"
              >
                <Mail className="w-5 h-5" />
              </a>
            </div>
          </div>
          
          <div>
            <h4 className="font-heading font-semibold mb-4 text-dark-section-foreground">Services</h4>
            <ul className="space-y-2 font-body">
              <li>
                <Link to="/focus-driven-coaching" className="text-dark-section-foreground/70 hover:text-accent transition-colors">
                  Focused Driven Coaching
                </Link>
              </li>
              <li>
                <Link to="/sacred-greeks" className="text-dark-section-foreground/70 hover:text-accent transition-colors">
                  Sacred Greeks Movement
                </Link>
              </li>
              <li>
                <Link to="/focused-driven-compliance" className="text-dark-section-foreground/70 hover:text-accent transition-colors">
                  Focused Driven Compliance
                </Link>
              </li>
              <li>
                <a href="https://www.shatteredmasks.com" target="_blank" rel="noopener noreferrer" className="text-dark-section-foreground/70 hover:text-accent transition-colors">
                  Shattered Masks Journey
                </a>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-heading font-semibold mb-4 text-dark-section-foreground">Resources</h4>
            <ul className="space-y-2 font-body">
              <li>
                <a href="#about" className="text-dark-section-foreground/70 hover:text-accent transition-colors">
                  About Dr. Lyman
                </a>
              </li>
              <li>
                <a href="#training" className="text-dark-section-foreground/70 hover:text-accent transition-colors">
                  Speaking & Workshops
                </a>
              </li>
              <li>
                <Link to="/sacred-not-sinful" className="text-dark-section-foreground/70 hover:text-accent transition-colors">
                  Sacred Not Sinful Book
                </Link>
              </li>
              <li>
                <Link to="/blog" className="text-dark-section-foreground/70 hover:text-accent transition-colors">
                  Blog
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-heading font-semibold mb-4 text-dark-section-foreground">Other Ventures</h4>
            <ul className="space-y-2 font-body">
              <li>
                <a href="https://www.sacredgreeks.com" target="_blank" rel="noopener noreferrer" className="text-dark-section-foreground/70 hover:text-accent transition-colors">
                  SacredGreeks.com
                </a>
              </li>
              <li>
                <a href="https://www.focuseddrivencompliance.com" target="_blank" rel="noopener noreferrer" className="text-dark-section-foreground/70 hover:text-accent transition-colors">
                  FocusedDrivenCompliance.com
                </a>
              </li>
              <li>
                <a href="https://www.shatteredmasks.com" target="_blank" rel="noopener noreferrer" className="text-dark-section-foreground/70 hover:text-accent transition-colors">
                  ShatteredMasks.com
                </a>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-dark-section-foreground/20 mt-8 pt-8 text-center text-dark-section-foreground/60 text-sm font-body">
          <p>&copy; {new Date().getFullYear()} CoachLyman.com. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
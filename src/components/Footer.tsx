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
              Clarity for your calling. Systems for your mission. One unified leadership ecosystem.
            </p>
            <div className="flex gap-4">
              <a href="https://www.linkedin.com/in/coachlyman" target="_blank" rel="noopener noreferrer" className="text-dark-section-foreground/60 hover:text-accent transition-colors">
                <Linkedin className="w-5 h-5" />
              </a>
              <a href="https://www.instagram.com/coachlyman" target="_blank" rel="noopener noreferrer" className="text-dark-section-foreground/60 hover:text-accent transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="https://x.com/Lymanmontgomery" target="_blank" rel="noopener noreferrer" className="text-dark-section-foreground/60 hover:text-accent transition-colors">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
              </a>
              <a href="https://www.youtube.com/@coachlyman" target="_blank" rel="noopener noreferrer" className="text-dark-section-foreground/60 hover:text-accent transition-colors">
                <Youtube className="w-5 h-5" />
              </a>
              <a href="https://sacredgreeks.jellypod.com" target="_blank" rel="noopener noreferrer" className="text-dark-section-foreground/60 hover:text-accent transition-colors" title="Podcast">
                <Podcast className="w-5 h-5" />
              </a>
              <a href="mailto:info@coachlyman.com" className="text-dark-section-foreground/60 hover:text-accent transition-colors">
                <Mail className="w-5 h-5" />
              </a>
            </div>
          </div>
          
          <div>
            <h4 className="font-heading font-semibold mb-4 text-dark-section-foreground">The Ecosystem</h4>
            <ul className="space-y-2 font-body">
              <li>
                <Link to="/sacred-greeks" className="text-dark-section-foreground/70 hover:text-accent transition-colors">
                  Sacred Greeks
                </Link>
              </li>
              <li>
                <a href="https://www.sacredgreekslife.com" target="_blank" rel="noopener noreferrer" className="text-dark-section-foreground/70 hover:text-accent transition-colors">
                  Sacred Greeks Life ↗
                </a>
              </li>
              <li>
                <a href="https://www.focusosapp.com" target="_blank" rel="noopener noreferrer" className="text-dark-section-foreground/70 hover:text-accent transition-colors">
                  FocusOS Coaching ↗
                </a>
              </li>
              <li>
                <Link to="/focused-driven-compliance" className="text-dark-section-foreground/70 hover:text-accent transition-colors">
                  FocusOS & Compliance
                </Link>
              </li>
              <li>
                <a href="https://medium.com/@Lymanmontgomery" target="_blank" rel="noopener noreferrer" className="text-dark-section-foreground/70 hover:text-accent transition-colors">
                  Medium Articles ↗
                </a>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-heading font-semibold mb-4 text-dark-section-foreground">Resources</h4>
            <ul className="space-y-2 font-body">
              <li>
                <Link to="/#about" className="text-dark-section-foreground/70 hover:text-accent transition-colors">
                  About Dr. Lyman
                </Link>
              </li>
              <li>
                <Link to="/#training" className="text-dark-section-foreground/70 hover:text-accent transition-colors">
                  Speaking and Workshops
                </Link>
              </li>
              <li>
                <Link to="/books" className="text-dark-section-foreground/70 hover:text-accent transition-colors">
                  Books
                </Link>
              </li>
              <li>
                <Link to="/faqs" className="text-dark-section-foreground/70 hover:text-accent transition-colors">
                  FAQs
                </Link>
              </li>
              <li>
                <Link to="/blog" className="text-dark-section-foreground/70 hover:text-accent transition-colors">
                  Blog
                </Link>
              </li>
            </ul>
            <h4 className="font-heading font-semibold mb-4 mt-6 text-dark-section-foreground">Press & Media</h4>
            <ul className="space-y-2 font-body">
              <li>
                <Link to="/press" className="text-dark-section-foreground/70 hover:text-accent transition-colors">
                  View All Press & Media →
                </Link>
              </li>
              <li>
                <a href="https://www.resolutemag.com/articles/greek-life-christian-faith-lyman-montgomery-sacred-not-sinful" target="_blank" rel="noopener noreferrer" className="text-dark-section-foreground/70 hover:text-accent transition-colors">
                  Resolute Magazine
                </a>
              </li>
              <li>
                <a href="https://www.pipelineology.com/e4/" target="_blank" rel="noopener noreferrer" className="text-dark-section-foreground/70 hover:text-accent transition-colors">
                  Pipelineology Podcast
                </a>
              </li>
              <li>
                <a href="https://www.imdb.com/name/nm16698372/" target="_blank" rel="noopener noreferrer" className="text-dark-section-foreground/70 hover:text-accent transition-colors">
                  IMDB
                </a>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-heading font-semibold mb-4 text-dark-section-foreground">Connect</h4>
            <ul className="space-y-2 font-body">
              <li>
                <Link to="/#contact" className="text-dark-section-foreground/70 hover:text-accent transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer" className="text-dark-section-foreground/70 hover:text-accent transition-colors">
                  Book a Clarity Call
                </a>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-dark-section-foreground/20 mt-8 pt-8 text-center text-dark-section-foreground/60 text-sm font-body space-y-2">
          <div className="flex justify-center gap-4">
            <Link to="/privacy-policy" className="hover:text-accent transition-colors">Privacy Policy</Link>
            <span>•</span>
            <Link to="/terms-of-service" className="hover:text-accent transition-colors">Terms of Service</Link>
          </div>
          <p>&copy; {new Date().getFullYear()} CoachLyman.com. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

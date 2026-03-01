import { Linkedin, Youtube, Mail, Instagram, Podcast, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import logo from "@/assets/coachlyman-logo.png";

const Footer = () => {
  return (
    <footer className="bg-dark-section text-dark-section-foreground relative overflow-hidden">
      {/* Accent glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-10">
          <div className="col-span-2 md:col-span-1 space-y-5">
            <Link to="/" className="block">
              <img src={logo} alt="CoachLyman.com" className="h-12 w-auto brightness-0 invert" />
            </Link>
            <p className="text-dark-section-foreground/60 font-body leading-relaxed">
              Clarity for your calling. Systems for your mission. One unified leadership ecosystem.
            </p>
            <div className="flex gap-3">
              {[
                { href: "https://www.linkedin.com/in/coachlyman", icon: <Linkedin className="w-4 h-4" /> },
                { href: "https://www.instagram.com/coachlyman", icon: <Instagram className="w-4 h-4" /> },
                { href: "https://x.com/Lymanmontgomery", icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg> },
                { href: "https://www.youtube.com/@coachlyman", icon: <Youtube className="w-4 h-4" /> },
                { href: "https://sacredgreeks.jellypod.com", icon: <Podcast className="w-4 h-4" /> },
                { href: "mailto:info@coachlyman.com", icon: <Mail className="w-4 h-4" /> },
              ].map((social, i) => (
                <a key={i} href={social.href} target={social.href.startsWith('mailto') ? undefined : "_blank"} rel="noopener noreferrer" className="w-9 h-9 rounded-lg bg-dark-section-foreground/10 hover:bg-primary/20 flex items-center justify-center text-dark-section-foreground/60 hover:text-primary transition-all duration-300">
                  {social.icon}
                </a>
              ))}
            </div>
          </div>
          
          <div>
            <h4 className="font-heading font-bold mb-5 text-dark-section-foreground text-sm uppercase tracking-wider">The Ecosystem</h4>
            <ul className="space-y-3 font-body">
              <li><Link to="/sacred-greeks" className="text-dark-section-foreground/60 hover:text-primary transition-colors flex items-center gap-1 group text-sm">Sacred Greeks <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" /></Link></li>
              <li><a href="https://www.sacredgreekslife.com" target="_blank" rel="noopener noreferrer" className="text-dark-section-foreground/60 hover:text-primary transition-colors text-sm">Sacred Greeks Life ↗</a></li>
              <li><a href="https://www.focusosapp.com" target="_blank" rel="noopener noreferrer" className="text-dark-section-foreground/60 hover:text-primary transition-colors text-sm">FocusOS Coaching ↗</a></li>
              <li><Link to="/focused-driven-compliance" className="text-dark-section-foreground/60 hover:text-primary transition-colors flex items-center gap-1 group text-sm">FocusOS & Compliance <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" /></Link></li>
              <li><a href="https://medium.com/@Lymanmontgomery" target="_blank" rel="noopener noreferrer" className="text-dark-section-foreground/60 hover:text-primary transition-colors text-sm">Medium Articles ↗</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-heading font-bold mb-5 text-dark-section-foreground text-sm uppercase tracking-wider">Resources</h4>
            <ul className="space-y-3 font-body text-sm">
              <li><Link to="/#about" className="text-dark-section-foreground/60 hover:text-primary transition-colors">About Dr. Lyman</Link></li>
              <li><Link to="/#training" className="text-dark-section-foreground/60 hover:text-primary transition-colors">Speaking & Workshops</Link></li>
              <li><Link to="/books" className="text-dark-section-foreground/60 hover:text-primary transition-colors">Books</Link></li>
              <li><Link to="/faqs" className="text-dark-section-foreground/60 hover:text-primary transition-colors">FAQs</Link></li>
              <li><Link to="/blog" className="text-dark-section-foreground/60 hover:text-primary transition-colors">Blog</Link></li>
            </ul>
            <h4 className="font-heading font-bold mb-4 mt-8 text-dark-section-foreground text-sm uppercase tracking-wider">Press & Media</h4>
            <ul className="space-y-3 font-body text-sm">
              <li><Link to="/press" className="text-dark-section-foreground/60 hover:text-primary transition-colors">View All Press →</Link></li>
              <li><a href="https://www.resolutemag.com/articles/greek-life-christian-faith-lyman-montgomery-sacred-not-sinful" target="_blank" rel="noopener noreferrer" className="text-dark-section-foreground/60 hover:text-primary transition-colors">Resolute Magazine</a></li>
              <li><a href="https://www.imdb.com/name/nm16698372/" target="_blank" rel="noopener noreferrer" className="text-dark-section-foreground/60 hover:text-primary transition-colors">IMDB</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-heading font-bold mb-5 text-dark-section-foreground text-sm uppercase tracking-wider">Connect</h4>
            <ul className="space-y-3 font-body text-sm">
              <li><Link to="/#contact" className="text-dark-section-foreground/60 hover:text-primary transition-colors">Contact Us</Link></li>
              <li><a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer" className="text-dark-section-foreground/60 hover:text-primary transition-colors">Book a Clarity Call</a></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-dark-section-foreground/10 mt-12 pt-8 text-center text-dark-section-foreground/40 text-sm font-body space-y-2">
          <div className="flex justify-center gap-4">
            <Link to="/privacy-policy" className="hover:text-primary transition-colors">Privacy Policy</Link>
            <span className="text-dark-section-foreground/20">•</span>
            <Link to="/terms-of-service" className="hover:text-primary transition-colors">Terms of Service</Link>
          </div>
          <p>&copy; {new Date().getFullYear()} CoachLyman.com. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

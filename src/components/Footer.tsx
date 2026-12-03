import { Linkedin, Youtube, Mail, Instagram, Podcast, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import logo from "@/assets/coachlyman-logo-new.png";

const footerSections = [
  {
    title: "The Ecosystem",
    links: [
      { to: "/sacred-greeks", label: "Sacred Greeks" },
      { href: "https://www.sacredgreekslife.com", label: "Sacred Greeks Life" },
      { href: "https://www.focusosapp.com", label: "FocusOS Coaching" },
      { to: "/focused-driven-compliance", label: "FocusOS & Compliance" },
      { href: "https://medium.com/@Lymanmontgomery", label: "Medium Articles" },
    ],
  },
  {
    title: "Resources",
    links: [
      { to: "/about", label: "About Dr. Lyman" },
      { to: "/training", label: "Training & Tools" },
      { to: "/network/courses", label: "Learning Center" },
      { to: "/events", label: "Events" },
      { to: "/membership", label: "Membership" },
      { to: "/podcast", label: "Podcast" },
      { to: "/books", label: "Books" },
      { to: "/faqs", label: "FAQs" },
      { to: "/blog", label: "Blog" },
      { to: "/newsletter", label: "Newsletter" },
    ],
  },
  {
    title: "Press & Media",
    links: [
      { to: "/press", label: "View All Press & Media" },
      { href: "https://www.resolutemag.com/articles/greek-life-christian-faith-lyman-montgomery-sacred-not-sinful", label: "Resolute Magazine" },
      { href: "https://www.pipelineology.com/e4/", label: "Pipelineology Podcast" },
      { href: "https://www.imdb.com/name/nm16698372/", label: "IMDB" },
    ],
  },
  {
    title: "Connect",
    links: [
      { to: "/#contact", label: "Contact Us" },
      { href: "tel:330-305-2639", label: "330-305-2639" },
      { href: "https://koalendar.com/e/meet-with-lyman-montgomery", label: "Book a Clarity Call" },
    ],
  },
];

const socialLinks = [
  { href: "https://www.linkedin.com/in/coachlyman", icon: Linkedin, label: "LinkedIn" },
  { href: "https://www.instagram.com/coachlyman", icon: Instagram, label: "Instagram" },
  { href: "https://x.com/Lymanmontgomery", label: "X", customIcon: true },
  { href: "https://www.youtube.com/@coachlyman", icon: Youtube, label: "YouTube" },
  { href: "https://sacredgreeks.jellypod.com", icon: Podcast, label: "Podcast" },
  { href: "mailto:info@focuseddriven.com", icon: Mail, label: "Email" },
];

const Footer = () => {
  return (
    <footer className="relative bg-dark-section text-dark-section-foreground overflow-hidden" role="contentinfo" aria-label="Site footer">
      {/* Top glow accent */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[60%] h-32 bg-[radial-gradient(ellipse,hsl(var(--accent)/0.06),transparent_70%)]" />

      <div className="container mx-auto px-4 pt-16 pb-8 pb-24 lg:pb-8 relative z-10">
        {/* Top row: logo + tagline + social */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-14">
          <div className="space-y-4 max-w-md">
            <Link to="/" className="inline-block group">
              <img
                src={logo}
                alt="CoachLyman.com – home"
                width={183}
                height={48}
                className="h-12 w-auto brightness-0 invert transition-transform duration-300 group-hover:scale-105"
              />
            </Link>
            <p className="text-dark-section-foreground/70 font-body text-[15px] leading-relaxed">
              Clarity for your calling. Systems for your mission.
              <br />
              One unified leadership ecosystem.
            </p>
          </div>

          {/* Social icons */}
          <ul className="flex items-center gap-3 list-none" aria-label="Social media links">
            {socialLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full flex items-center justify-center bg-dark-section-foreground/5 hover:bg-accent/15 text-dark-section-foreground/70 hover:text-accent transition-all duration-300 border border-dark-section-foreground/8 hover:scale-110 hover:-translate-y-0.5 active:scale-95"
                  aria-label={link.label}
                >
                  {link.customIcon ? (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  ) : (
                    link.icon && <link.icon className="w-4 h-4" aria-hidden="true" />
                  )}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Link columns */}
        <nav className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-10 mb-14" aria-label="Footer navigation">
          {footerSections.map((section) => (
            <div key={section.title}>
              <h3 className="font-heading text-sm font-semibold mb-4 text-dark-section-foreground/90 tracking-wide">
                {section.title}
              </h3>
              <ul className="space-y-2.5 font-body">
                {section.links.map((link) => (
                  <li key={link.label}>
                    {link.to ? (
                      <Link
                        to={link.to}
                        className="group inline-flex items-center gap-1 text-[14px] text-dark-section-foreground/70 hover:text-accent transition-colors duration-200"
                      >
                        <span>{link.label}</span>
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-1 text-[14px] text-dark-section-foreground/70 hover:text-accent transition-colors duration-200"
                      >
                        <span>{link.label}</span>
                        <ArrowUpRight className="w-3 h-3 opacity-0 -translate-y-0.5 group-hover:opacity-60 group-hover:translate-y-0 transition-all duration-200" />
                      </a>
                    )}
                  </li>
                ))}
              </ul>
          </div>
          ))}
        </nav>

        {/* Bottom bar */}
        <div className="border-t border-dark-section-foreground/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-dark-section-foreground/70 font-body">
          <p>&copy; {new Date().getFullYear()} CoachLyman.com. All rights reserved.</p>
          <nav className="flex items-center gap-5" aria-label="Legal">
            <Link to="/privacy-policy" className="hover:text-dark-section-foreground transition-colors duration-200">
              Privacy Policy
            </Link>
            <Link to="/terms-of-service" className="hover:text-dark-section-foreground transition-colors duration-200">
              Terms of Service
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

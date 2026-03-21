import { motion } from "framer-motion";
import { fadeUp, staggerContainer } from "@/lib/motion";
import { Award, BookOpen, Mic, Shield, Users, Star, Building2, Heart, GraduationCap } from "lucide-react";

/* ── Pillar-specific credentials ── */
const PILLAR_CREDENTIALS: Record<string, { icon: any; label: string }[]> = {
  compliance: [
    { icon: Shield, label: "Master Six Sigma Black Belt" },
    { icon: Building2, label: "DODD & HCBS Compliance Strategist" },
    { icon: Award, label: "Operational Excellence Consultant" },
    { icon: BookOpen, label: "Author: 5 Systems Every DODD Provider Needs" },
    { icon: GraduationCap, label: "20+ Years Healthcare Compliance" },
    { icon: Star, label: "Zero-Citation Audit Track Record" },
  ],
  coaching: [
    { icon: Star, label: "Certified Executive Coach (ICF)" },
    { icon: Award, label: "Master Six Sigma Black Belt" },
    { icon: Users, label: "600+ Entrepreneurs Coached" },
    { icon: BookOpen, label: "Bestselling Author & Speaker" },
    { icon: Mic, label: "International Keynote Speaker" },
    { icon: GraduationCap, label: "Creator of the I WILL Framework™" },
  ],
  faith: [
    { icon: Heart, label: "Licensed & Ordained Minister" },
    { icon: BookOpen, label: "Author: Sacred, Not Sinful™" },
    { icon: Users, label: "Faith & Greek Life Bridge Builder" },
    { icon: Mic, label: "Church & University Speaker" },
    { icon: GraduationCap, label: "Greek-Letter Organization Leader" },
    { icon: Star, label: "Spiritual Growth Coach" },
  ],
  finance: [
    { icon: Award, label: "Master Six Sigma Black Belt" },
    { icon: Star, label: "Creator of the Prism Financial System" },
    { icon: Users, label: "600+ Entrepreneurs Served" },
    { icon: BookOpen, label: "Financial Clarity Strategist" },
    { icon: GraduationCap, label: "20+ Years Business & Finance Consulting" },
    { icon: Building2, label: "Personal & Business Finance Expert" },
  ],
};

/* ── Pillar-specific testimonials with METRICS ── */
const PILLAR_TESTIMONIALS: Record<string, { quote: string; name: string; role: string }[]> = {
  compliance: [
    {
      quote: "We went from 12 audit citations to ZERO in 6 months. Dr. Montgomery's 5 Systems framework saved our agency $47,000 in potential fines and gave us the confidence to scale.",
      name: "DODD Agency Director",
      role: "Multi-Site Provider, Ohio",
    },
    {
      quote: "Our staff turnover dropped 35% after implementing the compliance systems. We finally have processes our team can follow without constant supervision.",
      name: "Operations Manager",
      role: "HCBS Residential Provider",
    },
    {
      quote: "We used to dread state reviews. Now we're confident walking in because every system is documented and audit-ready. Revenue grew 40% once we stopped firefighting.",
      name: "Agency Owner",
      role: "Waiver Service Provider",
    },
  ],
  coaching: [
    {
      quote: "In 90 days I went from stuck at $8K/month to consistently hitting $25K. The frameworks aren't theory — they're step-by-step playbooks for real growth.",
      name: "Business Coach",
      role: "Solo Practice → 6-Figure Coaching Business",
    },
    {
      quote: "The I WILL Framework™ completely shifted how I lead my team. We doubled our client retention and finally have systems that run without me micromanaging.",
      name: "Founder & CEO",
      role: "Service-Based Business, 12 Employees",
    },
    {
      quote: "I was wearing every hat and burning out. Dr. Montgomery helped me build systems so I could step into my CEO role. Revenue up 60%, stress down 80%.",
      name: "Entrepreneur & Coach",
      role: "Online Coaching Practice",
    },
  ],
  faith: [
    {
      quote: "This book gave me the biblical confidence to stop apologizing for my fraternity membership. My youth group conversations about Greek life went from awkward to powerful.",
      name: "Youth Pastor",
      role: "Community Church, Atlanta",
    },
    {
      quote: "Dr. Montgomery bridges the gap between faith and fraternity with scholarship and grace. Required reading for every chapter advisor on a university campus.",
      name: "University Chaplain",
      role: "HBCU Greek Life Advisor",
    },
    {
      quote: "Our church ministry tripled engagement after using the Sacred Greeks framework. Young men finally see their Greek experience as a ministry tool, not a spiritual conflict.",
      name: "Senior Pastor",
      role: "Non-Denominational Church, Houston",
    },
  ],
  finance: [
    {
      quote: "I found $217/month in subscriptions I forgot I had. Prism paid for itself in the first 10 minutes. I finally know exactly where every dollar goes.",
      name: "Online Coach",
      role: "Coaching Business Owner",
    },
    {
      quote: "I was using three apps and still guessing. Prism gave me one dashboard for personal and business finances. The clarity is worth everything.",
      name: "Entrepreneur",
      role: "E-commerce Founder",
    },
    {
      quote: "My accountant was shocked at how organized my finances were at tax time. Prism turned my financial chaos into a system I actually trust.",
      name: "Consultant",
      role: "B2B Services, Solo Practice",
    },
  ],
};

const DEFAULT_CREDENTIALS = PILLAR_CREDENTIALS.coaching;
const DEFAULT_TESTIMONIALS = PILLAR_TESTIMONIALS.coaching;

/* ── Pillar bio ── */
const PILLAR_BIOS: Record<string, string> = {
  compliance:
    "Dr. Montgomery has helped DODD provider agencies across Ohio eliminate audit citations, build scalable compliance systems, and grow from survival mode to thriving multi-site operations. His 5 Systems Framework is trusted by agency owners who refuse to leave compliance to chance.",
  coaching:
    "With decades of experience coaching entrepreneurs, founders, and service-based business owners, Dr. Montgomery has helped hundreds of leaders build profitable, sustainable businesses using proven frameworks that turn hustle into systems.",
  faith:
    "As an ordained minister, published author, and active Greek-letter organization member, Dr. Montgomery bridges the gap between faith and fraternity — equipping pastors, youth leaders, and chapter advisors with biblically-grounded frameworks for cultural transformation.",
  finance:
    "Dr. Montgomery created Prism to solve the visibility problem he saw in hundreds of entrepreneurs — people making money but unable to see where it goes. With decades of Six Sigma and business consulting experience, he built a financial control system that gives entrepreneurs complete clarity over personal and business finances.",
};

interface Props {
  variant?: "full" | "compact";
  showTestimonials?: boolean;
  pillar?: string;
}

const FunnelAuthoritySection = ({ variant = "full", showTestimonials = true, pillar = "coaching" }: Props) => {
  const normalizedPillar = ["compliance", "sacred greeks"].includes(pillar?.toLowerCase?.() ?? "")
    ? pillar?.toLowerCase() === "sacred greeks" ? "faith" : pillar?.toLowerCase() ?? "coaching"
    : (pillar?.toLowerCase() ?? "coaching");

  const credentials = PILLAR_CREDENTIALS[normalizedPillar] || DEFAULT_CREDENTIALS;
  const testimonials = PILLAR_TESTIMONIALS[normalizedPillar] || DEFAULT_TESTIMONIALS;
  const bio = PILLAR_BIOS[normalizedPillar] || PILLAR_BIOS.coaching;

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <motion.div
          variants={staggerContainer(0.08)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-4xl mx-auto"
        >
          {/* Authority Header */}
          <motion.div variants={fadeUp} className="text-center mb-12">
            <p className="text-accent font-semibold font-body text-sm uppercase tracking-wider mb-3">
              Your Guide
            </p>
            <h2 className="font-heading text-3xl font-bold mb-4">
              Dr. Lyman A. Montgomery III
            </h2>
            <p className="text-muted-foreground font-body max-w-2xl mx-auto">
              {bio}
            </p>
          </motion.div>

          {/* Credentials Grid */}
          <motion.div variants={fadeUp} className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-12">
            {credentials.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-3 p-3 rounded-lg bg-background border border-border">
                <div className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4 text-accent" />
                </div>
                <span className="text-sm font-body font-medium">{label}</span>
              </div>
            ))}
          </motion.div>

          {/* Results Counter Bar */}
          <motion.div variants={fadeUp} className="grid grid-cols-3 gap-4 mb-12">
            {normalizedPillar === "compliance" ? (
              <>
                <div className="text-center p-4 rounded-xl bg-background border border-border">
                  <p className="font-heading text-3xl font-bold text-accent">0</p>
                  <p className="text-xs text-muted-foreground font-body mt-1">Avg. Citations After Program</p>
                </div>
                <div className="text-center p-4 rounded-xl bg-background border border-border">
                  <p className="font-heading text-3xl font-bold text-accent">60%</p>
                  <p className="text-xs text-muted-foreground font-body mt-1">Compliance Cost Reduction</p>
                </div>
                <div className="text-center p-4 rounded-xl bg-background border border-border">
                  <p className="font-heading text-3xl font-bold text-accent">100+</p>
                  <p className="text-xs text-muted-foreground font-body mt-1">DODD Agencies Served</p>
                </div>
              </>
            ) : normalizedPillar === "faith" ? (
              <>
                <div className="text-center p-4 rounded-xl bg-background border border-border">
                  <p className="font-heading text-3xl font-bold text-accent">50+</p>
                  <p className="text-xs text-muted-foreground font-body mt-1">Churches & Chapters Trained</p>
                </div>
                <div className="text-center p-4 rounded-xl bg-background border border-border">
                  <p className="font-heading text-3xl font-bold text-accent">3x</p>
                  <p className="text-xs text-muted-foreground font-body mt-1">Avg. Ministry Engagement Lift</p>
                </div>
                <div className="text-center p-4 rounded-xl bg-background border border-border">
                  <p className="font-heading text-3xl font-bold text-accent">2</p>
                  <p className="text-xs text-muted-foreground font-body mt-1">Published Books on Faith & Greek Life</p>
                </div>
              </>
            ) : normalizedPillar === "finance" ? (
              <>
                <div className="text-center p-4 rounded-xl bg-background border border-border">
                  <p className="font-heading text-3xl font-bold text-accent">600+</p>
                  <p className="text-xs text-muted-foreground font-body mt-1">Entrepreneurs Gaining Clarity</p>
                </div>
                <div className="text-center p-4 rounded-xl bg-background border border-border">
                  <p className="font-heading text-3xl font-bold text-accent">$2,600</p>
                  <p className="text-xs text-muted-foreground font-body mt-1">Avg. Annual Waste Eliminated</p>
                </div>
                <div className="text-center p-4 rounded-xl bg-background border border-border">
                  <p className="font-heading text-3xl font-bold text-accent">10 min</p>
                  <p className="text-xs text-muted-foreground font-body mt-1">To Full Financial Picture</p>
                </div>
              </>
            ) : (
              <>
                <div className="text-center p-4 rounded-xl bg-background border border-border">
                  <p className="font-heading text-3xl font-bold text-accent">600+</p>
                  <p className="text-xs text-muted-foreground font-body mt-1">Entrepreneurs Coached</p>
                </div>
                <div className="text-center p-4 rounded-xl bg-background border border-border">
                  <p className="font-heading text-3xl font-bold text-accent">2-3x</p>
                  <p className="text-xs text-muted-foreground font-body mt-1">Avg. Revenue Growth</p>
                </div>
                <div className="text-center p-4 rounded-xl bg-background border border-border">
                  <p className="font-heading text-3xl font-bold text-accent">20+</p>
                  <p className="text-xs text-muted-foreground font-body mt-1">Years Coaching & Consulting</p>
                </div>
              </>
            )}
          </motion.div>

          {/* Testimonials */}
          {showTestimonials && variant === "full" && (
            <motion.div variants={fadeUp} className="grid md:grid-cols-3 gap-4">
              {testimonials.map((t, i) => (
                <div key={i} className="p-5 rounded-xl bg-background border border-border">
                  <div className="flex gap-0.5 mb-3">
                    {[...Array(5)].map((_, j) => (
                      <Star key={j} className="w-3.5 h-3.5 fill-accent text-accent" />
                    ))}
                  </div>
                  <p className="text-sm font-body text-muted-foreground mb-4 italic">
                    "{t.quote}"
                  </p>
                  <div>
                    <p className="text-sm font-semibold font-body">{t.name}</p>
                    <p className="text-xs text-muted-foreground font-body">{t.role}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </motion.div>
      </div>
    </section>
  );
};

export default FunnelAuthoritySection;

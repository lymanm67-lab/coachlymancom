import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import { lazy } from "react";
import LazySection from "@/components/LazySection";
import { Button } from "@/components/ui/button";
import { ArrowRight, Link2, Calendar, Video, CreditCard, BarChart3, Mail, MessageSquare, FileText, Database } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp } from "@/lib/motion";

const Footer = lazy(() => import("@/components/Footer"));

const integrations = [
  { icon: Calendar, name: "Calendly", description: "Seamless scheduling and booking integration for coaching sessions.", status: "Live", category: "Scheduling" },
  { icon: Video, name: "Zoom", description: "Automated meeting creation and recording for virtual coaching.", status: "Live", category: "Video" },
  { icon: CreditCard, name: "Stripe", description: "Secure payment processing for coaching packages, subscriptions, and products.", status: "Live", category: "Payments" },
  { icon: Mail, name: "Email Marketing", description: "Automated email sequences, broadcasts, and transactional emails.", status: "Live", category: "Marketing" },
  { icon: MessageSquare, name: "Twilio SMS", description: "SMS notifications, reminders, and two-way messaging for client communication.", status: "Live", category: "Communication" },
  { icon: BarChart3, name: "Analytics", description: "Comprehensive tracking of engagement, conversion, and client progress metrics.", status: "Live", category: "Analytics" },
  { icon: FileText, name: "Document Signing", description: "Digital proposals, agreements, and promissory notes with e-signature.", status: "Live", category: "Documents" },
  { icon: Database, name: "FocusOS Platform", description: "Full-stack business management, CRM, and workflow automation.", status: "Live", category: "Platform" },
  { icon: Link2, name: "Google Business Profile", description: "Automated GBP post updates, review management, Q&A auto-responses, and profile insights.", status: "Live", category: "Marketing" },
  { icon: Link2, name: "YouTube", description: "Video uploads, metadata optimization, thumbnail management, and channel analytics.", status: "Live", category: "Video" },
  { icon: Link2, name: "Slack", description: "Team communication and coaching group channel integration.", status: "Coming Soon", category: "Communication" },
  { icon: Link2, name: "Microsoft Teams", description: "Enterprise team collaboration and meeting integration.", status: "Coming Soon", category: "Enterprise" },
  { icon: Link2, name: "Salesforce", description: "CRM integration for enterprise coaching program management.", status: "Coming Soon", category: "Enterprise" },
  { icon: Link2, name: "HRIS Systems", description: "Connect with popular HR information systems for employee coaching.", status: "Coming Soon", category: "Enterprise" },
];

const Integrations = () => (
  <div className="min-h-screen bg-background">
    <Helmet>
      <title>Integrations & API | Coach Lyman Platform</title>
      <meta name="description" content="FocusOS connects with Calendly, Zoom, Stripe, Slack, and more. See all platform integrations and API capabilities." />
      <link rel="canonical" href="https://www.coachlyman.com/integrations" />
    </Helmet>
    <Header />

    <section className="py-16 md:py-24 bg-dark-section">
      <div className="container mx-auto px-4">
        <motion.div variants={staggerContainer(0.1)} initial="hidden" animate="visible" className="max-w-3xl mx-auto text-center space-y-6">
          <motion.p variants={fadeUp} className="text-xs font-bold uppercase tracking-[0.25em] text-accent font-body">Platform</motion.p>
          <motion.h1 variants={fadeUp} className="font-heading text-3xl md:text-5xl font-bold text-dark-section-foreground">
            Connects With Your Stack
          </motion.h1>
          <motion.p variants={fadeUp} className="font-body text-dark-section-foreground/70 text-lg max-w-xl mx-auto">
            FocusOS integrates with the tools you already use. Automate workflows, sync data, and streamline your coaching practice.
          </motion.p>
        </motion.div>
      </div>
    </section>

    <section className="py-12 md:py-20">
      <div className="container mx-auto px-4">
        <motion.div variants={staggerContainer(0.05)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 max-w-6xl mx-auto">
          {integrations.map(({ icon: Icon, name, description, status, category }) => (
            <motion.div key={name} variants={fadeUp} className="p-5 rounded-2xl bg-card border border-border/50 space-y-3 hover:border-accent/30 transition-colors">
              <div className="flex items-center justify-between">
                <Icon className="w-6 h-6 text-accent" />
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${status === "Live" ? "bg-accent/10 text-accent" : "bg-muted text-muted-foreground"}`}>
                  {status}
                </span>
              </div>
              <h3 className="font-heading text-sm font-bold text-foreground">{name}</h3>
              <p className="font-body text-xs text-muted-foreground leading-relaxed">{description}</p>
              <p className="text-[10px] text-muted-foreground">{category}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>

    <section className="py-16 bg-dark-section">
      <div className="container mx-auto px-4 text-center space-y-6">
        <h2 className="font-heading text-3xl font-bold text-dark-section-foreground">Need a Custom Integration?</h2>
        <p className="font-body text-dark-section-foreground/70 max-w-lg mx-auto">Our enterprise team can build custom integrations for your organization's specific needs.</p>
        <Link to="/apply">
          <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold px-8 py-6">
            Contact Enterprise Sales <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </Link>
      </div>
    </section>

    <LazySection minHeight="200px"><Footer /></LazySection>
  </div>
);

export default Integrations;

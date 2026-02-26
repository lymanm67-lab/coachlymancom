import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import EcosystemBanner from "@/components/EcosystemBanner";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Heart, BookOpen, Users, Calendar, ArrowRight, Shield,
  Smartphone, Star, MessageCircle, CheckCircle, Flame,
  Search, BookMarked, Headphones, UserCheck, Quote
} from "lucide-react";
import { Link } from "react-router-dom";

const features = [
  { icon: BookOpen, title: "Daily Devotionals", description: "Scripture tailored to Greek life challenges — start each day grounded in the Word." },
  { icon: Shield, title: "P.R.O.O.F. Framework", description: "Evaluate practices biblically — Pledge, Ritual, Oaths, Obscurity, Founders." },
  { icon: MessageCircle, title: "Prayer Journal", description: "A personal space to document prayers, reflections, and answered requests." },
  { icon: Search, title: "MythBusters", description: "50+ myths debunked with biblical answers about Greek life and faith compatibility." },
  { icon: BookMarked, title: "Symbols & Rituals Guide", description: "Understand the biblical and historical context behind Greek traditions." },
  { icon: Shield, title: "Anti-Hazing Resources", description: "Prevention tools, success stories, and memorial resources to keep chapters safe." },
];

const steps = [
  { number: "01", title: "Choose Your Path", description: "Student, alumni, pastor, or parent — we meet you where you are in your journey." },
  { number: "02", title: "Start Today's Devotional", description: "Daily Scripture and reflection tailored to the realities of Greek life." },
  { number: "03", title: "Track Your Growth", description: "See progress with the P.R.O.O.F. framework, achievements, and spiritual milestones." },
];

const whySacredGreeks = [
  { icon: Flame, title: "Purpose-Built for Greek Life", description: "Not a generic devotional app. Every feature addresses real situations you face — from ritual concerns to renouncement pressure." },
  { icon: BookOpen, title: "P.R.O.O.F. Framework", description: "A unique theological framework to help you evaluate practices biblically and stand firm in your convictions." },
  { icon: Users, title: "Community Understanding", description: "Created by Dr. Lyman Montgomery, a Greek himself. We understand BGLO, Divine Nine, NPHC, and all Greek traditions." },
  { icon: Star, title: "Complete Ecosystem", description: "Beyond typical campus ministry apps — we offer book, podcast, coaching, and community all in one journey." },
];

const growthJourney = [
  { step: 1, title: "Free App", subtitle: "Daily Growth", description: "Daily devotionals, prayer tools, and the P.R.O.O.F. framework — completely free.", items: ["Daily Devotionals", "Prayer Journal", "P.R.O.O.F. Course", "Myth Buster Guide"], cta: "Start Free", url: "https://www.sacredgreekslife.com" },
  { step: 2, title: "The Book", subtitle: "Deeper Grounding", description: "\"Sacred, Not Sinful\" by Dr. Lyman Montgomery — comprehensive theological foundation.", items: ["Biblical Analysis", "Historical Context", "Practical Application", "Study Questions"], cta: "Get the Book", url: "/sacred-not-sinful" },
  { step: 3, title: "Podcast", subtitle: "Stories & Conversation", description: "Real stories from Christian Greeks navigating faith and fraternity life.", items: ["Weekly Episodes", "Guest Interviews", "Q&A Sessions", "Community Stories"], cta: "Listen Now", url: "https://sacredgreeks.jellypod.com" },
  { step: 4, title: "Coaching", subtitle: "Ongoing Support", description: "Personal guidance and a supportive community of fellow Christian Greeks.", items: ["1-on-1 Coaching", "Group Sessions", "Community Access", "Priority Support"], cta: "Book a Call", url: "https://calendly.com/coachlyman" },
];

const testimonials = [
  { quote: "This rigorous research bridges the gap between Black Greek Letter Organizations and the church community. Sacred Greeks reminds us that spreading the gospel takes on many forms.", name: "Pastor Demetrius Logwood", org: "Charity Missionary Baptist Church" },
  { quote: "Ignorance has had the mic too long, and Sacred Greeks finally cuts it off. You get biblical guidance, clarity, and confidence to walk boldly in your calling without apology.", name: "Alexis Allen", org: "Zeta Phi Beta Sorority, Inc." },
  { quote: "As a chapter chaplain, I've recommended Sacred Greeks to every brother seeking spiritual clarity. It's theologically sound and culturally relevant.", name: "Dr. Marcus Williams", org: "Alpha Phi Alpha Fraternity, Inc." },
  { quote: "Finally, a resource that doesn't make students choose between their faith and their letters. Sacred Greeks is a game-changer for campus ministry.", name: "Rev. Tanya Brooks", org: "HBCU Campus Ministry" },
];

const SacredGreeks = () => {
  return (
    <div className="min-h-screen">
      <Helmet>
        <title>Sacred Greeks | Faith and Greek Life Integration | Dr. Lyman Montgomery</title>
        <meta name="description" content="Sacred Greeks helps believers in Black Greek Letter Organizations reconcile faith, culture, and calling. Daily devotionals, P.R.O.O.F. framework, and practical tools by Dr. Lyman Montgomery." />
        <link rel="canonical" href="https://coachlyman.com/sacred-greeks" />
        <meta property="og:title" content="Sacred Greeks | Identity and Faith Integration" />
        <meta property="og:description" content="Clarity for Christian Greeks. Daily devotionals, guided reflection, and growth tools built for Greek life." />
        <meta property="og:url" content="https://coachlyman.com/sacred-greeks" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Sacred Greeks | Faith and Greek Life Integration" />
        <meta name="twitter:description" content="Helping Greek Life members and faith driven leaders reconcile calling, culture, and conviction." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
      </Helmet>
      <Header />
      <EcosystemBanner currentPage="sacred-greeks" />

      {/* Hero */}
      <section className="pt-24 lg:pt-8 pb-24 bg-gradient-to-br from-primary/10 via-accent/5 to-background">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-medium mb-6">
              <Heart className="w-4 h-4" />
              Trusted by Christians in 9+ Greek organizations
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              Clarity for Christian Greeks{" "}
              <span className="text-accent">Tired of Choosing</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto mb-4">
              Daily devotionals and guided reflection, grounded in{" "}
              <strong className="text-foreground">P.R.O.O.F.</strong>, built for Greek life realities.
            </p>
            <p className="text-base text-muted-foreground mb-10 max-w-2xl mx-auto">
              Web app — no download required. Works instantly in your browser on any device.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="https://www.sacredgreekslife.com" target="_blank" rel="noopener noreferrer">
                <Button size="lg" className="bg-secondary hover:bg-secondary/90 text-secondary-foreground w-full text-lg px-8 py-6">
                  <Smartphone className="w-5 h-5 mr-2" />
                  Start Free on SacredGreeksLife
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </a>
              <a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer">
                <Button size="lg" variant="outline" className="w-full text-lg px-8 py-6">
                  <Calendar className="w-5 h-5 mr-2" />
                  Schedule Consultation
                </Button>
              </a>
            </div>
            <div className="flex items-center justify-center gap-6 mt-8 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-accent" /> Faith-First</span>
              <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-accent" /> Free Forever</span>
              <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-accent" /> Daily Growth</span>
            </div>
          </div>
        </div>
      </section>

      {/* What You'll Get */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-14">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Everything You Need to Thrive
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Powerful resources built by Greeks, for Greeks — grounded in faith and designed for your journey.
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <Card key={index} className="border-2 hover:border-accent/30 hover:shadow-lg transition-all group">
                    <CardContent className="pt-6">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent/15 to-secondary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Icon className="w-6 h-6 text-accent" />
                      </div>
                      <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
                      <p className="text-muted-foreground text-sm">{feature.description}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-14">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                How It Works
              </h2>
              <p className="text-lg text-muted-foreground">
                Your daily companion for navigating faith and Greek life — in 3 simple steps
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {steps.map((step, index) => (
                <div key={index} className="text-center relative">
                  <div className="text-5xl font-black text-accent/15 mb-2">{step.number}</div>
                  <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                  {index < steps.length - 1 && (
                    <ArrowRight className="hidden md:block absolute top-8 -right-4 w-6 h-6 text-accent/30" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why Sacred Greeks */}
      <section className="py-20 bg-gradient-to-br from-accent/5 to-primary/5">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-14">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Why Sacred Greeks?
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Unlike generic faith apps, we're built specifically for the unique challenges of Greek life.
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-8">
              {whySacredGreeks.map((item, index) => {
                const Icon = item.icon;
                return (
                  <div key={index} className="flex gap-4">
                    <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0">
                      <Icon className="w-6 h-6 text-accent" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold mb-2">{item.title}</h3>
                      <p className="text-muted-foreground text-sm">{item.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Who This Is For */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-6">
              You Are Not Alone
            </h2>
            <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
              If you have wrestled with guilt, confusion, or pressure to denounce, you are not alone.
              Sacred Greeks is where Christians in Black Greek life stop hiding and start healing.
            </p>
            <div className="bg-gradient-to-br from-accent/10 to-accent/5 rounded-2xl p-8 border border-accent/20">
              <p className="text-lg font-semibold mb-4">Sacred Greeks is for you if:</p>
              <ul className="space-y-3">
                {[
                  "You feel torn between your walk with Christ and your organization",
                  "You have been told you need to denounce but it does not feel right",
                  "You want honest conversations about faith and Greek life",
                  "You love Jesus AND your letters",
                  "You're a pastor or ministry leader seeking to understand and support Greek members",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Your Growth Journey */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-14">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Your Growth Journey
              </h2>
              <p className="text-lg text-muted-foreground">
                Start free and go deeper when you're ready. Each step builds on the last.
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {growthJourney.map((item, index) => {
                const isExternal = item.url.startsWith("http");
                return (
                  <Card key={index} className="border-2 hover:border-accent/30 transition-all relative overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-accent to-secondary" />
                    <CardContent className="pt-8 pb-6 flex flex-col h-full">
                      <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center text-accent font-bold text-sm mb-3">
                        {item.step}
                      </div>
                      <h3 className="text-lg font-bold mb-1">{item.title}</h3>
                      <p className="text-xs text-accent font-medium mb-3">{item.subtitle}</p>
                      <p className="text-muted-foreground text-sm mb-4 flex-grow">{item.description}</p>
                      <ul className="space-y-1.5 mb-5">
                        {item.items.map((listItem, i) => (
                          <li key={i} className="flex items-center gap-2 text-sm">
                            <CheckCircle className="w-3.5 h-3.5 text-accent flex-shrink-0" />
                            {listItem}
                          </li>
                        ))}
                      </ul>
                      {isExternal ? (
                        <a href={item.url} target="_blank" rel="noopener noreferrer" className="mt-auto">
                          <Button variant="outline" size="sm" className="w-full">
                            {item.cta}
                            <ArrowRight className="w-4 h-4 ml-1" />
                          </Button>
                        </a>
                      ) : (
                        <Link to={item.url} className="mt-auto">
                          <Button variant="outline" size="sm" className="w-full">
                            {item.cta}
                            <ArrowRight className="w-4 h-4 ml-1" />
                          </Button>
                        </Link>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-14">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                What Others Are Saying
              </h2>
              <p className="text-lg text-muted-foreground">
                Real people finding biblical clarity and peace
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              {testimonials.map((testimonial, index) => (
                <Card key={index} className="border hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6">
                    <Quote className="w-8 h-8 text-accent/20 mb-3" />
                    <p className="text-muted-foreground italic mb-4 text-sm leading-relaxed">
                      "{testimonial.quote}"
                    </p>
                    <div className="border-t pt-4">
                      <p className="font-semibold text-sm">{testimonial.name}</p>
                      <p className="text-xs text-muted-foreground">{testimonial.org}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Podcast Section */}
      <section className="py-20 bg-gradient-to-br from-accent/5 to-primary/5">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-medium mb-4">
                <Headphones className="w-4 h-4" />
                New Episodes Weekly
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                The Sacred Greeks Podcast
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Real conversations about faith, fraternity, and finding your footing as a Christian Greek. Listen wherever you get your podcasts.
              </p>
            </div>
            <Card className="border-2 overflow-hidden hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <iframe
                  src="https://www.buzzsprout.com/2533260?client_source=small_player&iframe=true&referrer=https://coachlyman.com"
                  loading="lazy"
                  width="100%"
                  height="375"
                  frameBorder="0"
                  scrolling="no"
                  title="The Sacred Greeks Podcast"
                  className="w-full"
                />
              </CardContent>
            </Card>
            <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
              <a href="https://podcasts.apple.com/us/podcast/the-sacred-greeks-podcast/id1780377804" target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="sm">
                  <Headphones className="w-4 h-4 mr-1.5" />
                  Apple Podcasts
                </Button>
              </a>
              <a href="https://open.spotify.com/show/6VTfgYuCZKkpbN1n4GxSaP" target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="sm">
                  <Headphones className="w-4 h-4 mr-1.5" />
                  Spotify
                </Button>
              </a>
              <a href="https://sacredgreeks.jellypod.com" target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="sm">
                  <Headphones className="w-4 h-4 mr-1.5" />
                  More Platforms
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Ecosystem Cross-Reference */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <h3 className="font-heading text-2xl md:text-3xl font-bold">
              Sacred Greeks is one part of a larger leadership ecosystem
            </h3>
            <p className="text-muted-foreground font-body text-lg max-w-2xl mx-auto">
              Sacred Greeks shapes the heart of the leader. Need systems, compliance, or operational support? Explore the other pathways Dr. Lyman has built for you.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
              <Link to="/focused-driven-compliance">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  <Shield className="w-5 h-5 mr-2" />
                  Explore FocusOS and Compliance
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link to="/">
                <Button variant="ghost" size="lg" className="w-full sm:w-auto text-accent">
                  View the Full Ecosystem
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 bg-dark-section">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-dark-section-foreground">
              Find Peace, Not Pressure
            </h2>
            <p className="text-xl text-dark-section-foreground/80 mb-4 max-w-2xl mx-auto">
              Join the movement proving that faith and culture can coexist with integrity.
            </p>
            <p className="text-dark-section-foreground/60 mb-10">
              Free forever. No download needed. Start in your browser right now.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="https://www.sacredgreekslife.com" target="_blank" rel="noopener noreferrer">
                <Button size="lg" className="bg-secondary hover:bg-secondary/90 text-secondary-foreground text-lg px-8 py-6">
                  <Smartphone className="w-5 h-5 mr-2" />
                  Start Free on SacredGreeksLife
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </a>
              <a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer">
                <Button size="lg" variant="outline" className="border-dark-section-foreground/30 text-dark-section-foreground hover:bg-dark-section-foreground/10 text-lg px-8 py-6">
                  <Calendar className="w-5 h-5 mr-2" />
                  Talk to Dr. Lyman
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default SacredGreeks;

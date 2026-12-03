import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { eventsForBrand, type CatalogEvent } from "@/lib/schedulingCatalog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Calendar,
  Clock,
  ArrowRight,
  Video,
  Phone,
  MapPin,
  DollarSign,
  Sparkles,
  Briefcase,
  GraduationCap,
  Church,
  ChevronLeft,
} from "lucide-react";

type Brand = "coaching" | "consulting" | "faith";

interface Host {
  id: string;
  slug: string;
  display_name: string;
  bio: string | null;
  avatar_url: string | null;
  timezone: string;
}

type EventType = CatalogEvent;

const BRANDS: Record<
  Brand,
  { label: string; tagline: string; icon: React.ReactNode; color: string; ring: string }
> = {
  coaching: {
    label: "Coaching",
    tagline: "Personal growth, leadership, and clarity",
    icon: <GraduationCap className="w-6 h-6" />,
    color: "text-amber-500",
    ring: "ring-amber-500/40 hover:border-amber-500/60",
  },
  consulting: {
    label: "Consulting",
    tagline: "Compliance, operations, and business strategy",
    icon: <Briefcase className="w-6 h-6" />,
    color: "text-teal-500",
    ring: "ring-teal-500/40 hover:border-teal-500/60",
  },
  faith: {
    label: "Sacred Greeks",
    tagline: "Faith-based fraternity and sorority leadership",
    icon: <Church className="w-6 h-6" />,
    color: "text-yellow-500",
    ring: "ring-yellow-500/40 hover:border-yellow-500/60",
  },
};

const locationIcon = (t: string | null) => {
  switch (t) {
    case "google_meet":
    case "zoom":
      return <Video className="w-3.5 h-3.5" />;
    case "phone":
      return <Phone className="w-3.5 h-3.5" />;
    case "in_person":
      return <MapPin className="w-3.5 h-3.5" />;
    default:
      return <Calendar className="w-3.5 h-3.5" />;
  }
};

const locationLabel = (t: string | null) => {
  switch (t) {
    case "google_meet":
      return "Google Meet";
    case "zoom":
      return "Zoom";
    case "phone":
      return "Phone call";
    case "in_person":
      return "In person";
    default:
      return "Online";
  }
};

const SEGMENT_KEY = "book_brand_segment";

const PublicBookingIndex = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [hosts, setHosts] = useState<Host[]>([]);
  const [events, setEvents] = useState<EventType[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  // Brand: read from URL first, then sessionStorage, else null (show picker)
  const urlBrand = searchParams.get("brand") as Brand | null;
  const [brand, setBrandState] = useState<Brand | null>(() => {
    if (urlBrand && BRANDS[urlBrand]) return urlBrand;
    const stored = (typeof window !== "undefined"
      ? sessionStorage.getItem(SEGMENT_KEY)
      : null) as Brand | null;
    return stored && BRANDS[stored] ? stored : null;
  });

  const setBrand = (b: Brand | null) => {
    setBrandState(b);
    if (b) {
      sessionStorage.setItem(SEGMENT_KEY, b);
      setSearchParams({ brand: b }, { replace: true });
    } else {
      sessionStorage.removeItem(SEGMENT_KEY);
      const next = new URLSearchParams(searchParams);
      next.delete("brand");
      setSearchParams(next, { replace: true });
    }
  };

  // Sync if URL changes externally
  useEffect(() => {
    if (urlBrand && BRANDS[urlBrand] && urlBrand !== brand) {
      setBrandState(urlBrand);
      sessionStorage.setItem(SEGMENT_KEY, urlBrand);
    }
  }, [urlBrand]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const { data, error } = await supabase.functions.invoke("scheduling-availability", {
        body: { action: "catalog" },
      });
      if (error || !Array.isArray(data?.hosts) || !Array.isArray(data?.events)) {
        throw new Error("Catalog unavailable");
      }
      setHosts(data.hosts);
      setEvents(data.events);
    } catch {
      setLoadError(true);
      setHosts([]);
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadCatalog(); }, [loadCatalog]);

  const primaryHost = hosts[0];

  const filtered = useMemo(() => eventsForBrand(events, brand), [events, brand]);

  const brandMeta = brand ? BRANDS[brand] : null;

  return (
    <main className="min-h-screen bg-background">
      <Helmet>
        <title>
          {brandMeta
            ? `Book a ${brandMeta.label} Meeting | Coach Lyman`
            : "Book a Meeting with Dr. Lyman Montgomery | Coach Lyman"}
        </title>
        <meta
          name="description"
          content="Book a meeting with Coach Lyman. Choose coaching, consulting, or Sacred Greeks and view available appointments."
        />
        <link rel="canonical" href="https://www.coachlyman.com/book" />
        <meta property="og:title" content="Book a Meeting | Coach Lyman" />
        <meta property="og:description" content="Choose an available appointment with Coach Lyman and book a time that works for you." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.coachlyman.com/book" />
        <meta name="twitter:card" content="summary" />
      </Helmet>

      <section className="container mx-auto px-4 py-12 md:py-20 max-w-5xl">
        {loadError && (
          <div role="alert" className="text-center mb-8">
            <p className="text-destructive mb-3">Appointments could not be loaded. Please try again.</p>
            <Button variant="outline" onClick={() => void loadCatalog()} disabled={loading}>Try again</Button>
          </div>
        )}
        {/* SEGMENT PICKER */}
        {!brand && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="text-center max-w-2xl mx-auto mb-10">
              {primaryHost?.avatar_url && (
                <img
                  src={primaryHost.avatar_url}
                  alt={primaryHost.display_name}
                  className="w-24 h-24 rounded-full object-cover object-top mx-auto mb-5 ring-4 ring-accent/30"
                  loading="eager"
                />
              )}
              <p className="inline-flex items-center gap-1.5 text-accent font-bold uppercase tracking-[0.2em] text-xs mb-3">
                <Sparkles className="w-3.5 h-3.5" /> Book a Meeting
              </p>
              <h1 className="font-heading text-3xl md:text-5xl font-bold mb-4">
                What do you need help with?
              </h1>
              <p className="text-muted-foreground text-base md:text-lg">
                Pick the area that fits you best. We'll show only the meeting types
                that match.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              {(Object.keys(BRANDS) as Brand[]).map((b) => {
                const meta = BRANDS[b];
                return (
                  <motion.button
                    key={b}
                    whileHover={{ y: -4 }}
                    transition={{ type: "spring", stiffness: 280, damping: 22 }}
                    onClick={() => setBrand(b)}
                    className={`text-left p-6 rounded-xl border bg-card hover:shadow-xl transition-all ring-1 ${meta.ring}`}
                  >
                    <div
                      className={`p-3 rounded-lg bg-accent/10 inline-flex mb-4 ${meta.color}`}
                    >
                      {meta.icon}
                    </div>
                    <h2 className="font-heading text-xl font-semibold mb-2">
                      {meta.label}
                    </h2>
                    <p className="text-sm text-muted-foreground mb-4">
                      {meta.tagline}
                    </p>
                    <span className="inline-flex items-center text-sm font-medium text-accent">
                      See meetings <ArrowRight className="w-4 h-4 ml-1.5" />
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* MEETING LIST FOR SELECTED BRAND */}
        {brand && brandMeta && (
          <>
            <button
              onClick={() => setBrand(null)}
              className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6"
            >
              <ChevronLeft className="w-4 h-4 mr-1" /> Change category
            </button>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center max-w-2xl mx-auto mb-10 md:mb-12"
            >
              <div
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 ${brandMeta.color} text-xs font-bold uppercase tracking-[0.18em] mb-3`}
              >
                {brandMeta.icon}
                <span>{brandMeta.label}</span>
              </div>
              <h1 className="font-heading text-3xl md:text-5xl font-bold mb-3">
                Pick a meeting type
              </h1>
              <p className="text-muted-foreground text-base md:text-lg">
                {brandMeta.tagline}
              </p>
            </motion.div>

            {loading ? (
              <p className="text-center text-muted-foreground">
                Loading meeting types...
              </p>
            ) : loadError ? null : filtered.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-muted-foreground">
                  No appointments are available in this category. Try another category.
                </p>
              </div>
            ) : (
              <motion.div
                className="grid md:grid-cols-2 lg:grid-cols-3 gap-4"
                initial="hidden"
                animate="show"
                variants={{
                  hidden: {},
                  show: { transition: { staggerChildren: 0.08 } },
                }}
              >
                {filtered.map((et) => (
                  <motion.div
                    key={et.id}
                    variants={{
                      hidden: { opacity: 0, y: 16 },
                      show: { opacity: 1, y: 0 },
                    }}
                    whileHover={{ y: -4 }}
                    transition={{ type: "spring", stiffness: 280, damping: 22 }}
                  >
                    <Card className="p-6 hover:border-accent/60 hover:shadow-xl transition-all group flex flex-col h-full relative overflow-hidden">
                      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-accent/0 via-accent to-accent/0 opacity-0 group-hover:opacity-100 transition-opacity" />

                      <div className="flex items-start justify-between mb-3">
                        <div
                          className={`p-2 rounded-lg bg-accent/10 ${brandMeta.color}`}
                        >
                          <Calendar className="w-5 h-5" />
                        </div>
                      </div>

                      <h2 className="font-heading text-xl font-semibold mb-2 group-hover:text-accent transition-colors">
                        {et.title}
                      </h2>
                      {et.description && (
                        <p className="text-sm text-muted-foreground mb-4 line-clamp-3 flex-1">
                          {et.description}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mb-5">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" /> {et.duration_minutes} min
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          {locationIcon(et.location_type)}{" "}
                          {locationLabel(et.location_type)}
                        </span>
                        {et.price_cents ? (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                            <DollarSign className="w-3.5 h-3.5" />
                            {(et.price_cents / 100).toLocaleString("en-US", {
                              style: "currency",
                              currency: "USD",
                            })}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-emerald-600 font-semibold">
                            Free
                          </span>
                        )}
                      </div>

                      <Button asChild className="w-full group/btn mt-auto">
                        <Link to={`/book/${et.slug}`}>
                          Pick a time
                          <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover/btn:translate-x-1" />
                        </Link>
                      </Button>
                    </Card>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </>
        )}

        {/* Interactive FAQ */}
        <div className="max-w-3xl mx-auto mt-16">
          <h3 className="font-heading text-2xl font-bold text-center mb-6">
            Common questions before you book
          </h3>
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="q1">
              <AccordionTrigger>How do I prepare for the meeting?</AccordionTrigger>
              <AccordionContent>
                After you pick a time you will get a confirmation email with the meeting link
                and a short intake form. Filling it out takes about two minutes and helps us
                make the most of your time.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="q2">
              <AccordionTrigger>Can I reschedule or cancel?</AccordionTrigger>
              <AccordionContent>
                Yes. Every confirmation email includes a reschedule and cancel link. We just
                ask for at least 12 hours notice so the slot can open up for someone else.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="q3">
              <AccordionTrigger>What happens on a paid session?</AccordionTrigger>
              <AccordionContent>
                Paid sessions are billed at booking through a secure checkout. You will
                receive a receipt by email and the meeting is confirmed instantly.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="q4">
              <AccordionTrigger>Do you take in person meetings?</AccordionTrigger>
              <AccordionContent>
                Most calls are online for speed and flexibility. In person sessions are
                available on request for clients in the Akron and Cleveland area.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>
    </main>
  );
};

export default PublicBookingIndex;

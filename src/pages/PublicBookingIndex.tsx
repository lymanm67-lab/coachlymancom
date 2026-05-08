import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  Target,
  Compass,
  Rocket,
} from "lucide-react";

interface Host {
  id: string;
  slug: string;
  display_name: string;
  bio: string | null;
  avatar_url: string | null;
  timezone: string;
}

interface EventType {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  duration_minutes: number;
  location_type: string | null;
  price_cents: number | null;
  host_id: string;
  _fallback?: boolean;
  _icon?: React.ReactNode;
  _accent?: string;
}

const fallbackEvents: EventType[] = [
  {
    id: "fallback-discovery",
    slug: "30-minute-meeting",
    title: "Discovery Call",
    description:
      "A focused 30-minute conversation to clarify your goals, explore challenges, and see if working together is the right fit.",
    duration_minutes: 30,
    location_type: "google_meet",
    price_cents: null,
    host_id: "fallback",
    _fallback: true,
    _icon: <Compass className="w-5 h-5" />,
    _accent: "text-amber-500",
  },
  {
    id: "fallback-strategy",
    slug: "30-minute-meeting",
    title: "Strategy Session",
    description:
      "A 60-minute deep dive on one specific challenge: scaling, leadership, compliance, or clarity. You leave with a written action plan.",
    duration_minutes: 60,
    location_type: "zoom",
    price_cents: 19700,
    host_id: "fallback",
    _fallback: true,
    _icon: <Target className="w-5 h-5" />,
    _accent: "text-teal-500",
  },
  {
    id: "fallback-quick",
    slug: "30-minute-meeting",
    title: "Quick Connect",
    description:
      "A 15-minute call for existing clients or partners. Fast questions, quick decisions, no agenda needed.",
    duration_minutes: 15,
    location_type: "phone",
    price_cents: null,
    host_id: "fallback",
    _fallback: true,
    _icon: <Rocket className="w-5 h-5" />,
    _accent: "text-yellow-500",
  },
];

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

type FilterKey = "all" | "free" | "paid" | "short" | "long";

const filters: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All meetings" },
  { key: "free", label: "Free" },
  { key: "paid", label: "Paid" },
  { key: "short", label: "Under 30 min" },
  { key: "long", label: "30 min and up" },
];

const PublicBookingIndex = () => {
  const [hosts, setHosts] = useState<Host[]>([]);
  const [events, setEvents] = useState<EventType[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterKey>("all");

  useEffect(() => {
    (async () => {
      const [{ data: h }, { data: e }] = await Promise.all([
        supabase
          .from("scheduling_hosts")
          .select("id,slug,display_name,bio,avatar_url,timezone")
          .eq("active", true),
        supabase
          .from("event_types")
          .select("id,slug,title,description,duration_minutes,location_type,price_cents,host_id")
          .eq("active", true)
          .order("duration_minutes"),
      ]);
      setHosts(h || []);
      setEvents(e || []);
      setLoading(false);
    })();
  }, []);

  const primaryHost = hosts[0];

  const allOptions = useMemo<EventType[]>(() => {
    if (events.length >= 3) return events;
    // Merge: real events first, then fill with fallbacks (avoid title dupes)
    const titles = new Set(events.map((e) => e.title.toLowerCase()));
    const filler = fallbackEvents.filter((f) => !titles.has(f.title.toLowerCase()));
    return [...events, ...filler].slice(0, Math.max(3, events.length + filler.length));
  }, [events]);

  const filtered = useMemo(() => {
    return allOptions.filter((et) => {
      switch (filter) {
        case "free":
          return !et.price_cents;
        case "paid":
          return !!et.price_cents;
        case "short":
          return et.duration_minutes < 30;
        case "long":
          return et.duration_minutes >= 30;
        default:
          return true;
      }
    });
  }, [allOptions, filter]);

  return (
    <main className="min-h-screen bg-background">
      <Helmet>
        <title>Book a Meeting with Dr. Lyman Montgomery | Coach Lyman</title>
        <meta
          name="description"
          content="Choose a meeting type and pick a time that works for you. Coaching, strategy, and discovery calls with Dr. Lyman Montgomery."
        />
        <link rel="canonical" href="https://www.coachlyman.com/book" />
      </Helmet>

      <section className="container mx-auto px-4 py-12 md:py-20 max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto mb-10 md:mb-14"
        >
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
            Pick the conversation that fits your moment
          </h1>
          <p className="text-muted-foreground text-base md:text-lg">
            {primaryHost?.bio ||
              "Choose a meeting type below, then pick a time that works for you. You will get a confirmation email with all the details."}
          </p>
        </motion.div>

        {/* Interactive filter chips */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {filters.map((f) => {
            const active = filter === f.key;
            return (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                  active
                    ? "bg-accent text-accent-foreground border-accent shadow-md scale-105"
                    : "bg-background text-muted-foreground border-border hover:border-accent/60 hover:text-foreground"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <p className="text-center text-muted-foreground">Loading meeting types...</p>
        ) : filtered.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">
              No meetings match this filter. Try another option above.
            </p>
          </Card>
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
                    <div className={`p-2 rounded-lg bg-accent/10 ${et._accent || "text-accent"}`}>
                      {et._icon || <Calendar className="w-5 h-5" />}
                    </div>
                    {et._fallback && (
                      <Badge variant="outline" className="text-[10px]">
                        Popular
                      </Badge>
                    )}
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
                      {locationIcon(et.location_type)} {locationLabel(et.location_type)}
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

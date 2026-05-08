import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, ArrowRight, Video, Phone, MapPin, DollarSign } from "lucide-react";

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
}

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

const PublicBookingIndex = () => {
  const [hosts, setHosts] = useState<Host[]>([]);
  const [events, setEvents] = useState<EventType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [{ data: h }, { data: e }] = await Promise.all([
        supabase.from("scheduling_hosts").select("id,slug,display_name,bio,avatar_url,timezone").eq("active", true),
        supabase.from("event_types").select("id,slug,title,description,duration_minutes,location_type,price_cents,host_id").eq("active", true).order("duration_minutes"),
      ]);
      setHosts(h || []);
      setEvents(e || []);
      setLoading(false);
    })();
  }, []);

  const primaryHost = hosts[0];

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
        <div className="text-center max-w-2xl mx-auto mb-10 md:mb-14">
          {primaryHost?.avatar_url && (
            <img
              src={primaryHost.avatar_url}
              alt={primaryHost.display_name}
              className="w-24 h-24 rounded-full object-cover object-top mx-auto mb-5 ring-4 ring-accent/30"
              loading="eager"
            />
          )}
          <p className="text-accent font-bold uppercase tracking-[0.2em] text-xs mb-3">Book a Meeting</p>
          <h1 className="font-heading text-3xl md:text-5xl font-bold mb-4">
            Pick the conversation that fits your moment
          </h1>
          <p className="text-muted-foreground text-base md:text-lg">
            {primaryHost?.bio ||
              "Choose a meeting type below, then pick a time that works for you. You will get a confirmation email with all the details."}
          </p>
        </div>

        {loading ? (
          <p className="text-center text-muted-foreground">Loading meeting types...</p>
        ) : events.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">No meeting types are available right now. Please check back soon.</p>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {events.map((et) => (
              <Card
                key={et.id}
                className="p-6 hover:border-accent/60 hover:shadow-lg transition-all group flex flex-col"
              >
                <h2 className="font-heading text-xl font-semibold mb-2 group-hover:text-accent transition-colors">
                  {et.title}
                </h2>
                {et.description && (
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-3 flex-1">{et.description}</p>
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
                      {(et.price_cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" })}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-emerald-600 font-semibold">Free</span>
                  )}
                </div>

                <Button asChild className="w-full group/btn">
                  <Link to={`/book/${et.slug}`}>
                    Pick a time
                    <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover/btn:translate-x-1" />
                  </Link>
                </Button>
              </Card>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

export default PublicBookingIndex;

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { useSubscription } from "@/hooks/useSubscription";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Users, Clock, Crown, Lock, CheckCircle, Video, Building } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { format } from "date-fns";

interface Event {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  event_date: string;
  end_date: string | null;
  location: string | null;
  location_type: string;
  capacity: number | null;
  image_url: string | null;
  tier: string;
}

const locationIcons: Record<string, any> = {
  virtual: Video,
  "in-person": Building,
  hybrid: MapPin,
};

const Events = () => {
  const navigate = useNavigate();
  const { isPremium, subscribe, loading: subLoading } = useSubscription();
  const [events, setEvents] = useState<Event[]>([]);
  const [registeredIds, setRegisteredIds] = useState<Set<string>>(new Set());
  const [regCounts, setRegCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [userPathway, setUserPathway] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { navigate("/login"); return; }
      setUserId(user.id);

      const { data: profileData } = await supabase
        .from("profiles").select("primary_pathway").eq("user_id", user.id).single();
      setUserPathway(profileData?.primary_pathway || null);

      const { data: eventsData } = await supabase
        .from("events")
        .select("*")
        .eq("is_published", true)
        .gte("event_date", new Date().toISOString())
        .order("event_date");

      setEvents((eventsData as Event[]) || []);

      const { data: regs } = await supabase
        .from("event_registrations")
        .select("event_id")
        .eq("user_id", user.id)
        .eq("status", "registered");

      setRegisteredIds(new Set((regs || []).map((r: any) => r.event_id)));

      // Get registration counts
      if (eventsData && eventsData.length > 0) {
        const counts: Record<string, number> = {};
        for (const evt of eventsData) {
          const { count } = await supabase
            .from("event_registrations")
            .select("*", { count: "exact", head: true })
            .eq("event_id", evt.id)
            .eq("status", "registered");
          counts[evt.id] = count || 0;
        }
        setRegCounts(counts);
      }

      setLoading(false);
    };
    load();
  }, [navigate]);

  const canAccess = (tier: string) => tier === "free" || isPremium;

  const handleRegister = async (eventId: string) => {
    if (!userId) return;
    try {
      const { data, error } = await supabase.functions.invoke("event-register", {
        body: { event_id: eventId },
      });
      if (error || !data?.registered) throw new Error(data?.error || "Failed to register");
      setRegisteredIds(prev => new Set(prev).add(eventId));
      setRegCounts(prev => ({ ...prev, [eventId]: (prev[eventId] || 0) + 1 }));
      toast.success("You're registered! 🎉");
    } catch (err: any) {
      toast.error(err.message || "Failed to register");
    }
  };

  const handleCancel = async (eventId: string) => {
    if (!userId) return;
    try {
      const { error } = await supabase
        .from("event_registrations")
        .update({ status: "cancelled", cancelled_at: new Date().toISOString() })
        .eq("event_id", eventId)
        .eq("user_id", userId);
      if (error) throw error;
      setRegisteredIds(prev => { const n = new Set(prev); n.delete(eventId); return n; });
      setRegCounts(prev => ({ ...prev, [eventId]: Math.max(0, (prev[eventId] || 1) - 1) }));
      toast.success("Registration cancelled");
    } catch (err: any) {
      toast.error(err.message || "Failed to cancel");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Events | Coach Lyman Leadership Network</title>
        <meta name="description" content="Register for upcoming leadership events, workshops, and training sessions." />
        <link rel="canonical" href="https://www.coachlyman.com/network/events" />
        <meta property="og:title" content="Events | Coach Lyman Leadership Network" />
        <meta property="og:description" content="Register for upcoming leadership events, workshops, and training sessions by Dr. Lyman Montgomery." />
        <meta property="og:url" content="https://www.coachlyman.com/network/events" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Events | Coach Lyman Leadership Network" />
        <meta name="twitter:description" content="Upcoming leadership events, workshops, and training sessions." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
        {events.length > 0 && (
          <script type="application/ld+json">{JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            "name": "Upcoming Leadership Events",
            "itemListElement": events.map((evt, i) => ({
              "@type": "ListItem",
              "position": i + 1,
              "item": {
                "@type": "Event",
                "name": evt.title,
                "description": evt.description || "Leadership event by Coach Lyman",
                "startDate": evt.event_date,
                ...(evt.end_date ? { endDate: evt.end_date } : {}),
                "eventAttendanceMode": evt.location_type === "virtual"
                  ? "https://schema.org/OnlineEventAttendanceMode"
                  : evt.location_type === "hybrid"
                  ? "https://schema.org/MixedEventAttendanceMode"
                  : "https://schema.org/OfflineEventAttendanceMode",
                "location": evt.location_type === "virtual"
                  ? { "@type": "VirtualLocation", "url": "https://coachlyman.com/network/events" }
                  : { "@type": "Place", "name": evt.location || "TBD" },
                ...(evt.image_url ? { image: evt.image_url } : {}),
                "organizer": {
                  "@type": "Organization",
                  "name": "Focused Driven Leadership Ecosystem",
                  "url": "https://coachlyman.com"
                },
                "isAccessibleForFree": evt.tier === "free",
              }
            }))
          })}</script>
        )}
      </Helmet>
      <Header />
      <Breadcrumbs items={[{ label: "Events" }]} />
      <main className="min-h-screen bg-background pt-24 pb-16">
        <div className="container max-w-5xl mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-accent/10 text-accent px-4 py-2 rounded-full mb-4">
              <Calendar className="w-4 h-4" />
              <span className="text-sm font-medium">Events</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">Upcoming Events</h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Workshops, masterclasses, and live sessions to accelerate your leadership growth.
            </p>
          </motion.div>

          {/* Pathway filter */}
          {userPathway && (
            <div className="flex items-center gap-2 mb-6">
              {!showAll ? (
                <>
                  <Badge variant="outline" className="text-accent border-accent/30 capitalize">Showing: {userPathway.replace("-", " ")} pathway</Badge>
                  <Button variant="ghost" size="sm" onClick={() => setShowAll(true)}>Explore All</Button>
                </>
              ) : (
                <>
                  <Badge variant="outline">All events</Badge>
                  <Button variant="ghost" size="sm" onClick={() => setShowAll(false)}>Show recommended</Button>
                </>
              )}
            </div>
          )}

          {events.filter(e => showAll || !userPathway || e.tier === "free" && e.location_type || true).length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg">No upcoming events</p>
              <p className="text-sm">Check back soon for new events.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {events
                .filter((e: any) => showAll || !userPathway || e.pathway === userPathway || e.pathway === "general")
                .map((evt, i) => {
                const locked = !canAccess(evt.tier);
                const registered = registeredIds.has(evt.id);
                const isFull = evt.capacity ? (regCounts[evt.id] || 0) >= evt.capacity : false;
                const LocationIcon = locationIcons[evt.location_type] || MapPin;

                return (
                  <motion.div key={evt.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * i }}>
                    <Card className={`overflow-hidden ${locked ? "opacity-75" : ""}`}>
                      <div className="flex flex-col md:flex-row">
                        {evt.image_url && (
                          <div className="md:w-64 shrink-0">
                            <img src={evt.image_url} alt={evt.title} className="w-full h-48 md:h-full object-cover" />
                          </div>
                        )}
                        <div className="flex-1 p-6">
                          <div className="flex items-start justify-between gap-4 mb-3">
                            <div>
                              <div className="flex items-center gap-2 mb-2">
                                <Badge variant={evt.tier === "premium" ? "default" : "secondary"}>
                                  {evt.tier === "premium" ? <><Crown className="w-3 h-3 mr-1" /> Premium</> : "Free"}
                                </Badge>
                                <Badge variant="outline" className="capitalize">
                                  <LocationIcon className="w-3 h-3 mr-1" /> {evt.location_type}
                                </Badge>
                              </div>
                              <h3 className="text-xl font-semibold text-foreground">{evt.title}</h3>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="text-2xl font-bold text-accent">{format(new Date(evt.event_date), "d")}</p>
                              <p className="text-sm text-muted-foreground">{format(new Date(evt.event_date), "MMM yyyy")}</p>
                            </div>
                          </div>

                          {evt.description && (
                            <p className="text-muted-foreground text-sm mb-4 line-clamp-2">{evt.description}</p>
                          )}

                          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {format(new Date(evt.event_date), "h:mm a")}
                              {evt.end_date && ` – ${format(new Date(evt.end_date), "h:mm a")}`}
                            </span>
                            {evt.location && (
                              <span className="flex items-center gap-1">
                                <MapPin className="w-4 h-4" /> {evt.location}
                              </span>
                            )}
                            {evt.capacity && (
                              <span className="flex items-center gap-1">
                                <Users className="w-4 h-4" /> {regCounts[evt.id] || 0}/{evt.capacity} registered
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-3">
                            {locked ? (
                              <Button onClick={() => subscribe()} variant="outline">
                                <Lock className="w-4 h-4 mr-2" /> Unlock with Premium
                              </Button>
                            ) : registered ? (
                              <>
                                <Badge className="bg-green-100 text-green-800 border-green-200">
                                  <CheckCircle className="w-3 h-3 mr-1" /> Registered
                                </Badge>
                                <Button variant="ghost" size="sm" onClick={() => handleCancel(evt.id)}>
                                  Cancel Registration
                                </Button>
                              </>
                            ) : isFull ? (
                              <Badge variant="destructive">Event Full</Badge>
                            ) : (
                              <Button onClick={() => handleRegister(evt.id)} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                                Register Now
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
};

export default Events;

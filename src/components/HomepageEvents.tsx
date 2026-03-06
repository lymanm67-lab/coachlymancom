import { useEffect, useState } from "react";
import { ArrowRight, Calendar, MapPin, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp, lineGrow, textReveal } from "@/lib/motion";
import { format, formatDistanceToNow, isPast } from "date-fns";

interface Event {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  event_date: string;
  location: string | null;
  location_type: string;
  pathway: string | null;
}

const HomepageEvents = () => {
  const [events, setEvents] = useState<Event[]>([]);

  useEffect(() => {
    supabase
      .from("events")
      .select("id, title, slug, description, event_date, location, location_type, pathway")
      .eq("is_published", true)
      .gte("event_date", new Date().toISOString())
      .order("event_date", { ascending: true })
      .limit(3)
      .then(({ data }) => {
        if (data) setEvents(data);
      });
  }, []);

  if (events.length === 0) return null;

  return (
    <section className="py-20 bg-dark-section text-dark-section-foreground relative overflow-hidden" aria-label="Upcoming events">
      <div className="absolute inset-0 opacity-[0.03]">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-accent rounded-full blur-[120px]" />
      </div>
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          variants={staggerContainer(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-6xl mx-auto"
        >
          <div className="grid lg:grid-cols-2 gap-8 items-end mb-14">
            <div>
              <motion.div variants={lineGrow} className="w-12 h-1 bg-accent mb-6 rounded-full" />
              <motion.h2 variants={textReveal} className="font-heading text-3xl md:text-4xl font-bold leading-tight text-dark-section-foreground">
                <Calendar className="inline w-8 h-8 text-accent mr-2 -mt-1" />
                Upcoming Events
              </motion.h2>
            </div>
            <motion.p variants={fadeUp} className="text-lg text-dark-section-foreground/60 font-body leading-relaxed lg:pb-1">
              Join Dr. Lyman Montgomery at an upcoming workshop, training, or speaking event.
            </motion.p>
          </div>

          <motion.div
            variants={staggerContainer(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-6 mb-10"
          >
            {events.map((event) => (
              <motion.div key={event.id} variants={fadeUp}>
                <Card className="h-full bg-card/5 border-dark-section-foreground/10 hover:border-accent/30 transition-all duration-300 hover:-translate-y-1">
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-center gap-2">
                      <Badge className="bg-accent/20 text-accent border-0 text-xs">
                        {formatDistanceToNow(new Date(event.event_date), { addSuffix: true })}
                      </Badge>
                      <Badge variant="outline" className="border-dark-section-foreground/20 text-dark-section-foreground/60 text-xs">
                        {event.location_type === "virtual" ? "Virtual" : "In-Person"}
                      </Badge>
                    </div>
                    <h3 className="font-heading text-lg font-bold text-dark-section-foreground line-clamp-2">
                      {event.title}
                    </h3>
                    <div className="space-y-2 text-sm text-dark-section-foreground/50">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-accent" />
                        {format(new Date(event.event_date), "MMM d, yyyy 'at' h:mm a")}
                      </div>
                      {event.location && (
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-accent" />
                          {event.location}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>

          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center">
            <Link to="/network/events">
              <Button variant="outline" size="lg" className="group font-semibold border-dark-section-foreground/30 text-dark-section-foreground hover:bg-dark-section-foreground/10">
                View All Events
                <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default HomepageEvents;

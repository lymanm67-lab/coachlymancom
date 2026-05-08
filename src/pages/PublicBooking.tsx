import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Calendar as CalendarIcon, Clock, Globe, ArrowLeft, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

interface Slot { start: string; end: string }
interface EventInfo {
  id: string; title: string; description?: string; duration_minutes: number; price_cents?: number;
  host: { display_name: string; avatar_url?: string; bio?: string; timezone: string; slug: string };
}

const PublicBooking = () => {
  const { slug } = useParams<{ slug: string }>();
  const [params] = useSearchParams();
  const [event, setEvent] = useState<EventInfo | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [tz, setTz] = useState(Intl.DateTimeFormat().resolvedOptions().timeZone);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [step, setStep] = useState<"slot" | "form" | "done">("slot");
  const [form, setForm] = useState({ name: "", email: "", phone: "", notes: "" });
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<{ manage_url?: string; meet_url?: string; checkout_url?: string } | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    supabase.functions.invoke("scheduling-availability", {
      body: { event_slug: slug, days: 30, guest_tz: tz },
    }).then(({ data, error }) => {
      if (error || !data?.event) { toast.error("Event not found"); return; }
      setEvent(data.event);
      setSlots(data.slots || []);
    }).finally(() => setLoading(false));
  }, [slug, tz]);

  useEffect(() => {
    if (params.get("canceled")) toast.info("Payment canceled. Try again when ready.");
  }, [params]);

  const dateLabel = (iso: string) => new Date(iso).toLocaleDateString("en-US", { timeZone: tz, weekday: "short", month: "short", day: "numeric" });
  const timeLabel = (iso: string) => new Date(iso).toLocaleTimeString("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" });
  const dateKey = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));

  const slotsByDay = slots.reduce<Record<string, Slot[]>>((acc, s) => {
    const k = dateKey(s.start);
    (acc[k] ||= []).push(s);
    return acc;
  }, {});
  const dayKeys = Object.keys(slotsByDay).sort();
  const daySlots = selectedDate ? slotsByDay[selectedDate] || [] : [];

  const handleBook = async () => {
    if (!event || !selectedSlot) return;
    if (!form.name || !form.email) { toast.error("Name and email are required"); return; }
    setSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke("scheduling-book", {
        body: {
          event_id: event.id, start_at: selectedSlot.start,
          guest_name: form.name, guest_email: form.email, guest_phone: form.phone,
          guest_timezone: tz, notes: form.notes, origin: window.location.origin,
        },
      });
      if (error) throw new Error(error.message);
      if (data?.checkout_url) { window.location.href = data.checkout_url; return; }
      setConfirmed(data);
      setStep("done");
    } catch (e: any) {
      toast.error(e.message || "Booking failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading…</div>;
  if (!event) return <div className="min-h-screen flex items-center justify-center">Event not found</div>;

  return (
    <div className="min-h-screen bg-background py-8 md:py-16">
      <Helmet>
        <title>{`Book: ${event.title} with ${event.host.display_name}`}</title>
        <meta name="description" content={`Schedule a ${event.duration_minutes}-minute ${event.title} with ${event.host.display_name}.`} />
      </Helmet>
      <div className="max-w-5xl mx-auto px-4">
        <Card className="overflow-hidden">
          <div className="grid md:grid-cols-[1fr_2fr]">
            <div className="p-6 md:p-8 border-r border-border bg-muted/30">
              {event.host.avatar_url && <img src={event.host.avatar_url} alt={event.host.display_name} className="w-16 h-16 rounded-full mb-4 object-cover" />}
              <p className="text-sm text-muted-foreground">{event.host.display_name}</p>
              <h1 className="text-2xl font-bold mt-1">{event.title}</h1>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mt-4">
                <Clock className="w-4 h-4" /> {event.duration_minutes} min
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
                <Globe className="w-4 h-4" /> {tz}
              </div>
              {event.price_cents ? (
                <p className="text-sm font-medium mt-2">${(event.price_cents / 100).toFixed(2)}</p>
              ) : null}
              {event.description && <p className="text-sm mt-4 whitespace-pre-wrap">{event.description}</p>}
            </div>

            <div className="p-6 md:p-8">
              {step === "done" && confirmed ? (
                <div className="text-center py-12">
                  <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold mb-2">You're booked!</h2>
                  <p className="text-muted-foreground mb-6">Check your email for confirmation.</p>
                  {confirmed.meet_url && <a href={confirmed.meet_url} className="text-primary underline">Join link</a>}
                  {confirmed.manage_url && <p className="mt-4 text-sm"><a href={confirmed.manage_url} className="underline">Manage booking</a></p>}
                </div>
              ) : step === "form" && selectedSlot ? (
                <div>
                  <Button variant="ghost" size="sm" onClick={() => setStep("slot")} className="mb-4"><ArrowLeft className="w-4 h-4 mr-1" /> Back</Button>
                  <h2 className="font-semibold mb-1">{dateLabel(selectedSlot.start)} at {timeLabel(selectedSlot.start)}</h2>
                  <p className="text-sm text-muted-foreground mb-6">{tz}</p>
                  <div className="space-y-4">
                    <div><Label>Name *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                    <div><Label>Email *</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
                    <div><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
                    <div><Label>Anything we should know?</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
                    <Button onClick={handleBook} disabled={submitting} className="w-full">{submitting ? "Booking…" : event.price_cents ? "Continue to payment" : "Confirm booking"}</Button>
                  </div>
                </div>
              ) : (
                <div>
                  <h2 className="font-semibold mb-4 flex items-center gap-2"><CalendarIcon className="w-4 h-4" /> Select a date & time</h2>
                  {dayKeys.length === 0 ? (
                    <p className="text-muted-foreground">No availability in the next 30 days.</p>
                  ) : (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs uppercase text-muted-foreground mb-2">Date</p>
                        <div className="space-y-1 max-h-96 overflow-y-auto">
                          {dayKeys.map((k) => (
                            <button key={k} onClick={() => { setSelectedDate(k); setSelectedSlot(null); }}
                              className={`w-full text-left px-3 py-2 rounded-md text-sm ${selectedDate === k ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
                              {dateLabel(slotsByDay[k][0].start)}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-xs uppercase text-muted-foreground mb-2">Time</p>
                        <div className="space-y-1 max-h-96 overflow-y-auto">
                          {daySlots.map((s) => (
                            <button key={s.start} onClick={() => { setSelectedSlot(s); setStep("form"); }}
                              className="w-full px-3 py-2 rounded-md text-sm border border-border hover:border-primary hover:bg-primary/5">
                              {timeLabel(s.start)}
                            </button>
                          ))}
                          {selectedDate && daySlots.length === 0 && <p className="text-sm text-muted-foreground">Pick a date</p>}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default PublicBooking;

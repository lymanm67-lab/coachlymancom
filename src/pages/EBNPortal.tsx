import ebnVideo from "@/assets/ebn-newsletter-60s.mp4.asset.json";
import ebnVideoPoster from "@/assets/ebn-video-poster.jpg.asset.json";
import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { CalendarPlus, Video, Users, CreditCard, MessageSquare, CheckCircle2, Sparkles } from "lucide-react";
import ebnLogo from "@/assets/ebn-logo.png.asset.json";
import mixer from "@/assets/ebn-mixer-1.jpg.asset.json";
import cleanup from "@/assets/ebn-cleanup-1.jpg.asset.json";
import dadsAward from "@/assets/ebn-dads-award.jpg.asset.json";
import { EBNNav, EBNFooter } from "@/components/ebn/EBNShell";
import october from "@/assets/ebn-october-IMG_6450-tight.jpg.asset.json";

const GREEN = "#00694e";
const DARK = "#04231b";
const GOLD = "#f0c14b";

const ZOOM = "https://us06web.zoom.us/j/85022052165?pwd=DowVmYF7w3yoVMSnyCHMvviUPLk2mR.1";
const BOBCAT_NETWORK = "https://bobcatnetwork.ohio.edu/groups/189/feed";
const DUES = "https://app.joinit.com/o/ebony-bobcat-network-1/";

const MEETING = {
  label: "Wednesday, November 11, 2026",
  start: "20261111T190000",
  end: "20261111T200000",
};

const CAL_URL =
  "https://calendar.google.com/calendar/render?action=TEMPLATE" +
  `&text=${encodeURIComponent("Akron/Canton EBN Monthly Meeting")}` +
  `&dates=${MEETING.start}/${MEETING.end}&ctz=America/New_York` +
  `&details=${encodeURIComponent(`Every 2nd Wednesday, 7 to 8 PM Eastern.\nJoin Zoom: ${ZOOM}\nMeeting ID: 850 2205 2165`)}` +
  `&location=${encodeURIComponent(ZOOM)}` +
  `&recur=${encodeURIComponent("RRULE:FREQ=MONTHLY;BYDAY=2WE")}`;

const AGENDA = [
  { time: "7:00", title: "Call to Order and Welcome", body: "A warm welcome to local Akron/Canton members and out of state Bobcats.", photo: null },
  { time: "7:05", title: "President's Report", body: "Updates from the Ohio University Alumni Association and the Presidents Circle.", photo: october },
  { time: "7:13", title: "Membership Standing and Dues", body: "Renew your dues on Joinit and join our official Bobcat Network group live on the call.", photo: null, links: true },
  { time: "7:22", title: "Holiday Food Insecurity Drive", body: "Goals for food collected, meals funded, and families served in Akron and Canton.", photo: cleanup },
  { time: "7:34", title: "T-BAR August 2028 Progress", body: "Where we stand on T-BAR, plus the next committee meeting on December 1 at 7 PM. Want to serve? Check the box below.", photo: mixer },
  { time: "7:46", title: "Text Reminder Roll Call", body: "Share your cell number below so you never miss a meeting or event.", photo: null },
  { time: "7:50", title: "New Fundraiser: Jewelry by Sweet Pea", body: "A family-owned shop with the officially licensed Ohio University jewelry collection (sterling silver and gold, from about $84) offers to give 10% of every member purchase back to our affiliate. No cost, no inventory, and it does not affect class rings. Members vote on whether to explore it.", photo: null },
  { time: "7:54", title: "Urban Scholars and Student Support", body: "Year end scholarship goals and mentoring spots for current students.", photo: dadsAward },
  { time: "7:57", title: "Open Floor and Adjournment", body: "Member shout outs, celebrations, and we close at 8:00 PM sharp.", photo: null },
];

const schema = z.object({
  first_name: z.string().trim().min(1, "First name is required").max(80),
  last_name: z.string().trim().min(1, "Last name is required").max(80),
  email: z.string().trim().email("Enter a valid email").max(255),
  cell_phone: z.string().trim().max(30).regex(/^[0-9+()\-.\s]*$/, "Use numbers only").optional(),
  city: z.string().trim().max(100).optional(),
  grad_year: z.string().trim().max(10).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export default function EBNPortal() {
  const [form, setForm] = useState({ first_name: "", last_name: "", email: "", cell_phone: "", city: "", grad_year: "", notes: "" });
  const [sms, setSms] = useState(true);
  const [outOfState, setOutOfState] = useState(false);
  const [tbar, setTbar] = useState(false);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) return toast.error(parsed.error.issues[0].message);
    const phone = parsed.data.cell_phone || "";
    if (sms && phone.replace(/\D/g, "").length < 10) return toast.error("Add your cell number to get text reminders");
    setSaving(true);
    const { error } = await supabase.from("ebn_member_contacts").insert({
      first_name: parsed.data.first_name,
      last_name: parsed.data.last_name,
      email: parsed.data.email.toLowerCase(),
      cell_phone: phone || null,
      sms_opt_in: sms && !!phone,
      city: parsed.data.city || null,
      grad_year: parsed.data.grad_year || null,
      notes: parsed.data.notes || null,
      location_segment: outOfState ? "out_of_state" : "local",
      t_bar_committee: tbar,
    });
    setSaving(false);
    if (error) return toast.error("Could not save. Please try again.");
    setDone(true);
    toast.success("You're on the list. Go Bobcats!");
  };

  return (
    <div className="min-h-screen w-full text-emerald-50" style={{ backgroundColor: DARK }}>
      <Helmet>
        <title>Akron-Canton Bobcat Hub | Ebony Bobcat Network</title>
        <meta name="description" content="Akron/Canton Ebony Bobcat Network member portal: monthly meeting agenda, Zoom link, dues, Bobcat Network group, and text reminders." />
        <meta name="robots" content="noindex" />
        <meta property="og:title" content="Akron-Canton Bobcat Hub" />
        <meta property="og:description" content="Join us every 2nd Wednesday at 7 PM Eastern. Agenda, Zoom link, dues and text reminders." />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      <EBNNav />
      {/* Header */}
      <header className="relative overflow-hidden">
        <img src={mixer.url} alt="Akron/Canton Bobcats together at the Summer Mixer" className="absolute inset-0 h-full w-full object-cover opacity-30" />
        <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${GREEN}cc, ${DARK})` }} />
        <div className="relative mx-auto max-w-4xl px-4 py-12 text-center">
          <img src={ebnLogo.url} alt="Ebony Bobcat Network" className="mx-auto h-20 w-auto object-contain" />
          <p className="mt-3 text-xs font-bold uppercase tracking-[0.2em]" style={{ color: GOLD }}>Akron Canton EBN Affiliate</p>
          <h1 className="mt-3 text-3xl font-extrabold md:text-5xl" style={{ textShadow: "0 2px 12px rgba(0,0,0,.5)" }}>
            Akron-Canton Bobcat Hub
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-emerald-100">
            We meet every 2nd Wednesday. Next meeting: <b>{MEETING.label}</b>, 7:00 to 8:00 PM Eastern on Zoom.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" style={{ backgroundColor: GOLD, color: DARK }}>
              <a href={ZOOM} target="_blank" rel="noopener noreferrer"><Video className="mr-2 h-5 w-5" />Join on Zoom</a>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-emerald-200 bg-transparent text-emerald-50 hover:bg-emerald-900">
              <a href={CAL_URL} target="_blank" rel="noopener noreferrer"><CalendarPlus className="mr-2 h-5 w-5" />Add every meeting to my calendar</a>
            </Button>
          </div>
          <p className="mt-3 text-xs text-emerald-200">Meeting ID 850 2205 2165</p>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-12 px-4 py-10">
        <section>
          <video src={ebnVideo.url} poster={ebnVideoPoster.url} controls playsInline preload="metadata"
            className="w-full rounded-2xl shadow-2xl" />
        </section>
        {/* Action cards */}
        <section className="grid gap-4 md:grid-cols-3">
          {[
            { icon: CreditCard, title: "Pay or renew dues", body: "Keep your standing active and fund scholarships.", href: DUES, cta: "Pay dues on Joinit" },
            { icon: Users, title: "Join our Bobcat Network group", body: "Our own Akron-Canton page on Ohio University's network.", href: BOBCAT_NETWORK, cta: "Join the group" },
            { icon: MessageSquare, title: "Get text reminders", body: "Never miss a meeting or event again.", href: "#stay-connected", cta: "Sign me up" },
          ].map((c) => (
            <a key={c.title} href={c.href} target={c.href.startsWith("#") ? undefined : "_blank"} rel="noopener noreferrer"
              className="group rounded-2xl border border-emerald-800 p-5 transition hover:-translate-y-1 hover:border-emerald-500" style={{ backgroundColor: "#073528" }}>
              <c.icon className="h-7 w-7" style={{ color: GOLD }} />
              <h2 className="mt-3 text-lg font-bold">{c.title}</h2>
              <p className="mt-1 text-sm text-emerald-200">{c.body}</p>
              <span className="mt-3 inline-block text-sm font-bold underline" style={{ color: GOLD }}>{c.cta} →</span>
            </a>
          ))}
        </section>

        {/* Agenda */}
        <section>
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" style={{ color: GOLD }} />
            <h2 className="text-2xl font-extrabold">Tonight's agenda: 60 minutes of momentum</h2>
          </div>
          <p className="mt-1 text-sm text-emerald-200">ACT NOW: Transformation, Networking, Outreach, and Winning Together</p>
          <ol className="mt-6 space-y-4">
            {AGENDA.map((a) => (
              <li key={a.time} className="overflow-hidden rounded-2xl border border-emerald-800 md:flex" style={{ backgroundColor: "#062e23" }}>
                {a.photo && <img src={a.photo.url} alt={a.title} loading="lazy" className="h-44 w-full object-cover md:h-auto md:w-56" />}
                <div className="flex-1 p-5">
                  <span className="rounded-full px-3 py-1 text-xs font-bold" style={{ backgroundColor: GOLD, color: DARK }}>{a.time} PM</span>
                  <h3 className="mt-2 text-lg font-bold">{a.title}</h3>
                  <p className="mt-1 text-sm text-emerald-100">{a.body}</p>
                  {a.links && (
                    <div className="mt-3 flex flex-wrap gap-2 text-sm">
                      <a className="font-bold underline" style={{ color: GOLD }} href={DUES} target="_blank" rel="noopener noreferrer">Pay dues</a>
                      <a className="font-bold underline" style={{ color: GOLD }} href={BOBCAT_NETWORK} target="_blank" rel="noopener noreferrer">Join Bobcat Network group</a>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Contact capture */}
        <section id="stay-connected" className="scroll-mt-6 rounded-2xl p-6 md:p-8" style={{ backgroundColor: GREEN }}>
          <h2 className="text-2xl font-extrabold">Stay connected</h2>
          <p className="mt-1 text-emerald-100">Update your contact info so you get every invitation, and choose text reminders for meetings and events.</p>
          {done ? (
            <div className="mt-6 flex items-start gap-3 rounded-xl p-5" style={{ backgroundColor: DARK }}>
              <CheckCircle2 className="h-6 w-6 shrink-0" style={{ color: GOLD }} />
              <div>
                <p className="font-bold">Thank you, you're all set.</p>
                <p className="text-sm text-emerald-200">While you're here, <a className="underline" href={DUES} target="_blank" rel="noopener noreferrer">renew your dues</a> and <a className="underline" href={BOBCAT_NETWORK} target="_blank" rel="noopener noreferrer">join our Bobcat Network group</a>.</p>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-6 grid gap-4 md:grid-cols-2">
              {([
                ["first_name", "First name *", "text"], ["last_name", "Last name *", "text"],
                ["email", "Email *", "email"], ["cell_phone", "Cell phone", "tel"],
                ["city", "City", "text"], ["grad_year", "OHIO grad year", "text"],
              ] as const).map(([k, label, type]) => (
                <div key={k}>
                  <Label htmlFor={k} className="text-emerald-50">{label}</Label>
                  <Input id={k} type={type} value={form[k]} onChange={set(k)} maxLength={k === "email" ? 255 : 100}
                    className="mt-1 border-emerald-700 bg-emerald-950/60 text-emerald-50 placeholder:text-emerald-400" />
                </div>
              ))}
              <div className="space-y-3 md:col-span-2">
                <label className="flex items-start gap-3 rounded-lg p-3" style={{ backgroundColor: DARK }}>
                  <Checkbox checked={sms} onCheckedChange={(v) => setSms(v === true)} className="mt-0.5 border-emerald-300" />
                  <span className="text-sm"><b>Yes, text me reminders</b> about upcoming EBN meetings and events. Message and data rates may apply. Reply STOP anytime.</span>
                </label>
                <label className="flex items-center gap-3 text-sm">
                  <Checkbox checked={outOfState} onCheckedChange={(v) => setOutOfState(v === true)} className="border-emerald-300" />
                  I live outside the Akron/Canton area
                </label>
                <label className="flex items-center gap-3 text-sm">
                  <Checkbox checked={tbar} onCheckedChange={(v) => setTbar(v === true)} className="border-emerald-300" />
                  I want to serve on the T-BAR 2028 committee (next meeting December 1 at 7 PM)
                </label>
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="notes" className="text-emerald-50">Anything you want us to know or add to the agenda?</Label>
                <Textarea id="notes" value={form.notes} onChange={set("notes")} maxLength={1000}
                  className="mt-1 border-emerald-700 bg-emerald-950/60 text-emerald-50" />
              </div>
              <Button type="submit" disabled={saving} size="lg" className="md:col-span-2" style={{ backgroundColor: GOLD, color: DARK }}>
                {saving ? "Saving..." : "Keep me connected"}
              </Button>
            </form>
          )}
        </section>
      </main>

      <EBNFooter />
    </div>
  );
}

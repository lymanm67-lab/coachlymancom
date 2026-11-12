import EBNSeo from "@/components/ebn/EBNSeo";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, CalendarDays, ChevronDown, Landmark, Mail, PartyPopper, Search, Users } from "lucide-react";
import EBNShell from "@/components/ebn/EBNShell";
import EBNVideoCard from "@/components/ebn/EBNVideoCard";
import { EBN_LINKS, EBN_THEME } from "@/lib/ebnLinks";
import { SPONSOR_TIERS, TICKETS } from "@/lib/tbar2028";
import faqClip from "@/assets/ebn-faq-answers-v5.mp4.asset.json";
import faqClipCover from "@/assets/ou-faq-presenter-cover.png.asset.json";
import strip1 from "@/assets/ebn-mixer-1.jpg.asset.json";
import strip2 from "@/assets/ebn-dads-3.jpg.asset.json";
import strip3 from "@/assets/ebn-cleanup-1.jpg.asset.json";
import strip4 from "@/assets/ebn-october-2026-IMG_6419.jpg.asset.json";

const { GREEN, DARK, GOLD, CARD } = EBN_THEME;
const LINK = "#7ee0b8";
const HEAD = "#f2fbf6";
const BODY = "#cfe8db";

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

type Faq = { topic: string; q: string; a: React.ReactNode; text: string };

const ext = (href: string, label: string) => (
  <a href={href} target="_blank" rel="noreferrer" className="font-semibold underline" style={{ color: LINK }}>{label}</a>
);

// Hub home holds the contact form that collects a mobile number and text-reminder choice.
const contact = (label: string) => (
  <a href="/ebn#stay-connected" className="font-semibold underline" style={{ color: LINK }}>{label}</a>
);

const FAQS: Faq[] = [
  { topic: "Meetings", q: "When does EBN Akron/Canton meet?", text: "second wednesday 7 pm zoom virtual", a: <>We meet the second Wednesday of each month at 7:00 PM Eastern. Meetings are held virtually on Zoom: {ext(EBN_LINKS.zoom, "Join on Zoom")}. See what is coming up on <Link className="font-semibold underline" style={{ color: LINK }} to="/ebn/agendas">Agendas</Link>.</> },
  { topic: "Meetings", q: "How do I get the Zoom link?", text: "zoom link join meeting virtual join on zoom meeting id", a: <>Here is the link for every Akron-Canton EBN meeting: {ext(EBN_LINKS.zoom, "Join on Zoom")}. Meeting ID 559 0911 918. The same link works for every meeting, so you never have to ask for it.</> },
  { topic: "Meetings", q: "Are there meetings every month?", text: "july december no meetings", a: <>Almost. There are no meetings in July or December. Check <Link className="font-semibold underline" style={{ color: LINK }} to="/ebn/agendas">Agendas</Link> for the next date.</> },
  { topic: "Meetings", q: "Where can I read past agendas and notes?", text: "agendas bylaws notes records", a: <>See <Link className="font-semibold underline" style={{ color: LINK }} to="/ebn/agendas">Agendas</Link> and <Link className="font-semibold underline" style={{ color: LINK }} to="/ebn/documents">Bylaws &amp; Notes</Link> under the Meetings menu.</> },
  { topic: "Membership & Dues", q: "How do I join?", text: "join sign up ou bobcat network group mobile number contact info", a: <>Sign up for our Akron-Canton group on the {ext(EBN_LINKS.bobcatNetwork, "OU Bobcat Network")}, then come to a meeting. While you are here, {contact("add your mobile number")} so we can text you about meetings and events.</> },
  { topic: "Membership & Dues", q: "How do I pay dues?", text: "dues pay joinit mobile number contact info", a: <>Pay securely through our {ext(EBN_LINKS.dues, "Joinit dues portal")}. You can {contact("add or update your contact info")} in the same place.</> },
  { topic: "Membership & Dues", q: "Can I get text reminders?", text: "text sms reminders mobile phone update contact information", a: <>Yes. {contact("Add your mobile number")} or update your contact information any time, then turn on text reminders for meetings and events.</> },
  { topic: "Events", q: "What events does the affiliate host?", text: "events dads of distinction tailgate cleanup thanksgiving", a: <>Our signature event is Dads of Distinction. We also host tailgates, community cleanups with Keep Akron Beautiful, and People Feeding People at Thanksgiving. See <Link className="font-semibold underline" style={{ color: LINK }} to="/ebn/events">Events &amp; Photos</Link>.</> },
  { topic: "Events", q: "Where are the photos?", text: "photos albums gallery", a: <>Each event has its own album. Browse them all on the <Link className="font-semibold underline" style={{ color: LINK }} to="/ebn/photos">Photos</Link> page.</> },
  { topic: "T-BAR", q: "What is T-BAR and when is it?", text: "tbar templeton blackburn alumni reunion august 2028", a: <>T-BAR is the Templeton-Blackburn Alumni Reunion. It is proposed for August 25 to 27, 2028. Details on the <Link className="font-semibold underline" style={{ color: LINK }} to="/ebn/tbar">T-BAR page</Link>.</> },
  { topic: "T-BAR", q: "What do T-BAR tickets cost?", text: "tbar ticket prices cost vip all access general student proposed", a: <>Proposed prices through June 30, 2028: VIP Legacy {usd(TICKETS.vip.early)} (only {TICKETS.vip.inventory} passes), All Access {usd(TICKETS.allAccess.early)}, General {usd(TICKETS.general.early)} and Student {usd(TICKETS.student.early)}. From July 1, 2028, All Access is {usd(TICKETS.allAccess.late)}, General {usd(TICKETS.general.late)} and Student {usd(TICKETS.student.late)}; VIP Legacy stays {usd(TICKETS.vip.late)}. These are proposed, not final. See <Link className="font-semibold underline" style={{ color: LINK }} to="/ebn/tbar#tickets">T-BAR tickets</Link>.</> },
  { topic: "T-BAR", q: "When does T-BAR registration open?", text: "tbar registration open dates register deadline when buy tickets", a: <>Registration is not open yet. Proposed opening days: VIP Legacy {TICKETS.vip.salesOpenLabel}, All Access {TICKETS.allAccess.salesOpenLabel}, and General and Student {TICKETS.general.salesOpenLabel}. Register by June 30, 2028. Prices increase July 1.</> },
  { topic: "T-BAR", q: "Can I pay for T-BAR in installments?", text: "tbar payment plan installments monthly grace fee interest", a: <>Proposed: VIP Legacy and All Access can be paid in 3 or 6 payments with no fee and no interest. Every plan must finish by June 30, 2028, so 6 payments must start by January 2028 and 3 payments by April 2028. Miss a payment and you have a 10 day grace period, then the money paid moves to a lower ticket. General and Student are paid in full. Full terms are on the <Link className="font-semibold underline" style={{ color: LINK }} to="/ebn/tbar#faq">T-BAR page</Link>.</> },
  { topic: "T-BAR", q: "How can my company sponsor T-BAR?", text: "tbar sponsor sponsorship corporate gold platinum diamond", a: <>Proposed sponsor levels: {SPONSOR_TIERS.map((t) => `${t.name} ${usd(t.price)}`).join(", ")}. Sponsors may pay in full or in four quarterly payments. See <Link className="font-semibold underline" style={{ color: LINK }} to="/ebn/tbar#sponsors">Become a Sponsor</Link>.</> },
  { topic: "T-BAR", q: "Where is the T-BAR survey?", text: "tbar survey interest feedback", a: <>Share what you want from T-BAR 2028 in the <Link className="font-semibold underline" style={{ color: LINK }} to="/ebn/tbar/survey">Templeton-Blackburn Alumni Reunion Interest Survey</Link>. It takes about 2 minutes.</> },
  { topic: "T-BAR", q: "How can I serve on the T-BAR committee?", text: "committee volunteer serve", a: <>Fill out the 30-second <Link className="font-semibold underline" style={{ color: LINK }} to="/ebn/tbar-committee">T-BAR Committee interest form</Link>. Just your name, email and mobile.</> },
  { topic: "Member Hub", q: "How do I send in photos or news?", text: "submit photos reports updates my hub approve", a: <>Signed-in members can send photos, reports and calendar updates from <Link className="font-semibold underline" style={{ color: LINK }} to="/ebn/my-hub">My Hub</Link>. Our leaders review and approve them before they go live.</> },
  { topic: "Member Hub", q: "How do I get featured in the Member Spotlight?", text: "spotlight feature achievement", a: <>Send your photo and achievement from <Link className="font-semibold underline" style={{ color: LINK }} to="/ebn/my-hub">My Hub</Link>, or use the <a className="font-semibold underline" style={{ color: LINK }} href="/ebn#member-spotlight">Spotlight box on the home page</a>.</> },
  { topic: "Member Hub", q: "How do I get a member login?", text: "login invite account sign up create", a: <>Anyone can create a free member login. <Link className="font-semibold underline" style={{ color: LINK }} to="/ebn/login">Sign up or sign in here</Link>, then confirm your email. Trouble? Email <a className="font-semibold underline" style={{ color: LINK }} href="mailto:ebnakroncanton@gmail.com?subject=Member%20login">ebnakroncanton@gmail.com</a> to request one.</> },
];

const TOPICS = ["All", "Meetings", "Membership & Dues", "Events", "T-BAR", "Member Hub"];

const TOPIC_ICON: Record<string, typeof Search> = {
  All: Search,
  Meetings: CalendarDays,
  "Membership & Dues": BadgeCheck,
  Events: PartyPopper,
  "T-BAR": Landmark,
  "Member Hub": Users,
};

const STRIP = [
  { img: strip1.url, label: "Members at the fall mixer" },
  { img: strip2.url, label: "Dads of Distinction" },
  { img: strip3.url, label: "Clean Up Akron Month" },
  { img: strip4.url, label: "October gathering" },
];

export default function EBNFaq() {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("All");
  const [open, setOpen] = useState<string | null>(FAQS[0].q);

  const list = useMemo(() => {
    const s = query.trim().toLowerCase();
    return FAQS.filter((f) => (topic === "All" || f.topic === topic) && (!s || `${f.q} ${f.text} ${f.topic}`.toLowerCase().includes(s)));
  }, [query, topic]);

  return (
    <EBNShell title="FAQ">
      <EBNSeo page="faq" />
      <section className="mx-auto max-w-3xl px-1">
        <h1 className="mb-5 text-3xl font-extrabold md:text-4xl" style={{ color: HEAD }}>Frequently Asked Questions</h1>
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2" style={{ color: LINK }} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search: dues, Zoom, T-BAR..." aria-label="Search questions"
            className="w-full rounded-full border-2 py-3 pl-12 pr-4 text-base outline-none placeholder:text-emerald-300/70"
            style={{ borderColor: GREEN, background: CARD, color: HEAD }} />
        </motion.div>

        <div className="mt-4 flex flex-wrap gap-2">
          {TOPICS.map((t) => {
            const Icon = TOPIC_ICON[t];
            const on = topic === t;
            return (
              <motion.button key={t} type="button" whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }} onClick={() => setTopic(t)}
                className="inline-flex items-center gap-2 rounded-full border-2 px-4 py-1.5 text-sm font-semibold transition"
                style={on ? { background: GOLD, borderColor: GOLD, color: DARK } : { borderColor: "rgba(126,224,184,.45)", color: LINK, background: "transparent" }}>
                <Icon className="h-4 w-4" />{t}
              </motion.button>
            );
          })}
        </div>

        <p className="mt-4 text-sm" style={{ color: BODY }}>
          {list.length} {list.length === 1 ? "question" : "questions"}
          {topic !== "All" ? ` in ${topic}` : ""}{query.trim() ? ` matching "${query.trim()}"` : ""}
        </p>

        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mt-8">
          <EBNVideoCard src={faqClip.url}
            poster={faqClipCover.url}
            tag="Quick answers"
            title="New here? Here's the short version"
            sub="When we meet, how to join, and where to lend a hand" />
        </motion.div>

        <div className="mt-8 space-y-3">
          {list.map((f, i) => {
            const isOpen = open === f.q;
            const Icon = TOPIC_ICON[f.topic] ?? Search;
            return (
              <motion.div layout key={f.q}
                initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: Math.min(i * 0.04, 0.3) }} whileHover={{ y: -2 }}
                className="overflow-hidden rounded-2xl border"
                style={{
                  background: CARD,
                  borderColor: isOpen ? GOLD : "rgba(255,255,255,0.10)",
                  boxShadow: isOpen ? `0 0 0 1px ${GOLD}, 0 18px 40px -20px ${GOLD}66` : "none",
                }}>
                <button onClick={() => setOpen(isOpen ? null : f.q)} aria-expanded={isOpen} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left">
                  <span className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full" style={{ background: isOpen ? GOLD : "rgba(126,224,184,.14)", color: isOpen ? DARK : LINK }}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <span>
                      <span className="block text-[10px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>{f.topic}</span>
                      <span className="text-lg font-bold" style={{ color: HEAD }}>{f.q}</span>
                    </span>
                  </span>
                  <ChevronDown className="h-5 w-5 shrink-0 transition-transform" style={{ color: GOLD, transform: isOpen ? "rotate(180deg)" : undefined }} />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                      <p className="px-5 pb-5 pl-16 leading-relaxed" style={{ color: BODY }}>{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
          {list.length === 0 && <p className="py-8 text-center" style={{ color: BODY }}>No matches. Try another word or topic.</p>}
        </div>

        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mt-12">
          <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GOLD }}>Bobcats in action</p>
          <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
            {STRIP.map((s) => (
              <div key={s.label} className="group relative aspect-square overflow-hidden rounded-2xl border" style={{ borderColor: "rgba(240,193,75,.35)" }}>
                <img src={s.img} alt={s.label} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <span className="absolute inset-0" style={{ background: `linear-gradient(to top, ${DARK}e6 0%, ${DARK}33 55%, transparent 100%)` }} />
                <span className="absolute bottom-2 left-3 right-3 text-xs font-bold text-white">{s.label}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="mt-10 rounded-2xl p-6 text-center" style={{ background: GREEN }}>
          <p className="text-lg font-bold" style={{ color: "#fff" }}>Still have a question?</p>
          <p className="mt-1 text-sm text-emerald-100">We answer every message.</p>
          <a href="mailto:ebnakroncanton@gmail.com?subject=Question%20for%20EBN%20Akron%2FCanton" className="mt-3 inline-flex items-center gap-2 rounded-full px-6 py-3 font-bold" style={{ background: GOLD, color: DARK }}>
            <Mail className="h-4 w-4" /> Email us
          </a>
        </motion.div>
      </section>
    </EBNShell>
  );
}

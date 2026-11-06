import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Mail, Search } from "lucide-react";
import EBNShell from "@/components/ebn/EBNShell";
import { EBN_LINKS, EBN_THEME } from "@/lib/ebnLinks";

const { GREEN, DARK, GOLD, CARD } = EBN_THEME;
const LINK = "#7ee0b8";
const HEAD = "#f2fbf6";
const BODY = "#cfe8db";

type Faq = { topic: string; q: string; a: React.ReactNode; text: string };

const ext = (href: string, label: string) => (
  <a href={href} target="_blank" rel="noreferrer" className="font-semibold underline" style={{ color: LINK }}>{label}</a>
);

const FAQS: Faq[] = [
  { topic: "Meetings", q: "When does EBN Akron/Canton meet?", text: "second wednesday 7 pm zoom virtual", a: <>We meet the second Wednesday of each month at 7:00 PM Eastern. Meetings are held virtually on Zoom.</> },
  { topic: "Meetings", q: "How do I get the Zoom link?", text: "zoom link email ebnakroncanton", a: <>Email <a className="font-semibold underline" style={{ color: LINK }} href="mailto:ebnakroncanton@gmail.com?subject=Zoom%20link%20please">ebnakroncanton@gmail.com</a> and we will send you the link. Upcoming agendas also show a Join on Zoom button.</> },
  { topic: "Meetings", q: "Are there meetings every month?", text: "july december no meetings", a: <>Almost. There are no meetings in July or December.</> },
  { topic: "Meetings", q: "Where can I read past agendas and notes?", text: "agendas bylaws notes records", a: <>See <Link className="font-semibold underline" style={{ color: LINK }} to="/ebn/agendas">Agendas</Link> and <Link className="font-semibold underline" style={{ color: LINK }} to="/ebn/documents">Bylaws & Notes</Link> under the Meetings menu.</> },
  { topic: "Membership & Dues", q: "How do I join?", text: "join sign up ou bobcat network group", a: <>Sign up for our Akron-Canton group on the {ext(EBN_LINKS.bobcatNetwork, "OU Bobcat Network")}, then come to a meeting.</> },
  { topic: "Membership & Dues", q: "How do I pay dues?", text: "dues pay joinit", a: <>Pay securely through our {ext(EBN_LINKS.dues, "Joinit dues portal")}.</> },
  { topic: "Membership & Dues", q: "Can I get text reminders?", text: "text sms reminders mobile phone", a: <>Yes. Share your mobile number in the sign-up form on the home page and choose text reminders.</> },
  { topic: "Events", q: "What events does the affiliate host?", text: "events dads of distinction tailgate cleanup thanksgiving", a: <>Our signature event is Dads of Distinction. We also host tailgates, community cleanups with Keep Akron Beautiful, and People Feeding People at Thanksgiving. See <Link className="font-semibold underline" style={{ color: LINK }} to="/ebn/events">Events & Photos</Link>.</> },
  { topic: "Events", q: "Where are the photos?", text: "photos albums gallery", a: <>Each event has its own album. Browse them all on the <Link className="font-semibold underline" style={{ color: LINK }} to="/ebn/photos">Photos</Link> page.</> },
  { topic: "T-BAR", q: "What is T-BAR and when is it?", text: "tbar templeton blackburn alumni reunion august 2028", a: <>T-BAR is the Templeton-Blackburn Alumni Reunion. It is proposed for August 25 to 27, 2028. Details on the <Link className="font-semibold underline" style={{ color: LINK }} to="/ebn/tbar">T-BAR page</Link>.</> },
  { topic: "T-BAR", q: "How can I serve on the T-BAR committee?", text: "committee volunteer serve", a: <>Email <a className="font-semibold underline" style={{ color: LINK }} href="mailto:ebnakroncanton@gmail.com?subject=T-BAR%20committee">ebnakroncanton@gmail.com</a> to let us know you are interested.</> },
  { topic: "Member Hub", q: "How do I send in photos or news?", text: "submit photos reports updates my hub approve", a: <>Signed-in members can send photos, reports and calendar updates from My Hub. Our leaders review and approve them before they go live.</> },
  { topic: "Member Hub", q: "How do I get featured in the Member Spotlight?", text: "spotlight feature achievement", a: <>Send your photo and achievement from My Hub, or use the "Want to be in the Spotlight?" box on the home page.</> },
  { topic: "Member Hub", q: "How do I get a member login?", text: "login invite account", a: <>Member logins are by invitation. Email <a className="font-semibold underline" style={{ color: LINK }} href="mailto:ebnakroncanton@gmail.com?subject=Member%20login">ebnakroncanton@gmail.com</a> to request one.</> },
];

const TOPICS = ["All", "Meetings", "Membership & Dues", "Events", "T-BAR", "Member Hub"];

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
      <section className="mx-auto max-w-3xl px-4 py-12">
        <p className="text-sm font-bold uppercase tracking-widest" style={{ color: GOLD }}>Questions, answered</p>
        <h2 className="mt-2 text-3xl font-extrabold md:text-4xl" style={{ color: HEAD }}>Frequently asked questions</h2>

        <div className="relative mt-6">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2" style={{ color: LINK }} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search: dues, Zoom, T-BAR..." aria-label="Search questions"
            className="w-full rounded-full border-2 py-3 pl-12 pr-4 text-base outline-none placeholder:text-emerald-300/70" style={{ borderColor: GREEN, background: CARD, color: HEAD }} />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {TOPICS.map((t) => (
            <button key={t} onClick={() => setTopic(t)} className="rounded-full border-2 px-4 py-1.5 text-sm font-semibold transition"
              style={topic === t ? { background: GREEN, borderColor: GREEN, color: "#fff" } : { borderColor: "rgba(126,224,184,.45)", color: LINK, background: "transparent" }}>
              {t}
            </button>
          ))}
        </div>

        <div className="mt-8 space-y-3">
          {list.map((f) => {
            const isOpen = open === f.q;
            return (
              <motion.div layout key={f.q} className="overflow-hidden rounded-2xl border" style={{ background: CARD, borderColor: isOpen ? GOLD : "rgba(255,255,255,0.10)" }}>
                <button onClick={() => setOpen(isOpen ? null : f.q)} aria-expanded={isOpen} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left">
                  <span>
                    <span className="block text-xs font-bold uppercase tracking-wider" style={{ color: GOLD }}>{f.topic}</span>
                    <span className="text-lg font-bold" style={{ color: HEAD }}>{f.q}</span>
                  </span>
                  <ChevronDown className="h-5 w-5 shrink-0 transition-transform" style={{ color: GREEN, transform: isOpen ? "rotate(180deg)" : undefined }} />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                      <p className="px-5 pb-5 leading-relaxed" style={{ color: BODY }}>{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
          {list.length === 0 && <p className="py-8 text-center" style={{ color: BODY }}>No matches. Try another word or topic.</p>}
        </div>

        <div className="mt-10 rounded-2xl p-6 text-center" style={{ background: GREEN }}>
          <p className="text-lg font-bold" style={{ color: "#fff" }}>Still have a question?</p>
          <a href="mailto:ebnakroncanton@gmail.com?subject=Question%20for%20EBN%20Akron%2FCanton" className="mt-3 inline-flex items-center gap-2 rounded-full px-6 py-3 font-bold" style={{ background: GOLD, color: DARK }}>
            <Mail className="h-4 w-4" /> Email us
          </a>
        </div>
      </section>
    </EBNShell>
  );
}

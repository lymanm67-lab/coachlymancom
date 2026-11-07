import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { CalendarDays, CreditCard, Users, Upload, Camera, HelpCircle, ArrowRight, ChevronDown, Sparkles } from "lucide-react";
import EBNSeo from "@/components/ebn/EBNSeo";
import EBNShell from "@/components/ebn/EBNShell";
import { EBN_LINKS, EBN_THEME } from "@/lib/ebnLinks";
import heroPhoto from "@/assets/ebn-spot/welcome_week_6_bobcat_block_party_2025.jpg.asset.json";
import meetingPhoto from "@/assets/ebn-meeting-cover-cutler-hall.jpg.asset.json";
import membersPhoto from "@/assets/ebn-dc-1.jpg.asset.json";
import tbarPhoto from "@/assets/ebn-spot/ou_vs._akron.jpg.asset.json";
import uploadPhoto from "@/assets/ebn-cleanup-1.jpg.asset.json";
import eventsPhoto from "@/assets/ebn-mixer-1.jpg.asset.json";
import questionsPhoto from "@/assets/ebn-spot/ou_bobcat.jpg.asset.json";

const { GOLD, CARD, DARK } = EBN_THEME;

type Step = { label: string; to?: string; href?: string };
type Path = { id: string; icon: typeof Users; photo: string; tag: string; hint: string; title: string; who: string; how: string[]; steps: Step[] };

const PATHS: Path[] = [
  {
    id: "meetings", icon: CalendarDays, photo: meetingPhoto.url, tag: "Free", hint: "Free on Zoom",
    title: "Join a monthly meeting",
    who: "Free for every Bobcat. No dues needed to try us out.",
    how: ["We meet the second Wednesday of each month at 7 PM Eastern on Zoom (no meetings in July or December).", "Open Meetings, then Agendas, to see what we will cover.", "Sign up for email or text reminders so you never miss one."],
    steps: [{ label: "Join on Zoom", href: EBN_LINKS.zoom }, { label: "See agendas", to: "/ebn/agendas" }, { label: "Text reminders", to: "/ebn/text-reminders" }],
  },
  {
    id: "dues", icon: CreditCard, photo: membersPhoto.url, tag: "Members", hint: "Unlock benefits",
    title: "Pay chapter dues",
    who: "Ready to commit? Dues unlock full member benefits.",
    how: ["Use the Join the Chapter button in the top menu. The Joinit form opens right on this site.", "After you pay, sign in to the Alumni Portal for the member directory and benefits."],
    steps: [{ label: "Join the Chapter", to: "/ebn/join" }, { label: "Member benefits", to: "/ebn/benefits" }],
  },
  {
    id: "tbar", icon: Users, photo: tbarPhoto.url, tag: "2028", hint: "Shape the reunion",
    title: "Help plan T-BAR 2028",
    who: "For alumni who want to shape the reunion.",
    how: ["Read the T-BAR page for the plan and the full timeline.", "Sign up and pick the committee you want to serve on. Each one has a short description."],
    steps: [{ label: "T-BAR plan", to: "/ebn/tbar" }, { label: "Join a committee", to: "/ebn/tbar-committee" }],
  },
  {
    id: "uploads", icon: Upload, photo: uploadPhoto.url, tag: "Chairs", hint: "Send for approval",
    title: "Submit reports and files",
    who: "For committee chairs and members sharing updates.",
    how: ["Open Meetings, then Upload Reports & Files.", "Sign in, add a title and description, attach your file, and send it for approval."],
    steps: [{ label: "Upload a file", to: "/ebn/my-hub?submit=report" }, { label: "Bylaws & Notes", to: "/ebn/documents" }],
  },
  {
    id: "events", icon: Camera, photo: eventsPhoto.url, tag: "Photos", hint: "Relive the moments",
    title: "See events and photos",
    who: "Catch up on what the chapter has been doing.",
    how: ["Open Events & Photos for upcoming events and past albums."],
    steps: [{ label: "Events", to: "/ebn/events" }, { label: "Photos", to: "/ebn/photos" }],
  },
  {
    id: "questions", icon: HelpCircle, photo: questionsPhoto.url, tag: "About", hint: "Our story and FAQ",
    title: "Still have questions?",
    who: "Learn more about who we are.",
    how: ["Open About for our story, the scholarship, Bobcat Businesses and the FAQ."],
    steps: [{ label: "Our story", to: "/ebn/history" }, { label: "FAQ", to: "/ebn/faq" }],
  },
];

const btn = "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition hover:-translate-y-0.5 hover:shadow-lg";

function jumpTo(id: string) {
  document.getElementById(`path-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
}

export default function EBNStart() {
  const reduce = useReducedMotion();
  const fadeUp = (delay = 0) => reduce ? {} : {
    initial: { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: 0.55, delay, ease: "easeOut" as const },
  };

  return (
    <EBNShell title="Start Here">
      <EBNSeo page="start" />

      {/* Photo banner */}
      <section className="relative -mt-4 overflow-hidden rounded-[2rem] border shadow-2xl" style={{ borderColor: `${GOLD}66` }}>
        <motion.img
          src={heroPhoto.url}
          alt="Akron-Canton Ebony Bobcat Network members together at a chapter event"
          className="absolute inset-0 h-full w-full object-cover"
          initial={reduce ? false : { scale: 1.15 }}
          animate={reduce ? undefined : { scale: 1 }}
          transition={{ duration: 8, ease: "easeOut" }}
        />
        <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${DARK}22 0%, ${DARK}aa 55%, ${DARK} 100%)` }} />
        <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse at 20% 10%, ${GOLD}33, transparent 55%)` }} />

        <div className="relative px-6 pb-10 pt-28 text-center md:px-12 md:pb-14 md:pt-40">
          <motion.p
            {...fadeUp(0.1)}
            className="mx-auto inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold uppercase tracking-[0.3em] backdrop-blur"
            style={{ color: GOLD, borderColor: `${GOLD}88`, background: `${DARK}88` }}
          >
            <Sparkles className="h-3.5 w-3.5" /> New here? Welcome home
          </motion.p>
          <motion.h1
            {...fadeUp(0.2)}
            className="mt-5 text-4xl font-extrabold leading-tight md:text-6xl"
            style={{ textShadow: "0 4px 24px rgba(0,0,0,0.6)" }}
          >
            Start here, <span style={{ color: GOLD }}>Bobcat.</span>
          </motion.h1>
          <motion.p {...fadeUp(0.3)} className="mx-auto mt-4 max-w-2xl text-lg text-emerald-50" style={{ textShadow: "0 2px 12px rgba(0,0,0,0.7)" }}>
            Six easy paths into the Akron-Canton chapter. Tap what you want to do and we will take you there.
          </motion.p>

          {/* Quick picker */}
          <motion.p {...fadeUp(0.35)} className="mt-9 text-sm font-bold uppercase tracking-[0.25em]" style={{ color: GOLD }}>
            I want to...
          </motion.p>
          <div className="mx-auto mt-4 grid max-w-3xl grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
            {PATHS.map(({ id, icon: Icon, title, hint }, i) => (
              <motion.button
                key={id}
                type="button"
                onClick={() => jumpTo(id)}
                initial={reduce ? false : { opacity: 0, scale: 0.85, y: 20 }}
                animate={reduce ? undefined : { opacity: 1, scale: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 220, damping: 18, delay: 0.45 + i * 0.08 }}
                whileHover={reduce ? undefined : { y: -6, scale: 1.04 }}
                whileTap={reduce ? undefined : { scale: 0.96 }}
                className="group relative overflow-hidden rounded-2xl border p-4 text-left shadow-lg backdrop-blur-md transition-[border-color,box-shadow] duration-300 hover:shadow-[0_12px_40px_-8px_rgba(240,193,75,0.55)]"
                style={{ borderColor: `${GOLD}55`, background: `linear-gradient(145deg, ${CARD}ee, ${DARK}cc)` }}
              >
                <span
                  className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-70"
                  style={{ background: GOLD }}
                />
                <span className="absolute right-3 top-2 text-3xl font-black opacity-20 transition-opacity group-hover:opacity-40" style={{ color: GOLD }}>
                  {i + 1}
                </span>
                <span
                  className="relative flex h-11 w-11 items-center justify-center rounded-xl shadow-md transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110"
                  style={{ background: GOLD, color: DARK }}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className="relative mt-3 block text-sm font-extrabold leading-snug md:text-base">{title}</span>
                <span className="relative mt-1 flex items-center gap-1 text-xs font-semibold" style={{ color: GOLD }}>
                  {hint}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </motion.button>
            ))}
          </div>

          <motion.div
            className="mt-8 flex justify-center"
            animate={reduce ? undefined : { y: [0, 8, 0] }}
            transition={{ duration: 1.8, repeat: Infinity }}
          >
            <ChevronDown className="h-7 w-7" style={{ color: GOLD }} aria-hidden />
          </motion.div>
        </div>
      </section>

      {/* Path cards */}
      <div className="mx-auto mt-12 grid max-w-5xl gap-7 md:grid-cols-2">
        {PATHS.map(({ id, icon: Icon, photo, tag, title, who, how, steps }, i) => (
          <motion.section
            key={id}
            id={`path-${id}`}
            {...fadeUp((i % 2) * 0.12)}
            whileHover={reduce ? undefined : { y: -6 }}
            className="group relative scroll-mt-24 overflow-hidden rounded-3xl border shadow-xl transition-shadow duration-300 hover:shadow-2xl"
            style={{ background: CARD, borderColor: `${GOLD}55` }}
          >
            <div className="relative h-44 overflow-hidden">
              <img src={photo} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
              <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, transparent 30%, ${CARD} 100%)` }} />
              <span
                className="absolute left-4 top-4 flex h-12 w-12 items-center justify-center rounded-2xl text-xl font-extrabold shadow-lg transition duration-300 group-hover:rotate-6 group-hover:scale-110"
                style={{ background: GOLD, color: DARK }}
              >
                {i + 1}
              </span>
              <span className="absolute right-4 top-4 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider backdrop-blur" style={{ background: `${DARK}aa`, color: GOLD }}>
                {tag}
              </span>
            </div>

            <div className="relative -mt-6 p-6 pt-0">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border" style={{ borderColor: `${GOLD}88`, background: DARK }}>
                  <Icon className="h-5 w-5" style={{ color: GOLD }} />
                </span>
                <h2 className="text-xl font-extrabold">{title}</h2>
              </div>
              <p className="mt-3 text-sm font-semibold text-emerald-100">{who}</p>
              <ul className="mt-3 space-y-2 text-sm">
                {how.map((h) => (
                  <li key={h} className="flex gap-2">
                    <ArrowRight className="mt-0.5 h-4 w-4 shrink-0" style={{ color: GOLD }} />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap gap-2">
                {steps.map((s, j) => {
                  const style = j === 0 ? { background: GOLD, color: DARK } : { border: `1px solid ${GOLD}`, color: GOLD };
                  const inner = <>{s.label}{j === 0 && <ArrowRight className="h-4 w-4" />}</>;
                  return s.href
                    ? <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className={btn} style={style}>{inner}</a>
                    : <Link key={s.label} to={s.to!} className={btn} style={style}>{inner}</Link>;
                })}
              </div>
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100" style={{ background: GOLD }} />
          </motion.section>
        ))}
      </div>

      {/* Closing call */}
      <motion.section
        {...fadeUp(0)}
        className="mx-auto mt-14 max-w-5xl rounded-3xl border p-8 text-center shadow-xl"
        style={{ borderColor: `${GOLD}66`, background: `linear-gradient(135deg, ${CARD}, ${DARK})` }}
      >
        <h2 className="text-2xl font-extrabold md:text-3xl">Not sure where to begin?</h2>
        <p className="mx-auto mt-2 max-w-xl text-emerald-100">Come to the next monthly meeting. It is free, it is on Zoom, and you will meet your fellow Bobcats right away.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <a href={EBN_LINKS.zoom} target="_blank" rel="noopener noreferrer" className={btn} style={{ background: GOLD, color: DARK }}>Join the next meeting <ArrowRight className="h-4 w-4" /></a>
          <Link to="/ebn/join" className={btn} style={{ border: `1px solid ${GOLD}`, color: GOLD }}>Compare your options</Link>
        </div>
      </motion.section>
    </EBNShell>
  );
}

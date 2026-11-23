import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { CalendarDays, CreditCard, Users, Upload, Camera, HelpCircle, ArrowRight, Sparkles } from "lucide-react";
import EBNSeo from "@/components/ebn/EBNSeo";
import { useEbnPrintMode } from "@/lib/ebnPrint";
import EBNShell from "@/components/ebn/EBNShell";
import { EBN_LINKS, EBN_THEME } from "@/lib/ebnLinks";
import headerPhotoSrc from "@/assets/ebn-start-header-excited.jpg";
const headerPhoto = { url: headerPhotoSrc };
import meetingPhoto from "@/assets/ebn-tbar/ohio_black_alumni_weekend_class_photo_2025_community_meeting_copy.webp.asset.json";
import membersPhoto from "@/assets/ebn-dc-1.jpg.asset.json";
import tbarPhoto from "@/assets/ebn-tbar/20220916_bar_gala_rjf_045_1.jpeg.asset.json";
import uploadPhoto from "@/assets/ebn-tbar/bar_planning_committee_2025_-_800x521.jpg.asset.json";
import eventsPhoto from "@/assets/ebn-mixer-1.jpg.asset.json";
import questionsPhoto from "@/assets/ebn-spot/ou_bobcat.jpg.asset.json";

const { GOLD, CARD, DARK } = EBN_THEME;

type Step = { label: string; to?: string; href?: string };
type Path = {
  id: string;
  icon: typeof Users;
  photo: string;
  tag: string;
  short: string;
  title: string;
  who: string;
  how: string[];
  steps: Step[];
};

const PATHS: Path[] = [
  {
    id: "meetings", icon: CalendarDays, photo: meetingPhoto.url, tag: "Free", short: "Meetings",
    title: "Join a monthly meeting",
    who: "Free for every Bobcat. No dues needed to try us out.",
    how: ["We meet the second Wednesday of each month at 7 PM Eastern on Zoom (no meetings in July or December).", "Open Meetings, then Agendas, to see what we will cover.", "Sign up for email or text reminders so you never miss one."],
    steps: [{ label: "Join on Zoom", href: EBN_LINKS.zoom }, { label: "See agendas", to: "/ebn/agendas" }, { label: "Text reminders", to: "/ebn/text-reminders" }],
  },
  {
    id: "portal", icon: CreditCard, photo: membersPhoto.url, tag: "Members", short: "Alumni Portal",
    title: "Get your Alumni Portal",
    who: "Free for anyone who wants to share news and photos.",
    how: ["Use the Get Involved button in the top menu and leave your name and email.", "Lyman or Kateri will email you an Alumni Portal invite so you can share news, photos and reports."],
    steps: [{ label: "Get involved", to: "/ebn#stay-connected" }, { label: "Member login", to: "/ebn/login" }],
  },
  {
    id: "tbar", icon: Users, photo: tbarPhoto.url, tag: "2028", short: "T-BAR 2028",
    title: "Help plan T-BAR 2028",
    who: "For alumni who want to shape the reunion.",
    how: ["Read the T-BAR page for the plan and the full timeline.", "Sign up and pick the committee you want to serve on. Each one has a short description."],
    steps: [{ label: "T-BAR plan", to: "/ebn/tbar" }, { label: "Join a committee", to: "/ebn/tbar-committee" }],
  },
  {
    id: "uploads", icon: Upload, photo: uploadPhoto.url, tag: "Chairs", short: "Upload reports",
    title: "Submit reports and files",
    who: "For committee chairs and members sharing updates.",
    how: ["Open Meetings, then Upload Reports & Files.", "Sign in, add a title and description, attach your file, and send it for approval."],
    steps: [{ label: "Upload a file", to: "/ebn/my-hub?submit=report" }, { label: "Bylaws & Notes", to: "/ebn/documents" }],
  },
  {
    id: "events", icon: Camera, photo: eventsPhoto.url, tag: "Photos", short: "Events & photos",
    title: "See events and photos",
    who: "Catch up on what the chapter has been doing.",
    how: ["Open Events & Photos for upcoming events and past albums."],
    steps: [{ label: "Events", to: "/ebn/events" }, { label: "Photos", to: "/ebn/photos" }],
  },
  {
    id: "questions", icon: HelpCircle, photo: questionsPhoto.url, tag: "About", short: "Questions",
    title: "Still have questions?",
    who: "Learn more about who we are.",
    how: ["Open About for our story, the scholarship, Bobcat Businesses and the FAQ."],
    steps: [{ label: "Our story", to: "/ebn/history" }, { label: "FAQ", to: "/ebn/faq" }],
  },
];

const btn = "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition hover:-translate-y-0.5 hover:shadow-lg";

export default function EBNStart() {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(PATHS[0].id);
  const current = PATHS.find((p) => p.id === active) ?? PATHS[0];
  // Printing shows all six paths instead of only the one picked on screen.
  const printing = useEbnPrintMode();
  const shown = printing ? PATHS : [current];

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
          src={headerPhoto.url}
          alt="Akron-Canton Bobcats members together at a chapter event"
          className="absolute inset-0 h-full w-full object-cover"
          initial={reduce ? false : { scale: 1.12 }}
          animate={reduce ? undefined : { scale: 1 }}
          transition={{ duration: 8, ease: "easeOut" }}
        />
        <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${DARK}77 0%, ${DARK}bb 55%, ${DARK}ee 100%)` }} />
        <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse at 20% 10%, ${GOLD}33, transparent 55%)` }} />

        <div className="relative px-6 pb-20 pt-28 text-center md:px-12 md:pb-24 md:pt-40">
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
            style={{ textShadow: "0 4px 24px rgba(0,0,0,0.7)" }}
          >
            Start here, <span style={{ color: GOLD }}>Bobcat.</span>
          </motion.h1>
          <motion.p {...fadeUp(0.3)} className="mx-auto mt-4 max-w-2xl text-lg text-emerald-50" style={{ textShadow: "0 2px 12px rgba(0,0,0,0.8)" }}>
            Six easy paths into the Akron-Canton chapter. Tap what you want to do and we will take you there.
          </motion.p>
        </div>
      </section>

      {/* Six small buttons, one row */}
      <div className="ebn-no-print relative z-10 mx-auto mt-6 max-w-6xl px-1">
        <motion.p {...fadeUp(0.35)} className="text-center text-sm font-bold uppercase tracking-[0.25em]" style={{ color: GOLD }}>
          I want to...
        </motion.p>
        <div className="mt-3 flex snap-x gap-2 overflow-x-auto pb-2 md:grid md:grid-cols-6 md:gap-3 md:overflow-visible md:pb-0">
          {PATHS.map(({ id, icon: Icon, short }, i) => {
            const on = id === active;
            return (
              <motion.button
                key={id}
                type="button"
                onClick={() => setActive(id)}
                aria-pressed={on}
                initial={reduce ? false : { opacity: 0, y: 14 }}
                animate={reduce ? undefined : { opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 240, damping: 20, delay: 0.4 + i * 0.06 }}
                whileHover={reduce ? undefined : { y: -3 }}
                whileTap={reduce ? undefined : { scale: 0.95 }}
                className="flex min-w-[7.5rem] shrink-0 snap-start flex-col items-center gap-1.5 rounded-2xl border px-3 py-3 text-center shadow-md transition-[background,border-color,box-shadow] duration-300 md:min-w-0"
                style={{
                  borderColor: on ? GOLD : `${GOLD}44`,
                  background: on ? GOLD : `linear-gradient(145deg, ${CARD}ee, ${DARK}cc)`,
                  color: on ? DARK : undefined,
                  boxShadow: on ? `0 10px 32px -10px ${GOLD}aa` : undefined,
                }}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: on ? DARK : `${GOLD}22`, color: on ? GOLD : GOLD }}>
                  <Icon className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />
                </span>
                <span className="text-xs font-extrabold leading-tight md:text-sm">{short}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Detail panel for the picked path */}
      {shown.map((current) => (
      <motion.section
        key={current.id}
        initial={reduce ? false : { opacity: 0, y: 16 }}
        animate={reduce ? undefined : { opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="mx-auto mt-6 max-w-6xl overflow-hidden rounded-3xl border shadow-xl"
        style={{ background: CARD, borderColor: `${GOLD}55` }}
      >
        <div className="grid gap-0 md:grid-cols-[300px_1fr]">
          <div className="relative h-48 overflow-hidden md:h-auto">
            <img src={current.photo} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0" style={{ background: `linear-gradient(90deg, transparent 40%, ${CARD} 100%)` }} />
            <span
              className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl text-lg font-extrabold shadow-lg"
              style={{ background: GOLD, color: DARK }}
            >
              {PATHS.findIndex((p) => p.id === current.id) + 1}
            </span>
            <span className="absolute right-4 top-4 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider backdrop-blur" style={{ background: `${DARK}aa`, color: GOLD }}>
              {current.tag}
            </span>
          </div>

          <div className="p-6 md:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border" style={{ borderColor: `${GOLD}88`, background: DARK }}>
                <current.icon className="h-5 w-5" style={{ color: GOLD }} />
              </span>
              <h2 className="text-xl font-extrabold md:text-2xl">{current.title}</h2>
            </div>
            <p className="mt-3 text-sm font-semibold text-emerald-100">{current.who}</p>
            <ul className="mt-3 space-y-2 text-sm">
              {current.how.map((h) => (
                <li key={h} className="flex gap-2">
                  <ArrowRight className="mt-0.5 h-4 w-4 shrink-0" style={{ color: GOLD }} />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-2">
              {current.steps.map((s, j) => {
                const style = j === 0 ? { background: GOLD, color: DARK } : { border: `1px solid ${GOLD}`, color: GOLD };
                const inner = <>{s.label}{j === 0 && <ArrowRight className="h-4 w-4" />}</>;
                return s.href
                  ? <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className={btn} style={style}>{inner}</a>
                  : <Link key={s.label} to={s.to!} className={btn} style={style}>{inner}</Link>;
              })}
            </div>
          </div>
        </div>
      </motion.section>
      ))}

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

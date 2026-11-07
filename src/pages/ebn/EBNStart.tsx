import { Link } from "react-router-dom";
import { CalendarDays, CreditCard, Users, Upload, Camera, HelpCircle } from "lucide-react";
import EBNSeo from "@/components/ebn/EBNSeo";
import EBNShell from "@/components/ebn/EBNShell";
import { EBN_LINKS, EBN_THEME } from "@/lib/ebnLinks";

const { GOLD, CARD } = EBN_THEME;

type Step = { label: string; to?: string; href?: string };
const PATHS: { icon: typeof Users; title: string; who: string; how: string[]; steps: Step[] }[] = [
  {
    icon: CalendarDays,
    title: "Join a monthly meeting",
    who: "Free for every Bobcat. No dues needed to try us out.",
    how: ["We meet the second Wednesday of each month at 7 PM Eastern on Zoom (no meetings in July or December).", "Open Meetings, then Agendas, to see what we will cover.", "Sign up for email or text reminders so you never miss one."],
    steps: [{ label: "Join on Zoom", href: EBN_LINKS.zoom }, { label: "See agendas", to: "/ebn/agendas" }, { label: "Text reminders", to: "/ebn/text-reminders" }],
  },
  {
    icon: CreditCard,
    title: "Pay chapter dues",
    who: "Ready to commit? Dues unlock full member benefits.",
    how: ["Use the Join the Chapter button in the top menu. The Joinit form opens right on this site.", "After you pay, sign in to the Alumni Portal for the member directory and benefits."],
    steps: [{ label: "Join the Chapter", to: "/ebn/join" }, { label: "Member benefits", to: "/ebn/benefits" }],
  },
  {
    icon: Users,
    title: "Help plan T-BAR 2028",
    who: "For alumni who want to shape the reunion.",
    how: ["Read the T-BAR page for the plan and the full timeline.", "Sign up and pick the committee you want to serve on. Each one has a short description."],
    steps: [{ label: "T-BAR plan", to: "/ebn/tbar" }, { label: "Join a committee", to: "/ebn/tbar-committee" }],
  },
  {
    icon: Upload,
    title: "Submit reports and files",
    who: "For committee chairs and members sharing updates.",
    how: ["Open Meetings, then Upload Reports & Files.", "Sign in, add a title and description, attach your file, and send it for approval."],
    steps: [{ label: "Upload a file", to: "/ebn/my-hub?submit=report" }, { label: "Bylaws & Notes", to: "/ebn/documents" }],
  },
  {
    icon: Camera,
    title: "See events and photos",
    who: "Catch up on what the chapter has been doing.",
    how: ["Open Events & Photos for upcoming events and past albums."],
    steps: [{ label: "Events", to: "/ebn/events" }, { label: "Photos", to: "/ebn/photos" }],
  },
  {
    icon: HelpCircle,
    title: "Still have questions?",
    who: "Learn more about who we are.",
    how: ["Open About for our story, the scholarship, Bobcat Businesses and the FAQ."],
    steps: [{ label: "Our story", to: "/ebn/history" }, { label: "FAQ", to: "/ebn/faq" }],
  },
];

const btn = "inline-flex items-center rounded-full px-4 py-2 text-sm font-bold transition hover:-translate-y-0.5";

export default function EBNStart() {
  return (
    <EBNShell title="Start Here">
      <EBNSeo page="start" />
      <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GOLD }}>New here?</p>
        <h1 className="mt-3 text-4xl font-extrabold md:text-5xl">Start here</h1>
        <p className="mx-auto mt-3 max-w-2xl text-emerald-100">Pick what you want to do. Each card shows where to go and one click to get there.</p>
      </div>
      <div className="mx-auto mt-10 grid max-w-5xl gap-6 md:grid-cols-2">
        {PATHS.map(({ icon: Icon, title, who, how, steps }, i) => (
          <section key={title} className="rounded-3xl border p-6 shadow-xl" style={{ background: CARD, borderColor: `${GOLD}55` }}>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full font-extrabold" style={{ background: GOLD, color: "#0b2e1f" }}>{i + 1}</span>
              <Icon className="h-6 w-6" style={{ color: GOLD }} />
              <h2 className="text-xl font-extrabold">{title}</h2>
            </div>
            <p className="mt-3 text-sm text-emerald-100">{who}</p>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
              {how.map((h) => <li key={h}>{h}</li>)}
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              {steps.map((s, j) => {
                const style = j === 0 ? { background: GOLD, color: "#0b2e1f" } : { border: `1px solid ${GOLD}`, color: GOLD };
                return s.href
                  ? <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className={btn} style={style}>{s.label}</a>
                  : <Link key={s.label} to={s.to!} className={btn} style={style}>{s.label}</Link>;
              })}
            </div>
          </section>
        ))}
      </div>
    </EBNShell>
  );
}

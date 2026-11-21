import { ReactNode, useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import mixer from "@/assets/ebn-mixer-2.jpg.asset.json";
import faqBanner from "@/assets/ebn-mixer-3.jpg.asset.json";
import bizBanner from "@/assets/ebn-dads-5.jpg.asset.json";
import volunteerBanner from "@/assets/ebn-cleanup-3.jpg.asset.json";
import docsBanner from "@/assets/ebn-tbar/bar_planning_committee_2025_-_800x521.jpg.asset.json";
import benefitsBanner from "@/assets/ebn-october-IMG_6431-tight.jpg.asset.json";
import affiliatesBanner from "@/assets/ebn-october-IMG_6424-tight.jpg.asset.json";
import eventsBanner from "@/assets/ebn-dc-2.jpg.asset.json";
import photosBanner from "@/assets/ebn-tbar/bar_3.jpg.asset.json";
import historyBanner from "@/assets/ebn-tbar/reunion_classes_1990s.jpg.asset.json";
import scholarshipBanner from "@/assets/ebn-spot/welcome_week_5_bobcat_block_party_2025.jpg.asset.json";
import committeeBanner from "@/assets/ebn-tbar/20220916_bar_gala_rjf_045_1.jpeg.asset.json";
import remindersBanner from "@/assets/ebn-mixer-5.jpg.asset.json";
import shareBanner from "@/assets/ebn-docs/hub_photo_c.jpg.asset.json";
import myHubBanner from "@/assets/ebn-october-IMG_9045-tight.jpg.asset.json";
import loginBanner from "@/assets/ebn-dads-4.jpg.asset.json";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { EBN_LINKS, EBN_SOCIALS, EBN_THEME } from "@/lib/ebnLinks";
import { isEBNHubHost } from "@/lib/ebnHost";
import EBNPrintButton from "@/components/ebn/EBNPrintButton";
import EBNPageSearch from "@/components/ebn/EBNPageSearch";

const { DARK, GOLD } = EBN_THEME;

export const ebnHome = () => (isEBNHubHost() ? "/" : "/ebn");

const JOINED_KEY = "ebn-joined";

/**
 * True once this visitor has signed up on the hub or signed in. The front page
 * and the menu use it to switch the call to action from "Join" to "Member login".
 */
export function useEbnJoined() {
  const read = () => { try { return localStorage.getItem(JOINED_KEY) === "1"; } catch { return false; } };
  const [joined, setJoined] = useState(read);
  const [signedIn, setSignedIn] = useState(false);
  const mark = () => {
    try { localStorage.setItem(JOINED_KEY, "1"); } catch { /* private mode */ }
    setJoined(true);
    window.dispatchEvent(new Event("ebn-joined"));
  };
  useEffect(() => {
    const sync = () => setJoined(read());
    supabase.auth.getUser().then(({ data }) => { if (data.user) { mark(); setSignedIn(true); } });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => { if (s?.user) { mark(); setSignedIn(true); } });
    window.addEventListener("ebn-joined", sync);
    window.addEventListener("storage", sync);
    return () => {
      sub.subscription.unsubscribe();
      window.removeEventListener("ebn-joined", sync);
      window.removeEventListener("storage", sync);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return { joined, signedIn, markJoined: mark };
}

/** Signed URLs for private ebn-media files; visitors only get files on published items. */
export function useEbnMedia(paths: (string | null | undefined)[]) {
  const [urls, setUrls] = useState<Record<string, string>>({});
  const key = paths.filter(Boolean).join("|");
  useEffect(() => {
    const list = paths.filter((p): p is string => !!p);
    if (!list.length) return;
    (async () => {
      // Admins (editing) sign directly; visitors go through the published-only signer.
      const direct = await supabase.storage.from("ebn-media").createSignedUrls(list, 60 * 60 * 6);
      const m: Record<string, string> = {};
      direct.data?.forEach((d) => { if (d.path && d.signedUrl) m[d.path] = d.signedUrl; });
      if (Object.keys(m).length < list.length) {
        const { data } = await supabase.functions.invoke("ebn-media-urls", { body: { paths: list.filter((p) => !m[p]) } });
        Object.assign(m, data?.urls ?? {});
      }
      setUrls(m);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return urls;
}

type NavItem = { to: string; label: string };
const GROUPS: { label: string; items: NavItem[] }[] = [
  { label: "About", items: [{ to: "/ebn/history", label: "Our Story" }, { to: "/ebn/benefits", label: "Member Benefits" }, { to: `${ebnHome()}#member-spotlight`, label: "Member Spotlight" }, { to: "/ebn/businesses", label: "Bobcat Businesses" }, { to: "/ebn/scholarship", label: "Scholarship" }, { to: "/ebn/affiliates", label: "EBN Affiliates" }, { to: "/ebn/faq", label: "FAQ" }] },
  { label: "Meetings", items: [{ to: "/ebn/agendas", label: "Agendas" }, { to: "/ebn/agendas#replay-room", label: "Replay Room" }, { to: "/ebn/documents", label: "Bylaws & Notes" }, { to: "/ebn/my-hub?submit=report", label: "Upload Reports & Files" }, { to: "/ebn/text-reminders", label: "Text Reminders" }] },
  { label: "Events & Photos", items: [{ to: "/ebn/events", label: "Events" }, { to: "/ebn/photos", label: "Photos" }, { to: "/ebn/videos", label: "Videos" }, { to: "/ebn/volunteer", label: "Volunteer" }, { to: "/ebn/share", label: "Share a post" }] },
  { label: "T-BAR 2028", items: [{ to: "/ebn/tbar", label: "The T-BAR Plan" }, { to: "/ebn/president-letter", label: "OU President Response" }, { to: "/ebn/tbar#calculator", label: "Reunion Calculator" }, { to: "/ebn/tbar/survey", label: "Reunion Interest Survey" }, { to: "/ebn/tbar#vendors", label: "Become a Vendor" }, { to: "/ebn/tbar-committee", label: "Join the Committee" }] },
];

function NavGroup({ label, items }: { label: string; items: NavItem[] }) {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const active = items.some((i) => pathname.startsWith(i.to));
  return (
    <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
        className={`flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold ${active ? "bg-emerald-800" : "hover:bg-emerald-900"}`}>
        {label} <ChevronDown className="h-3 w-3" />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-40 min-w-[11rem] pt-1">
          <div className="rounded-xl border border-emerald-800 p-1 shadow-xl" style={{ backgroundColor: DARK }}>
            {items.map((i) =>
              i.to.includes("#") ? (
                <Link key={i.to} to={i.to} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 hover:bg-emerald-900">
                  {i.label}
                </Link>
              ) : (
                <NavLink key={i.to} to={i.to} onClick={() => setOpen(false)}
                  className={({ isActive }) => `block rounded-lg px-3 py-2 ${isActive ? "bg-emerald-800" : "hover:bg-emerald-900"}`}>
                  {i.label}
                </NavLink>
              ),
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** Jump links: scroll to the section named in the address, retrying while the page finishes loading. */
function useHashScroll() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    const go = () => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    const timers = [80, 500, 1100].map((ms) => setTimeout(go, ms));
    return () => timers.forEach(clearTimeout);
  }, [pathname, hash]);
}

export function EBNNav() {
  useHashScroll();
  const { pathname } = useLocation();
  const { joined, signedIn } = useEbnJoined();
  const joinTo = joined ? (signedIn ? "/ebn/my-hub" : "/ebn/login") : `${ebnHome() === "/" ? "/" : "/ebn"}#join-chapter`;
  const joinLabel = joined ? "Alumni Portal" : "Join the Chapter";
  const [menu, setMenu] = useState(false);
  useEffect(() => setMenu(false), [pathname]);
  return (
    <nav className="sticky top-0 z-30 border-b border-emerald-900 backdrop-blur" style={{ backgroundColor: `${DARK}ee` }}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
        <Link to={ebnHome()} className="shrink-0 whitespace-nowrap text-sm font-extrabold uppercase tracking-wider" style={{ color: GOLD }}>
          Akron Canton EBN Affiliate
        </Link>
        <button type="button" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-label="Open menu"
          className="rounded-full border px-3 py-1.5 text-xs font-bold uppercase tracking-wider lg:hidden"
          style={{ borderColor: GOLD, color: GOLD }}>
          {menu ? "Close" : "Menu"}
        </button>
        <div className="hidden flex-nowrap items-center gap-0.5 whitespace-nowrap text-sm text-emerald-50 lg:flex">
          <NavLink to={ebnHome()} end
            className={({ isActive }) => `rounded-full px-2.5 py-1 font-semibold ${isActive ? "bg-emerald-800" : "hover:bg-emerald-900"}`}>
            Home
          </NavLink>
          <NavLink to="/ebn/start"
            className={({ isActive }) => `rounded-full px-2.5 py-1 font-semibold ${isActive ? "bg-emerald-800" : "hover:bg-emerald-900"}`}>
            Start Here
          </NavLink>
          {GROUPS.map((g) => <NavGroup key={g.label} {...g} />)}
          <NavLink to={joinTo}
            className={({ isActive }) => `rounded-full border px-2.5 py-1 font-semibold ${isActive ? "bg-emerald-800" : "hover:bg-emerald-900"}`}
            style={{ borderColor: GOLD, color: GOLD }}>
            {joinLabel}
          </NavLink>
        </div>
      </div>
      {menu && (
        <div className="max-h-[calc(100dvh-3.5rem)] overflow-y-auto overscroll-contain border-t border-emerald-900 px-4 pb-6 pt-1 lg:hidden" style={{ backgroundColor: DARK }}>
          <div className="flex flex-col gap-1 text-sm text-emerald-50">
            <NavLink to={ebnHome()} end
              className={({ isActive }) => `rounded-lg px-3 py-2 font-semibold ${isActive ? "bg-emerald-800" : "hover:bg-emerald-900"}`}>
              Home
            </NavLink>
            <NavLink to="/ebn/start"
              className={({ isActive }) => `rounded-lg px-3 py-2 font-semibold ${isActive ? "bg-emerald-800" : "hover:bg-emerald-900"}`}>
              Start Here
            </NavLink>
            {GROUPS.map((g) => (
              <div key={g.label} className="mt-2">
                <p className="px-3 text-[10px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>{g.label}</p>
                <div className="grid grid-cols-2 gap-x-1">
                {g.items.map((i) =>
                  i.to.includes("#") ? (
                    <Link key={i.to} to={i.to} className="block rounded-lg px-3 py-2 hover:bg-emerald-900">{i.label}</Link>
                  ) : (
                    <NavLink key={i.to} to={i.to}
                      className={({ isActive }) => `block rounded-lg px-3 py-2 ${isActive ? "bg-emerald-800" : "hover:bg-emerald-900"}`}>
                      {i.label}
                    </NavLink>
                  ),
                )}
                </div>
              </div>
            ))}
            <NavLink to={joinTo}
              className="mt-3 rounded-full border px-3 py-2 text-center font-semibold"
              style={{ borderColor: GOLD, color: GOLD }}>
              {joinLabel}
            </NavLink>
          </div>
        </div>
      )}
    </nav>
  );
}

/** Next 2nd-Wednesday 7 PM Eastern meeting, skipping July and December. */
export function nextMeetingDate(now = new Date()): Date {
  for (let k = 0; k < 14; k++) {
    const y = now.getFullYear(), m = now.getMonth() + k;
    const first = new Date(y, m, 1);
    if (first.getMonth() === 6 || first.getMonth() === 11) continue;
    const day = 1 + ((3 - first.getDay() + 7) % 7) + 7;
    const d = new Date(first.getFullYear(), first.getMonth(), day, 19, 0, 0);
    if (d.getTime() > now.getTime()) return d;
  }
  return now;
}

export function EBNCountdown() {
  const target = nextMeetingDate();
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const diff = Math.max(0, target.getTime() - now);
  const parts = [
    ["Days", Math.floor(diff / 864e5)], ["Hours", Math.floor(diff / 36e5) % 24],
    ["Min", Math.floor(diff / 6e4) % 60], ["Sec", Math.floor(diff / 1e3) % 60],
  ] as const;
  return (
    <div className="mt-4">
      <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>
        Next meeting: {target.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })} at 7 PM Eastern
      </p>
      <div className="mt-2 flex gap-2">
        {parts.map(([l, v]) => (
          <div key={l} className="w-16 rounded-xl bg-black/40 py-2 text-center">
            <div className="text-2xl font-extrabold">{v}</div>
            <div className="text-[10px] uppercase tracking-wider text-emerald-200">{l}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

const BANNERS: Record<string, { img: string; title: string; text: string; countdown?: boolean }> = {
  "/ebn/agendas": { img: mixer.url, title: "Meet with us", text: "Second Wednesday of every month, 7 PM on Zoom.", countdown: true },
  "/ebn/documents": { img: docsBanner.url, title: "Our records", text: "Bylaws and the story of every meeting, in one place." },
  "/ebn/faq": { img: faqBanner.url, title: "Questions, answered", text: "Meetings, dues, events, T-BAR and the member hub, all in one place." },
  "/ebn/businesses": { img: bizBanner.url, title: "Bobcat Businesses", text: "Shop, hire and partner with Ebony Bobcats, starting right here in Akron-Canton." },
  "/ebn/volunteer": { img: volunteerBanner.url, title: "Lend a hand", text: "Three service events a year. Pick the one you want to help with." },
  "/ebn/benefits": { img: benefitsBanner.url, title: "More than a membership", text: "Connections, mentoring and a chapter that shows up for you." },
  "/ebn/affiliates": { img: affiliatesBanner.url, title: "One network, many cities", text: "Meet our fellow affiliates, from Cleveland to D.C. and beyond." },
  "/ebn/events": { img: eventsBanner.url, title: "See you there", text: "Mixers, service days and reunions with fellow Bobcats." },
  "/ebn/photos": { img: photosBanner.url, title: "Moments we share", text: "Every album tells part of our story." },
  "/ebn/history": { img: historyBanner.url, title: "Generations of Bobcats", text: "The people and moments that built Akron-Canton E-B-N." },
  "/ebn/scholarship": { img: scholarshipBanner.url, title: "Investing in the next class", text: "Our gifts help Black students thrive at Ohio University." },
  "/ebn/tbar-committee": { img: committeeBanner.url, title: "Bring everyone home", text: "Help plan the T-BAR 2028 reunion with a committee that fits you." },
  "/ebn/text-reminders": { img: remindersBanner.url, title: "Never miss a meeting", text: "A friendly text before every chapter meeting." },
  "/ebn/share": { img: shareBanner.url, title: "Share your news", text: "Wins, photos and updates for the Bobcat Hub." },
  "/ebn/my-hub": { img: myHubBanner.url, title: "Your chapter home", text: "Your profile, your submissions and your member tools." },
  "/ebn/login": { img: loginBanner.url, title: "Welcome back, Bobcat", text: "Sign in to your Alumni Portal." },
};

type Step = { label: string; to?: string; href?: string };
const NEXT: Record<string, { lead: string; steps: Step[] }> = {
  "/ebn/history": { lead: "Our story continues with the students we support.", steps: [{ label: "See the Scholarship", to: "/ebn/scholarship" }, { label: "Explore T-BAR 2028", to: "/ebn/tbar" }] },
  "/ebn/scholarship": { lead: "Now see the reunion that brings us all home.", steps: [{ label: "Explore T-BAR 2028", to: "/ebn/tbar" }, { label: "Pay dues", href: EBN_LINKS.dues }] },
  "/ebn/tbar": { lead: "Be part of the story. Join the affiliate today.", steps: [{ label: "Join the OU Bobcat Network", href: EBN_LINKS.bobcatNetwork }, { label: "Pay dues", href: EBN_LINKS.dues }] },
  "/ebn/events": { lead: "Relive the moments, then join us next time.", steps: [{ label: "See the photos", to: "/ebn/photos" }, { label: "Come to the next meeting", to: "/ebn/agendas" }] },
  "/ebn/photos": { lead: "Want to be in the next album?", steps: [{ label: "Come to the next meeting", to: "/ebn/agendas" }, { label: "Upcoming events", to: "/ebn/events" }] },
  "/ebn/agendas": { lead: "Never miss a meeting.", steps: [{ label: "Join on Zoom", href: EBN_LINKS.zoom }, { label: "Get text reminders", to: "#signup" }] },
  "/ebn/faq": { lead: "Ready to get involved?", steps: [{ label: "Join the OU Bobcat Network", href: EBN_LINKS.bobcatNetwork }, { label: "Come to the next meeting", to: "/ebn/agendas" }] },
  "/ebn/documents": { lead: "See what we're working on next.", steps: [{ label: "Read the latest agenda", to: "/ebn/agendas" }, { label: "Our story", to: "/ebn/history" }] },
  "/ebn/businesses": { lead: "Own a business? Get it in front of fellow Bobcats.", steps: [{ label: "List your business", to: "/ebn/my-hub" }, { label: "Come to the next meeting", to: "/ebn/agendas" }] },
  "/ebn/volunteer": { lead: "Bring a friend. Volunteers make these events work.", steps: [{ label: "See all events", to: "/ebn/events" }, { label: "Come to the next meeting", to: "/ebn/agendas" }] },
};

const signupPath = () => `${ebnHome() === "/" ? "/" : "/ebn"}#stay-connected`;

function StepLink({ s, primary }: { s: Step; primary?: boolean }) {
  const cls = "rounded-full px-5 py-2 text-sm font-bold";
  const style = primary ? { backgroundColor: GOLD, color: DARK } : { border: `1px solid ${GOLD}`, color: GOLD };
  if (s.href) return <a href={s.href} target={s.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className={cls} style={style}>{s.label} →</a>;
  return <Link to={s.to === "#signup" ? signupPath() : s.to!} className={cls} style={style}>{s.label} →</Link>;
}

function NextSteps({ path }: { path: string }) {
  const n = NEXT[path];
  if (!n) return null;
  return (
    <section className="mx-auto mt-4 max-w-5xl px-4">
      <div className="rounded-2xl border border-emerald-800 p-6" style={{ backgroundColor: EBN_THEME.CARD }}>
        <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>What's next</p>
        <p className="mt-1 text-lg font-bold">{n.lead}</p>
        <div className="mt-4 flex flex-wrap gap-3">{n.steps.map((s, i) => <StepLink key={s.label} s={s} primary={i === 0} />)}</div>
      </div>
    </section>
  );
}

function JoinStrip() {
  return (
    <section className="mt-10 border-t border-emerald-900 py-6">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4">
        <p className="font-bold">Join the Akron Canton Bobcats</p>
        <div className="flex flex-wrap gap-2">
          <StepLink s={{ label: "Join", href: EBN_LINKS.bobcatNetwork }} primary />
          <StepLink s={{ label: "Pay dues", href: EBN_LINKS.dues }} />
          <StepLink s={{ label: "Donate", href: EBN_LINKS.donate }} />
          <StepLink s={{ label: "Text reminders", to: "#signup" }} />
        </div>
      </div>
    </section>
  );
}

export function EBNFooter() {
  const links = [
    { label: "Pay dues on Joinit", url: EBN_LINKS.dues },
    { label: "National EBN", url: EBN_LINKS.nationalEbn },
    { label: "Donate to the Urban Scholarship", url: EBN_LINKS.donate },
    { label: "Urban Scholarship Endowment", url: EBN_LINKS.scholarship },
    { label: "OU Bobcat Network group", url: EBN_LINKS.bobcatNetwork },
    ...EBN_SOCIALS,
  ].filter((l) => l.url);
  return (
    <footer className="border-t border-emerald-900 py-8 text-center text-sm text-emerald-300">
      <nav aria-label="Footer" className="mb-6 flex flex-wrap items-center justify-center gap-2">
        {[["Home", "/ebn"], ["Meetings", "/ebn/agendas"], ["Events", "/ebn/events"], ["T-BAR", "/ebn/tbar"], ["FAQ", "/ebn/faq"]].map(([l, to]) => (
          <a key={to} href={to} className="rounded-full border border-emerald-700 px-4 py-1.5 font-semibold text-emerald-100 hover:border-emerald-400">{l}</a>
        ))}
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="rounded-full px-4 py-1.5 font-extrabold" style={{ background: GOLD, color: "#0b2a1d" }}>
          ↑ Back to top
        </button>
      </nav>
      <p className="font-bold" style={{ color: GOLD }}>Akron Canton EBN Affiliate</p>
      <div className="mt-3 flex flex-wrap justify-center gap-4">
        {links.map((l) => (
          <a key={l.label} href={l.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-emerald-100">{l.label}</a>
        ))}
      </div>
      <p className="mt-4 text-xs">Ebony Bobcat Network, Ohio University Alumni Association. Questions? ebnakroncanton@gmail.com</p>
    </footer>
  );
}

/** Pages that show a "Print this page" button. Every hub page still prints cleanly with Ctrl+P. */
const PRINTABLE = new Set(["/ebn/history", "/ebn/start", "/ebn/benefits", "/ebn/tbar"]);

export default function EBNShell({ title, children }: { title: string; children: ReactNode }) {
  const path = useLocation().pathname.replace(/\/$/, "");
  const banner = BANNERS[path];
  const guided = !!NEXT[path];
  return (
    <div className="ebn-shell min-h-screen text-emerald-50" style={{ backgroundColor: DARK }}>
      <EBNNav />
      {banner && (
        <header className="relative overflow-hidden">
          <img src={banner.img} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 to-black/40" />
          <div className="relative mx-auto max-w-5xl px-4 py-12">
            <h2 className="text-3xl font-extrabold" style={{ textShadow: "0 2px 8px rgba(0,0,0,.6)" }}>{banner.title}</h2>
            <p className="mt-1 text-emerald-100">{banner.text}</p>
            {banner.countdown && <EBNCountdown />}
          </div>
        </header>
      )}
      <main className="mx-auto max-w-5xl px-4 py-10">
        <div className="ebn-print-only ebn-print-header">
          <strong>Akron/Canton Ebony Bobcat Network</strong> · {title}
          <span> · hub.akroncantonbobcats.com{path} · Printed {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</span>
        </div>
        {PRINTABLE.has(path) && <div className="-mt-4 mb-4 flex justify-end"><EBNPrintButton /></div>}
        <EBNPageSearch />
        {children}
      </main>
      {guided && <NextSteps path={path} />}
      {guided && <JoinStrip />}
      <EBNFooter />
    </div>
  );
}

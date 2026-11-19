import EBNSeo from "@/components/ebn/EBNSeo";
import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { Award, BookOpen, Star, CalendarDays, ChevronDown, HandHeart, Landmark, Mail, MapPin, Sparkles, UserCheck, Users, Video, type LucideIcon } from "lucide-react";
import EBNShell from "@/components/ebn/EBNShell";
import TempletonBlackburnHistory from "@/components/ebn/TempletonBlackburnHistory";
import { EBN_LINKS, EBN_SOCIALS, EBN_THEME } from "@/lib/ebnLinks";
import { useEbnPrintMode } from "@/lib/ebnPrint";

import akronSkyline from "@/assets/ebn-tbar/akron_skyline.avif.asset.json";
import lymanAvatar from "@/assets/ebn-history/lyman-avatar.png.asset.json";
import joshAvatar from "@/assets/ebn-history/josh-avatar.png.asset.json";
import kateriAvatar from "@/assets/ebn-history/kateri-avatar.png.asset.json";
import tracyAvatar from "@/assets/ebn-history/tracy-avatar.png.asset.json";
import eboniAvatar from "@/assets/ebn-history/eboni-avatar.png.asset.json";
import tracyHeadshot from "@/assets/ebn-history/tracy_carter_headshot.jpg.asset.json";
import childsAward from "@/assets/ebn-spot/winning_dr._francine_childs_legacy_award_at_natinal_ebn_conference._2.jpg.asset.json";
import trailheadGift from "@/assets/ebn-history/trailhead_foodbank_gift.jpg.asset.json";
import lillianWilliams from "@/assets/ebn-history/lillian_williams_portrait.jpg.asset.json";
import toxicFlyer from "@/assets/ebn-story/toxic_film_flyer.jpg.asset.json";
import sojournerFlyer from "@/assets/ebn-story/sojourner_truth_flyer.jpg.asset.json";
import bluJazz from "@/assets/ebn-story/urban_jazz_blu_jazz.jpg.asset.json";
import brunchFlyer from "@/assets/ebn-story/fathers_day_brunch_flyer.jpg.asset.json";
import conferenceGroup from "@/assets/ebn-story/annual_conference_2023_group.jpg.asset.json";
import conferenceSign from "@/assets/ebn-story/annual_conference_2023_welcome.jpg.asset.json";
import hallOfFame from "@/assets/ebn-story/hall_of_fame_welcome.jpg.asset.json";
import basketballFlyer from "@/assets/ebn-story/basketball_watch_party_flyer.jpg.asset.json";
import dads2026Flyer from "@/assets/ebn-story/dads_of_distinction_2026_flyer.jpg.asset.json";
import dadsLuncheonFlyer from "@/assets/ebn-story/dads_of_distinction_luncheon_flyer.jpg.asset.json";
import hopeTeam from "@/assets/ebn-story/hope_healing_team.jpg.asset.json";
import hopePlanting1 from "@/assets/ebn-story/hope_healing_planting_1.jpg.asset.json";
import hopePlanting2 from "@/assets/ebn-story/hope_healing_planting_2.jpg.asset.json";
import cleanup1 from "@/assets/ebn-story/ward9_cleanup_1.jpg.asset.json";
import cleanup2 from "@/assets/ebn-story/ward9_cleanup_2.jpg.asset.json";
import thanksgivingCollage from "@/assets/ebn-story/thanksgiving_service_collage.jpg.asset.json";
import membersTogether from "@/assets/ebn-story/members_together.jpg.asset.json";

const { GREEN, DARK, GOLD, CARD } = EBN_THEME;

const fade = {
  initial: { opacity: 0, y: 32 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.7, ease: "easeOut" as const },
};

const CHAPTERS = [
  {
    year: "2010",
    title: "The McDavis challenge",
    body: "A group of Black alumni from the 1960s attended the Black Alumni Reunion (BAR) in Athens, Ohio. They were inspired and challenged by Dr. Roderick J. McDavis '70, the first African American president of Ohio University, to organize themselves and establish an endowment to support the Urban Scholars Program. Initiated shortly after President McDavis assumed leadership of his undergraduate alma mater, the program provides scholarships and support to high achieving students from urban school districts with demonstrated financial need.",
  },
  {
    year: "Days later",
    title: "The first meeting",
    body: "A few days after the 2010 BAR, a small group of attendees met to act upon the McDavis challenge. They convened at the home of Dr. Patricia A. Ackerman '66, the first African American woman appointed to serve on and ultimately chair the Ohio University Board of Trustees. The organizers at that first meeting were Huey Ball '67, LaWanna McKinley White '65, and Dr. Everett Louis Overstreet '67. A series of meetings followed, and other OU Black alumni in the greater Cleveland area were welcomed.",
  },
  {
    year: "The vision",
    title: "A name and a network",
    body: "The founding members imagined an organization that would encourage Black alumni to become active participants in the activities, leadership and awards events of the Ohio University Alumni Association, and that would recognize the achievements and contributions of Black alumni from all decades. Seeing the potential of organizing OU Black alumni across the country and the world, they envisioned a national and international network of affiliate groups in various cities. Dr. Ackerman proposed the name: the Ebony Bobcat Network (EBN).",
  },
  {
    year: "2011",
    title: "Official alumni group",
    body: "The Ebony Bobcat Network became an official alumni group of Ohio University. Today EBN celebrates alumni achievement, student engagement and its commitment to Ohio University through events sponsored by affiliates like Akron-Canton, and affiliates have earned recognition from the Ohio University Alumni Association.",
  },
];

const FOUNDERS = [
  "Dr. Patricia A. Ackerman '66",
  "Huey Ball '67",
  "LaWanna McKinley White '65",
  "Dr. Everett Louis Overstreet '67",
];

const ACR_MISSION =
  "EBN Akron/Canton is dedicated to fulfilling the EBN mission in our community. We have, and will continue to, engage alumni, community partners, university leadership, and friends to support our efforts as we plan and host events in support of that mission.";

const NATIONAL_MISSION = [
  "Encourage and support full participation in Ohio University alumni activities.",
  "Raise financial support for the Ohio University EBN Urban Scholarship Endowment and involve alumni in EBN programs.",
  "Support the University in increasing the recruitment, enrollment, retention and graduation of African American students.",
  "Honor the heritage and contributions of preceding and present generations of persons of color who attended or are attending Ohio University.",
];

type Officer = { initials: string; name: string; role: string; line: string; bio: string; img: { url: string } };

const OFFICERS: Officer[] = [
  {
    initials: "LM", name: "Dr. Lyman Montgomery", role: "President",
    line: "Leads the chapter and chairs the T-BAR 2028 Committee.",
    bio: "Best-selling author, international speaker and leadership coach with more than 30 years in human resources. He holds a Ph.D. in Human Resources Management, is a LEAN Six Sigma Black Belt, founded Sacred Greeks, and wrote Harmony in the Hustle and Shattered Masks. He is a member of Phi Beta Sigma Fraternity, Inc.",
    img: lymanAvatar,
  },
  {
    initials: "JC", name: "Joshua Cosper", role: "Vice President",
    line: "Serves on the T-BAR Committee and chapter service projects.",
    bio: "Manager of the Product Support Group at The Babcock and Wilcox Company in Akron, where he previously served as a Project Manager. He brings more than 18 years of experience in field service and project management to the chapter.",
    img: joshAvatar,
  },
  {
    initials: "KH", name: "Kateri Hargrove-Montgomery", role: "Corresponding Secretary",
    line: "Handles chapter correspondence, reviews member submissions and chairs Community Engagement: making sure the chapter takes part in required OUAA programs, seeking out community service projects, and connecting with community organizations where members can volunteer.",
    bio: "Born and raised in Akron, she graduated from Ohio University with a degree in Sociology and Criminology and joined Zeta Phi Beta Sorority, Incorporated. She has spent her career advocating for people with intellectual and developmental disabilities, and serves as a Licensure Compliance Specialist and Lead Reviewer for the Ohio Department of Developmental Disabilities. She is the 2025 Woman of the Year recipient.",
    img: kateriAvatar,
  },
];

const PAST_OFFICERS: Officer[] = [
  {
    initials: "TC", name: "Tracy Carter", role: "Immediate Past President",
    line: "Helped launch the Akron/Canton affiliate in February 2020.",
    bio: "A 1993 Ohio University business graduate and President and CEO of the Trailhead Community Health Foundation of Greater Akron, with 35 years in healthcare leadership. She co-founded the EBN Akron/Canton affiliate and served as its inaugural president, and is a trustee of the Akron Community Foundation.",
    img: tracyAvatar,
  },
  {
    initials: "EP", name: "Dr. Eboni Pringle", role: "Immediate Past Vice President",
    line: "Served as chapter Vice President.",
    bio: "Senior Vice President of Student Life at Kent State University, overseeing 25 departments. She earned her bachelor's degree in speech and hearing from Ohio University and her master's and Ph.D. from Kent State, where she has served for more than 25 years and received the 2023 Outstanding First-Year Student Advocate Award.",
    img: eboniAvatar,
  },
];

const SPOTLIGHT_FEATURED = [
  "Dr. Lyman Montgomery", "Dr. Eboni Pringle", "Tracy Carter", "Kateri Hargrove-Montgomery",
  "Myra Snipes", "Lori Roberts Alamin", "Joshua Cosper", "Marlon Primes",
];

const ACR_WORK: { tag: string; title: string; body: string; wide?: boolean }[] = [
  {
    tag: "Film screening",
    title: "Toxic: A Black Woman's Story",
    body: "A film screening of Toxic: A Black Woman's Story, presented as part of National Prematurity Awareness Month. The film was directed by alumnus Devon Collins, BS '97.",
  },
  {
    tag: "Statewide celebration",
    title: "Sojourner Truth, 170 years on",
    body: "In partnership with the University, a virtual statewide celebration to commemorate the 170th Anniversary of Sojourner Truth's historic \"Ain't I a Woman\" speech, which she presented in Akron. Several alumni served as keynote speakers for the celebration, including Ohio State Senator Dr. Vernon Sykes, BBA '74; Imani Edwards, BA '18, Executive Assistant to U.S. HUD Secretary Marcia Fudge; and ODOT Director Jack Marchbanks, PhD '18. This celebration resulted in over $19,000 in private donations to support the Urban Scholarship Endowment.",
  },
  {
    tag: "Student pathways",
    title: "Cuyahoga CC and Ohio University",
    body: "Conversations between Cuyahoga Community College and Ohio University to explore how to better transition community college students to the university.",
  },
  {
    tag: "Community service, April 2026",
    title: "Akron Neighborhood Cleanup",
    body: "Members joined Keep Akron Beautiful and the Ward 9 clean-up project alongside affiliate volunteers, including Tracy Carter, Josh Casper and Kateri Hargrove-Montgomery. It was our first hands-on service project of the year and set a repeatable spring service model.",
  },
  {
    tag: "Game day, November 2026",
    title: "OU vs. Akron Zips Tailgate",
    body: "Bobcats gathered in Akron to cheer on Ohio University against the Akron Zips, reconnecting alumni, families and friends.",
  },
  {
    tag: "Holiday service, November 2026",
    title: "Thanksgiving: People Feeding People",
    body: "A Thanksgiving service event supporting neighbors facing food insecurity in our community.",
  },
  {
    tag: "Live music",
    title: "Urban Jazz Coalition at Blu Jazz",
    body: "An evening of live music with the Urban Jazz Coalition at Blu Jazz, bringing alumni, families and friends together.",
  },
  {
    tag: "Family celebration, June 2023",
    title: "Father's Day Brunch",
    body: "A home cooked meal and a conversation among men who father, mentor and coach others, featuring Leon Harris, Dru Joyce and Greg Hill at the Akron Urban League.",
  },
  {
    tag: "Host affiliate, 2023",
    title: "EBN Annual Meeting and National Conference",
    body: "Akron/Canton hosted the 2023 Ebony Bobcat Network Annual Meeting and National Conference, welcoming Bobcats from across the country, including a welcome on the marquee at the Pro Football Hall of Fame in Canton.",
  },
  {
    tag: "Committee leadership, 2026",
    title: "Leadership of the T-BAR Committee",
    body: "EBN Akron/Canton leads the Templeton-Blackburn Alumni Reunion effort. Dr. Lyman A. Montgomery and April Hart, Esq. serve as Co-Chairs of the T-BAR Planning Committee, with Danita Cornute as Chair, Events, overseeing all T-BAR events and reporting to the EBN Events Committee. The Co-Chairs convene the planning committee, name its chairs and guide the revised proposal for the proposed August 25 to 27, 2028 reunion in Athens.",
    wide: true,
  },
];

const SIGNATURE = {
  title: "Dads of Distinction",
  when: "Our signature event of the year · June 2026",
  body: "Our flagship recognition event honored four Ohio University alumni and EBN members: Dr. Lyman A. Montgomery, Adam Stephens, Russ Neal and Dr. George Ilodi. Kelly Davidson of the Ohio University Alumni Association supported registration. The June 7, 2025 luncheon at LaPlace Events in Akron honored Marlon Primes '86, Joshua Cosper '11, Devon Collins '97 and Scott Washington '93, with Dr. Lyman Montgomery '91 as keynote speaker. Each summer, Dads of Distinction gives us a visible, recurring platform to recognize Black Bobcat excellence in the Akron/Canton region.",
};

type Photo = { img: { url: string }; caption: string };

const PROGRAM_PHOTOS: Photo[] = [
  { img: conferenceGroup, caption: "Bobcats at the 2023 EBN Annual Conference in Akron" },
  { img: hallOfFame, caption: "Our welcome at the Pro Football Hall of Fame" },
  { img: conferenceSign, caption: "Akron/Canton hosted the 2023 Annual Conference" },
  { img: bluJazz, caption: "Urban Jazz Coalition at Blu Jazz" },
  { img: brunchFlyer, caption: "Father's Day Brunch, June 18, 2023" },
  { img: toxicFlyer, caption: "Toxic: A Black Woman's Story film screening" },
  { img: sojournerFlyer, caption: "The Life and Legacy of Sojourner Truth, May 20, 2021" },
  { img: basketballFlyer, caption: "Bobcat basketball watch party, OU vs. Akron, February 22, 2025" },
];

const DADS_FLYERS: Photo[] = [
  { img: dads2026Flyer, caption: "OUr Dads of Distinction, June 6, 2026" },
  { img: dadsLuncheonFlyer, caption: "OUr Dads of Distinction luncheon, June 7, 2025" },
];

const FOOD_DRIVES = ["Good Samaritan Hunger Center", "Habitat for Humanity", "Harmony House"];
const BEAUTIFICATION = ["Hope and Healing Survivor Resource Center", "Access Shelter", "Akron Children's Museum", "Keep Akron Beautiful (Ward 9)"];

const SERVICE_PHOTOS: Photo[] = [
  { img: hopeTeam, caption: "Members at Hope and Healing Survivor Resource Center" },
  { img: hopePlanting1, caption: "Planting day at Hope and Healing" },
  { img: hopePlanting2, caption: "Beautification work at Hope and Healing" },
  { img: cleanup2, caption: "Members ready for a neighborhood cleanup" },
  { img: cleanup1, caption: "Cleaning up an Akron neighborhood" },
  { img: thanksgivingCollage, caption: "Our Thanksgiving hunger service project" },
];

const MEMBER_ASKS = [
  "Uphold our values and code of conduct.",
  "Take part in meetings and events when you can.",
  "Support our work through volunteering or advocacy.",
  "Give your time and treasure to support current and future Bobcats and their parents.",
];

const GET_INVOLVED: { label: string; to: string }[] = [
  { label: "Volunteer for a program or event", to: "/ebn/volunteer" },
  { label: "Join an affiliate or national committee, like the T-BAR Committee", to: "/ebn/tbar-committee" },
  { label: "Help with fundraising or advocacy for the Urban Scholarship", to: "/ebn/scholarship" },
];

function PhotoGrid({ photos, cols = "sm:grid-cols-2 lg:grid-cols-4" }: { photos: Photo[]; cols?: string }) {
  return (
    <div className={`grid grid-cols-2 gap-4 ${cols}`}>
      {photos.map((p) => (
        <figure key={p.caption} className="overflow-hidden rounded-2xl border border-emerald-800" style={{ backgroundColor: `${DARK}cc` }}>
          <img src={p.img.url} alt={p.caption} loading="lazy" className="aspect-[4/3] w-full object-cover" />
          <figcaption className="p-3 text-xs leading-snug text-emerald-100">{p.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}

type SectionDef = { id: string; icon: LucideIcon; eyebrow: string; title: string; short: string; summary: string };

const SECTIONS: SectionDef[] = [
  { id: "namesakes", icon: BookOpen, eyebrow: "1828 and 1916", title: "The Templeton & Blackburn Legacy", short: "Templeton & Blackburn Legacy", summary: "The stories of John Newton Templeton and Martha Jane Hunley Blackburn, Ohio University's first Black graduates, and the reunion named for them." },
  { id: "origins", icon: Landmark, eyebrow: "2010 to 2011", title: "How the Ebony Bobcat Network began", short: "How EBN began", summary: "A challenge in Athens, a first meeting in a living room, and an official alumni network by 2011." },
  { id: "affiliate", icon: MapPin, eyebrow: "February 2020", title: "EBN Akron/Canton is born", short: "Akron/Canton", summary: "Who founded our affiliate, the four goals of the EBN mission, and our local mission." },
  { id: "leadership", icon: Award, eyebrow: "Today", title: "Who leads the chapter", short: "Leadership", summary: "Our executive officers and the immediate past officers who helped build the chapter." },
  { id: "spotlight", icon: Star, eyebrow: "Member stories", title: "Bobcat Spotlight: our member stories", short: "Spotlight", summary: "The Akron/Canton series that celebrates our members, plus the 2026 highlights for Tracy Carter and Dr. Lyman Montgomery." },
  { id: "committees", icon: Users, eyebrow: "Getting it done", title: "Our chapter committees", short: "Committees", summary: "The committees that carry our work between meetings, the chairs who lead them, and how to join one." },
  { id: "impact", icon: Sparkles, eyebrow: "2020 to today", title: "What we have done since our launch", short: "Our work", summary: "Dads of Distinction, national recognition, signature programs in pictures, and leadership of the T-BAR 2028 effort." },
  { id: "service", icon: HandHeart, eyebrow: "Giving back", title: "Service in our community", short: "Service", summary: "Food drives and beautification projects across Akron, with photos from the work." },
  { id: "membership", icon: UserCheck, eyebrow: "For members", title: "Being an Akron/Canton member", short: "Membership", summary: "How meetings work, what we ask of members, ways to get involved, and how to stay connected." },
];

/** Our Story menu groups: three clear categories instead of one long row of buttons. */
const CHAPTER_COMMITTEES = [
  { name: "DAD's Program", chair: "Tracy Carter", about: "Leads the chapter's DAD's Program and the volunteers who make it happen." },
  { name: "Membership Drive", chair: "Ebony Porter", about: "Welcomes new Bobcats, invites alumni back into the room, and helps members stay active and connected." },
  { name: "Community Engagement", chair: "Kateri Hargrove-Montgomery", about: "Makes sure we take part in required Ohio University Alumni Association programs, finds community service projects, and connects us with local organizations where members can volunteer." },
];

const SECTION_GROUPS: { label: string; blurb: string; ids: string[] }[] = [
  { label: "Our roots", blurb: "Where it all started", ids: ["namesakes", "origins", "affiliate"] },
  { label: "Our people", blurb: "Who leads and inspires us", ids: ["leadership", "spotlight", "committees"] },
  { label: "Our work and you", blurb: "What we do and how to join in", ids: ["impact", "service", "membership"] },

];

function StorySection({ def, step, open: openProp, onToggle, children }: {
  def: SectionDef; step: number; open: boolean; onToggle: () => void; children: ReactNode;
}) {
  const Icon = def.icon;
  const panelId = `${def.id}-panel`;
  const printing = useEbnPrintMode();
  const open = openProp || printing;
  return (
    <section id={def.id} className="scroll-mt-24 overflow-hidden rounded-3xl border transition-colors"
      style={{ backgroundColor: CARD, borderColor: open ? `${GOLD}88` : "rgb(6 95 70)" }}>
      <button type="button" onClick={onToggle} aria-expanded={open} aria-controls={panelId}
        className="group flex w-full items-center gap-4 p-5 text-left md:gap-6 md:p-7">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-lg font-extrabold md:h-14 md:w-14"
          style={{ backgroundColor: open ? GOLD : `${GOLD}1f`, color: open ? DARK : GOLD, boxShadow: `0 0 0 2px ${GOLD}` }}>
          {step}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em]" style={{ color: GOLD }}>
            <Icon className="h-4 w-4" /> {def.eyebrow}
          </span>
          <span className="mt-1 block text-xl font-extrabold leading-tight md:text-2xl">{def.title}</span>
          {!open && <span className="mt-1 block text-sm leading-relaxed text-emerald-100">{def.summary}</span>}
        </span>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition group-hover:scale-110"
          style={{ borderColor: `${GOLD}66` }}>
          <ChevronDown className={`h-5 w-5 transition-transform duration-300 ${open ? "rotate-180" : ""}`} style={{ color: GOLD }} />
          <span className="sr-only">{open ? "Close section" : "Open section"}</span>
        </span>
      </button>
      <div id={panelId} role="region" aria-label={def.title}
        className={`grid transition-[grid-template-rows] duration-500 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="overflow-hidden">
          <div className="border-t border-emerald-800 p-5 md:p-8">{children}</div>
        </div>
      </div>
    </section>
  );
}

function OfficerBadge({ o, size }: { o: Officer; size: "lg" | "md" }) {
  return (
    <div className={`shrink-0 overflow-hidden rounded-full ${size === "lg" ? "mx-auto h-28 w-28" : "h-20 w-20"}`}
      style={{ boxShadow: `0 0 0 3px ${GOLD}`, backgroundColor: `${GOLD}1f` }}>
      <img src={o.img.url} alt={o.name} loading="lazy" className="h-full w-full object-cover" />
    </div>
  );
}

function OfficerBio({ bio }: { bio: string }) {
  const [showState, setShow] = useState(false);
  const printing = useEbnPrintMode();
  const show = showState || printing;
  return (
    <div className="mt-3">
      <button type="button" onClick={() => setShow((s) => !s)} aria-expanded={show}
        className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest transition hover:opacity-80"
        style={{ color: GOLD }}>
        {show ? "Hide bio" : "Read bio"}
        <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${show ? "rotate-180" : ""}`} />
      </button>
      {show && (
        <p className="mt-3 rounded-xl border border-emerald-800 p-4 text-left text-sm leading-relaxed text-emerald-100"
          style={{ backgroundColor: `${GOLD}0d` }}>
          {bio}
        </p>
      )}
    </div>
  );
}

export default function EBNHistory() {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<Record<string, boolean>>({ origins: true });

  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (SECTIONS.some((s) => s.id === hash)) setOpen((o) => ({ ...o, [hash]: true }));
  }, []);

  const allOpen = SECTIONS.every((s) => open[s.id]);
  const toggle = (id: string) => setOpen((o) => ({ ...o, [id]: !o[id] }));
  const setAll = (value: boolean) => setOpen(Object.fromEntries(SECTIONS.map((s) => [s.id, value])));
  const jumpTo = (id: string) => {
    setOpen((o) => ({ ...o, [id]: true }));
    window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };

  const body: Record<string, ReactNode> = {
    origins: (
      <>
        <ol className="relative space-y-6 border-l-2 pl-8 md:pl-10" style={{ borderColor: `${GOLD}44` }}>
          {CHAPTERS.map((m, i) => (
            <motion.li key={m.title} {...fade} transition={{ ...fade.transition, delay: i * 0.1 }} className="relative">
              <span className="absolute -left-[41px] top-5 h-4 w-4 rounded-full md:-left-[49px]"
                style={{ backgroundColor: GOLD, boxShadow: `0 0 0 4px ${CARD}` }} />
              <div className="rounded-2xl border border-emerald-800 p-5 md:p-6" style={{ backgroundColor: `${DARK}cc` }}>
                <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>{m.year}</p>
                <h3 className="mt-2 text-lg font-bold md:text-xl">{m.title}</h3>
                <p className="mt-2 leading-relaxed text-emerald-100">{m.body}</p>
              </div>
            </motion.li>
          ))}
        </ol>
        <div className="mt-8 rounded-2xl p-6" style={{ backgroundColor: `${GOLD}14` }}>
          <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GOLD }}>
            <Users className="h-5 w-5" /> Founding organizers
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {FOUNDERS.map((f) => (
              <div key={f} className="rounded-xl p-4 font-bold" style={{ backgroundColor: `${DARK}cc` }}>{f}</div>
            ))}
          </div>
          <Link to="/ebn/scholarship" className="mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 font-bold transition hover:-translate-y-0.5"
            style={{ backgroundColor: GOLD, color: DARK }}>
            See the Urban Scholarship Endowment <span aria-hidden>→</span>
          </Link>
        </div>
      </>
    ),
    affiliate: (
      <div className="grid gap-6 md:grid-cols-5 md:items-center">
        <img src={akronSkyline.url} alt="Akron, Ohio skyline" loading="lazy"
          className="h-56 w-full rounded-2xl object-cover md:col-span-2 md:h-full md:min-h-64" />
        <div className="md:col-span-3">
          <p className="text-lg leading-relaxed text-emerald-50">
            In February 2020, the president of Ohio University and founding members of EBN launched the
            Akron/Canton affiliate. Tracy Carter and Dr. Eboni Pringle co-founded it.
          </p>
          <div className="mt-5 rounded-2xl border-l-4 p-5" style={{ borderColor: GOLD, backgroundColor: `${DARK}cc` }}>
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>Our mission</p>
            <p className="mt-2 leading-relaxed text-emerald-100">{ACR_MISSION}</p>
          </div>
        </div>
        <div className="md:col-span-5">
          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>The four goals of the EBN mission</p>
          <ol className="mt-3 grid gap-3 sm:grid-cols-2">
            {NATIONAL_MISSION.map((m, i) => (
              <li key={m} className="flex gap-3 rounded-2xl border border-emerald-800 p-4" style={{ backgroundColor: `${DARK}cc` }}>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold" style={{ backgroundColor: GOLD, color: DARK }}>{i + 1}</span>
                <span className="leading-relaxed text-emerald-100">{m}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    ),
    leadership: (
      <>
        <h3 className="text-lg font-extrabold md:text-xl">Executive officers</h3>
        <div className="mt-5 grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {OFFICERS.map((o) => (
            <div key={o.name} className="rounded-2xl border border-emerald-800 p-6 text-center transition hover:-translate-y-1"
              style={{ backgroundColor: `${DARK}cc` }}>
              <OfficerBadge o={o} size="lg" />
              <h4 className="mt-4 text-lg font-bold leading-snug">{o.name}</h4>
              <p className="mt-1 text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>{o.role}</p>
              <p className="mt-3 text-sm leading-relaxed text-emerald-100">{o.line}</p>
              <OfficerBio bio={o.bio} />
            </div>
          ))}
        </div>
        <h3 className="mt-8 text-lg font-extrabold md:text-xl">Immediate past officers</h3>
        <div className="mt-5 grid items-start gap-5 sm:grid-cols-2">
          {PAST_OFFICERS.map((o) => (
            <div key={o.name} className="flex items-center gap-4 rounded-2xl border border-emerald-800 p-5 transition hover:-translate-y-1"
              style={{ backgroundColor: `${DARK}cc` }}>
              <OfficerBadge o={o} size="md" />
              <div>
                <h4 className="text-lg font-bold leading-snug">{o.name}</h4>
                <p className="mt-1 text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>{o.role}</p>
                <p className="mt-2 text-sm leading-relaxed text-emerald-100">{o.line}</p>
                <OfficerBio bio={o.bio} />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-emerald-100">
          Officers serve alongside the T-BAR 2028 Committee and the volunteers who keep chapter meetings,
          service projects and events running.
        </p>
      </>
    ),
    spotlight: (
      <>
        <div className="grid gap-6 md:grid-cols-5 md:items-start">
          <div className="md:col-span-3">
            <p className="text-lg leading-relaxed text-emerald-50">
              EBN Akron/Canton created the Bobcat Spotlight series, Linked by Legacy, Driven by Purpose, to celebrate
              the journeys of our members and the impact Ohio University has had on their lives.
            </p>
            <p className="mt-3 leading-relaxed text-emerald-100">
              Each Spotlight shares why a Bobcat joined the affiliate, a cherished OU memory, and why others should get
              involved. The series began in 2025 under former Akron/Canton EBN President Ebony Porter. It started with
              our founders and officers and now includes members, community leaders and Bobcats making news.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/ebn#member-spotlight" className="inline-flex items-center gap-2 rounded-full px-6 py-3 font-bold transition hover:-translate-y-0.5"
                style={{ backgroundColor: GOLD, color: DARK }}>
                Read the Spotlight stories <span aria-hidden>→</span>
              </Link>
              <Link to="/ebn/share" className="inline-flex items-center gap-2 rounded-full border px-6 py-3 font-bold transition hover:-translate-y-0.5"
                style={{ borderColor: GOLD, color: GOLD }}>
                Nominate a Bobcat
              </Link>
            </div>
          </div>
          <div className="rounded-2xl p-5 md:col-span-2" style={{ backgroundColor: `${GOLD}14` }}>
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>Featured so far</p>
            <ul className="mt-3 grid gap-2">
              {SPOTLIGHT_FEATURED.map((n) => (
                <li key={n} className="rounded-xl px-4 py-2 font-semibold" style={{ backgroundColor: `${DARK}cc` }}>{n}</li>
              ))}
            </ul>
          </div>
        </div>
        <h3 className="mt-10 text-lg font-extrabold md:text-xl">2026 Spotlight highlights</h3>
        <div className="mt-5 space-y-6">
        <article className="overflow-hidden rounded-2xl border-2" style={{ borderColor: GOLD, backgroundColor: `${DARK}cc` }}>
          <div className="grid gap-0 md:grid-cols-5">
            <img src={tracyHeadshot.url} alt="Tracy Carter" loading="lazy" className="h-72 w-full object-cover object-top md:col-span-2 md:h-full" />
            <div className="p-6 md:col-span-3 md:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GOLD }}>★ 2026 Spotlight highlight</p>
              <h3 className="mt-3 text-2xl font-extrabold md:text-3xl">Tracy Carter marks Trailhead's first year</h3>
              <p className="mt-3 leading-relaxed text-emerald-100">
                Our founding president, Tracy Carter, now leads the Trailhead Community Health Foundation of Greater Akron
                as President and CEO. In November 2026 she celebrated the foundation's successful first year and shared
                its first community report.
              </p>
              <blockquote className="mt-5 rounded-xl border-l-4 p-4 leading-relaxed text-emerald-50" style={{ borderColor: GOLD, backgroundColor: `${GOLD}14` }}>
                "To close out the evening, we addressed an urgent community need regarding food insecurity and hunger.
                We presented a $250,000 crisis gift to Katie Carver, executive vice president of the Akron Canton Regional
                Foodbank. Our gift will help individuals and families access food to stay well and thrive."
                <span className="mt-2 block text-sm font-bold" style={{ color: GOLD }}>Trailhead Community Health Foundation</span>
              </blockquote>
              <figure className="mt-5">
                <img src={trailheadGift.url} alt="Trailhead Community Health Foundation presents a $250,000 check to the Akron Canton Regional Foodbank" loading="lazy" className="w-full rounded-xl object-cover" />
                <figcaption className="mt-2 text-xs text-emerald-200">A $250,000 crisis gift to the Akron Canton Regional Foodbank, November 2026.</figcaption>
              </figure>
              <p className="mt-4 text-sm font-semibold" style={{ color: GOLD }}>#trailhead #trailheadfoundation #akroncantonregionalfoodbank</p>
            </div>
          </div>
        </article>
        <article className="overflow-hidden rounded-2xl border-2" style={{ borderColor: GOLD, backgroundColor: `${DARK}cc` }}>
          <div className="grid gap-0 md:grid-cols-5">
            <img src={childsAward.url} alt="Dr. Lyman Montgomery receives the Dr. Francine Childs Legacy Award at the National EBN Conference" loading="lazy" className="h-72 w-full object-cover md:col-span-2 md:h-full" />
            <div className="p-6 md:col-span-3 md:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GOLD }}>★ 2026 Spotlight highlight</p>
              <h3 className="mt-3 text-2xl font-extrabold md:text-3xl">Dr. Lyman Montgomery receives the Dr. Francine Childs Legacy Award</h3>
              <p className="mt-3 leading-relaxed text-emerald-100">
                Our chapter president, Dr. Lyman A. Montgomery, III, was honored with the Dr. Francine Childs Legacy Award
                at the 2026 National Ebony Bobcat Network Conference in Washington, DC. The award carries the name of
                Dr. Francine "Mama" Childs, the Ohio University professor who inspired him as a student to not just
                witness history, but to make it.
              </p>
              <p className="mt-3 leading-relaxed text-emerald-100">
                While in Washington, he visited the National Museum of African American History and Culture, gave copies
                of his book, Focused Driven Lifestyle, to eight Ohio University students attending the conference, and
                connected a fellow Bobcat from the class of 2017 with the DMV affiliate.
              </p>
            </div>
          </div>
        </article>
        <article className="overflow-hidden rounded-2xl border-2" style={{ borderColor: GOLD, backgroundColor: `${DARK}cc` }}>
          <div className="grid gap-0 md:grid-cols-5">
            <img src={lillianWilliams.url} alt="Dr. Lillian D. Williams" loading="lazy" className="h-72 w-full object-cover object-top md:col-span-2 md:h-full" />
            <div className="p-6 md:col-span-3 md:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GOLD }}>★ 2026 Spotlight highlight</p>
              <h3 className="mt-3 text-2xl font-extrabold md:text-3xl">Dr. Lillian Williams named a 2026 Woman To Watch</h3>
              <p className="mt-3 leading-relaxed text-emerald-100">
                Congratulations to Dr. Lillian Williams, DHA, MHHS, ACHE, a Black Leaders Worldwide™ 2026 Women To Watch
                Awards honoree. She joins a global list of phenomenal leaders who are innovative, inspiring and impactful.
                We celebrate her presence, perseverance and purpose.
              </p>
              <p className="mt-3 leading-relaxed text-emerald-100">
                The Women To Watch Awards honor the best and brightest leaders in the world. Dr. Williams' recognition
                puts her among leaders making a difference far beyond our chapter, and we are proud to call her one of
                our own.
              </p>
            </div>
          </div>
        </article>
        </div>
      </>
    ),
    committees: (
      <>
        <p className="max-w-3xl text-lg leading-relaxed text-emerald-50">
          Our committees carry the chapter's work between monthly meetings. Each chair reports on their committee
          during the What's Going On part of every chapter meeting.
        </p>
        <div className="mt-5 grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CHAPTER_COMMITTEES.map((c) => (
            <div key={c.name} className="rounded-2xl border border-emerald-800 p-6 transition hover:-translate-y-1"
              style={{ backgroundColor: `${DARK}cc` }}>
              <h4 className="text-lg font-bold leading-snug">{c.name}</h4>
              <p className="mt-1 text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>Chair: {c.chair}</p>
              <p className="mt-3 text-sm leading-relaxed text-emerald-100">{c.about}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-emerald-100">
          Want to help? Tell a chair at the next chapter meeting, or say so in GroupMe and we will connect you.
        </p>
      </>
    ),
    impact: (
      <>
        <article className="rounded-2xl border-2 p-6 md:p-8" style={{ borderColor: GOLD, backgroundColor: `${DARK}cc` }}>
          <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GOLD }}>★ {SIGNATURE.when}</p>
          <h3 className="mt-3 text-2xl font-extrabold md:text-3xl">{SIGNATURE.title}</h3>
          <p className="mt-3 max-w-3xl leading-relaxed text-emerald-100">{SIGNATURE.body}</p>
          <div className="mt-5"><PhotoGrid photos={DADS_FLYERS} cols="sm:grid-cols-2" /></div>
        </article>
        <article className="mt-6 flex flex-col items-center gap-5 rounded-2xl border p-6 text-center sm:flex-row sm:text-left"
          style={{ borderColor: `${GOLD}88`, backgroundColor: `${GOLD}14` }}>
          <img src={eboniAvatar.url} alt="Dr. Eboni Pringle" loading="lazy" className="h-24 w-24 shrink-0 rounded-full object-cover"
            style={{ boxShadow: `0 0 0 3px ${GOLD}` }} />
          <div>
            <p className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.25em] sm:justify-start" style={{ color: GOLD }}>
              <Award className="h-4 w-4" /> National recognition
            </p>
            <h3 className="mt-2 text-xl font-extrabold">Most Successful Membership Campaign</h3>
            <p className="mt-2 leading-relaxed text-emerald-100">
              The National Ebony Bobcat Network Board recognized our affiliate for the most successful membership
              campaign in the network, led by Dr. Eboni Pringle.
            </p>
          </div>
        </article>
        <div className="mt-6 grid gap-5 md:grid-cols-3 md:items-start">
          {ACR_WORK.map((w, i) => (
            <article key={w.title}
              className={`rounded-2xl border p-6 ${w.wide ? "md:col-span-3 border-2" : "border-emerald-800"}`}
              style={{ backgroundColor: `${DARK}cc`, ...(w.wide ? { borderColor: GOLD } : {}) }}>
              <span className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-extrabold" style={{ backgroundColor: GOLD, color: DARK }}>{i + 1}</span>
              <p className="mt-4 text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>{w.tag}</p>
              <h4 className={`mt-2 font-bold leading-snug ${w.wide ? "text-2xl" : "text-lg"}`}>{w.title}</h4>
              <p className="mt-3 max-w-3xl leading-relaxed text-emerald-100">{w.body}</p>
              {w.wide && (
                <Link to="/ebn/tbar" className="mt-5 inline-flex items-center gap-2 rounded-full px-6 py-3 font-bold transition hover:-translate-y-0.5"
                  style={{ backgroundColor: GOLD, color: DARK }}>
                  See the T-BAR 2028 plan <span aria-hidden>→</span>
                </Link>
              )}
            </article>
          ))}
        </div>
        <h3 className="mt-8 text-lg font-extrabold md:text-xl">Our programs in pictures</h3>
        <div className="mt-4"><PhotoGrid photos={PROGRAM_PHOTOS} /></div>
      </>
    ),
    namesakes: <TempletonBlackburnHistory />,
    service: (
      <>
        <p className="max-w-3xl text-lg leading-relaxed text-emerald-50">
          Service is how we live the EBN mission close to home. Members collect food, plant, paint and clean up
          alongside partners across Akron.
        </p>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {([["Food drives", FOOD_DRIVES], ["Beautification projects", BEAUTIFICATION]] as const).map(([title, list]) => (
            <article key={title} className="rounded-2xl border border-emerald-800 p-6" style={{ backgroundColor: `${DARK}cc` }}>
              <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>{title}</p>
              <ul className="mt-3 space-y-2">
                {list.map((x) => (
                  <li key={x} className="flex gap-2 leading-relaxed text-emerald-100">
                    <HandHeart className="mt-1 h-4 w-4 shrink-0" style={{ color: GOLD }} /> {x}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <div className="mt-6"><PhotoGrid photos={SERVICE_PHOTOS} cols="sm:grid-cols-3" /></div>
        <Link to="/ebn/volunteer" className="mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 font-bold transition hover:-translate-y-0.5"
          style={{ backgroundColor: GOLD, color: DARK }}>
          Volunteer at the next project <span aria-hidden>→</span>
        </Link>
      </>
    ),
    membership: (
      <>
        <div className="grid gap-6 md:grid-cols-5 md:items-center">
          <img src={membersTogether.url} alt="Akron/Canton members together at a chapter gathering" loading="lazy"
            className="h-56 w-full rounded-2xl object-cover md:col-span-2 md:h-full md:min-h-64" />
          <div className="rounded-2xl border-l-4 p-5 md:col-span-3" style={{ borderColor: GOLD, backgroundColor: `${DARK}cc` }}>
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>How meetings work</p>
            <p className="mt-2 leading-relaxed text-emerald-100">
              We meet the second Wednesday of each month at 7:00 PM Eastern. Most meetings are on Zoom, and we
              typically meet in person at least twice a year. There are no meetings in July or December.
              We know you are busy, so meetings run one hour or less.
            </p>
          </div>
        </div>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <article className="rounded-2xl border border-emerald-800 p-6" style={{ backgroundColor: `${DARK}cc` }}>
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>What we ask of members</p>
            <ul className="mt-3 space-y-2">
              {MEMBER_ASKS.map((x) => (
                <li key={x} className="flex gap-2 leading-relaxed text-emerald-100">
                  <UserCheck className="mt-1 h-4 w-4 shrink-0" style={{ color: GOLD }} /> {x}
                </li>
              ))}
            </ul>
          </article>
          <article className="rounded-2xl border border-emerald-800 p-6" style={{ backgroundColor: `${DARK}cc` }}>
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>Ways to get involved</p>
            <ul className="mt-3 space-y-2">
              {GET_INVOLVED.map((x) => (
                <li key={x.label}>
                  <Link to={x.to} className="flex gap-2 leading-relaxed text-emerald-100 underline-offset-4 hover:underline">
                    <span style={{ color: GOLD }} aria-hidden>→</span> {x.label}
                  </Link>
                </li>
              ))}
            </ul>
          </article>
        </div>
        <div className="mt-6 rounded-2xl p-6" style={{ backgroundColor: `${GOLD}14` }}>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>
            <Mail className="h-4 w-4" /> Get connected, stay connected
          </p>
          <ul className="mt-3 space-y-2 leading-relaxed text-emerald-100">
            <li>Email: <a href="mailto:ebnakroncanton@gmail.com" className="font-bold underline">ebnakroncanton@gmail.com</a></li>
            <li>National website: <a href={EBN_LINKS.nationalEbn} target="_blank" rel="noopener noreferrer" className="font-bold underline">ebonybobcatnetwork.org</a></li>
            {EBN_SOCIALS.map((x) => (
              <li key={x.url}><a href={x.url} target="_blank" rel="noopener noreferrer" className="font-bold underline">{x.label}</a></li>
            ))}
          </ul>
        </div>
      </>
    ),
  };

  return (
    <EBNShell title="Our Story">
      <EBNSeo page="history" />
      <motion.section {...fade} className="overflow-hidden rounded-3xl p-8 md:p-12" style={{ backgroundColor: GREEN }}>
        <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GOLD }}>
          <BookOpen className="h-5 w-5" /> Our story
        </div>
        <h1 className="mt-4 text-3xl font-extrabold leading-tight md:text-5xl">
          The history of the Ebony Bobcat Network
        </h1>
        <p className="mt-5 max-w-3xl text-lg leading-relaxed text-emerald-50">
          It started with one challenge at a reunion in Athens and a handful of alumni in a living room.
          It grew into a network of Black Bobcats around the world, including our Akron/Canton affiliate.
        </p>
        <nav aria-label="Our story sections" className="mt-7 grid gap-3 md:grid-cols-3 md:gap-4">
          {SECTION_GROUPS.map((g, gi) => (
            <motion.div key={g.label}
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={reduce ? undefined : { opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 240, damping: 22, delay: 0.3 + gi * 0.1 }}
              className="rounded-2xl border p-4" style={{ borderColor: `${GOLD}44`, background: `linear-gradient(145deg, ${CARD}ee, ${DARK}cc)` }}>
              <p className="text-xs font-bold uppercase tracking-[0.25em]" style={{ color: GOLD }}>{g.label}</p>
              <p className="mt-0.5 text-sm text-emerald-100">{g.blurb}</p>
              <div className="mt-3 flex flex-col gap-2">
                {g.ids.map((id) => {
                  const s = SECTIONS.find((x) => x.id === id)!;
                  const Icon = s.icon;
                  const on = !!open[s.id];
                  return (
                    <motion.button key={s.id} type="button" onClick={() => jumpTo(s.id)} aria-pressed={on}
                      whileHover={reduce ? undefined : { x: 3 }}
                      whileTap={reduce ? undefined : { scale: 0.97 }}
                      className="flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-[background,border-color] duration-300"
                      style={{
                        borderColor: on ? GOLD : `${GOLD}33`,
                        background: on ? GOLD : `${DARK}99`,
                        color: on ? DARK : undefined,
                      }}>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ background: on ? DARK : `${GOLD}22`, color: GOLD }}>
                        <Icon style={{ width: 16, height: 16 }} />
                      </span>
                      <span className="text-sm font-extrabold leading-tight">{s.short}</span>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          ))}
        </nav>
      </motion.section>

      <div className="ebn-no-print mt-8 flex justify-end">
        <button type="button" onClick={() => setAll(!allOpen)}
          className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold transition hover:-translate-y-0.5"
          style={{ borderColor: `${GOLD}66`, color: GOLD }}>
          <ChevronDown className={`h-4 w-4 transition-transform ${allOpen ? "rotate-180" : ""}`} />
          {allOpen ? "Close all sections" : "Open all sections"}
        </button>
      </div>

      <div className="mt-4 space-y-5">
        {SECTIONS.map((s, i) => (
          <StorySection key={s.id} def={s} step={i + 1} open={!!open[s.id]} onToggle={() => toggle(s.id)}>
            {body[s.id]}
          </StorySection>
        ))}
      </div>

      <motion.section {...fade} className="mt-10 rounded-3xl border p-8 md:p-10"
        style={{ borderColor: `${GOLD}55`, backgroundColor: `${GOLD}14` }}>
        <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GOLD }}>
          <CalendarDays className="h-5 w-5" /> Be part of the next chapter
        </div>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed">
          The EBN Akron/Canton Affiliate meets the second Wednesday of each month at 7:00 PM EST.
          Meetings are held on Zoom. Click Join on Zoom below to enter the meeting directly.
          Please note: there will be no meetings in July or December.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href={EBN_LINKS.zoom} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full px-6 py-3 font-bold transition hover:-translate-y-0.5"
            style={{ backgroundColor: GOLD, color: DARK }}>
            <Video className="h-4 w-4" /> Join on Zoom
          </a>
        </div>
      </motion.section>
    </EBNShell>
  );
}

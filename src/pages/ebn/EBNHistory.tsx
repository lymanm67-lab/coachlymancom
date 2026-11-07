import EBNSeo from "@/components/ebn/EBNSeo";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Award, BookOpen, CalendarDays, Video, MapPin, Users } from "lucide-react";
import EBNShell from "@/components/ebn/EBNShell";
import { EBN_LINKS, EBN_THEME } from "@/lib/ebnLinks";

import akronSkyline from "@/assets/ebn-tbar/akron_skyline.avif.asset.json";
import spLyman from "@/assets/ebn-spot/sp3_lyman.jpg.asset.json";
import spJosh from "@/assets/ebn-spot/ebony_bobcat_spotlight_josh_cosper.jpg.asset.json";
import spKateri from "@/assets/ebn-spot/ebn_spotlight_kateri_hargrove_montgomery.jpg.asset.json";
import spTracy from "@/assets/ebn-spot/ebn_spotlight_tracy_carter.jpg.asset.json";
import spEbony from "@/assets/ebn-spot/ebn_spotlight_ebony_pringle.jpg.asset.json";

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

type Officer = { initials: string; name: string; role: string; line: string };

const OFFICERS: Officer[] = [
  { initials: "LM", name: "Dr. Lyman Montgomery", role: "President", line: "Leads the chapter and chairs the T-BAR 2028 Committee." },
  { initials: "JC", name: "Joshua Cosper", role: "Vice President", line: "Serves on the T-BAR Committee and chapter service projects." },
  { initials: "KH", name: "Kateri Hargrove-Montgomery", role: "Recording Secretary", line: "Keeps chapter records and reviews member submissions." },
];

const PAST_OFFICERS: Officer[] = [
  { initials: "TC", name: "Tracy Carter", role: "Immediate Past President", line: "Helped launch the Akron/Canton affiliate in February 2020." },
  { initials: "EP", name: "Dr. Eboni Pringle", role: "Immediate Past Vice President", line: "Served as chapter Vice President." },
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
    tag: "Committee leadership, 2026",
    title: "Chair of the T-BAR Committee",
    body: "EBN Akron/Canton leads the Templeton-Blackburn Alumni Reunion effort. Dr. Lyman A. Montgomery serves as Chair of the T-BAR Committee, convening the planning committee, naming its chairs and guiding the revised proposal for the proposed August 25 to 27, 2028 reunion in Athens.",
    wide: true,
  },
];

const SIGNATURE = {
  title: "Dads of Distinction",
  when: "Our signature event of the year · June 2026",
  body: "Our flagship recognition event honored four Ohio University alumni and EBN members: Dr. Lyman A. Montgomery, Adam Stephens, Russ Neal and Dr. George Ilodi. Kelly Davidson of the Ohio University Alumni Association supported registration. Each summer, Dads of Distinction gives us a visible, recurring platform to recognize Black Bobcat excellence in the Akron/Canton region.",
};

export default function EBNHistory() {
  return (
    <EBNShell title="Our Story">
      <EBNSeo page="history" />
      <motion.section {...fade} className="overflow-hidden rounded-3xl p-8 md:p-14" style={{ backgroundColor: GREEN }}>
        <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GOLD }}>
          <BookOpen className="h-5 w-5" /> Our story
        </div>
        <h1 className="mt-4 text-3xl font-extrabold leading-tight md:text-5xl">
          The history of the Ebony Bobcat Network
        </h1>
        <p className="mt-5 max-w-3xl text-lg leading-relaxed text-emerald-50">
          It started with one challenge at a reunion in Athens and a handful of alumni in a living room.
          It grew into a network of Black Bobcats around the world.
        </p>
      </motion.section>

      <section className="mt-14">
        <h2 className="text-2xl font-extrabold md:text-3xl">How EBN began</h2>
        <ol className="relative mt-8 space-y-8 border-l-2 pl-8 md:pl-12" style={{ borderColor: `${GOLD}44` }}>
          {CHAPTERS.map((m, i) => (
            <motion.li key={m.title} {...fade} transition={{ ...fade.transition, delay: i * 0.12 }} className="relative">
              <motion.span
                className="absolute -left-[41px] top-5 h-4 w-4 rounded-full md:-left-[57px]"
                style={{ backgroundColor: GOLD, boxShadow: `0 0 0 4px ${DARK}` }}
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ type: "spring", delay: 0.2 }}
              />
              <div className="rounded-2xl border border-emerald-800 p-6" style={{ backgroundColor: CARD }}>
                <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>{m.year}</p>
                <h3 className="mt-2 text-xl font-bold">{m.title}</h3>
                <p className="mt-2 leading-relaxed text-emerald-100">{m.body}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </section>

      <motion.section {...fade} className="mt-14 rounded-3xl border border-emerald-800 p-8 md:p-12" style={{ backgroundColor: CARD }}>
        <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GOLD }}>
          <Users className="h-5 w-5" /> Founding organizers
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {FOUNDERS.map((f, i) => (
            <motion.div key={f} {...fade} transition={{ ...fade.transition, delay: i * 0.1 }}
              className="rounded-2xl p-5 text-lg font-bold" style={{ backgroundColor: `${DARK}cc` }}>
              {f}
            </motion.div>
          ))}
        </div>
        <Link to="/ebn/scholarship" className="mt-8 inline-flex items-center gap-2 rounded-full px-6 py-3 font-bold transition hover:-translate-y-0.5"
          style={{ backgroundColor: GOLD, color: DARK }}>
          See the Urban Scholarship Endowment <span aria-hidden>→</span>
        </Link>
      </motion.section>

      <motion.section {...fade} className="mt-14 overflow-hidden rounded-3xl p-8 md:p-14" style={{ backgroundColor: GREEN }}>
        <img src={akronSkyline.url} alt="Akron, Ohio skyline" loading="lazy" className="-mx-8 -mt-8 mb-8 h-56 w-[calc(100%+4rem)] max-w-none object-cover md:-mx-14 md:-mt-14 md:h-72 md:w-[calc(100%+7rem)]" />
        <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GOLD }}>
          <MapPin className="h-5 w-5" /> Our affiliate
        </div>
        <h2 className="mt-4 text-3xl font-extrabold leading-tight md:text-5xl">
          The history of EBN Akron/Canton
        </h2>
        <p className="mt-5 max-w-3xl text-lg leading-relaxed text-emerald-50">
          In February 2020, the president of Ohio University and founding members of EBN launched the
          Akron/Canton affiliate.
        </p>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-emerald-50">{ACR_MISSION}</p>
      </motion.section>

      <section className="mt-12">
        <h3 className="text-2xl font-extrabold md:text-3xl">Since our launch, we have hosted and initiated the following:</h3>
        <motion.article {...fade} className="mt-8 rounded-3xl border-2 p-8 md:p-10" style={{ borderColor: GOLD, backgroundColor: CARD }}>
          <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GOLD }}>★ {SIGNATURE.when}</p>
          <h4 className="mt-3 text-3xl font-extrabold md:text-4xl">{SIGNATURE.title}</h4>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-emerald-100">{SIGNATURE.body}</p>
        </motion.article>
        <div className="mt-8 grid gap-5 md:grid-cols-3 md:items-start">
          {ACR_WORK.map((w, i) => (
            <motion.article key={w.title} {...fade} transition={{ ...fade.transition, delay: i * 0.12 }}
              className={`rounded-2xl border p-6 ${w.wide ? "md:col-span-3 border-2" : "border-emerald-800"}`}
              style={{ backgroundColor: CARD, ...(w.wide ? { borderColor: GOLD } : {}) }}>
              <span className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-extrabold" style={{ backgroundColor: GOLD, color: DARK }}>{i + 1}</span>
              <p className="mt-4 text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>{w.tag}</p>
              <h4 className={`mt-2 font-bold leading-snug ${w.wide ? "text-2xl md:text-3xl" : "text-xl"}`}>{w.title}</h4>
              <p className="mt-3 max-w-3xl leading-relaxed text-emerald-100">{w.body}</p>
              {w.wide && (
                <Link to="/ebn/tbar" className="mt-5 inline-flex items-center gap-2 rounded-full px-6 py-3 font-bold transition hover:-translate-y-0.5"
                  style={{ backgroundColor: GOLD, color: DARK }}>
                  See the T-BAR 2028 plan <span aria-hidden>→</span>
                </Link>
              )}
            </motion.article>
          ))}
        </div>
      </section>

      <motion.section {...fade} className="mt-14 rounded-3xl border border-emerald-800 p-8 md:p-12" style={{ backgroundColor: CARD }}>
        <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GOLD }}>
          <Award className="h-5 w-5" /> Chapter leadership
        </div>
        <h2 className="mt-4 text-2xl font-extrabold md:text-3xl">Executive officers</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {OFFICERS.map((o, i) => (
            <motion.div key={o.name} {...fade} transition={{ ...fade.transition, delay: i * 0.1 }}
              className="rounded-2xl border border-emerald-800 p-6 text-center transition hover:-translate-y-1"
              style={{ backgroundColor: `${DARK}cc` }}>
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full text-2xl font-extrabold"
                style={{ backgroundColor: `${GOLD}1f`, color: GOLD, boxShadow: `0 0 0 3px ${GOLD}` }}>
                {o.initials}
              </div>
              <h3 className="mt-4 text-lg font-bold leading-snug">{o.name}</h3>
              <p className="mt-1 text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>{o.role}</p>
              <p className="mt-3 text-sm leading-relaxed text-emerald-100">{o.line}</p>
            </motion.div>
          ))}
        </div>

        <h3 className="mt-10 text-xl font-extrabold md:text-2xl">Immediate past officers</h3>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {PAST_OFFICERS.map((o, i) => (
            <motion.div key={o.name} {...fade} transition={{ ...fade.transition, delay: i * 0.1 }}
              className="flex items-center gap-4 rounded-2xl border border-emerald-800 p-5 transition hover:-translate-y-1"
              style={{ backgroundColor: `${DARK}cc` }}>
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-lg font-extrabold"
                style={{ backgroundColor: `${GOLD}1f`, color: GOLD, boxShadow: `0 0 0 3px ${GOLD}` }}>
                {o.initials}
              </div>
              <div>
                <h4 className="text-lg font-bold leading-snug">{o.name}</h4>
                <p className="mt-1 text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>{o.role}</p>
                <p className="mt-2 text-sm leading-relaxed text-emerald-100">{o.line}</p>
              </div>
            </motion.div>
          ))}
        </div>
        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-emerald-100">
          Officers serve alongside the T-BAR 2028 Committee and the volunteers who keep chapter meetings,
          service projects and events running.
        </p>
      </motion.section>

      <motion.section {...fade} className="mt-12 rounded-3xl border p-8 md:p-12"
        style={{ borderColor: `${GOLD}55`, backgroundColor: `${GOLD}14` }}>
        <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GOLD }}>
          <CalendarDays className="h-5 w-5" /> When we meet
        </div>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed">
          The EBN Akron/Canton Affiliate meets the second Wednesday of each month at 7:00 PM EST.
          Meetings are held virtually. Click Join on Zoom below to enter the meeting directly.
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

import EBNSeo from "@/components/ebn/EBNSeo";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { GraduationCap, HeartHandshake, Trophy } from "lucide-react";
import EBNShell from "@/components/ebn/EBNShell";
import { EBN_LINKS, EBN_THEME } from "@/lib/ebnLinks";
import urbanScholar from "@/assets/ebn-urban-scholar-teaylis-jackson.jpg.asset.json";

const { GREEN, DARK, GOLD, CARD } = EBN_THEME;

const fade = {
  initial: { opacity: 0, y: 32 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.7, ease: "easeOut" as const },
};

const MILESTONES = [
  {
    year: "2010",
    title: "The fund is formed",
    body: "EBN creates the Urban Scholarship Fund to support and honor the Urban Scholars Program, the legacy initiative of Dr. Roderick McDavis.",
    image: null,
  },
  {
    year: "April 18, 2019",
    title: "Endowed in perpetuity",
    body: "On OHIO's first Giving Day, EBN surpassed its $300,000 fundraising goal and endowed the Urban Scholarship Fund in perpetuity, a major milestone for an alumni group.",
    image: null,
  },
  {
    year: "August 2020",
    title: "First Urban Scholar named",
    body: "EBN and the Office for Multicultural Student Access and Retention (OMSAR), in the Division of Diversity and Inclusion, announced the inaugural Ebony Bobcat Network Urban Scholar: Te'aylis Jackson of Englewood, Ohio.",
    image: urbanScholar.url,
  },
  {
    year: "November 11, 2026",
    title: "$819,651.68 and growing",
    body: "Thanks to alumni, friends and the OHIO Match, the EBN Urban Scholarship Endowment stands at $819,651.68 as of November 11, 2026, helping more Urban Scholars every year.",
    image: null,
  },
];

export default function EBNScholarship() {
  return (
    <EBNShell title="Urban Scholarship Endowment">
      <EBNSeo page="scholarship" />
      {/* Hero */}
      <motion.section {...fade} className="overflow-hidden rounded-3xl p-8 md:p-14" style={{ backgroundColor: GREEN }}>
        <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GOLD }}>
          <GraduationCap className="h-5 w-5" /> Legacy in action
        </div>
        <h1 className="mt-4 text-3xl font-extrabold leading-tight md:text-5xl">
          The Ebony Bobcat Network Urban Scholarship Endowment
        </h1>
        <p className="mt-5 max-w-3xl text-lg leading-relaxed text-emerald-50">
          Created to support and honor the Urban Scholars Program, the legacy initiative of Dr. Roderick McDavis.
          One endowed fund keeps helping Bobcat students, year after year, forever.
        </p>
        <div className="mt-6 max-w-xl">
          <div className="flex items-baseline justify-between text-sm font-bold">
            <span className="text-emerald-50">$819,651.68 raised as of Nov. 11, 2026</span>
            <span style={{ color: GOLD }}>Goal $1,000,000</span>
          </div>
          <div className="mt-2 h-3 overflow-hidden rounded-full" style={{ backgroundColor: `${DARK}aa` }} role="progressbar" aria-valuenow={82} aria-valuemin={0} aria-valuemax={100} aria-label="Endowment progress toward $1,000,000">
            <div className="h-full rounded-full" style={{ width: "82%", backgroundColor: GOLD }} />
          </div>
          <p className="mt-2 text-sm text-emerald-100">About 82% of the way there. $180,348.32 to go.</p>
        </div>
        <div className="mt-8 flex flex-wrap gap-4">
          <a
            href={EBN_LINKS.donate}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full px-6 py-3 font-bold transition hover:-translate-y-0.5"
            style={{ backgroundColor: GOLD, color: DARK }}
          >
            <HeartHandshake className="h-5 w-5" /> Give to the endowment
          </a>
          <Link
            to="/ebn/events"
            className="inline-flex items-center gap-2 rounded-full border border-emerald-400 px-6 py-3 font-semibold text-emerald-50 transition hover:bg-emerald-900"
          >
            See what members are doing
          </Link>
        </div>
      </motion.section>

      {/* Milestone timeline */}
      <section className="mt-14">
        <h2 className="text-2xl font-extrabold md:text-3xl">How we got here</h2>
        <ol className="relative mt-8 space-y-8 border-l-2 pl-8 md:pl-12" style={{ borderColor: `${GOLD}44` }}>
          {MILESTONES.map((m, i) => (
            <motion.li key={m.year} {...fade} transition={{ ...fade.transition, delay: i * 0.12 }} className="relative">
              <motion.span
                className="absolute -left-[41px] top-5 h-4 w-4 rounded-full ring-4 md:-left-[57px]"
                style={{ backgroundColor: GOLD, boxShadow: `0 0 0 4px ${DARK}` }}
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ type: "spring", delay: 0.2 }}
              />
              <div className="rounded-2xl border border-emerald-800 p-6" style={{ backgroundColor: CARD }}>
                <div className={m.image ? "md:flex md:items-center md:gap-6" : ""}>
                  <div className="md:flex-1">
                    <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>{m.year}</p>
                    <h3 className="mt-2 text-xl font-bold">{m.title}</h3>
                    <p className="mt-2 leading-relaxed text-emerald-100">{m.body}</p>
                  </div>
                  {m.image && (
                    <img
                      src={m.image}
                      alt="Te'aylis Jackson, inaugural Ebony Bobcat Network Urban Scholar"
                      className="mt-4 h-56 w-full rounded-xl object-cover object-top ring-2 md:mt-0 md:h-44 md:w-44 md:shrink-0"
                      style={{ boxShadow: `0 0 0 2px ${GOLD}66` }}
                    />
                  )}
                </div>
              </div>
            </motion.li>
          ))}
        </ol>
      </section>

      {/* OHIO Match */}
      <motion.section {...fade} className="mt-14 rounded-3xl border border-emerald-800 p-8 md:p-12" style={{ backgroundColor: CARD }}>
        <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GOLD }}>
          <Trophy className="h-5 w-5" /> Your gift goes further
        </div>
        <h2 className="mt-3 text-2xl font-extrabold md:text-3xl">The OHIO Match program</h2>
        <p className="mt-4 leading-relaxed text-emerald-100">
          The EBN Urban Scholarship Endowment is part of the OHIO Match program, an undergraduate scholarship
          investment program that adds <b className="text-white">50 cents for every dollar</b> committed to eligible
          scholarship endowments. Every gift received by the EBN Urban Scholarship Endowment qualifies for this match.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            { label: "You pledge", amount: "$5,000", note: "your committed gift to the endowment" },
            { label: "OHIO Match adds", amount: "$2,500", note: "50 cents on every eligible dollar" },
            { label: "Total to OHIO", amount: "$7,500", note: "the value of one gift" },
          ].map((c, i) => (
            <motion.div
              key={c.label}
              {...fade}
              transition={{ ...fade.transition, delay: i * 0.12 }}
              className="rounded-2xl p-6 text-center"
              style={{ backgroundColor: i === 2 ? GOLD : `${DARK}cc`, color: i === 2 ? DARK : undefined }}
            >
              <p className="text-xs font-bold uppercase tracking-widest" style={{ color: i === 2 ? `${DARK}cc` : GOLD }}>
                {c.label}
              </p>
              <p className="mt-2 text-4xl font-extrabold">{c.amount}</p>
              <p className="mt-2 text-sm" style={{ color: i === 2 ? `${DARK}dd` : "#a7f3d0" }}>{c.note}</p>
            </motion.div>
          ))}
        </div>

        <a
          href={EBN_LINKS.donate}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex items-center gap-2 rounded-full px-6 py-3 font-bold transition hover:-translate-y-0.5"
          style={{ backgroundColor: GOLD, color: DARK }}
        >
          Give to the endowment <span aria-hidden>→</span>
        </a>
      </motion.section>

      <p className="mt-10 text-center text-sm text-emerald-300">
        Questions about the endowment? Email{" "}
        <a href="mailto:ebnakroncanton@gmail.com" className="font-bold underline" style={{ color: GOLD }}>
          ebnakroncanton@gmail.com
        </a>
      </p>
    </EBNShell>
  );
}

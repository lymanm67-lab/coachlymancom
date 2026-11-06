import EBNSeo from "@/components/ebn/EBNSeo";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import EBNShell, { ebnHome } from "@/components/ebn/EBNShell";
import { EBN_THEME } from "@/lib/ebnLinks";
import dec1Agenda from "@/assets/ebn-docs/tbar_dec1_agenda.pdf.asset.json";
import tbarSlides from "@/assets/ebn-docs/tbar_2028_slides.pdf.asset.json";

import revisedProposal from "@/assets/ebn-docs/tbar_revised_proposal.docx.asset.json";

import b1 from "@/assets/ebn-tbar/ohio_black_alumni_weekend_class_photo_2025_community_meeting_copy.webp.asset.json";
import b2 from "@/assets/ebn-tbar/20220916_bar_gala_rjf_045_1.jpeg.asset.json";
import b3 from "@/assets/ebn-tbar/20220917_bar_5k_drb_011_1.jpg.asset.json";
import b4 from "@/assets/ebn-tbar/bar_10.jpg.asset.json";
import b5 from "@/assets/ebn-tbar/bar_2.jpg.asset.json";
import b6 from "@/assets/ebn-tbar/bar_3.jpg.asset.json";
import b7 from "@/assets/ebn-tbar/bar_9.jpg.asset.json";
import b8 from "@/assets/ebn-tbar/bar_header.jpg.asset.json";
import b9 from "@/assets/ebn-tbar/bar_planning_committee_2025_-_800x521.jpg.asset.json";
import reunion1970s from "@/assets/ebn-tbar/reunion_classes_1970s.jpg.asset.json";
import reunion1990s from "@/assets/ebn-tbar/reunion_classes_1990s.jpg.asset.json";
import confBelonging from "@/assets/ebn-tbar/conference_deck_belonging.jpg.asset.json";
import confPath from "@/assets/ebn-tbar/conference_deck_path.jpg.asset.json";
import confTakeaways from "@/assets/ebn-tbar/conference_deck_takeaways.jpg.asset.json";
import confThemes from "@/assets/ebn-tbar/conference_deck_themes.jpg.asset.json";
import confNotice from "@/assets/ebn-tbar/conference_deck_notice.jpg.asset.json";
import confSector from "@/assets/ebn-tbar/conference_deck_sector.jpg.asset.json";
import confSectorTwo from "@/assets/ebn-tbar/conference_deck_sector_two.jpg.asset.json";
import confPeerModel from "@/assets/ebn-tbar/conference_deck_peer_model.jpg.asset.json";
import confPathways from "@/assets/ebn-tbar/conference_deck_pathways.jpg.asset.json";
import confContinuum from "@/assets/ebn-tbar/conference_deck_continuum.jpg.asset.json";
const BAR_PHOTOS = [b1, b2, b3, b4, b5, b6, b7, b8, b9, reunion1970s, reunion1990s];
const CONF_DECK = [confBelonging, confPath, confTakeaways, confThemes, confNotice, confSector, confSectorTwo, confPeerModel, confPathways, confContinuum];

const TIMELINE: [string, string, string][] = [
  ["September 2022", "The last Black Alumni Reunion in Athens", "Chaired by Ashley Ferguson and Del Robinson, the triennial reunion was second only to Homecoming among OHIO alumni gatherings, with a gala, a 5K and classes from every decade."],
  ["March 4, 2025", "The 2025 reunion is placed on hold", "Ohio University paused the April 10 to 13 reunion and canceled its signature events, citing federal Title VI guidance and proposed Ohio legislation. Co chairs Terry Frazier and Jillian Causey pledged to keep honoring the legacy of Black alumni."],
  ["March 13, 2025", "Nearly 300 alumni write to the president", "Alumni from 27 states, Washington, D.C. and several countries, spanning seven decades, signed a letter to President Lori Stewart Gonzalez asking the university to explain the cancellation."],
  ["April 10 to 13, 2025", "\u201cYou can\u2019t cancel what you didn\u2019t create\u201d", "Alumni, students, the City of Athens and local businesses hosted Black Alumni Weekend themselves on the original dates: student networking at Baker Center, Mt. Zion Heritage Square tours, Black Wall Street Athens, Bobcats Helping Bobcats and the Variety Show. The merch said it all: \u201cWe got it from here.\u201d"],
  ["2025", "Alumni Attitude Study", "Of 2,354 alumni who responded, only 4% were Black, and just 58% of all alumni said they feel connected to OHIO. Alumni asked for engagement beyond donation requests."],
  ["December 2025 to May 2026", "OHIO All Ways roundtables", "Ohio University Alumni Association roundtables brought alumni together in Columbus on December 4, 2025, Cleveland on April 28, 2026, and Cincinnati on May 12, 2026. The sessions named the Ebony Bobcat Network and the Black Alumni Reunion as key ways alumni feel connected, and called for personal invitations and alumni led planning."],
  ["February to March 2026", "Research and a white paper", "Dr. Lyman Montgomery conducted extensive research and authored a white paper and proposals outlining a path forward for the reunion."],
  ["April 2026", "The proposals reach the Board of Trustees", "The white paper and proposals were submitted to Ohio University Board of Trustees member Bill Kent."],
  ["September 5, 2026", "A new name is proposed", "Alum Vincent Briley proposed the Templeton Blackburn Alumni Reunion (T-BAR), honoring John Newton Templeton and Martha Jane Hunley Blackburn."],
  ["September 2026", "Board support at the National Conference", "At the EBN National Conference in Washington, D.C., Trustee Bill Kent acknowledged that the Board president is in favor of and supports a reimagined Alumni Reunion in September 2026. Executive Director Jen Bowie shared a presentation on the results of the roundtable discussions and the theme emerging from them."],
  ["September 2026", "Strategic plans added", "The proposal was revised to include strategic plans."],
  ["October 28, 2026", "Revised proposal", "T-BAR moves to August 25 to 27, 2028, with an All Decades Tailgate, Gala, step show, sponsor levels and support for Urban Scholars."],
  ["November 2026", "The Alumni Association commits support", "After meeting in Akron, the Alumni Association confirmed an event page, registration and payment, event space and staff support like the EBN National Conference in Washington, D.C. Installments, sponsor registration and campus partner coordination are still being confirmed, and a leadership invitation to T-BAR is being advocated."],
  ["December 1, 2026", "Committee meeting", "The T-BAR planning committee meets at 7 PM, inviting past chairs and new alumni volunteers to help lead the way."],
  ["Potential partner", "Classic For Columbus collaboration", "Proposed partnership with Classic For Columbus to bring an HBCU football team and marching band to play OHIO in Athens on Saturday, August 26, 2028, during a four day celebration August 23 to 26. The traditional picnic becomes an All Decades Tailgate Party with food trucks, vendors and merchandise. Still a proposal pending university approvals."],
  ["January to March 2027", "Foundation and agreements", "A joint executive steering committee forms. Institutional alignment, strategic planning, feasibility and the program framework."],
  ["April to June 2027", "Event design and partnerships", "Football and venue coordination, visiting HBCU and alumni participation, sponsors and event partners."],
  ["July to September 2027", "Contracts and sponsorship", "Institutional commitments, program host agreements, financial and marketing readiness. T-BAR registration launches in September 2027."],
  ["October to December 2027", "Programming and launch", "Detailed programming, alumni recruitment, then a public announcement and ticket sales in December 2027."],
  ["January to March 2028", "Operational development", "Event operations, vendor and hospitality contracts, community and marketing expansion. March 2028 funding review."],
  ["April to June 2028", "Production and promotion", "Visiting delegation and production planning, ticketing, staffing and communications. June 2028 funding review and operational readiness."],
  ["July to August 2028", "Final readiness", "Final operational confirmation, then T-BAR August 25 to 27 and the OHIO vs. HBCU Football Classic on August 26, 2028."],
];

const { GOLD, DARK, CARD, GREEN } = EBN_THEME;
const REUNION = new Date("2028-08-25T12:00:00-04:00");

export default function EBNTbar() {
  const [updates, setUpdates] = useState<any[]>([]);
  const [albums, setAlbums] = useState<any[]>([]);
  useEffect(() => {
    supabase.from("ebn_tbar_updates").select("*").eq("published", true).order("posted_at", { ascending: false }).then(({ data }) => setUpdates(data ?? []));
    supabase.from("ebn_albums").select("id,title").eq("published", true).ilike("title", "%T-BAR%").then(({ data }) => setAlbums(data ?? []));
  }, []);
  const days = Math.max(0, Math.ceil((REUNION.getTime() - Date.now()) / 86400000));

  return (
    <EBNShell title="T-BAR 2028">
      <EBNSeo page="tbar" />
      <section className="rounded-2xl p-8 text-center" style={{ backgroundColor: GREEN }}>
        <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>Proposed August 25 to 27, 2028</p>
        <h1 className="mt-2 text-3xl font-extrabold md:text-4xl">Templeton-Blackburn Alumni Reunion</h1>
        <p className="mt-4 text-5xl font-extrabold" style={{ color: GOLD }}>{days}</p>
        <p className="text-sm text-emerald-100">days to go</p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-bold">How we got to T-BAR</h2>
        <p className="mt-1 text-emerald-100">From a paused reunion to an alumni led celebration.</p>
        <ol className="mt-4 space-y-4 border-l-2 pl-6" style={{ borderColor: GOLD }}>
          {TIMELINE.map(([date, title, body]) => (
            <li key={title} className="relative">
              <span className="absolute -left-[33px] top-1 h-4 w-4 rounded-full border-2" style={{ backgroundColor: DARK, borderColor: GOLD }} />
              <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>{date}</p>
              <h3 className="font-bold">{title}</h3>
              <p className="mt-1 text-sm text-emerald-100">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-bold">From the National Conference</h2>
        <p className="mt-1 text-emerald-100">Slides from the presentation shared with the Ebony Bobcat Network in Washington, D.C.</p>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
          {CONF_DECK.map((p) => (
            <a key={p.url} href={p.url} target="_blank" rel="noreferrer" className="group overflow-hidden rounded-xl border border-emerald-800">
              <img src={p.url} alt="Slide from the EBN National Conference presentation" loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            </a>
          ))}
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-emerald-800 p-6" style={{ backgroundColor: CARD }}>
        <h2 className="text-xl font-bold">Serve on the committee</h2>
        <p className="mt-1 text-emerald-100">Next committee meeting: <b>Tuesday, December 1 at 7 PM</b>. Want to help plan T-BAR? Let us know.</p>
        <Link to={`${ebnHome()}#stay-connected`} className="mt-4 inline-block rounded-md px-4 py-2 font-bold" style={{ backgroundColor: GOLD, color: DARK }}>
          I want to volunteer
        </Link>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href={dec1Agenda.url} target="_blank" rel="noreferrer" className="rounded-md border border-emerald-500 px-4 py-2 font-semibold">December 1 agenda and chair duties (PDF)</a>
          <a href={tbarSlides.url} target="_blank" rel="noreferrer" className="rounded-md border border-emerald-500 px-4 py-2 font-semibold">T-BAR 2028 proposal slides (PDF)</a>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-bold">Memories from the Black Alumni Reunion</h2>
        <p className="mt-1 text-emerald-100">The reunion we are reimagining as T-BAR.</p>
        <div className="mt-4 grid grid-flow-dense grid-cols-2 gap-3 md:grid-cols-3">
          {BAR_PHOTOS.map((p, i) => (
            <a key={p.url} href={p.url} target="_blank" rel="noreferrer" className={`group overflow-hidden rounded-xl ${i === 0 ? "col-span-2 row-span-2" : ""}`}>
              <img src={p.url} alt="Black Alumni Reunion at Ohio University" loading="lazy" className="h-full min-h-40 w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            </a>
          ))}
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-emerald-800 p-6" style={{ backgroundColor: CARD }}>
        <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>Revised proposal, October 28, 2026</p>
        <h2 className="mt-1 text-xl font-bold">Proposed August 25 to 27, 2028</h2>
        <p className="mt-2 text-emerald-100">T-BAR honors John Newton Templeton and Martha Jane Hunley Blackburn, celebrates the 200th year of Templeton's graduation, reconnects alumni and students, strengthens EBN affiliates and supports Urban Scholars.</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {[
            ["New August dates", "The core reunion moves to August 25 to 27, 2028, alongside the Classic For Columbus celebration."],
            ["All Decades Tailgate Party", "The picnic becomes a tailgate with food trucks, vendor tents, decade gathering areas, music and student hosts."],
            ["Registration", "Basic $20.28. All Access $200.28: Gala, tailgate meal and drink voucher, step show, entertainment, breakfast and shirt."],
            ["Sponsors", "Corporate $2,028 with two All Access passes. Diamond $20,280 with ten passes. Vendor booth $202.80."],
            ["Career and culture", "Mentorship connections, student event roles, cultural programming and business networking."],
            ["Key dates", "Save the Date January 2027. Registration opens September 2027. Reunion August 2028."],
          ].map(([t, d]) => (
            <div key={t} className="rounded-xl border border-emerald-700 p-4">
              <h3 className="font-bold" style={{ color: GOLD }}>{t}</h3>
              <p className="mt-1 text-sm text-emerald-100">{d}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-emerald-300">Dates, venues, partners, vendor terms and prices are proposed and still need EBN approval. Lodging, travel and football tickets are separate.</p>
        <a href={revisedProposal.url} download className="mt-4 inline-block rounded-md px-4 py-2 font-bold" style={{ backgroundColor: GOLD, color: DARK }}>Download the full revised proposal</a>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-bold">Progress updates</h2>
        {updates.length === 0 && <p className="mt-2 text-emerald-300">Updates coming soon.</p>}
        <div className="mt-3 space-y-3">
          {updates.map((u) => (
            <article key={u.id} className="rounded-xl border border-emerald-800 p-4" style={{ backgroundColor: CARD }}>
              <p className="text-xs font-bold" style={{ color: GOLD }}>{new Date(u.posted_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
              <h3 className="font-bold">{u.title}</h3>
              {u.body && <p className="mt-1 whitespace-pre-line text-sm text-emerald-100">{u.body}</p>}
            </article>
          ))}
        </div>
      </section>

      {albums.length > 0 && (
        <section className="mt-8">
          <h2 className="text-xl font-bold">T-BAR photos</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {albums.map((a) => <Link key={a.id} to={`/ebn/photos/${a.id}`} className="rounded-full border border-emerald-500 px-3 py-1 text-sm">{a.title}</Link>)}
          </div>
        </section>
      )}
    </EBNShell>
  );
}

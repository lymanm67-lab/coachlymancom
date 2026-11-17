import { EBN_LINKS } from "@/lib/ebnLinks";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { shouldShowFrontDoor, hasEbnVisited, markEbnVisited } from "@/lib/ebnFrontDoor";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import EBNSeo from "@/components/ebn/EBNSeo";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { CalendarPlus, Video, Users, CreditCard, MessageSquare, CheckCircle2, Sparkles, GraduationCap, ChevronLeft, ChevronRight, ClipboardList } from "lucide-react";
import ebnLogoHd from "@/assets/ebn-logo-hd.png";
import mixer from "@/assets/ebn-mixer-1.jpg.asset.json";
import cleanup from "@/assets/ebn-cleanup-1.jpg.asset.json";
import dadsAward from "@/assets/ebn-dads-award.jpg.asset.json";
import { EBNNav, EBNFooter, useEbnJoined } from "@/components/ebn/EBNShell";
import october from "@/assets/ebn-october-IMG_6450-tight.jpg.asset.json";
import mixer2 from "@/assets/ebn-mixer-2.jpg.asset.json";
import mixer3 from "@/assets/ebn-mixer-3.jpg.asset.json";
import dc1 from "@/assets/ebn-dc-1.jpg.asset.json";
import oct2 from "@/assets/ebn-october-IMG_9054-tight.jpg.asset.json";
import cleanup2 from "@/assets/ebn-cleanup-2.jpg.asset.json";
import dads3 from "@/assets/ebn-dads-3.jpg.asset.json";
import hubA from "@/assets/ebn-docs/hub_photo_a.jpg.asset.json";
import hubB from "@/assets/ebn-docs/hub_photo_b.jpg.asset.json";
import hubC from "@/assets/ebn-docs/hub_photo_c.jpg.asset.json";
import ouVideo from "@/assets/ebn-docs/ou_black_alumni_montage_narrated_v2.mp4.asset.json";
import spSeries from "@/assets/ebn-spot/ebn_spotlight_series.jpg.asset.json";
import spEbony from "@/assets/ebn-spot/ebn_spotlight_ebony_pringle.jpg.asset.json";
import spKateri from "@/assets/ebn-spot/ebn_spotlight_kateri_hargrove_montgomery.jpg.asset.json";
import spMyra from "@/assets/ebn-spot/sp3_myra.jpg.asset.json";
import spTracy from "@/assets/ebn-spot/ebn_spotlight_tracy_carter.jpg.asset.json";
import spLyman from "@/assets/ebn-spot/sp3_lyman.jpg.asset.json";
import spLori from "@/assets/ebn-spot/sp3_lori.jpg.asset.json";
import spJosh from "@/assets/ebn-spot/ebony_bobcat_spotlight_josh_cosper.jpg.asset.json";
import spPrimes from "@/assets/ebn-spot/marlon_primes.jpg.asset.json";
import members1 from "@/assets/ebn-spot/ebn_members.jpg.asset.json";
import members2 from "@/assets/ebn-spot/ebn_website_members.jpg.asset.json";
import ouBobcat from "@/assets/ebn-spot/ou_bobcat.jpg.asset.json";
import ouAkron from "@/assets/ebn-spot/ou_vs._akron.jpg.asset.json";
import tracyAward from "@/assets/ebn-spot/tracy_carter_distinguised_service_award._2.jpg.asset.json";
import childsAward from "@/assets/ebn-spot/winning_dr._francine_childs_legacy_award_at_natinal_ebn_conference._2.jpg.asset.json";
import block5 from "@/assets/ebn-spot/welcome_week_5_bobcat_block_party_2025.jpg.asset.json";
import block6 from "@/assets/ebn-spot/welcome_week_6_bobcat_block_party_2025.jpg.asset.json";
import greekLife from "@/assets/ebn-spot/ohio_black_alumni_weekend_class_photo_greek_life.webp.asset.json";
import urbanScholar from "@/assets/ebn-urban-scholar-teaylis-jackson.jpg.asset.json";
import foodDrive from "@/assets/ebn-people-feeding-people.jpg";

const CREAM = "#faf6ec";
const INK = "#0f2a22";
// Background slideshow: only photos at least ~1400px wide so they stay sharp full-screen.
const SLIDES = [hubB, members1, mixer, childsAward, cleanup, greekLife, dadsAward, block5, mixer2, cleanup2];

type Spot = { img: { url: string }; name: string; role: string; quote: string; story: { h: string; t: string }[] };
const SPOTLIGHTS: Spot[] = [
  { img: spLyman, name: "Dr. Lyman Montgomery", role: "Affiliate President · Advocate and speaker",
    quote: "This network is more than an alumni group. It's a movement.",
    story: [
      { h: "Why EBN Akron/Canton?", t: "As a proud Ohio University alumnus, my journey has always been about advocacy, empowerment and impact. I joined EBN Akron/Canton to give back, uplift and continue the fight for equity and opportunity. My passion for civil rights started at OHIO: leading protests, speaking out against injustice and helping bring BET to campus. I was inspired by Dr. Francine \"Mama\" Childs, who taught us not just to witness history, but to make it." },
      { h: "Cherished OU memory", t: "Seeing Kateri, 35 years ago, on the line for Zeta Phi Beta Sorority, Inc. She took my breath away then, and now she's my wife and life partner." },
      { h: "Why join?", t: "Beyond graduation, my mission has expanded globally, speaking to over 35,000 people about education and empowerment. If you're looking to make an impact, build a legacy and stay connected to a powerful community, this is where you belong. Join us. Let's make history together." },
    ] },
  { img: spEbony, name: "Dr. Eboni Pringle", role: "Vice President, EBN Akron/Canton",
    quote: "Ebony Bobcats are successful, kind, generous, and fun!",
    story: [
      { h: "Why EBN Akron/Canton?", t: "The opportunity to connect with fellow Bobcats and support future Ebony Bobcats interested in attending OU." },
      { h: "Cherished OU memory", t: "One of my most unforgettable moments was being recognized as a John Newton Templeton Senior Leader of the Year. During my time at OU, I served as president of multiple organizations, and receiving this honor was truly meaningful." },
      { h: "Why join?", t: "It's an honor to work alongside fellow alumni to support future Ebony Bobcats. In these uncertain times, the fellowship and collective efforts of our EBN family have been incredibly rewarding." },
    ] },
  { img: spTracy, name: "Tracy Carter", role: "Founding President",
    quote: "If you loved your OU journey, consider joining an EBN Affiliate!",
    story: [
      { h: "What inspired you?", t: "I attended the 2019 BAR breakfast and was inspired by former OU President Dr. McDavis' call for alumni to support the EBN mission. After returning home, I connected with fellow alumni Myra Snipes, Dr. Greg Hill and Dr. Eboni Pringle, and in February 2020, the Akron/Canton Affiliate was officially launched." },
      { h: "Cherished OU memory", t: "Meeting my roommate, Dr. Tyjaun Lee. We quickly became sisters and bonded with another roommate pair, Nia Posey and Dr. Eboni Pringle. To this day, we travel together twice a year, including Seattle, where we saw Lauryn Hill on her 25th Anniversary Tour." },
      { h: "Why join?", t: "Together, we support future students, stay connected with alumni and engage in university initiatives that impact Black faculty, staff and students." },
    ] },
  { img: spKateri, name: "Kateri Hargrove-Montgomery", role: "Corresponding Secretary · Class of 1992",
    quote: "2025 Woman of the Year Award recipient, honored with the Initiative Award.",
    story: [
      { h: "About Kateri", t: "A proud 1992 graduate of Ohio University's College of Arts & Sciences, where she studied Sociology and Criminology." },
      { h: "Exciting news", t: "Kateri was selected as a 2025 Woman of the Year Award recipient and honored with the Initiative Award at the Women's History Project Annual Luncheon. The award recognizes her unwavering dedication, hard work and the positive impact she continues to make in our community." },
    ] },
  { img: spMyra, name: "Myra Snipes", role: "Founding Member · Former Vice President",
    quote: "Reconnect with fellow OU Bobcats and share your wisdom, knowledge, and expertise.",
    story: [
      { h: "Why EBN Akron/Canton?", t: "In 2019, Tracy Carter invited me to attend meetings about starting an Akron/Canton affiliate chapter. Being part of those inaugural discussions led to the birth of our chapter, and I was honored to be elected Vice President by my peers." },
      { h: "Cherished OU memory", t: "Studying hard Sunday through Thursday, then enjoying Fridays with my peers, whether it was a party at the Lindley Center, an event at Baker Center or grabbing a meal uptown. Sundays were special too: church with friends and dinner at Ponderosa with my Delta sorority sisters." },
      { h: "Why join?", t: "Our Leadership Team is amazing and welcomes ideas to inspire others. Join EBN Akron/Canton today!" },
    ] },
  { img: spLori, name: "Lori Roberts Alamin", role: "Member, EBN Akron/Canton",
    quote: "A minimal commitment with maximum rewards.",
    story: [
      { h: "Why EBN Akron/Canton?", t: "Lori joined at the invitation of her longtime friend and sorority sister, Tracy Carter. What started as a simple \"yes\" turned into a fulfilling journey of reconnecting with fellow Bobcats, giving back and making a real impact." },
      { h: "Cherished OU memory", t: "Being part of the Health Careers Opportunity Program (HCOP), which let her arrive six weeks early, explore health administration and build lifelong friendships. It made Ohio University her home for six amazing years." },
      { h: "Why join?", t: "Membership is about giving and receiving. It's a chance to uplift future Bobcats, create lasting connections and continue the legacy of excellence." },
    ] },
  { img: spJosh, name: "Joshua Cosper", role: "Member, EBN Akron/Canton",
    quote: "If service is important to you, this is the organization for you!",
    story: [
      { h: "Why EBN Akron/Canton?", t: "I wanted to get involved with an alumni association, and Tracy Carter reached out to me about joining. Once I joined Akron/Canton and met the members, it was great to be surrounded by like-minded people who share the same love for our alma mater." },
      { h: "Cherished OU memory", t: "It's not just one memory, it's the people. I met my wife at OU, gained lifelong brothers through my fraternity and built friendships that will last forever." },
      { h: "Why join?", t: "EBN is an amazing way to stay connected with fellow alumni, support current students and give back to the Akron/Canton community." },
    ] },
  { img: spPrimes, name: "Marlon Primes", role: "Akron Bobcat · Attorney and community leader",
    quote: "It's so important for students to take advantage of the opportunities to learn outside of the classroom that are available at Ohio University.",
    story: [
      { h: "From Akron to Athens", t: "Marlon came to Ohio University from Akron in the early 1980s to study broadcast news, with a minor in political science. He worked at East Green Radio, ACRN and WOUB, where he hosted African American focused programming on Sunday nights and reported in the newsroom." },
      { h: "A career in law", t: "An externship at the Athens County Prosecutor's Office sparked his interest in law. After Georgetown Law, he served more than 30 years as an Assistant U.S. Attorney in the Northern District of Ohio, then joined Brennan Manna Diamond in Cleveland as a partner leading its Business and Tort Litigation Group." },
      { h: "Breaking barriers", t: "He was the first Black attorney and the first government attorney to serve as President of the Cleveland Metropolitan Bar Association, served as national Vice President of the National Bar Association, and in 2020 received the first ever Craig Tame Award for Excellence in Community Outreach for teaching students about their constitutional rights and responsibilities." },
      { h: "Read more", t: "Featured by Ohio University News, February 2023." },
    ] },
];

function Spotlight() {
  const [open, setOpen] = useState<number | null>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = (d: number) => setActive((a) => (a + d + SPOTLIGHTS.length) % SPOTLIGHTS.length);
  useEffect(() => {
    if (paused || open !== null) return;
    const t = setInterval(() => setActive((a) => (a + 1) % SPOTLIGHTS.length), 5000);
    return () => clearInterval(t);
  }, [paused, open]);
  return (
    <section id="member-spotlight" className="mx-auto max-w-6xl scroll-mt-20 px-6 pt-28">
      <motion.div {...fade} className="grid items-center gap-10 md:grid-cols-2">
        <img src={spSeries.url} alt="Bobcat Spotlight series: Ebony Bobcats, Linked by Legacy, Driven by Purpose" className="w-full rounded-3xl shadow-2xl" />
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GREEN }}>Bobcat Spotlight</p>
          <h2 className="mt-3 text-4xl font-extrabold md:text-5xl">Linked by Legacy, Driven by Purpose</h2>
          <p className="mt-4 text-lg text-stone-600">The Bobcat Spotlight series celebrates the journeys of our Akron/Canton members and the impact Ohio University has had on their lives. Tap a member to read their story.</p>
        </div>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}
        className="relative mt-12 overflow-hidden rounded-[2rem] p-6 shadow-2xl md:p-10" style={{ background: `linear-gradient(135deg, ${GREEN}, #0b2a1f)` }}
        onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-30 blur-3xl" style={{ backgroundColor: GOLD }} />
        <div className="relative grid items-center gap-8 md:grid-cols-[1.1fr_1fr]">
          <div className="relative aspect-square overflow-hidden rounded-3xl ring-4" style={{ ["--tw-ring-color" as string]: GOLD }}>
            <AnimatePresence mode="wait">
              <motion.img key={active} src={SPOTLIGHTS[active].img.url} alt={`Bobcat Spotlight: ${SPOTLIGHTS[active].name}`}
                initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.5 }}
                className="absolute inset-0 h-full w-full cursor-zoom-in bg-black object-contain" onClick={() => setOpen(active)} />
            </AnimatePresence>
            <button type="button" aria-label="Previous member" onClick={() => go(-1)} className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white backdrop-blur hover:bg-black/70"><ChevronLeft className="h-6 w-6" /></button>
            <button type="button" aria-label="Next member" onClick={() => go(1)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white backdrop-blur hover:bg-black/70"><ChevronRight className="h-6 w-6" /></button>
          </div>
          <div className="text-white">
            <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GOLD }}>Featured Bobcat · {active + 1} of {SPOTLIGHTS.length}</p>
            <AnimatePresence mode="wait">
              <motion.h3 key={active} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.4 }}
                className="mt-3 text-4xl font-extrabold md:text-5xl">{SPOTLIGHTS[active].name}</motion.h3>
            </AnimatePresence>
            <p className="mt-2 text-sm font-semibold" style={{ color: GOLD }}>{SPOTLIGHTS[active].role}</p>
            <p className="mt-4 text-xl italic text-white/90">&ldquo;{SPOTLIGHTS[active].quote}&rdquo;</p>
            <Button size="lg" onClick={() => setOpen(active)} className="mt-6 h-12 rounded-full px-7 font-bold" style={{ backgroundColor: GOLD, color: "#1a1a1a" }}>Read their story</Button>
            <div className="mt-8 flex flex-wrap gap-3">
              {SPOTLIGHTS.map((s, i) => (
                <motion.button key={s.name} type="button" aria-label={`Show ${s.name}`} onClick={() => setActive(i)} whileHover={{ scale: 1.12, rotate: -3 }} whileTap={{ scale: 0.95 }}
                  className="h-14 w-14 overflow-hidden rounded-full ring-2 transition md:h-16 md:w-16"
                  style={{ ["--tw-ring-color" as string]: i === active ? GOLD : "rgba(255,255,255,0.3)", opacity: i === active ? 1 : 0.65 }}>
                  <img src={s.img.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                </motion.button>
              ))}
            </div>
            <div className="mt-5 flex gap-2">
              {SPOTLIGHTS.map((s, i) => (
                <button key={s.name} type="button" aria-label={`Go to ${s.name}`} onClick={() => setActive(i)} className="h-2 rounded-full transition-all" style={{ width: i === active ? 28 : 8, backgroundColor: i === active ? GOLD : "rgba(255,255,255,0.35)" }} />
              ))}
            </div>
          </div>
        </div>
      </motion.div>
      {open !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" onClick={() => setOpen(null)}>
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} onClick={(e) => e.stopPropagation()}
            className="relative grid max-h-[90vh] w-full max-w-5xl gap-6 overflow-y-auto rounded-3xl bg-white p-5 md:grid-cols-2 md:p-8">
            <button type="button" aria-label="Close" onClick={() => setOpen(null)} className="absolute right-3 top-3 rounded-full bg-stone-100 px-3 py-1 text-sm font-bold text-stone-700">Close ✕</button>
            <img src={SPOTLIGHTS[open].img.url} alt={SPOTLIGHTS[open].name} className="w-full rounded-2xl object-contain" />
            <div className="text-left text-stone-800">
              <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GREEN }}>Bobcat Spotlight</p>
              <h3 className="mt-2 text-3xl font-extrabold">{SPOTLIGHTS[open].name}</h3>
              <p className="mt-1 text-sm font-semibold text-stone-500">{SPOTLIGHTS[open].role}</p>
              {SPOTLIGHTS[open].story.map((b) => (
                <div key={b.h} className="mt-5"><h4 className="font-bold" style={{ color: GREEN }}>{b.h}</h4><p className="mt-1 leading-relaxed text-stone-700">{b.t}</p></div>
              ))}
              <a href={EBN_LINKS.dues} target="_blank" rel="noreferrer" className="mt-6 inline-block rounded-full px-6 py-3 font-bold" style={{ backgroundColor: GOLD, color: "#1a1a1a" }}>Join EBN Akron/Canton</a>
            </div>
          </motion.div>
        </div>
      )}
      <div className="mt-14 rounded-3xl border-2 p-8 text-center md:p-12" style={{ borderColor: GOLD, backgroundColor: "#FBF7EE" }}>
        <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GREEN }}>Share your story</p>
        <h3 className="mt-3 text-3xl font-extrabold">Want to be in the Spotlight?</h3>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-stone-600">A new job, a promotion, an award, a graduation or a milestone in your community. Send us your photos and news, or nominate a fellow Bobcat. Our approvers review every request before it is shared.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Button asChild size="lg" className="h-14 rounded-full px-8 text-base" style={{ backgroundColor: GREEN, color: "#fff" }}>
            <a href="/ebn/my-hub"><Sparkles className="mr-2 h-5 w-5" />Members: send photos and news</a>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-14 rounded-full px-8 text-base">
            <a href="mailto:ebnakroncanton@gmail.com?subject=Bobcat%20Spotlight%20request&body=Name%3A%0AOU%20class%20year%3A%0AAchievement%20to%20highlight%3A%0A(Attach%20your%20photos)"><MessageSquare className="mr-2 h-5 w-5" />Email your request</a>
          </Button>
        </div>
      </div>
    </section>
  );
}
const STRIP = [hubA, hubC, mixer, october, dc1, cleanup, mixer2, mixer3, oct2, cleanup2, dads3, dadsAward];
const MEETING_AT = new Date("2026-11-11T19:00:00-05:00").getTime();

const MOSAIC = [
  { img: hubB, cap: "The Bobcat family, together", span: "md:col-span-2 md:row-span-2" },
  { img: mixer, cap: "Mixers and networking", span: "" },
  { img: dadsAward, cap: "Dads of Distinction", span: "" },
  { img: cleanup, cap: "Serving our community", span: "md:row-span-2" },
  { img: october, cap: "Homecoming energy", span: "" },
  { img: hubA, cap: "Old friends, new memories", span: "" },
  { img: mixer2, cap: "Every generation welcome", span: "md:col-span-2" },
  { img: dc1, cap: "Bobcats on the road", span: "md:col-span-2" },
  { img: hubC, cap: "Reunited and smiling", span: "" },
  { img: oct2, cap: "Green and white pride", span: "" },
  { img: cleanup2, cap: "Hands on for Akron", span: "" },
  { img: members1, cap: "Akron-Canton Bobcats", span: "md:col-span-2 md:row-span-2" },
  { img: childsAward, cap: "Dr. Francine Childs Legacy Award, National EBN Conference", span: "md:col-span-2" },
  { img: ouAkron, cap: "OU vs. Akron", span: "md:row-span-2" },
  { img: tracyAward, cap: "Tracy Carter, Distinguished Service Award", span: "" },
  { img: block5, cap: "Welcome Week Bobcat Block Party", span: "md:col-span-2" },
  { img: ouBobcat, cap: "Go Bobcats!", span: "md:row-span-2" },
  { img: greekLife, cap: "Black Alumni Weekend, Greek Life", span: "md:col-span-2" },
  { img: members2, cap: "Members with Rufus", span: "" },
  { img: block6, cap: "Block Party fun", span: "" },
];
const TBAR_AT = new Date("2028-08-01T00:00:00-04:00").getTime();

function CountUp({ to, suffix = "" }: { to: number; suffix?: string }) {
  const [v, setV] = useState(0);
  const [go, setGo] = useState(false);
  useEffect(() => {
    if (!go) return;
    let raf = 0; const t0 = performance.now();
    const tick = (t: number) => { const p = Math.min(1, (t - t0) / 1600); setV(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [go, to]);
  return <motion.span onViewportEnter={() => setGo(true)} viewport={{ once: true }}>{v.toLocaleString()}{suffix}</motion.span>;
}

function StatsBand() {
  const days = Math.max(0, Math.ceil((TBAR_AT - Date.now()) / 864e5));
  const stats = [
    { n: 12, s: "", l: "Meetings a year" },
    { n: days, s: "", l: "Days until T-BAR 2028" },
    { n: 10, s: "%", l: "Sweet Pea give back" },
    { n: 1, s: "", l: "Bobcat family" },
  ];
  return (
    <section className="py-20" style={{ backgroundColor: DARK }}>
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-10 px-6 text-center md:grid-cols-4">
        {stats.map((x, i) => (
          <motion.div key={x.l} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12 }}>
            <div className="text-5xl font-extrabold tabular-nums md:text-6xl" style={{ color: GOLD }}><CountUp to={x.n} suffix={x.s} /></div>
            <div className="mt-2 text-xs font-bold uppercase tracking-[0.25em] text-white/80">{x.l}</div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function WelcomeVideo() {
  const [playing, setPlaying] = useState(false);
  const id = "6w32U2nSgv4";
  return (
    <div className="relative mx-auto mt-12 w-full max-w-4xl">
      <motion.div aria-hidden className="absolute -inset-3 rounded-[2.5rem] blur-2xl opacity-40"
        style={{ background: `conic-gradient(from 0deg, ${GREEN}, ${GOLD}, ${GREEN}, ${GOLD}, ${GREEN})` }}
        animate={{ rotate: 360 }} transition={{ duration: 18, repeat: Infinity, ease: "linear" }} />
      <motion.div initial={{ opacity: 0, y: 40, scale: 0.96 }} whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true }} transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative rounded-[2rem] p-[3px]"
        style={{ background: `linear-gradient(135deg, ${GOLD}, ${GREEN} 50%, ${GOLD})` }}>
        <div className="relative aspect-video w-full overflow-hidden rounded-[calc(2rem-3px)] bg-black">
          {playing ? (
            <iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
              title="Welcome to the Akron-Canton Bobcat Hub"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen />
          ) : (
            <button onClick={() => setPlaying(true)} aria-label="Play welcome video" className="group absolute inset-0 h-full w-full">
              <img src={greekLife.url} alt="" loading="lazy"
                className="h-full w-full object-cover object-[center_35%] transition-transform duration-[1500ms] group-hover:scale-105" />
              <span className="absolute inset-0" style={{ background: `linear-gradient(to top, ${DARK}f2 0%, ${DARK}99 45%, ${DARK}26 100%)` }} />
              <span className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/35 px-4 py-2 backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: GOLD }} />
                <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-white md:text-xs">Akron-Canton Bobcat Hub</span>
              </span>
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                <span className="absolute inset-0 animate-ping rounded-full opacity-40" style={{ backgroundColor: GOLD }} />
                  <span className="relative flex h-12 w-12 items-center justify-center rounded-full shadow-2xl transition-transform group-hover:scale-110 md:h-24 md:w-24" style={{ backgroundColor: GOLD }}>
                    <svg viewBox="0 0 24 24" className="ml-1 h-5 w-5 md:h-10 md:w-10" fill={DARK}><path d="M8 5v14l11-7z" /></svg>
                </span>
              </span>
              <span className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-3 text-left text-white md:bottom-6 md:left-6 md:right-6 md:gap-4">
                <span>
                  <span className="hidden text-xs font-bold uppercase tracking-[0.3em] md:block" style={{ color: GOLD }}>Watch the welcome</span>
                  <span className="mt-1 block text-lg font-extrabold md:text-3xl">Dr. Lyman Montgomery</span>
                  <span className="mt-1 block text-sm text-white/75">A quick tour of the Bobcat Hub</span>
                </span>
                <span className="hidden rounded-full border border-white/30 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-white transition group-hover:bg-white/10 md:inline-block">Play</span>
              </span>
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}

function PhotoMosaic() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className="mx-auto max-w-6xl px-6 pt-28">
      <motion.div {...fade} className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GREEN }}>Our people</p>
        <h2 className="mt-3 text-4xl font-extrabold md:text-5xl">Once a Bobcat, always family</h2>
        <p className="mt-3 text-stone-600">From the class of '75 to the class of '25. Tap any photo.</p>
      </motion.div>
      <motion.div {...fade} className="mx-auto mt-12 max-w-4xl">
        <video src={ouVideo.url} controls playsInline preload="metadata" poster={members1.url}
          className="w-full rounded-3xl shadow-2xl ring-1 ring-black/5" />
      </motion.div>
      <div className="mt-12 grid grid-flow-dense auto-rows-[160px] grid-cols-2 gap-3 md:auto-rows-[200px] md:grid-cols-4">
        {MOSAIC.map((m, i) => (
          <motion.button key={m.img.url} type="button" onClick={() => setOpen(i)}
            initial={{ opacity: 0, scale: 0.92 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.07, duration: 0.5 }}
            className={`group relative overflow-hidden rounded-3xl shadow-md ${m.span}`}>
            <img src={m.img.url} alt={m.cap} loading="lazy" className="h-full w-full object-cover object-[center_25%] transition duration-700 group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-transparent opacity-80 transition group-hover:opacity-100" />
            <span className="absolute bottom-3 left-4 right-4 translate-y-2 text-left text-sm font-bold text-white opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100 md:text-base">{m.cap}</span>
            <span className="absolute inset-0 rounded-3xl ring-0 ring-inset transition group-hover:ring-4" style={{ ["--tw-ring-color" as string]: GOLD }} />
          </motion.button>
        ))}
      </div>
      {open !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" onClick={() => setOpen(null)}>
          <motion.figure initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-5xl text-center">
            <img src={MOSAIC[open].img.url} alt={MOSAIC[open].cap} className="max-h-[80vh] w-auto rounded-2xl" />
            <figcaption className="mt-4 text-lg font-bold text-white">{MOSAIC[open].cap}</figcaption>
          </motion.figure>
        </div>
      )}
    </section>
  );
}

const fade = {
  initial: { opacity: 0, y: 32 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.7, ease: "easeOut" as const },
};

function useCountdown(target: number) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const d = Math.max(0, target - now);
  return { days: Math.floor(d / 864e5), hours: Math.floor(d / 36e5) % 24, mins: Math.floor(d / 6e4) % 60, secs: Math.floor(d / 1e3) % 60, live: d === 0 };
}

const GREEN = "#00694e";
const DARK = "#04231b";
const GOLD = "#f0c14b";
const CARD = "#062e23";

const ZOOM = "https://us06web.zoom.us/j/5590911918?pwd=0rafTI5b2OvJGRjHi1z3lzZePsGGnh.1";
const BOBCAT_NETWORK = "https://bobcatnetwork.ohio.edu/groups/189/feed";
const DUES = "https://app.joinit.com/o/ebony-bobcat-network-1/";
const HUB = "https://akroncantonbobcats.com";
const SCHOLARSHIP = "https://www.ebonybobcatnetwork.org/scholarship";

const MEETING = {
  label: "Wednesday, November 11, 2026",
  start: "20261111T190000",
  end: "20261111T200000",
};

const CAL_URL =
  "https://calendar.google.com/calendar/render?action=TEMPLATE" +
  `&text=${encodeURIComponent("Akron/Canton EBN Monthly Meeting")}` +
  `&dates=${MEETING.start}/${MEETING.end}&ctz=America/New_York` +
  `&details=${encodeURIComponent(`Every 2nd Wednesday, 7 to 8 PM Eastern.\nJoin Zoom: ${ZOOM}\nMeeting ID: 559 0911 918`)}` +
  `&location=${encodeURIComponent(ZOOM)}` +
  `&recur=${encodeURIComponent("RRULE:FREQ=MONTHLY;BYDAY=2WE")}`;

// Apple and Outlook calendars open a downloaded .ics file.
const ICS_URL =
  "data:text/calendar;charset=utf-8," +
  encodeURIComponent(
    ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Akron Canton EBN//EN", "BEGIN:VEVENT",
      "UID:ebn-monthly-meeting@akroncantonbobcats.com",
      `DTSTART;TZID=America/New_York:${MEETING.start}`, `DTEND;TZID=America/New_York:${MEETING.end}`,
      "RRULE:FREQ=MONTHLY;BYDAY=2WE", "SUMMARY:Akron/Canton EBN Monthly Meeting",
      `LOCATION:${ZOOM}`, `DESCRIPTION:Join Zoom: ${ZOOM}\\nMeeting ID: 559 0911 918`,
      "END:VEVENT", "END:VCALENDAR"].join("\r\n"),
  );

const PERKS = [
  { icon: MessageSquare, title: "Meeting & SMS Alerts", body: "1-tap Zoom link before every 2nd Wednesday meeting." },
  { icon: Users, title: "Akron-Canton Directory", body: "Connect with local Black alumni across careers and decades." },
  { icon: Sparkles, title: "Member Spotlight", body: "Feature your business or promotion to the network." },
];

type AgendaItem = {
  time: string;
  title: string;
  body: string;
  photo: { url: string } | null;
  links?: boolean;
  url?: string;
  urlLabel?: string;
  quote?: { text: string; who: string };
};

const AGENDA: AgendaItem[] = [
  { time: "7:00", title: "Call to Order and Welcome", body: "A warm welcome to local Akron/Canton members and out of state Bobcats.", photo: null },
  { time: "7:05", title: "President's Report", body: "Updates from the Ohio University Alumni Association and the Presidents Circle.", photo: october },
  { time: "7:11", title: "Membership Standing and Dues", body: "Renew your dues on Joinit and join our official Bobcat Network group live on the call.", photo: null, links: true },
  {
    time: "7:18",
    title: "Our New Website: The Bobcat Hub",
    body: "akroncantonbobcats.com is live. Agendas, events, photo galleries, T-BAR updates, bylaws and meeting notes all live in one place. Bookmark it, sign up for text reminders, and tell another Bobcat.",
    photo: members2,
    url: HUB,
    urlLabel: "Visit akroncantonbobcats.com",
  },
  { time: "7:23", title: "Holiday Food Insecurity Drive", body: "Goals for food collected, meals funded, and families served in Akron and Canton. Our Thanksgiving service event, People Feeding People, is Wednesday, November 18 at 3:30 PM at the Akron Urban League.", photo: { url: foodDrive } },
  { time: "7:34", title: "T-BAR August 2028 Progress", body: "Where we stand on T-BAR, plus the next committee meeting on December 1 at 7 PM. Want to serve? Check the box below.", photo: mixer },
  { time: "7:45", title: "Text Reminder Roll Call", body: "Share your cell number below so you never miss a meeting or event.", photo: null },
  { time: "7:49", title: "New Fundraiser: Jewelry by Sweet Pea", body: "A family-owned shop with the officially licensed Ohio University jewelry collection (sterling silver and gold, from about $84) offers to give 10% of every member purchase back to our affiliate. No cost, no inventory, and it does not affect class rings. Members vote on whether to explore it.", photo: null },
  {
    time: "7:53",
    title: "Urban Scholars and Student Support",
    body: "Te'aylis Jackson of Englewood, Ohio, is the inaugural Ebony Bobcat Network Urban Scholar, the first student supported by the endowment our members built with the Office for Multicultural Student Access and Retention (OMSAR). Year end scholarship goals and mentoring spots for current students.",
    photo: urbanScholar,
    quote: {
      text: "[Winning this scholarship] means everything to me. I was so worried about going to college and not being able to afford it. Then this scholarship came, and I get to do what I want. I get to make a difference by being the first person awarded the scholarship.",
      who: "Te'aylis Jackson, inaugural EBN Urban Scholar",
    },
    url: SCHOLARSHIP,
    urlLabel: "See the Urban Scholarship Endowment",
  },
  { time: "7:56", title: "Open Floor and Adjournment", body: "Member shout outs, celebrations, and we close at 8:00 PM sharp.", photo: null },
];

const schema = z.object({
  first_name: z.string().trim().min(1, "First name is required").max(80),
  last_name: z.string().trim().min(1, "Last name is required").max(80),
  email: z.string().trim().email("Enter a valid email").max(255),
  cell_phone: z.string().trim().max(30).regex(/^[0-9+()\-.\s]*$/, "Use numbers only").optional(),
  city: z.string().trim().max(100).optional(),
  grad_year: z.string().trim().max(10).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export default function EBNPortal() {
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      const show = shouldShowFrontDoor({
        visited: hasEbnVisited(),
        joined: (() => { try { return localStorage.getItem("ebn-joined") === "1"; } catch { return true; } })(),
        signedIn: !!data.session,
        hash: location.hash,
        search: location.search,
        userAgent: navigator.userAgent,
      });
      markEbnVisited();
      if (show) navigate("/ebn/join", { replace: true });
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [form, setForm] = useState({ first_name: "", last_name: "", email: "", cell_phone: "", city: "", grad_year: "", notes: "" });
  const [sms, setSms] = useState(true);
  const [outOfState, setOutOfState] = useState(false);
  const [tbar, setTbar] = useState(false);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const { joined, markJoined } = useEbnJoined();

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) return toast.error(parsed.error.issues[0].message);
    const phone = parsed.data.cell_phone || "";
    if (sms && phone.replace(/\D/g, "").length < 10) return toast.error("Add your cell number to get text reminders");
    setSaving(true);
    const { error } = await supabase.from("ebn_member_contacts").insert({
      first_name: parsed.data.first_name,
      last_name: parsed.data.last_name,
      email: parsed.data.email.toLowerCase(),
      cell_phone: phone || null,
      sms_opt_in: sms && !!phone,
      city: parsed.data.city || null,
      grad_year: parsed.data.grad_year || null,
      notes: parsed.data.notes || null,
      location_segment: outOfState ? "out_of_state" : "local",
      t_bar_committee: tbar,
    });
    setSaving(false);
    if (error) return toast.error("Could not save. Please try again.");
    setDone(true);
    markJoined();
    toast.success("You're on the list. Go Bobcats!");
  };

  const [slide, setSlide] = useState(0);
  useEffect(() => { const t = setInterval(() => setSlide((i) => (i + 1) % SLIDES.length), 5000); return () => clearInterval(t); }, []);
  const cd = useCountdown(MEETING_AT);
  const inputCls = "mt-1 h-12 rounded-xl border-stone-300 bg-white text-stone-900";

  return (
    <div className="min-h-screen w-full overflow-x-hidden" style={{ backgroundColor: CREAM, color: INK }}>
      <style>{`@keyframes ebnMarquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}`}</style>
      <EBNSeo page="home" />

      <EBNNav />

      {/* Welcome video first */}
      <section className="mx-auto max-w-5xl px-6 pb-16 pt-12 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GREEN }}>A welcome from Dr. Lyman Montgomery</p>
        <h2 className="mt-3 text-4xl font-extrabold md:text-5xl">Welcome to the Bobcat Hub</h2>
        <WelcomeVideo />
      </section>

      {/* Hero slideshow */}
      <header className="relative flex min-h-[88vh] items-center justify-center overflow-hidden text-center text-white">
        {SLIDES.map((img, i) => (
          <motion.img key={img.url} src={img.url} alt="" aria-hidden
            className="absolute inset-0 h-full w-full object-cover object-[center_20%]"
            animate={{ opacity: i === slide ? 1 : 0, scale: i === slide ? 1.08 : 1 }}
            transition={{ opacity: { duration: 1.2 }, scale: { duration: 6, ease: "linear" } }} />
        ))}
        <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${DARK}99 0%, ${DARK}cc 60%, ${DARK} 100%)` }} />
        <div className="relative mx-auto max-w-4xl px-6 py-24">
          <motion.div className="relative mx-auto w-fit" initial={{ opacity: 0, scale: 0.6, rotate: -8 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ type: "spring", duration: 1.2 }}>
            <div className="absolute inset-0 -z-0 scale-150 rounded-full blur-3xl" style={{ background: `radial-gradient(circle, ${GOLD}66 0%, transparent 65%)` }} />
            <motion.img src={ebnLogoHd} alt="Ebony Bobcat Network" className="relative h-32 w-auto object-contain md:h-40"
              style={{ filter: "drop-shadow(0 12px 28px rgba(0,0,0,.55))" }}
              animate={{ y: [0, -8, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              whileHover={{ scale: 1.06, rotate: -2 }} />
          </motion.div>
          <motion.p className="mt-6 text-xs font-bold uppercase tracking-[0.35em]" style={{ color: GOLD }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>Akron Canton EBN Affiliate</motion.p>
          <h1 className="mt-4 text-5xl font-extrabold leading-tight md:text-7xl" style={{ textShadow: "0 4px 24px rgba(0,0,0,.5)" }}>
            {"Akron-Canton Bobcat Hub".split(" ").map((w, i) => (
              <motion.span key={w} className="mr-3 inline-block" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + i * 0.15, duration: 0.6 }}>{w}</motion.span>
            ))}
          </h1>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }}>
            <div className="mx-auto mt-10 grid max-w-md grid-cols-4 gap-3">
              {(cd.live ? [] : [["Days", cd.days], ["Hours", cd.hours], ["Min", cd.mins], ["Sec", cd.secs]] as const).map(([l, v]) => (
                <div key={l} className="rounded-2xl border border-white/20 bg-white/10 py-3 backdrop-blur">
                  <div className="text-3xl font-extrabold tabular-nums" style={{ color: GOLD }}>{String(v).padStart(2, "0")}</div>
                  <div className="text-[10px] uppercase tracking-widest text-white/80">{l}</div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-white/90">Next meeting: <b>{MEETING.label}</b>, 7 to 8 PM Eastern</p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Button asChild size="lg" className="h-14 rounded-full px-8 text-base shadow-xl transition hover:-translate-y-1" style={{ backgroundColor: GOLD, color: DARK }}>
                <a href={ZOOM} target="_blank" rel="noopener noreferrer"><Video className="mr-2 h-5 w-5" />Join on Zoom</a>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-14 rounded-full border-white/60 bg-white/10 px-8 text-base text-white backdrop-blur transition hover:-translate-y-1 hover:bg-white/20 hover:text-white">
                <a href={CAL_URL} target="_blank" rel="noopener noreferrer"><CalendarPlus className="mr-2 h-5 w-5" />Add to my calendar</a>
              </Button>
            </div>
            <p className="mt-4 text-xs text-white/70">
              Meeting ID 559 0911 918
              {!joined && (<> · Already a member? <a href="/ebn/login" className="font-bold underline">Sign in</a></>)}
            </p>
          </motion.div>
        </div>
      </header>

      {/* Quick facts bar */}
      <div className="py-5 text-center text-sm font-bold uppercase tracking-[0.25em]" style={{ backgroundColor: GOLD, color: DARK }}>
        Every 2nd Wednesday · 7 PM Eastern · On Zoom · All Bobcats Welcome
      </div>

      {/* T-BAR 2028 survey CTA */}
      <section aria-label="Take the T-BAR 2028 survey" className="border-y-4" style={{ borderColor: GOLD, backgroundColor: DARK }}>
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-6 px-6 py-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GOLD }}>T-BAR 2028 · Your voice</p>
            <h2 className="mt-2 text-2xl font-extrabold text-white md:text-3xl">Take the T-BAR 2028 survey</h2>
            <p className="mt-1 text-sm text-emerald-100">11 quick questions on tickets, lodging and the weekend plan. About 2 minutes.</p>
          </div>
          <Button asChild size="lg" className="h-14 shrink-0 rounded-full px-8 text-base shadow-xl transition hover:-translate-y-1" style={{ backgroundColor: GOLD, color: DARK }}>
            <Link to="/ebn/tbar/survey"><ClipboardList className="mr-2 h-5 w-5" />Start the survey</Link>
          </Button>
        </div>
      </section>

      <main className="mx-auto max-w-5xl space-y-32 px-6 py-28">

        {/* ACT NOW promise */}
        <section>
          <motion.div {...fade} className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GREEN }}>Our promise</p>
            <h2 className="mt-3 text-4xl font-extrabold md:text-6xl tracking-tight">
              <span style={{ color: GREEN }}>ACT</span> <span style={{ color: GOLD }}>NOW</span>
            </h2>
            <p className="mx-auto mt-4 max-w-3xl text-2xl font-extrabold italic md:text-3xl" style={{ color: GREEN }}>Honoring OUr Legacy, Fighting for OUr Future</p>
            <blockquote className="mx-auto mt-8 max-w-3xl rounded-3xl bg-white p-8 text-left shadow-lg ring-1 ring-black/5" style={{ borderLeft: `6px solid ${GOLD}` }}>
              <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GREEN }}>My promise to all Bobcat members</p>
              <p className="mt-3 text-lg leading-relaxed">I promise to lead the Akron-Canton Ebony Bobcat Affiliate into a new season of courageous alum engagement by rebuilding trust, reconnecting our members, expanding our outreach, and advocating for the legacy of Black students and alums at Ohio University. Through alignment, activism, agitation, and achievement, we will honor OUr legacy, fight for OUr future, and build an affiliate where every Ebony Bobcat knows their voice matters.</p>
              <p className="mt-4 font-bold">Dr. Lyman Montgomery</p>
            </blockquote>
            <p className="mx-auto mt-8 max-w-2xl opacity-80">Every letter is an objective we work toward together.</p>
          </motion.div>
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[
              { l: "A", w: "Akron", goal: "Center the Akron alum base and regional leadership presence", how: ["Monthly meetings every 2nd Wednesday", "A regional leadership presence"] },
              { l: "C", w: "Canton", goal: "Center the Canton alum base and build a stronger two-city affiliate identity", how: ["Host at least one event in Canton, Ohio", "Shared events across both cities"] },
              { l: "T", w: "Transformation", goal: "Rebuild trust, restore confidence, and move from maintenance to movement", how: ["Listening sessions", "Clear, regular communication", "From reaction to strategy"] },
              { l: "N", w: "Networking", goal: "Reconnect alums across generations, careers, and communities", how: ["Alumni Mixer, December 2026", "Winter Membership Drive, 2027", "Stronger member pathways"] },
              { l: "O", w: "Outreach", goal: "Expand visibility, community service, student support, and member engagement", how: ["Food insecurity campaign, fall 2026", "Student support and Urban Scholars", "Community Cleanup, spring 2027"] },
              { l: "W", w: "Winning Together", goal: "Produce measurable results that no one person could create alone", how: ["Dads of Distinction", "Committees with clear roles", "Report progress, celebrate wins"] },
            ].map((p, i) => (
              <motion.div key={p.l} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.5 }} whileHover={{ y: -6 }}
                className="group relative overflow-hidden rounded-3xl bg-white p-7 shadow-lg ring-1 ring-black/5">
                <span className="pointer-events-none absolute -right-3 -top-6 text-[8rem] font-black leading-none opacity-10 transition-opacity group-hover:opacity-25" style={{ color: i % 2 ? GOLD : GREEN }}>{p.l}</span>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl text-2xl font-black" style={{ background: i % 2 ? GOLD : GREEN, color: i % 2 ? INK : CREAM }}>{p.l}</div>
                <h3 className="mt-4 text-2xl font-extrabold">{p.w}</h3>
                <p className="mt-1 text-xs font-bold uppercase tracking-widest" style={{ color: GREEN }}>Objective</p>
                <p className="mt-1 font-semibold">{p.goal}</p>
                <p className="mt-4 text-xs font-bold uppercase tracking-widest opacity-60">How we're doing it</p>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {p.how.map((h) => (<li key={h} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: GREEN }} />{h}</li>))}
                </ul>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Action cards */}
        <section>
          <motion.div {...fade} className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GREEN }}>Get involved</p>
            <h2 className="mt-3 text-4xl font-extrabold md:text-5xl">Three ways to show up</h2>
          </motion.div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              { icon: CreditCard, title: "Pay or renew dues", body: "Keep your standing active and fund scholarships.", href: DUES, cta: "Pay dues on Joinit" },
              { icon: Users, title: "Join our Bobcat Network group", body: "Our own Akron-Canton page on Ohio University's network.", href: BOBCAT_NETWORK, cta: "Join the group" },
              { icon: MessageSquare, title: "Get text reminders", body: "Never miss a meeting or event again.", href: "#stay-connected", cta: "Sign me up" },
            ].map((c, i) => (
              <motion.a key={c.title} href={c.href} target={c.href.startsWith("#") ? undefined : "_blank"} rel="noopener noreferrer"
                {...fade} transition={{ ...fade.transition, delay: i * 0.12 }} whileHover={{ y: -8 }}
                className="group rounded-3xl bg-white p-8 shadow-sm ring-1 ring-black/5 transition-shadow hover:shadow-2xl">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl transition group-hover:rotate-6" style={{ backgroundColor: GREEN }}>
                  <c.icon className="h-7 w-7" style={{ color: GOLD }} />
                </div>
                <h3 className="mt-6 text-xl font-bold">{c.title}</h3>
                <p className="mt-2 text-stone-600">{c.body}</p>
                <span className="mt-6 inline-block font-bold" style={{ color: GREEN }}>{c.cta} <span className="inline-block transition group-hover:translate-x-1">→</span></span>
              </motion.a>
            ))}
          </div>
        </section>
        {/* Urban Scholarship Endowment */}
        <motion.section {...fade} className="overflow-hidden rounded-[2rem] p-8 shadow-xl md:p-14" style={{ backgroundColor: GREEN }}>
          <div className="grid items-center gap-10 md:grid-cols-[1.3fr_1fr]">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GOLD }}>
                <GraduationCap className="h-4 w-4" /> Legacy in action
              </div>
              <h2 className="mt-3 text-3xl font-extrabold leading-tight text-white md:text-4xl">
                The Ebony Bobcat Network Urban Scholarship Endowment
              </h2>
              <p className="mt-4 leading-relaxed text-emerald-50">
                Created to support and honor the Urban Scholars Program, the legacy initiative of Dr. Roderick McDavis.
                Formed in 2010 and endowed in perpetuity on April 18, 2019, during OHIO's first Giving Day, when EBN
                passed its $300,000 goal. As of November 11, 2026, the endowment stands at <b className="text-white">$819,651.68</b>.
              </p>
              <div className="mt-5 max-w-md">
                <div className="flex justify-between text-xs font-bold uppercase tracking-widest">
                  <span className="text-emerald-50">About 82% raised</span>
                  <span style={{ color: GOLD }}>Goal $1,000,000</span>
                </div>
                <div className="mt-2 h-3 overflow-hidden rounded-full" style={{ backgroundColor: `${DARK}aa` }} role="progressbar" aria-valuenow={82} aria-valuemin={0} aria-valuemax={100} aria-label="Endowment progress toward $1,000,000">
                  <div className="h-full rounded-full" style={{ width: "82%", backgroundColor: GOLD }} />
                </div>
                <p className="mt-2 text-sm text-emerald-100">$180,348.32 to go.</p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3 text-sm font-bold">
                {["2010 Fund formed", "2019 Endowed at $300,000", "2020 First Urban Scholar", "2026 $819,651.68"].map((t) => (
                  <span key={t} className="rounded-full px-4 py-2" style={{ backgroundColor: `${DARK}cc`, color: GOLD }}>{t}</span>
                ))}
              </div>
              <div className="mt-8 flex flex-wrap gap-4">
                <a href={SCHOLARSHIP} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full px-6 py-3 font-bold transition hover:-translate-y-0.5"
                  style={{ backgroundColor: GOLD, color: DARK }}>
                  Give to the endowment <span aria-hidden>→</span>
                </a>
                <a href="/ebn/scholarship"
                  className="inline-flex items-center gap-2 rounded-full border border-emerald-300 px-6 py-3 font-semibold text-emerald-50 transition hover:bg-emerald-900">
                  Read the full story
                </a>
              </div>
            </div>
            <div className="rounded-3xl p-7 text-center" style={{ backgroundColor: `${DARK}dd` }}>
              <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>The OHIO Match</p>
              <p className="mt-3 text-5xl font-extrabold" style={{ color: GOLD }}>50¢</p>
              <p className="mt-2 text-sm text-emerald-100">added by OHIO for every dollar you give to the endowment</p>
              <div className="mt-5 space-y-2 text-sm text-emerald-100">
                <div className="flex justify-between rounded-xl px-4 py-2" style={{ backgroundColor: `${CARD}` }}>
                  <span>You pledge</span><b className="text-white">$5,000</b>
                </div>
                <div className="flex justify-between rounded-xl px-4 py-2" style={{ backgroundColor: `${CARD}` }}>
                  <span>OHIO Match</span><b className="text-white">$2,500</b>
                </div>
                <div className="flex justify-between rounded-xl px-4 py-2 font-bold" style={{ backgroundColor: GOLD, color: DARK }}>
                  <span>Total to OHIO</span><span>$7,500</span>
                </div>
              </div>
            </div>
          </div>
        </motion.section>
      </main>

      <StatsBand />
      <Spotlight />
      <PhotoMosaic />

      <main className="mx-auto max-w-5xl space-y-32 px-6 py-28">
        {/* Agenda timeline */}
        <section>
          <motion.div {...fade} className="text-center">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GREEN }}>
              <Sparkles className="h-4 w-4" /> ACT NOW
            </div>
            <h2 className="mt-3 text-4xl font-extrabold md:text-5xl">60 minutes of momentum</h2>
            <p className="mt-3 text-stone-600">Transformation, Networking, Outreach, and Winning Together</p>
          </motion.div>
          <ol className="relative mt-16 space-y-10 border-l-2 pl-8 md:pl-12" style={{ borderColor: `${GREEN}33` }}>
            {AGENDA.map((a) => (
              <motion.li key={a.time} {...fade} className="relative">
                <motion.span className="absolute -left-[41px] top-6 h-4 w-4 rounded-full ring-4 md:-left-[57px]"
                  style={{ backgroundColor: GOLD, boxShadow: `0 0 0 4px ${CREAM}` }}
                  initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ type: "spring", delay: 0.2 }} />
                <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5 transition hover:shadow-xl md:flex">
                  {a.photo && <img src={a.photo.url} alt={a.title} loading="lazy" className="h-52 w-full object-cover md:h-auto md:w-64" />}
                  <div className="flex-1 p-7">
                    <span className="rounded-full px-3 py-1 text-xs font-bold" style={{ backgroundColor: GREEN, color: GOLD }}>{a.time} PM</span>
                    <h3 className="mt-3 text-xl font-bold">{a.title}</h3>
                    <p className="mt-2 leading-relaxed text-stone-600">{a.body}</p>
                    {a.quote && (
                      <blockquote className="mt-4 rounded-2xl border-l-4 bg-stone-50 p-5" style={{ borderColor: GOLD }}>
                        <p className="text-lg italic leading-relaxed" style={{ color: GREEN }}>&ldquo;{a.quote.text}&rdquo;</p>
                        <footer className="mt-2 text-sm font-bold" style={{ color: INK }}>{a.quote.who}</footer>
                      </blockquote>
                    )}
                    {a.links && (
                      <div className="mt-4 flex flex-wrap gap-4 text-sm">
                        <a className="font-bold underline" style={{ color: GREEN }} href={DUES} target="_blank" rel="noopener noreferrer">Pay dues</a>
                        <a className="font-bold underline" style={{ color: GREEN }} href={BOBCAT_NETWORK} target="_blank" rel="noopener noreferrer">Join Bobcat Network group</a>
                      </div>
                    )}
                    {a.url && (
                      <div className="mt-4 text-sm">
                        <a className="inline-flex items-center gap-2 rounded-full px-4 py-2 font-bold" style={{ backgroundColor: GREEN, color: GOLD }} href={a.url} target="_blank" rel="noopener noreferrer">
                          {a.urlLabel || a.url} <span aria-hidden>→</span>
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </motion.li>
            ))}
          </ol>
        </section>

        {/* Join the Chapter (Joinit embedded) */}
        <motion.section {...fade} id="join-chapter" className="scroll-mt-20 rounded-[2rem] bg-white p-8 shadow-xl ring-1 ring-black/5 md:p-14">
          <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GREEN }}>Join the Chapter</p>
          <h2 className="mt-3 text-4xl font-extrabold">Become a member, right here</h2>
          <p className="mt-3 max-w-2xl text-stone-600">Pay your dues below without leaving this page. Full membership unlocks the Akron-Canton Directory, member benefits and voting rights. If the form does not load, <a className="font-bold underline" style={{ color: GREEN }} href={DUES} target="_blank" rel="noopener noreferrer">open Joinit in a new tab</a>.</p>
          <div className="mt-8 overflow-hidden rounded-2xl ring-1 ring-black/10">
            <iframe
              src={DUES}
              title="Join the Ebony Bobcat Network on Joinit"
              className="h-[900px] w-full bg-white"
              loading="lazy"
              allow="payment"
            />
          </div>
        </motion.section>

        {/* Contact capture */}
        <motion.section {...fade} id="stay-connected" className="scroll-mt-20 rounded-[2rem] bg-white p-8 shadow-xl ring-1 ring-black/5 md:p-14">
          <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GREEN }}>Free Meeting & SMS Updates</p>
          <h2 className="mt-3 text-4xl font-extrabold">Get meeting reminders, free</h2>
          <p className="mt-3 max-w-2xl text-stone-600">Want full chapter membership with the directory, member benefits and voting rights? <a className="font-bold underline" style={{ color: GREEN }} href={DUES} target="_blank" rel="noopener noreferrer">Join the chapter and pay dues on Joinit</a>.</p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {PERKS.map((p) => (
              <div key={p.title} className="rounded-2xl p-5" style={{ backgroundColor: CREAM }}>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full" style={{ backgroundColor: GREEN, color: GOLD }}>
                  <p.icon className="h-5 w-5" />
                </span>
                <p className="mt-3 font-extrabold">{p.title}</p>
                <p className="mt-1 text-sm text-stone-600">{p.body}</p>
              </div>
            ))}
          </div>
          {done ? (
            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring" }}
              className="mt-10 flex flex-col items-center gap-4 rounded-3xl p-10 text-center" style={{ backgroundColor: CREAM }}>
              <motion.div initial={{ rotate: -90, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: "spring", delay: 0.15 }}>
                <CheckCircle2 className="h-20 w-20" style={{ color: GREEN }} />
              </motion.div>
              <p className="text-2xl font-extrabold">You're on the list for Wednesday's meeting!</p>
              <p className="text-stone-600">{MEETING.label}, 7 to 8 PM Eastern on Zoom.</p>
              <div className="flex flex-wrap justify-center gap-3">
                <a href={CAL_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full px-5 py-3 font-bold" style={{ backgroundColor: GREEN, color: GOLD }}>
                  <CalendarPlus className="h-5 w-5" />Google Calendar
                </a>
                <a href={ICS_URL} download="ebn-monthly-meeting.ics" className="inline-flex items-center gap-2 rounded-full border-2 px-5 py-3 font-bold" style={{ borderColor: GREEN, color: GREEN }}>
                  <CalendarPlus className="h-5 w-5" />Apple or Outlook
                </a>
              </div>
              <p className="max-w-md text-sm text-stone-600"><b>Your directory profile:</b> Lyman or Kateri will email you an Alumni Portal invite so you can list yourself in the Akron-Canton Directory.</p>
              <p className="text-stone-600">While you're here, <a className="font-bold underline" style={{ color: GREEN }} href={DUES} target="_blank" rel="noopener noreferrer">renew your dues</a> and <a className="font-bold underline" style={{ color: GREEN }} href={BOBCAT_NETWORK} target="_blank" rel="noopener noreferrer">join our Bobcat Network group</a>.</p>
            </motion.div>
          ) : (
            <form onSubmit={submit} className="mt-10 grid gap-5 md:grid-cols-2">
              {([
                ["first_name", "First name *", "text"], ["last_name", "Last name *", "text"],
                ["email", "Email *", "email"], ["cell_phone", "Cell phone", "tel"],
                ["city", "City", "text"], ["grad_year", "OHIO grad year", "text"],
              ] as const).map(([k, label, type]) => (
                <div key={k}>
                  <Label htmlFor={k}>{label}</Label>
                  <Input id={k} type={type} value={form[k]} onChange={set(k)} maxLength={k === "email" ? 255 : 100} className={inputCls} />
                </div>
              ))}
              <div className="space-y-3 md:col-span-2">
                <label className="flex items-start gap-3 rounded-2xl p-4" style={{ backgroundColor: CREAM }}>
                  <Checkbox checked={sms} onCheckedChange={(v) => setSms(v === true)} className="mt-0.5" />
                  <span className="text-sm"><b>Yes, text me reminders</b> about upcoming EBN meetings and events. Message and data rates may apply. Reply STOP anytime.</span>
                </label>
                <label className="flex items-center gap-3 text-sm">
                  <Checkbox checked={outOfState} onCheckedChange={(v) => setOutOfState(v === true)} />
                  I live outside the Akron/Canton area
                </label>
                <label className="flex items-center gap-3 text-sm">
                  <Checkbox checked={tbar} onCheckedChange={(v) => setTbar(v === true)} />
                  I want to serve on the T-BAR 2028 committee (next meeting December 1 at 7 PM)
                </label>
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="notes">Anything you want us to know or add to the agenda?</Label>
                <Textarea id="notes" value={form.notes} onChange={set("notes")} maxLength={1000} className="mt-1 rounded-xl border-stone-300 bg-white text-stone-900" />
              </div>
              <Button type="submit" disabled={saving} size="lg" className="h-14 rounded-full text-base transition hover:-translate-y-1 md:col-span-2" style={{ backgroundColor: GREEN, color: GOLD }}>
                {saving ? "Saving..." : "Sign me up for reminders"}
              </Button>
            </form>
          )}
        </motion.section>
      </main>

      <div style={{ backgroundColor: DARK }} className="text-emerald-50">
        <EBNFooter />
      </div>
    </div>
  );
}

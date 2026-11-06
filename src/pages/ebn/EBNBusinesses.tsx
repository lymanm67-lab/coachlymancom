import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Globe, MapPin, Phone, PlusCircle, Search, Store } from "lucide-react";
import EBNShell from "@/components/ebn/EBNShell";
import { EBN_THEME } from "@/lib/ebnLinks";
import lymanPhoto from "@/assets/ebn-biz/lyman_coach.jpg.asset.json";
import primesPhoto from "@/assets/ebn-biz/marlon_primes_2026.jpg.asset.json";
import kathiPhoto from "@/assets/ebn-biz/kathi_primes_2026.jpg.asset.json";
import russNealPhoto from "@/assets/ebn-biz/russ_neal.webp.asset.json";
import tracyCarterPhoto from "@/assets/ebn-biz/tracy_carter.jpg.asset.json";
import devonCollinsPhoto from "@/assets/ebn-biz/devon_collins.jpg.asset.json";

const { GOLD, DARK, CARD } = EBN_THEME;

type Biz = {
  name: string;
  owner: string;
  classYear?: string;
  category: string;
  city: string;
  local: boolean; // Akron-Canton area
  description: string;
  fullBio?: string; // optional longer biography, shown behind "Read full bio"
  website?: string;
  phone?: string;
  photo?: string;
  photoPosition?: string; // vertical framing for the round avatar, e.g. "center 62%"
};

// Approved listings. New businesses come in through My Hub and are added after approval.
const BUSINESSES: Biz[] = [
  {
    name: "Clearview Golf Club",
    owner: "Renee Powell",
    category: "Golf & Recreation",
    city: "East Canton, OH",
    local: true,
    description: "Renee Powell runs historic Clearview Golf Club with her brother Larry. She attended Ohio University and became the second African-American woman to compete on the LPGA Tour.",
    website: "https://clearviewgolfclub.com",
    phone: "330-488-0404",
  },
  {
    name: "Vanilla Sanders & Lavonne Consulting",
    owner: "Ebony Porter, M.Ed",
    classYear: "2012",
    category: "Baking & Consulting",
    city: "Akron, OH",
    local: true,
    description: "Ebony Porter, president of the Ebony Bobcat Network Akron/Canton, is founder of Vanilla Sanders baking and principal consultant at Lavonne Consulting.",
  },
  {
    name: "Trailhead Community Health Foundation of Greater Akron",
    owner: "Tracy Carter, President",
    category: "Healthcare & Community Leadership",
    city: "Akron, OH",
    local: true,
    description: "Healthcare executive and public policy leader advancing regional health and wellness through philanthropic investment and grantmaking. Tracy is co-founder and inaugural president of the Ohio University Ebony Bobcat Network Akron/Canton Affiliate and helped 60,000 Akron-Canton residents obtain Medicaid coverage.",
    fullBio: "Tracy Carter is a distinguished healthcare executive and public policy leader whose career has focused on expanding access to care, advancing community health, and forging strategic partnerships that improve outcomes. She currently serves as President of the Trailhead Community Health Foundation of Greater Akron. The Foundation will advance regional health and wellness through philanthropic investment and grantmaking, and serve as the public monitor for the Health Assurance Transformation Company, helping to ensure compliance with its state purchase agreement.\n\nCarter began her healthcare career in 1989 as an INROADS college intern at Summa Akron City Hospital. Following the completion of her undergraduate business degree and graduate training in health services administration, she returned to the organization as an administrative fellow and subsequently advanced into leadership positions spanning corporate projects, external affairs, government relations, and health policy.\n\nIn 2015, Carter joined The MetroHealth System, where she helped align public policy strategy with organizational priorities to advance health coverage, access, and strategic growth. She returned to Summa in 2019 to lead the organization’s government affairs and health policy portfolio.\n\nAmong her most notable accomplishments, she co-chaired a regional collaboration that helped 60,000 Akron-Canton residents obtain Medicaid coverage and partnered with Ohio health systems and clinical leaders to advance state policy requiring insurance coverage for dense breast screening, supporting earlier detection and treatment for patients across the state.\n\nCarter has also demonstrated a longstanding commitment to higher education and civic leadership, including service as co-founder and inaugural president of The Ohio University Ebony Bobcat Network Akron/Canton Affiliate.\n\nAppointed twice by Governor Mike DeWine, she serves as a trustee of Stark State College and currently holds the role of second vice chair.\n\nHer community leadership includes service as a former trustee of the Akron Community Foundation, where she also served as president of The Women’s Endowment Fund Advisory Board. She is a co-founder and current chair of the Black Giving Collective Affiliate Fund.\n\nShe has also served as chair of The Well Community Development Corporation board of trustees and co-chair of the Greater Akron Chamber Government Affairs Committee.\n\nHer public service includes appointments to the Akron Civil Service Commission and the Summit County Nonpartisan Fair District Commission, and she was named co-chair of the Gun Violence Response Fund Advisory Committee.\n\nTracy is a member of The Akron Alumnae Chapter of Delta Sigma Theta Sorority, Incorporated, and a graduate of the Leadership Akron and Leadership Cleveland programs.\n\nCarter’s leadership has been recognized through numerous professional and civic honors, including designation as one of Modern Healthcare’s Top 25 Minority Executives and recognition from the Akron Community Foundation, the Ohio University Ebony Bobcat Network, and Crain’s Cleveland Business.\n\nAmong her many professional and civic accomplishments, Carter considers her role as mother to Jaylen and Brianna Johnson to be her most meaningful.",
    photo: tracyCarterPhoto.url,
  },
  {
    name: "Coach Lyman",
    owner: "Dr. Lyman Montgomery",
    category: "Coaching & Consulting",
    city: "Akron, OH",
    local: true,
    description: "Business coaching, leadership training and keynote speaking for entrepreneurs and teams. Recipient of the national Ebony Bobcat Network Dr. Francine Childs Legacy Award and the 2026 Dad of Distinction Award.",
    fullBio: "Dr. Lyman Montgomery is the founder of Coach Lyman, a coaching and consulting practice that helps entrepreneurs, founders and teams gain clarity and grow. His work spans one-on-one business coaching, leadership training and keynote speaking, built around his own frameworks for turning a clear vision into steady, profitable action.\n\nHis coaching centers on helping business owners decide what matters, remove what does not, and lead their teams with confidence. That work reaches owners through coaching programs, workshops, live events and online tools built to keep progress moving between sessions.\n\nLyman's community leadership runs alongside his coaching practice. He is a recipient of the national Ebony Bobcat Network Dr. Francine Childs Legacy Award, recognizing lasting service to the Ebony Bobcat Network and its mission. He was also honored with the 2026 Dad of Distinction Award, the recognition at the heart of the Akron-Canton affiliate's signature annual event.\n\nHe is the webmaster for the Akron-Canton Bobcat Hub and a regular voice on leadership, business growth and fatherhood.",
    website: "https://www.coachlyman.com",
    photo: lymanPhoto.url,
  },
  {
    name: "Graffitti Print Shop",
    owner: "Russ Neal",
    category: "Promotional Products & Printing",
    city: "Akron, OH",
    local: true,
    description:
      "Promotional products, advertising specialties and business gifts: branded apparel, drinkware, awards, bags, tech items and writing instruments for businesses, schools and events.",
    website: "https://www.graffittiprintshop.com/",
    phone: "(330) 535-5532",
    photo: russNealPhoto.url,
    photoPosition: "center 62%",
  },
  {
    name: "Brennan Manna Diamond",
    owner: "Marlon Primes, Partner",
    category: "Legal Services",
    city: "Cleveland, OH",
    local: false,
    description: "Complex civil litigation. Marlon leads the firm's Business and Tort Litigation Group after more than 30 years as an Assistant U.S. Attorney.",
    website: "https://www.bmdllc.com/",
    photo: primesPhoto.url,
  },
  {
    name: "Momentuum Tutoring",
    owner: "Kathi Howard-Primes, Founder & CEO",
    category: "Tutoring & Education",
    city: "Cleveland Heights, OH",
    local: false,
    description:
      "K-12 tutoring, academic coaching, ACT and SAT prep, college planning and mentoring. Founded in 2006, Momentuum has served students in school districts across Ohio, including Akron Public Schools. Kathi is also the author of Walking in Ava's Shoes.",
    website: "https://momentuumcle.com/",
    phone: "(216) 403-0120",
    photo: kathiPhoto.url,
  },
  {
    name: "STIMULI Film",
    owner: "Devon Collins",
    category: "Film & Video Production",
    city: "Cleveland, OH",
    local: false,
    description:
      "Producer, director and editor delivering top-tier video and media services to clients nationwide. Devon's work runs from national commercials and documentaries to teaching films, including the award-winning \"TOXIC,\" used in one of every seven hospitals in the United States. Instagram: @the_dev3.",
    fullBio:
      "Devon Collins embarked on his career in Cleveland, OH, serving as a dynamic producer and editor at Cinecraft Productions, Inc. During his tenure, he demonstrated his multifaceted talents by producing, directing and editing national and regional commercial spots as well as promotional content for esteemed Fortune 500 clients such as Progressive Insurance, Sherwin Williams, Ernst & Young, and BP America.\n\nIn a noteworthy collaboration, Devon directed the iconic Quincy Jones' on-camera segment for the Anisfield-Wolf Book Awards in 2001. His contributions extended to producing the Gerald Levert Memorial Concert for the Levert family in 2006.\n\nDiversifying his portfolio, Devon crafted compelling original content, including the documentary \"110 Feet,\" narrated by football Hall of Fame inductee Jim Brown. This impactful project followed the journeys of standout high school football stars from Canton McKinley High School as they aspired to enter the Pro Football Hall of Fame. Devon's directorial prowess also shines in the award-winning film \"TOXIC,\" a critical examination of microaggressions contributing to infant mortality in the African American community. Notably, this film is employed as a teaching tool in one out of every seven hospitals in the United States, addressing the urgent need to combat this issue.\n\nToday, Devon maintains his commitment to delivering top-tier media services to clients nationwide across diverse applications with his company STIMULI Film. His involvement as a board member of the Greater Cleveland Urban Film Festival and past role as an adjunct professor at Cuyahoga Community College underscore his dedication to fostering talent and contributing to the industry. Stay connected with Devon on Instagram @the_dev3 and explore his work at stimulifilm.co.",
    website: "https://stimulifilm.co",
    photo: devonCollinsPhoto.url,
  },
];

export default function EBNBusinesses() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [openBio, setOpenBio] = useState<Record<string, boolean>>({});
  const cats = useMemo(() => ["All", ...Array.from(new Set(BUSINESSES.map((b) => b.category).filter((c) => c !== "Coming soon")))], []);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return BUSINESSES.filter((b) => (cat === "All" || b.category === cat) &&
      (!t || [b.name, b.owner, b.category, b.city, b.description, b.fullBio ?? ""].join(" ").toLowerCase().includes(t)))
      .sort((a, b) => Number(b.local) - Number(a.local));
  }, [q, cat]);

  return (
    <EBNShell title="Bobcat Businesses">
      <div className="mx-auto max-w-5xl">
        <p className="text-center text-xs font-extrabold uppercase tracking-[0.3em]" style={{ color: GOLD }}>Buy Black. Buy Bobcat.</p>
        <h1 className="mt-2 text-center text-4xl font-extrabold">Ebony Bobcat Businesses</h1>
        <p className="mx-auto mt-3 max-w-2xl text-center text-emerald-200">
          Businesses owned by Ebony Bobcats, with Akron-Canton owners first. Support a fellow alum today.
        </p>
        <div className="mt-6 flex justify-center">
          <Link to="/ebn/my-hub" className="inline-flex items-center gap-2 rounded-full px-6 py-3 font-extrabold" style={{ background: GOLD, color: DARK }}>
            <PlusCircle className="h-5 w-5" /> List your business
          </Link>
        </div>

        <div className="mt-8 flex flex-col gap-3 md:flex-row md:items-center">
          <label className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-300" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, owner or service" aria-label="Search businesses"
              className="w-full rounded-full border border-emerald-700 bg-black/30 py-3 pl-11 pr-4 text-emerald-50 outline-none placeholder:text-emerald-400 focus:border-emerald-400" />
          </label>
          <div className="flex flex-wrap gap-2">
            {cats.map((c) => (
              <button key={c} type="button" onClick={() => setCat(c)} className="rounded-full px-4 py-2 text-sm font-bold transition"
                style={c === cat ? { background: GOLD, color: DARK } : { background: "rgba(255,255,255,0.08)", color: "#d1fae5" }}>{c}</button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {list.map((b, i) => (
            <motion.article key={b.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              whileHover={{ y: -4 }} className="flex flex-col rounded-3xl p-6 shadow-xl" style={{ background: CARD }}>
              <div className="flex items-start justify-between gap-3">
                {b.photo
                  ? <img src={b.photo} alt={b.owner} loading="lazy" className="h-20 w-20 shrink-0 rounded-full object-cover ring-4" style={{ objectPosition: b.photoPosition ?? "center top", ["--tw-ring-color" as string]: GOLD }} />
                  : <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full" style={{ background: GOLD, color: DARK }}><Store className="h-8 w-8" /></div>}
                {b.local && <span className="rounded-full px-3 py-1 text-xs font-extrabold" style={{ background: GOLD, color: DARK }}>Akron-Canton</span>}
              </div>
              <h2 className="mt-4 text-2xl font-extrabold">{b.name}</h2>
              <p className="text-sm font-semibold text-emerald-200">{b.owner}{b.classYear ? `, Class of ${b.classYear}` : ""}</p>
              <div className="mt-2 flex flex-wrap gap-3 text-xs text-emerald-300">
                <span className="font-bold uppercase tracking-wider">{b.category}</span>
                <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{b.city}</span>
              </div>
              <p className="mt-3 flex-1 text-emerald-50/90">{b.description}</p>
              {b.fullBio && (
                <>
                  {openBio[b.name] && <p className="mt-2 whitespace-pre-line text-emerald-100/90">{b.fullBio}</p>}
                  <button type="button" onClick={() => setOpenBio((s) => ({ ...s, [b.name]: !s[b.name] }))}
                    className="mt-2 self-start text-sm font-bold underline underline-offset-4" style={{ color: GOLD }}>
                    {openBio[b.name] ? "Show less" : "Read full bio"}
                  </button>
                </>
              )}
              {(b.website || b.phone) && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {b.website && <a href={b.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold" style={{ background: GOLD, color: DARK }}><Globe className="h-4 w-4" /> Website</a>}
                  {b.phone && <a href={`tel:${b.phone.replace(/\D/g, "")}`} className="inline-flex items-center gap-2 rounded-full border border-emerald-500 px-4 py-2 text-sm font-bold text-emerald-50"><Phone className="h-4 w-4" /> Call</a>}
                </div>
              )}
            </motion.article>
          ))}
        </div>
        {list.length === 0 && <p className="mt-10 text-center text-emerald-200">No businesses match that search yet.</p>}

        <div className="mt-12 rounded-3xl border-2 p-8 text-center" style={{ borderColor: GOLD }}>
          <h2 className="text-2xl font-extrabold">Be the next Bobcat business featured</h2>
          <p className="mx-auto mt-2 max-w-xl text-emerald-200">Sign in to My Hub and send your business name, what you offer, city, website and phone. Once approved, it goes live here.</p>
          <Link to="/ebn/my-hub" className="mt-5 inline-flex items-center gap-2 rounded-full px-6 py-3 font-extrabold" style={{ background: GOLD, color: DARK }}>
            <PlusCircle className="h-5 w-5" /> List your business
          </Link>
        </div>
      </div>
    </EBNShell>
  );
}

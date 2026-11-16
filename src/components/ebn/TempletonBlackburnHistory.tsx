import { ExternalLink } from "lucide-react";
import { EBN_THEME } from "@/lib/ebnLinks";

const { DARK, GOLD } = EBN_THEME;

type Article = { name: string; years: string; headline: string; source: string; url: string; points: string[] };

/** The two people T-BAR is named for, with links to Ohio University's full histories. */
export const NAMESAKE_ARTICLES: Article[] = [
  {
    name: "John Newton Templeton",
    years: "About 1807 to 1851 · Class of 1828",
    headline: "Dreamer of the Impossible Dream",
    source: "Ohio University, research by Connie Perdreau",
    url: "https://www.ohio.edu/engagement/history-heritage-programming/john-newton-templeton-anniversary/history-john-newton",
    points: [
      "Born into slavery in South Carolina, he and his family were freed in 1813 and moved to Adams County, Ohio.",
      "He entered Ohio University in 1824 under President Robert G. Wilson, living and working in the president's home while attending classes.",
      "On September 17, 1828, he graduated, becoming Ohio University's first Black graduate and the fourth Black college graduate in the nation.",
      "He spent his life as an educator, teaching Black students in Chillicothe and Pittsburgh, opening an evening school for adults, and speaking out against slavery until his death in 1851.",
    ],
  },
  {
    name: "Martha Jane Hunley Blackburn",
    years: "Died 1992 · Class of 1916",
    headline: "Ohio University's first Black woman graduate",
    source: "Ohio University, Ping Institute Humanities Park",
    url: "https://www.ohio.edu/cas/ping-institute/humanities-park/martha-jane-hunley-blackburn",
    points: [
      "In 1916 she graduated summa cum laude in English with a minor in Home Economics, the first Black woman to earn an Ohio University degree.",
      "She led Home Economics at Wilberforce University, then taught for 25 years at Booker T. Washington High School in West Virginia.",
      "She married Charles Blackburn, son of Ohio University's first Black trustee.",
      "She received the Ohio University Medal of Merit in 1979, and her portrait hangs in Memorial Auditorium.",
    ],
  },
];

const HERITAGE_WALL = "https://www.ohio.edu/alumni/support/african-american-alumni-heritage-wall";

export default function TempletonBlackburnHistory() {
  return (
    <div>
      <div className="grid gap-5 md:grid-cols-2">
        {NAMESAKE_ARTICLES.map((a) => (
          <article key={a.name} className="flex flex-col rounded-2xl border border-emerald-700 p-5 md:p-6" style={{ backgroundColor: `${DARK}cc` }}>
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>{a.years}</p>
            <h3 className="mt-2 text-xl font-extrabold leading-tight">{a.name}</h3>
            <p className="mt-1 text-sm italic text-emerald-200">{a.headline}</p>
            <ul className="mt-4 flex-1 list-disc space-y-2 pl-5 text-sm leading-relaxed text-emerald-100">
              {a.points.map((p) => <li key={p}>{p}</li>)}
            </ul>
            <p className="mt-4 text-xs text-emerald-300">Source: {a.source}</p>
            <a href={a.url} target="_blank" rel="noopener noreferrer"
              className="mt-3 inline-flex w-fit items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition hover:-translate-y-0.5"
              style={{ backgroundColor: GOLD, color: DARK }}>
              Read the full story <ExternalLink className="h-4 w-4" aria-hidden />
            </a>
            <p className="mt-2 hidden break-all text-xs text-emerald-300 print:block">{a.url}</p>
          </article>
        ))}
      </div>
      <p className="mt-4 text-sm text-emerald-100">
        In 1993 Ohio University's Memorial Auditorium was renamed the Templeton-Blackburn Alumni Memorial Auditorium in their honor.
        Read both stories together on the{" "}
        <a href={HERITAGE_WALL} target="_blank" rel="noopener noreferrer" className="font-bold underline" style={{ color: GOLD }}>
          African American Alumni Heritage Wall
        </a>.
      </p>
    </div>
  );
}

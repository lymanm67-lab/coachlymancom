import { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Download, CheckCircle2, ArrowRight, BookOpen, Save } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { downloadFile } from "@/lib/downloadFile";
import FreeGuideDialog from "@/components/books/FreeGuideDialog";

import imgNight from "@/assets/workbook/img_01_night.jpg";
import imgSunrise from "@/assets/workbook/img_02_sunrise.jpg";
import imgCoaching from "@/assets/workbook/img_03_coaching.jpg";
import chartCost from "@/assets/workbook/chart_cost.png";
import chartCompound from "@/assets/workbook/chart_compound.png";
import chartScorecard from "@/assets/workbook/chart_scorecard.png";

const STORAGE_KEY = "iwill_workbook_v1";
const PDF_URL = "/downloads/from-i-cant-to-i-will-workbook.pdf";
const PDF_FILENAME = "from-i-cant-to-i-will-workbook.pdf";
const SITE_URL = "https://www.coachlyman.com";

interface Field {
  id: string;
  label: string;
  rows?: number;
}

interface Section {
  id: string;
  kicker: string;
  title: string;
  intro: string;
  image?: string;
  imageAlt?: string;
  chart?: string;
  chartAlt?: string;
  caption?: string;
  fields: Field[];
}

const sections: Section[] = [
  {
    id: "cost",
    kicker: "Section one",
    title: "The cost of I CAN'T",
    intro:
      "Every stalled goal has a sentence attached to it. Not a strategy problem, a sentence problem. It usually starts with three words: I can't because. The sentence feels like a fact. It is actually a forecast, and forecasts can be wrong.",
    image: imgNight,
    imageAlt: "Entrepreneur working alone at a desk late at night",
    chart: chartCost,
    chartAlt: "Bar chart showing only 18 percent of a work week moves anything forward",
    caption: "Where a typical week actually goes. Only 18 percent moves anything forward.",
    fields: [
      { id: "cost_sentence", label: "The sentence I keep repeating about my goal", rows: 3 },
      { id: "cost_goal", label: "The goal I keep putting off", rows: 2 },
      { id: "cost_reason", label: "The reason I give myself", rows: 3 },
      { id: "cost_price", label: "What it has already cost me", rows: 3 },
    ],
  },
  {
    id: "faces",
    kicker: "Exercise",
    title: "The four faces of I CAN'T",
    intro:
      "The Perfectionist waits for ready. The Waiter waits for timing. The Comparer measures their start against someone else's middle. The Martyr hides behind being needed. Name yours and it loses power.",
    fields: [
      { id: "faces_which", label: "Which face sounds most like me, and why", rows: 3 },
      { id: "faces_trigger", label: "When it usually shows up (time, place, people)", rows: 3 },
      { id: "faces_break", label: "What would break the pattern", rows: 3 },
    ],
  },
  {
    id: "identify",
    kicker: "I WILL framework, letter one",
    title: "Identify the one thing",
    intro:
      "If only one thing on your list could get done in the next 90 days, which one would make the others easier, smaller, or unnecessary?",
    fields: [
      { id: "i1_thing", label: "The one thing", rows: 2 },
      { id: "i1_why", label: "Why this one and not the others", rows: 3 },
      { id: "i1_not", label: "What I am choosing not to do because of it", rows: 3 },
    ],
  },
  {
    id: "write",
    kicker: "I WILL framework, letter two",
    title: "Write it where you will see it",
    intro:
      "Write the goal as a sentence that starts with I WILL, includes a number, and includes a date. Then decide where it will physically live.",
    fields: [
      { id: "w_statement", label: "I WILL ... by ...", rows: 3 },
      { id: "w_where", label: "Where I am posting it (be specific)", rows: 2 },
      { id: "w_outloud", label: "The version I will say out loud every morning", rows: 3 },
    ],
  },
  {
    id: "involve",
    kicker: "I WILL framework, letter three",
    title: "Involve one person",
    intro:
      "Accountability is not a group chat. It is one person with a calendar reminder and permission to ask hard questions.",
    image: imgCoaching,
    imageAlt: "Coach leading a small team conversation around a table",
    fields: [
      { id: "inv_who", label: "Who I am telling", rows: 2 },
      { id: "inv_date", label: "The exact date they will check in", rows: 2 },
      { id: "inv_ask", label: "What I am asking them to ask me", rows: 3 },
    ],
  },
  {
    id: "launch",
    kicker: "I WILL framework, letter four",
    title: "Launch something small",
    intro:
      "Version one is not the product. Version one is proof that you are the kind of person who ships. An idea has a shelf life of about 48 hours.",
    chart: chartCompound,
    chartAlt: "Line chart comparing one small win per day against waiting for the big move",
    caption: "One percent per day is not motivational math. It is ninety days of refusing to stall.",
    fields: [
      { id: "l1_version", label: "The smallest shippable version", rows: 3 },
      { id: "l1_when", label: "The date and time I ship it", rows: 2 },
      { id: "l1_ignore", label: "What I will ignore in order to ship on time", rows: 3 },
    ],
  },
  {
    id: "log",
    kicker: "I WILL framework, letter five",
    title: "Log the win",
    intro:
      "Wins that are not recorded feel like luck. Wins that are recorded feel like evidence. Log them the same day.",
    fields: [
      { id: "l2_where", label: "Where I am logging wins", rows: 2 },
      { id: "l2_today", label: "Today's win, however small", rows: 3 },
      { id: "l2_proves", label: "What it proves about me", rows: 3 },
    ],
  },
  {
    id: "clarify",
    kicker: "Coach track, step one",
    title: "Clarify your message",
    intro:
      "Most coaches do not struggle because they lack skill or passion. They struggle because their message is too broad. When your message is unclear, people can like you and respect you and still not understand how you help them. Confusion makes people pause. Clarity makes them lean in. The right person should read your words and think, that sounds like me.",
    fields: [
      { id: "cl_who_three", label: "Three groups of people I feel called to serve", rows: 3 },
      { id: "cl_who_one", label: "The one group whose pain I understand best", rows: 2 },
      { id: "cl_problems", label: "Three problems they have, named in plain English", rows: 3 },
      { id: "cl_problem_one", label: "The one problem I understand best", rows: 2 },
      { id: "cl_sentence", label: "My clarity sentence: I help ___ who ___ so they can ___", rows: 3 },
    ],
  },
  {
    id: "package",
    kicker: "Coach track, step two",
    title: "Package your value",
    intro:
      "People do not buy information. They buy a result. If your offer feels general or hard to explain, the right person still wonders what exactly they get if they work with you. A strong offer names the problem you solve, the result you help them reach, and why your process can be trusted.",
    fields: [
      { id: "pk_results", label: "Three results my ideal client actually wants", rows: 3 },
      { id: "pk_result_one", label: "The result that feels most urgent and valuable", rows: 2 },
      { id: "pk_trust", label: "Three reasons someone can trust me (background, results, training, faith journey, lessons)", rows: 3 },
      { id: "pk_offer", label: "My offer in one plain sentence, including the result and the timeframe", rows: 3 },
    ],
  },
  {
    id: "trust",
    kicker: "Coach track, step three",
    title: "Turn your story into trust",
    intro:
      "Trust grows when people see your story, feel your heart, and believe you can help. Your story does not have to be dramatic. It has to be honest and connected to the problem your audience is facing. The part you want to hide is often the very part that makes the right person feel understood. People also trust you when they experience your help before they buy.",
    fields: [
      { id: "tr_struggle", label: "One struggle I overcame that connects to their problem", rows: 3 },
      { id: "tr_lesson", label: "The lesson I learned and how it helps someone else move forward", rows: 3 },
      { id: "tr_serve", label: "Three ways I will serve my audience this week (post, video, email, checklist, lesson, conversation, free resource)", rows: 3 },
      { id: "tr_first", label: "The one I am doing first, and when", rows: 2 },
    ],
  },
  {

    id: "obstacles",
    kicker: "Section three",
    title: "If this happens, then I will",
    intro:
      "Decide now what you will do when the week goes sideways. A decision made in advance survives a bad mood.",
    fields: [
      { id: "ob_miss", label: "If I miss two days in a row, then I will", rows: 2 },
      { id: "ob_no", label: "If someone says no, then I will", rows: 2 },
      { id: "ob_unqualified", label: "If I feel unqualified, then I will", rows: 2 },
      { id: "ob_busy", label: "If I get busy, then I will", rows: 2 },
    ],
  },
  {
    id: "contract",
    kicker: "Commitment",
    title: "Accountability contract",
    intro:
      "I am done negotiating with a version of myself that never finishes anything. For the next ninety days I am trading the sentence I can't for the sentence I will, and I am putting my name on it.",
    fields: [
      { id: "ct_statement", label: "My I WILL statement", rows: 3 },
      { id: "ct_start", label: "My start date", rows: 1 },
      { id: "ct_partner", label: "My accountability partner and their check in date", rows: 2 },
      { id: "ct_name", label: "Signed", rows: 1 },
    ],
  },
  {
    id: "scorecard",
    kicker: "Measure",
    title: "The I WILL scorecard",
    intro:
      "Score yourself 1 to 10 today on clarity, courage, consistency, community, and capacity. Do it again on day 90 and compare.",
    chart: chartScorecard,
    chartAlt: "Radar chart comparing a typical starting point with the I WILL profile",
    fields: [
      { id: "sc_today", label: "My five scores today (clarity, courage, consistency, community, capacity)", rows: 2 },
      { id: "sc_weakest", label: "My weakest dimension and the one action that raises it", rows: 3 },
    ],
  },
  {
    id: "reflect",
    kicker: "Day 90",
    title: "Look back, then look up",
    intro: "Come back to this page after ninety days. Read what you wrote on day one before you answer.",
    image: imgSunrise,
    imageAlt: "Person walking down an open road at sunrise",
    fields: [
      { id: "r_finished", label: "What did I actually finish", rows: 3 },
      { id: "r_learned", label: "What did I learn about the excuse I used to believe", rows: 3 },
      { id: "r_next", label: "What is the next I WILL", rows: 3 },
    ],
  },
];

const allFieldIds = sections.flatMap((s) => s.fields.map((f) => f.id));

export default function IWillWorkbook() {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setAnswers(JSON.parse(raw));
    } catch {
      /* ignore corrupt storage */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
  }, [answers, loaded]);

  const completed = useMemo(
    () => allFieldIds.filter((id) => (answers[id] || "").trim().length > 2).length,
    [answers]
  );
  const pct = Math.round((completed / allFieldIds.length) * 100);

  const set = (id: string, value: string) => setAnswers((prev) => ({ ...prev, [id]: value }));

  const exportAnswers = () => {
    const lines: string[] = ["From I CAN'T to I WILL — My Workbook Answers", ""];
    sections.forEach((s) => {
      lines.push(s.title.toUpperCase());
      s.fields.forEach((f) => {
        lines.push(`${f.label}:`);
        lines.push(answers[f.id]?.trim() || "(blank)");
        lines.push("");
      });
      lines.push("");
    });
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "my-i-will-workbook.txt";
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Answers exported", description: "Saved as my-i-will-workbook.txt" });
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>I WILL Digital Workbook | Free 28 Page Companion Guide</title>
        <meta
          name="description"
          content="A free 28 page digital workbook from Dr. Lyman Montgomery. Fill it in online or download the PDF, and trade the sentence I can't for I will in 90 days."
        />
        <link rel="canonical" href={`${SITE_URL}/workbook/i-will`} />
        <meta property="og:title" content="I WILL Digital Workbook" />
        <meta
          property="og:description"
          content="Twenty eight pages of exercises, prompts, and trackers. Fill it in online or download the PDF."
        />
        <meta property="og:type" content="article" />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      <Header />

      <main>
        <section className="relative overflow-hidden bg-dark-section text-dark-section-foreground">
          <img
            src={imgNight}
            alt=""
            aria-hidden="true"
            width={1536}
            height={1024}
            className="absolute inset-0 h-full w-full object-cover opacity-25"
          />
          <div className="relative container mx-auto px-4 py-16 md:py-24">
            <Breadcrumbs items={[{ label: "Books", href: "/books" }, { label: "I WILL Workbook" }]} />
            <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-primary">
              Companion workbook, 28 pages
            </p>
            <h1 className="mt-3 font-heading text-4xl font-bold md:text-6xl">
              From I CAN'T <span className="text-muted-foreground">to</span>{" "}
              <span className="text-primary">I WILL</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base md:text-lg opacity-90">
              This is not a book you read. It is a book you fill in. Work through it right here, your answers
              save automatically in this browser, or download the printable PDF and use a pen.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <FreeGuideDialog title="Get the free 28 page workbook" description="From I CAN'T to I WILL™. Tell us where to reach you and your PDF downloads right away." submitLabel="Send me the workbook" fileUrl={PDF_URL} fileName={PDF_FILENAME} onUnlocked={() => downloadFile(PDF_URL, PDF_FILENAME)}
                trigger={<Button size="lg"><Download className="mr-2 h-4 w-4" /> Download the 28 page PDF</Button>} />
              <Button asChild size="lg" variant="outline">
                <Link to="/preorder-i-will">
                  Pre-order the book <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <div className="sticky top-16 z-30 border-b bg-background/95 backdrop-blur">
          <div className="container mx-auto flex items-center gap-4 px-4 py-3">
            <BookOpen className="h-4 w-4 shrink-0 text-primary" />
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="w-28 shrink-0 text-right text-xs text-muted-foreground">
              {completed} of {allFieldIds.length} done
            </span>
          </div>
        </div>

        <div className="container mx-auto max-w-3xl px-4 py-12">
          {sections.map((section, i) => (
            <section key={section.id} id={section.id} className="mb-16 scroll-mt-32">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">{section.kicker}</p>
              <h2 className="mt-2 font-heading text-2xl font-bold md:text-3xl">
                {i + 1}. {section.title}
              </h2>
              <div className="mt-3 h-1 w-16 bg-primary" />
              <p className="mt-5 text-muted-foreground">{section.intro}</p>

              {section.image && (
                <img
                  src={section.image}
                  alt={section.imageAlt || ""}
                  loading="lazy"
                  width={1536}
                  height={1024}
                  className="mt-6 w-full rounded-xl object-cover"
                />
              )}

              {section.chart && (
                <figure className="mt-6 rounded-xl border bg-card p-4">
                  <img
                    src={section.chart}
                    alt={section.chartAlt || ""}
                    loading="lazy"
                    className="w-full"
                  />
                  {section.caption && (
                    <figcaption className="mt-2 text-center text-xs italic text-muted-foreground">
                      {section.caption}
                    </figcaption>
                  )}
                </figure>
              )}

              <div className="mt-6 space-y-5">
                {section.fields.map((field) => {
                  const filled = (answers[field.id] || "").trim().length > 2;
                  return (
                    <div key={field.id}>
                      <label
                        htmlFor={field.id}
                        className="mb-2 flex items-center gap-2 text-sm font-semibold"
                      >
                        {filled && <CheckCircle2 className="h-4 w-4 text-primary" />}
                        {field.label}
                      </label>
                      <Textarea
                        id={field.id}
                        rows={field.rows || 3}
                        value={answers[field.id] || ""}
                        onChange={(e) => set(field.id, e.target.value)}
                        placeholder="Write the honest answer. Nobody grades this."
                      />
                    </div>
                  );
                })}
              </div>
            </section>
          ))}

          <section className="rounded-2xl bg-dark-section p-8 text-dark-section-foreground">
            <h2 className="font-heading text-2xl font-bold">You wrote it down. Now keep it.</h2>
            <p className="mt-3 opacity-90">
              Export your answers, then send a photo of your accountability contract to the person you named.
              That single message is the difference between a plan and a promise.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button onClick={exportAnswers} size="lg">
                <Save className="mr-2 h-4 w-4" /> Export my answers
              </Button>
              <FreeGuideDialog title="Get the free 28 page workbook" description="From I CAN'T to I WILL™. Tell us where to reach you and your PDF downloads right away." submitLabel="Send me the workbook" fileUrl={PDF_URL} fileName={PDF_FILENAME} onUnlocked={() => downloadFile(PDF_URL, PDF_FILENAME)}
                trigger={<Button size="lg" variant="outline"><Download className="mr-2 h-4 w-4" /> Download the PDF</Button>} />
              <Button asChild size="lg" variant="secondary">
                <Link to="/preorder-i-will">Pre-order the book for $20</Link>
              </Button>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

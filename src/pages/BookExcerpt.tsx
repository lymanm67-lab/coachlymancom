import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { useState } from "react";
import { ChevronLeft, ChevronRight, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const URL = "https://www.coachlyman.com/books/focused-driven-millionaire";

const Page = ({ n, children }: { n: number; children: React.ReactNode }) => (
  <article className="book-page rounded-sm px-7 py-10 md:px-14 md:py-14 min-h-[640px] flex flex-col">
    <p className="text-xs uppercase tracking-[0.3em] text-center ink-soft mb-8">Focused Driven Millionaire</p>
    <div className="flex-1 space-y-5 text-[1.08rem] leading-[1.85]">{children}</div>
    <p className="text-center text-sm ink-soft mt-10">{n}</p>
  </article>
);

const H = ({ children }: { children: React.ReactNode }) => (
  <h3 className="text-2xl font-bold oxblood pt-2">{children}</h3>
);

const pages: React.ReactNode[] = [
  <>
    <p className="text-center text-sm uppercase tracking-[0.25em] gilt">Chapter Seven</p>
    <h2 className="text-center text-4xl md:text-5xl font-bold mb-2">Paper Rich, Cash Ready</h2>
    <p className="text-center italic ink-soft mb-6">By Dr. Lyman Montgomery</p>
    <p className="dropcap">The first time someone called me a millionaire, I almost corrected them.</p>
    <p>It was true on paper. Sources estimate my net worth somewhere between $1.7 million and $2.5 million. Add up the real estate, the business equity, the retirement accounts and the intellectual property, and the number clears seven figures. But on that same day, I had to think twice before writing a large check without moving money around first.</p>
    <p>That is when I learned the difference that changed how I build wealth. There are two kinds of millionaires, and most people only talk about one.</p>
  </>,
  <>
    <H>The Net Worth Millionaire</H>
    <p>A net worth millionaire owns more than they owe, by at least a million dollars. That is a real milestone. It took me years of discipline, delayed gratification and more rejection than I care to count. I am proud of it.</p>
    <p>But net worth is a measurement, not a wallet. It tells you what you would have if you sold everything today, at a fair price, with a willing buyer, and paid every debt. Life rarely gives you all four of those at once.</p>
    <ul className="list-disc pl-6 space-y-2">
      <li><b>Property</b> that appreciates, but cannot pay for groceries this week.</li>
      <li><b>Business equity</b> that grows with every client, but only turns to cash if I sell or take on partners.</li>
      <li><b>Retirement accounts</b> that compound quietly, but carry penalties if I touch them early.</li>
      <li><b>Books, frameworks and programs</b> like the I WILL™ framework that create value one reader at a time.</li>
    </ul>
    <p>None of this is a weakness. It is the foundation. But a foundation is not the whole house.</p>
  </>,
  <>
    <H>The Liquidity Millionaire</H>
    <p>A liquidity millionaire has at least a million dollars they can reach quickly, without selling the farm. Cash, money market funds, brokerage accounts, assets that turn into spendable money in days, not months.</p>
    <p>Liquidity is freedom of motion. It lets you:</p>
    <ol className="list-decimal pl-6 space-y-2">
      <li><b>Say no</b> to the wrong client, the wrong deal and the wrong partner.</li>
      <li><b>Say yes fast</b> when the right opportunity will not wait.</li>
      <li><b>Survive a bad season</b> without panic, debt or a fire sale.</li>
      <li><b>Invest in people</b>, your family, your team, your community, on your timeline.</li>
    </ol>
    <blockquote className="border-l-4 gilt-border gilt-bg px-5 py-4 italic text-xl">
      Net worth tells the world you have built something. Liquidity tells you that you are free.
    </blockquote>
  </>,
  <>
    <H>Why I Am Not Satisfied Yet</H>
    <p>Some people ask, "Isn't being a millionaire enough?" My answer is simple. Enough is not the goal. Focus is.</p>
    <p>For most of my journey, I built for growth. Every dollar went back into the business, the properties and the platforms. Growth builds net worth.</p>
    <p>The next season is about conversion. Turning paper into options. Turning equity into cash flow. Turning a strong balance sheet into a strong bank balance.</p>
    <p className="text-center text-xl font-bold oxblood py-4">My target: become a liquidity multimillionaire within the next five years.</p>
  </>,
  <>
    <H>The Five Year Plan</H>
    {[
      ["Year One", "See the whole picture.", "Map every asset by how fast it can become cash. What you measure, you can move."],
      ["Year Two", "Build cash flow before cash piles.", "Recurring revenue from coaching, software and training is the engine that fills the tank."],
      ["Year Three", "Pay yourself on purpose.", "A fixed percentage of every dollar goes to a liquid account. Not leftovers. First fruits."],
      ["Year Four", "Unlock trapped value.", "Refinance wisely, license intellectual property and bring in strategic partners so equity produces cash."],
      ["Year Five", "Protect and multiply.", "Diversified, liquid investments and a reserve that covers years. Then give and invest from abundance."],
    ].map(([y, t, d]) => (
      <p key={y}><span className="gilt font-bold uppercase tracking-wider text-sm">{y}</span><br /><b>{t}</b> {d}</p>
    ))}
  </>,
  <>
    <H>The Lesson for You</H>
    <p>Whether you have a net worth of fifty thousand dollars or five million, ask yourself two questions:</p>
    <blockquote className="border-l-4 gilt-border gilt-bg px-5 py-4 italic text-xl space-y-1">
      <p>What am I worth on paper?</p>
      <p>What could I actually move this week?</p>
    </blockquote>
    <p>The gap between those answers is your next assignment.</p>
    <p>A focused, driven millionaire does not just accumulate. They convert, they protect and they deploy. I am a net worth multimillionaire today. In five years, I intend to be a liquidity multimillionaire.</p>
    <p className="italic">Stay focused. Stay driven. The second million is not about earning more. It is about keeping more of it within reach.</p>
    <p className="text-xs ink-soft pt-6">Net worth figures are estimates from public sources and are not audited. This excerpt is educational and is not financial advice.</p>
  </>,
];

export default function BookExcerpt() {
  const [i, setI] = useState(0);
  const go = (d: number) => {
    setI((v) => Math.min(pages.length - 1, Math.max(0, v + d)));
    window.scrollTo({ top: 300, behavior: "smooth" });
  };
  const desc = "Read an excerpt from Focused Driven Millionaire by Dr. Lyman Montgomery: the difference between a net worth millionaire and a liquidity millionaire.";

  return (
    <div className="min-h-screen bg-dark-section">
      <Helmet>
        <title>Focused Driven Millionaire Book Excerpt | Coach Lyman</title>
        <meta name="description" content={desc} />
        <link rel="canonical" href={URL} />
        <meta property="og:title" content="Focused Driven Millionaire: Book Excerpt" />
        <meta property="og:description" content={desc} />
        <meta property="og:url" content={URL} />
        <meta property="og:type" content="book" />
      </Helmet>
      <Header />
      <main className="container mx-auto px-4 pt-28 pb-20">
        <section className="book-cover max-w-3xl mx-auto rounded-md p-10 md:p-14 text-center mb-12">
          <p className="uppercase tracking-[0.35em] text-sm gilt mb-4">Forthcoming Book Excerpt</p>
          <h1 className="text-4xl md:text-6xl font-bold mb-4" style={{ fontFamily: "Georgia, serif" }}>Focused Driven Millionaire</h1>
          <p className="text-lg opacity-90">From net worth multimillionaire to liquidity multimillionaire</p>
          <p className="gilt mt-6 italic">Dr. Lyman Montgomery</p>
        </section>

        <div className="max-w-3xl mx-auto">
          <Page n={i + 1}>{pages[i]}</Page>
          <div className="flex items-center justify-between mt-6">
            <Button variant="outline" onClick={() => go(-1)} disabled={i === 0}><ChevronLeft className="w-4 h-4 mr-1" />Previous page</Button>
            <span className="text-sm text-muted-foreground">Page {i + 1} of {pages.length}</span>
            <Button onClick={() => go(1)} disabled={i === pages.length - 1}>Next page<ChevronRight className="w-4 h-4 ml-1" /></Button>
          </div>
          <div className="text-center mt-12">
            <Button asChild size="lg"><Link to="/about"><BookOpen className="w-4 h-4 mr-2" />Read Dr. Lyman's journey to wealth</Link></Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

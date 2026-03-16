import { useState } from "react";
import { InteractiveReflection, EbookProgressBar } from "@/components/InteractiveReflection";
import { Helmet } from "react-helmet-async";
import { motion, AnimatePresence } from "framer-motion";
import { fadeUp, staggerContainer, textReveal, lineGrow } from "@/lib/motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import ScrollReveal from "@/components/ScrollReveal";
import { BookOpen, ChevronRight, ChevronLeft, ArrowRight, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const SITE_URL = "https://coachlyman.com";

interface Chapter {
  number: number;
  title: string;
  subtitle: string;
  storyOpener: string;
  body: string[];
  storyTransformation: string;
  reflection: string[];
  closing: string;
}

const chapters: Chapter[] = [
  {
    number: 1,
    title: "The Certification Trap",
    subtitle: "Why most new coaches never get their first paying client",
    storyOpener: "Rachel had three coaching certifications, two vision boards, and zero clients. She'd spent $14,000 on training over two years. She could explain the GROW model, the Wheel of Life, and motivational interviewing in her sleep. But when someone at a networking event asked, 'So what kind of coaching do you do?' she stumbled through a 90-second ramble that ended with, 'I'm still figuring out my niche.' She drove home in tears. Not because she wasn't good enough — but because she'd spent two years getting ready to be ready.",
    body: [
      "The coaching industry has a dirty secret: certifications don't create clients. Competence doesn't create revenue. And being 'fully prepared' is a finish line that keeps moving. Most new coaches spend 80% of their time consuming and 20% producing — when the ratio should be exactly reversed.",
      "Here's what nobody tells you in coaching school: your first 90 days after certification are the most important — and most dangerous — period of your career. This is when habits form. This is when identity solidifies. And this is when most coaches either launch or languish.",
      "The coaches who build sustainable practices aren't the most credentialed. They're the ones who take imperfect action in the first 90 days. They get visible before they feel ready. They charge before they feel worthy. They serve before they have a perfect system.",
      "This ebook is your 90-day field guide. Not theory. Not inspiration. Action steps — week by week — that will take you from certified coach to practicing coach. Because the world doesn't need more certified coaches. It needs more courageous ones.",
    ],
    storyTransformation: "Rachel attended Dr. Montgomery's 'Coaching for Coaches' intensive and was given one assignment: get a paying client within 14 days using only what she already knew. No new certifications. No new funnels. Just one conversation, one offer, one yes. She landed her first client on day 11 — a $500 package. It wasn't a six-figure launch. It was something better: proof that she was already enough. 'I didn't need another certification,' Rachel said. 'I needed permission to start.'",
    reflection: [
      "How many hours have you spent learning about coaching vs. actually coaching someone?",
      "What would you do differently if you knew you'd never feel 'ready'?",
      "What's the simplest coaching offer you could make this week — not perfect, just real?",
    ],
    closing: "You didn't get certified to collect credentials. You got certified to change lives. The first life you need to change is your own — by choosing to start before you feel ready.",
  },
  {
    number: 2,
    title: "Days 1-30: Identity & Foundation",
    subtitle: "Decide who you are before the market decides for you",
    storyOpener: "Terrence wanted to be a 'holistic life coach.' When pressed on what that meant, he'd say, 'I help people with... everything.' His website said 'life coaching, career coaching, relationship coaching, health coaching, and spiritual mentorship.' He'd been live on social media 47 times in his first month — and hadn't gotten a single inquiry. Not because nobody needed coaching. Because nobody could figure out what he actually did. 'I was so afraid of narrowing down that I became invisible,' Terrence admitted.",
    body: [
      "The first 30 days aren't about marketing. They're about identity. Before you build a website, before you post on social media, before you set your rates — you need to answer three questions with surgical precision: Who do I serve? What problem do I solve? What transformation do I deliver?",
      "Week 1: Define Your Coaching Identity — Write a one-sentence positioning statement: 'I help [specific person] overcome [specific problem] so they can [specific result].' This isn't a tagline — it's a filter. Everything you do for the next 89 days should pass through this statement. If it doesn't serve your person, solve their problem, or deliver their result, it's a distraction.",
      "Week 2: Build Your Minimum Viable Offer — You don't need a website. You need an offer. A coaching package with a clear scope, clear duration, and clear price. Start with a 4-session package at a price that feels slightly uncomfortable — uncomfortable enough that you take it seriously, accessible enough that your first clients say yes.",
      "Week 3: Have 10 Conversations — Not sales calls. Conversations. Reach out to 10 people in your target audience and ask them one question: 'What's the biggest challenge you're facing right now in [your niche]?' Listen. Take notes. These conversations are your market research, your content strategy, and your client pipeline — all in one.",
      "Week 4: Get Your First Client — Armed with your positioning, your offer, and your 10 conversations, make your first real offer to someone who needs what you have. Don't overthink it. Don't build a sales page. Just say: 'Based on our conversation, I think I can help. Here's what I'd suggest.' That's it. That's the whole funnel.",
    ],
    storyTransformation: "Terrence deleted 'holistic life coach' from his bio and replaced it with: 'I help Black men in their 30s rebuild confidence after divorce.' His audience shrank by 90%. His inquiries went up by 400%. He signed three clients in month two. 'I was terrified of being too specific,' Terrence said. 'Turns out, specific is what people actually trust.'",
    reflection: [
      "Can you describe your ideal client in one sentence — without using the word 'anyone'?",
      "If you had to create a coaching package today with only a Google Doc and a Zoom link, what would it include?",
      "Who are 10 people you could have a genuine conversation with this week about the problem you solve?",
    ],
    closing: "Identity before strategy. Clarity before content. Conversations before campaigns. The first 30 days set the foundation — build it with intention, and everything that follows will be easier.",
  },
  {
    number: 3,
    title: "Days 31-60: Visibility & Credibility",
    subtitle: "Be seen, be trusted, be booked",
    storyOpener: "Alicia had her positioning locked. She had a clear offer. She'd even gotten two paying clients in her first month. But she'd done it all through personal connections — and she knew that well would run dry. 'I need to be visible to strangers,' she told her mentor. 'But I'm terrified of putting myself out there. What if I'm not good enough? What if I say the wrong thing? What if nobody cares?'",
    body: [
      "Month two is about transitioning from private practice to public presence. You've proven you can coach — now you need to prove it to people who don't already know you. This isn't about becoming an influencer. It's about becoming findable, trustworthy, and referable.",
      "Week 5-6: Content That Demonstrates Expertise — Stop posting inspirational quotes. Start posting proof of your thinking. Share a framework you use with clients (like the I WILL™ Framework). Walk through a common problem your audience faces and show how you'd approach it. Give away your best thinking — the people who resonate will pay for the application.",
      "Week 7: Collect & Display Social Proof — Ask your existing clients for a written testimonial or a 60-second video. Share it publicly (with permission). If you don't have clients yet, share transformation stories from your own life. You are your first case study — and Dr. Montgomery teaches that your story is your most powerful credential.",
      "Week 8: Build One Referral Relationship — Identify one person in an adjacent field (therapist, financial advisor, pastor, HR director) whose clients could benefit from coaching. Take them to lunch. Explain what you do. Ask how you can serve their audience. One strong referral relationship is worth more than 10,000 followers.",
      "The Visibility Rule: Show up consistently in one place before you try to be everywhere. Pick the platform where your audience already lives — LinkedIn for professionals, Instagram for lifestyle, Facebook Groups for community — and commit to 90 days of consistent presence there before adding another channel.",
    ],
    storyTransformation: "Alicia committed to posting three times a week on LinkedIn for 60 days — no inspirational quotes, only coaching frameworks and client insights. By week six, a corporate HR director reached out: 'I've been watching your content. Can you run a workshop for our leadership team?' That one message led to a $4,500 contract and three individual coaching clients from the same company. 'I didn't go viral,' Alicia said. 'I went valuable.'",
    reflection: [
      "If you could only be visible on one platform for the next 90 days, which would you choose — and why?",
      "What's one coaching framework or insight you could share this week that would demonstrate your expertise?",
      "Who is one person in an adjacent field you could build a referral relationship with?",
    ],
    closing: "Visibility isn't vanity — it's stewardship. If you have a gift that can change someone's life, hiding it isn't humility. It's hoarding. Be seen. Be trusted. Be booked.",
  },
  {
    number: 4,
    title: "Days 61-90: Systems & Scale",
    subtitle: "From side hustle to sustainable practice",
    storyOpener: "DeShawn had eight clients by month three. He should have been celebrating. Instead, he was drowning. Every session was scheduled manually. Follow-ups happened when he remembered. Invoices were sent late — if at all. He'd doubled his income and tripled his stress. 'I built a coaching practice,' DeShawn said, 'but I forgot to build a business.'",
    body: [
      "Month three is where most coaches either level up or burn out. You've proven the concept. You've gotten clients. You've built some visibility. Now you need systems — because a practice without systems is just a series of favors you charge for.",
      "Week 9: Automate Your Scheduling & Payments — Use a scheduling tool (Calendly, Acuity) linked to your payment processor. When a client books, they pay. When they pay, they get a confirmation. When the session is done, they get a follow-up. Zero manual work. This one system will save you 5-10 hours per month.",
      "Week 10: Create Your Coaching Framework — Document the process you use with clients. Give it a name. Make it visual. This isn't just for marketing — it's for you. A named framework gives you confidence, consistency, and a reason to charge premium rates. Dr. Montgomery's I WILL™ Framework didn't happen by accident — it was codified through years of practice and intentional documentation.",
      "Week 11: Build a Simple Intake & Offboarding Process — First impressions and last impressions define your brand. Create a welcome packet for new clients (expectations, session prep, communication norms). Create an exit process (final session, testimonial request, referral ask, alumni community invitation). The offboarding is where your next clients come from.",
      "Week 12: Set Your 12-Month Revenue Goal — You've now had 90 days of data. You know your average client value. You know your conversion rate from conversations to clients. Do the math. Set a revenue target for the next 12 months — and reverse-engineer the number of clients, sessions, and conversations you'll need to hit it.",
    ],
    storyTransformation: "DeShawn spent a weekend building what he called his 'coaching machine' — automated scheduling, a welcome packet, a named framework ('The Rebuild Method'), and a simple offboarding process with a testimonial template. Within 30 days, his client satisfaction scores went up, his admin time dropped by 70%, and he raised his rates by 40% without losing a single client. 'I stopped running a practice and started running a business,' DeShawn said. 'Same gift. Completely different game.'",
    reflection: [
      "What's the one manual process in your coaching practice that's eating the most time?",
      "If you had to name your coaching framework today, what would you call it?",
      "Based on your first 90 days, what's a realistic 12-month revenue goal — and what would have to change to hit it?",
    ],
    closing: "The first 90 days prove you can coach. The next 90 prove you can run a business. Systems aren't the enemy of soul-led coaching — they're the infrastructure that lets your soul-led coaching reach more people.",
  },
  {
    number: 5,
    title: "Beyond 90 Days: The Coach's Rhythmic Lifestyle",
    subtitle: "Building a practice that fuels your life — not drains it",
    storyOpener: "Natasha had it all — on paper. Full roster. Waiting list. Revenue that replaced her corporate salary. But six months into her coaching practice, she was more exhausted than she'd ever been at her old job. She was coaching 25 clients, posting content daily, and answering messages until midnight. 'I left corporate burnout to build coaching burnout,' she told Dr. Montgomery. 'I just changed the letterhead on my misery.'",
    body: [
      "The goal was never to build a coaching practice that consumes you. The goal is what Dr. Montgomery calls the Rhythmic Lifestyle™ — a practice designed around your energy, your values, and your capacity. Not just how much you can produce, but how well you can live while you produce it.",
      "The Four Pillars of the Rhythmic Lifestyle: Revenue Rhythm — Know how much you need to earn monthly and exactly how many clients and sessions that requires. No more, no less. Over-booking is just another form of I CAN'T thinking — the belief that you're not worthy of boundaries.",
      "Energy Rhythm — Not all coaching hours are created equal. Schedule your most intensive sessions during your peak energy hours. Batch your content creation. Protect at least one full day per week where you don't coach, don't create, and don't respond to messages.",
      "Growth Rhythm — Stay in a learning posture. Join a mastermind. Hire your own coach. Read one book per month in your niche. The coaches who last aren't the ones who hustle hardest — they're the ones who never stop growing. Remember the 'L' in I WILL: Learning.",
      "Legacy Rhythm — Think beyond clients. What training, frameworks, or intellectual property can you create that serves people when you're not in the room? A course. A book. A certification program. Dr. Montgomery's entire ecosystem — books, speaking, the Focused Driven Community™ — was built one framework at a time. Your legacy starts with documenting what you already know.",
    ],
    storyTransformation: "Natasha redesigned her practice using the Rhythmic Lifestyle™ framework. She dropped from 25 clients to 12 — and raised her rates so her revenue stayed the same. She stopped posting daily and started publishing twice a week — deeper, more valuable content. She hired a VA for $600/month to handle scheduling and admin. And she started writing her first book. 'I used to measure success by how full my calendar was,' Natasha said. 'Now I measure it by how full my life is.'",
    reflection: [
      "If you could only coach 10 clients at a time, what would you have to charge to sustain your lifestyle?",
      "What's your current energy rhythm — and is your schedule honoring it or fighting it?",
      "What's one piece of your coaching methodology that could become a book, course, or framework?",
    ],
    closing: "You didn't become a coach to trade one cage for another. You became a coach to live freely, serve deeply, and build something that outlasts your calendar. The Rhythmic Lifestyle™ isn't a destination — it's a daily practice. And it starts with one decision: I WILL build a business that serves my life, not the other way around.",
  },
];

const ChapterNav = ({ current, total, onPrev, onNext }: { current: number; total: number; onPrev: () => void; onNext: () => void }) => (
  <div className="flex items-center justify-between py-6 border-t border-border/50">
    <Button variant="ghost" onClick={onPrev} disabled={current === 0} className="gap-2">
      <ChevronLeft className="w-4 h-4" /> Previous
    </Button>
    <span className="text-sm text-muted-foreground font-body">Chapter {current + 1} of {total}</span>
    <Button variant="ghost" onClick={onNext} disabled={current === total - 1} className="gap-2">
      Next <ChevronRight className="w-4 h-4" />
    </Button>
  </div>
);

const ChapterContent = ({ chapter, chapterIndex, totalChapters }: { chapter: Chapter; chapterIndex: number; totalChapters: number }) => (
  <motion.article
    key={chapter.number}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
    transition={{ duration: 0.4 }}
    className="prose prose-lg max-w-none dark:prose-invert"
  >
    <div className="text-center mb-12">
      <p className="text-xs uppercase tracking-[0.25em] text-primary font-body font-bold mb-2">Chapter {chapter.number}</p>
      <h2 className="font-heading text-3xl md:text-4xl font-bold mb-2">{chapter.title}</h2>
      <p className="text-lg text-muted-foreground font-body italic">{chapter.subtitle}</p>
    </div>

    <div className="my-10 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-6 md:p-8">
      <h3 className="font-heading text-lg font-bold text-amber-600 dark:text-amber-400 mb-4 m-0">📖 Real Story</h3>
      <p className="text-foreground/80 font-body leading-relaxed italic">{chapter.storyOpener}</p>
    </div>

    {chapter.body.map((para, i) => (
      <p key={i} className={`text-foreground/90 font-body text-lg leading-relaxed ${i === 0 ? "first-letter:text-5xl first-letter:font-heading first-letter:font-bold first-letter:text-primary first-letter:float-left first-letter:mr-2 first-letter:mt-1" : ""}`}>
        {para}
      </p>
    ))}

    <div className="my-10 rounded-2xl border border-accent/20 bg-accent/5 p-6 md:p-8">
      <h3 className="font-heading text-lg font-bold text-accent mb-4 m-0">✨ The Transformation</h3>
      <p className="text-foreground/80 font-body leading-relaxed italic">{chapter.storyTransformation}</p>
    </div>

    <div className="my-10 rounded-2xl border border-primary/20 bg-primary/5 p-6 md:p-8">
      <h3 className="font-heading text-lg font-bold text-primary mb-4 m-0">🪞 Reflection Questions</h3>
      <ol className="space-y-3 list-decimal list-inside">
        {chapter.reflection.map((q, i) => (
          <li key={i} className="text-foreground/80 font-body leading-relaxed">{q}</li>
        ))}
      </ol>
    </div>

    <div className="my-10 text-center border-t border-border/50 pt-8">
      <p className="text-lg font-body text-foreground/90 italic max-w-2xl mx-auto leading-relaxed">{chapter.closing}</p>
    </div>
  </motion.article>
);

const CoachFirst90DaysEbook = () => {
  const [currentChapter, setCurrentChapter] = useState(0);

  return (
    <div className="min-h-screen">
      <Helmet>
        <title>The Coach's First 90 Days™ | Free Ebook for New Coaches</title>
        <meta name="description" content="A free 5-chapter action guide for new coaches — go from certified to practicing in 90 days. Week-by-week framework by Dr. Lyman Montgomery." />
        <link rel="canonical" href={`${SITE_URL}/ebook/coachs-first-90-days`} />
        <meta property="og:title" content="The Coach's First 90 Days™ — Free Ebook" />
        <meta property="og:description" content="A 5-chapter action guide to launch your coaching practice in 90 days." />
        <meta property="og:url" content={`${SITE_URL}/ebook/coachs-first-90-days`} />
        <meta property="og:type" content="book" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Book",
          name: "The Coach's First 90 Days™",
          author: { "@type": "Person", name: "Dr. Lyman A. Montgomery", url: SITE_URL },
          description: "A 5-chapter week-by-week guide for new coaches to go from certified to practicing in 90 days.",
          url: `${SITE_URL}/ebook/coachs-first-90-days`,
          inLanguage: "en",
          genre: ["Business", "Coaching", "Self-Help"],
          numberOfPages: 5,
          isAccessibleForFree: true,
        })}</script>
      </Helmet>
      <Header />
      <Breadcrumbs items={[{ label: "The Coach's First 90 Days™" }]} />

      <section className="py-16 md:py-24 bg-gradient-to-b from-[hsl(225,35%,8%)] to-background">
        <div className="container mx-auto px-4">
          <motion.div variants={staggerContainer(0.1)} initial="hidden" animate="visible" className="max-w-3xl mx-auto text-center">
            <motion.div variants={lineGrow} className="w-16 h-1 bg-primary mx-auto mb-6 rounded-full" />
            <motion.p variants={fadeUp} className="text-xs uppercase tracking-[0.25em] text-primary font-body font-bold mb-3">
              Free Ebook — 5 Chapters
            </motion.p>
            <motion.h1 variants={textReveal} className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
              The Coach's First <span className="text-accent">90 Days</span>™
            </motion.h1>
            <motion.p variants={fadeUp} className="text-lg text-white/60 font-body leading-relaxed max-w-2xl mx-auto mb-8">
              From certified to practicing. A week-by-week action guide for coaches who are done getting ready and ready to get started. By Dr. Lyman A. Montgomery.
            </motion.p>

            <motion.div variants={fadeUp} className="grid grid-cols-1 sm:grid-cols-5 gap-3 max-w-3xl mx-auto">
              {chapters.map((ch, i) => (
                <button
                  key={ch.number}
                  onClick={() => { setCurrentChapter(i); document.getElementById("ebook-reader")?.scrollIntoView({ behavior: "smooth" }); }}
                  className={`rounded-xl p-3 border text-center transition-all duration-300 ${
                    currentChapter === i ? "border-primary bg-primary/20 text-white" : "border-white/10 bg-white/5 text-white/60 hover:border-primary/40 hover:text-white"
                  }`}
                >
                  <span className="block text-xs font-body font-bold uppercase tracking-wider text-primary">Ch {ch.number}</span>
                  <span className="block text-xs font-heading font-bold mt-1 line-clamp-1">{ch.title.split(":")[0] || ch.title}</span>
                </button>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section id="ebook-reader" className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <AnimatePresence mode="wait">
              <ChapterContent chapter={chapters[currentChapter]} />
            </AnimatePresence>
            <ChapterNav current={currentChapter} total={chapters.length} onPrev={() => setCurrentChapter(c => Math.max(0, c - 1))} onNext={() => setCurrentChapter(c => Math.min(chapters.length - 1, c + 1))} />
          </div>
        </div>
      </section>

      <ScrollReveal>
        <section className="py-16 bg-gradient-to-b from-background to-[hsl(225,35%,8%)]">
          <div className="container mx-auto px-4 text-center">
            <h2 className="font-heading text-2xl md:text-3xl font-bold mb-4">Ready to Build Your Practice?</h2>
            <p className="text-muted-foreground font-body mb-8 max-w-xl mx-auto">
              This ebook is your launchpad. Take the next step with mentorship, training, or a strategy call with Dr. Montgomery.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/coaching-for-coaches">
                <Button size="lg" className="gap-2 font-semibold">Explore Coaching for Coaches <Rocket className="w-4 h-4" /></Button>
              </Link>
              <Link to="/strategy-call">
                <Button size="lg" variant="outline" className="gap-2 font-semibold">Book a Strategy Call <ArrowRight className="w-4 h-4" /></Button>
              </Link>
            </div>
          </div>
        </section>
      </ScrollReveal>

      <Footer />
    </div>
  );
};

export default CoachFirst90DaysEbook;

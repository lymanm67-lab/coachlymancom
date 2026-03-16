import { useState } from "react";
import { InteractiveReflection, EbookProgressBar } from "@/components/InteractiveReflection";
import { Helmet } from "react-helmet-async";
import { motion, AnimatePresence } from "framer-motion";
import { fadeUp, staggerContainer, textReveal, lineGrow } from "@/lib/motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import ScrollReveal from "@/components/ScrollReveal";
import { BookOpen, ChevronRight, ChevronLeft, ArrowRight, Eye } from "lucide-react";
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
    title: "The Mask You Put On Before 9 AM",
    subtitle: "How professional identity becomes personal prison",
    storyOpener: "Every morning at 7:15, Michael sat in his car in the parking garage for exactly four minutes. Not checking email. Not listening to a podcast. Just... breathing. Because the person who walked out of that car and into that building was not the same person who'd kissed his daughter goodbye 30 minutes earlier. Michael was a regional VP at a healthcare company. He was warm, thoughtful, and deeply empathetic at home. At work, he was 'The Closer' — cold, efficient, and emotionally unavailable. He didn't choose the mask. It chose him the day his mentor said, 'Feelings don't close deals, Michael. Leave them in the car.'",
    body: [
      "You probably recognize Michael. Or maybe you are Michael. The mask doesn't always look the same — sometimes it's aggression when you're actually afraid, sometimes it's confidence when you're actually lost, sometimes it's 'I've got this' when you're drowning. But the mechanism is always identical: you suppress who you are to perform who they expect you to be.",
      "Dr. Montgomery's book 'Shattered Masks' explores the origins and consequences of the masks we wear. In the workplace, these masks are particularly destructive — because they're rewarded. The mask of emotional detachment gets promoted. The mask of relentless positivity gets praised. The mask of invulnerability gets respected. And so the mask becomes the uniform you can never take off.",
      "The cost of workplace masking isn't just emotional — it's physical, relational, and financial. Studies show that identity suppression at work leads to higher cortisol levels, increased cardiovascular risk, lower job satisfaction, and — ironically — decreased performance over time. The very mask you wear to succeed is quietly engineering your failure.",
      "This ebook isn't about becoming 'more authentic at work' in some Instagram-caption way. It's about understanding the specific masks you wear, why you wear them, where they came from, and what it would take to lead — really lead — without them.",
    ],
    storyTransformation: "Michael worked with Dr. Montgomery through a coaching engagement focused on the I WILL™ Framework. The breakthrough came during a session on Trust — the 'T' in I CAN'T. Michael realized his mask wasn't about professionalism. It was about the belief that who he really was — warm, empathetic, relational — wasn't valued in business. When he tested that belief by leading a team meeting as himself — asking how people felt, not just what they'd produced — his team's engagement scores went up 23% in one quarter. His CEO noticed. 'What changed?' she asked. 'I stopped leaving myself in the car,' Michael said.",
    reflection: [
      "What mask do you put on before you walk into work — and when did you first start wearing it?",
      "If your colleagues met the 'home' version of you, what would surprise them most?",
      "What's one situation this week where you could lead without the mask — even partially?",
    ],
    closing: "The mask was supposed to protect you. Instead, it imprisoned you. And the hardest part isn't taking it off — it's believing you'll still be valued when you do.",
  },
  {
    number: 2,
    title: "The Five Workplace Masks",
    subtitle: "Identifying which mask is running your career",
    storyOpener: "In a workshop with 30 executives, Dr. Montgomery asked everyone to write down the one word their colleagues would use to describe them — and then the one word they'd use to describe themselves at home. Not a single person wrote the same word twice. The gap between those two words? That's the mask. One executive wrote 'Decisive' and 'Anxious.' Another wrote 'Confident' and 'Lonely.' A third — a woman who'd been CEO for six years — wrote 'Fearless' and 'Terrified.' The room went silent. Nobody had ever named it before.",
    body: [
      "Through decades of coaching and research documented in 'Shattered Masks,' Dr. Montgomery has identified five primary workplace masks. You may wear one primarily, or you may rotate between several depending on context. Recognizing yours is the first step to choosing whether to keep wearing it.",
      "The Performer — You tie your worth to output. If you're not producing, you're panicking. You say yes to everything, not because you want to, but because slowing down feels like dying. Behind the mask: you're exhausted, but admitting it feels like weakness. The Performer's fear: 'If I stop performing, they'll realize I'm not that impressive.'",
      "The Stoic — You show no emotion. Positive or negative. You're the 'rock' of the team — steady, unshakeable, reliable. But behind the mask: you're carrying everyone's weight while pretending yours doesn't exist. The Stoic's fear: 'If I show what I feel, I'll lose their respect.'",
      "The Pleaser — You read every room and become exactly what it needs. You're agreeable, accommodating, and deeply liked. Behind the mask: you have no idea what you actually want, because you've spent so long wanting what others want you to want. The Pleaser's fear: 'If I disagree, I'll be abandoned.'",
      "The Expert — You hide behind credentials, data, and analysis. You always have an answer because not having one is unthinkable. Behind the mask: you're terrified of being exposed as not knowing enough. The Expert's fear: 'If I say I don't know, they'll lose faith in me.'",
      "The Controller — You manage everything and everyone because delegation feels like risk. You micromanage not because your team is incapable, but because surrender feels like free-falling. Behind the mask: you don't trust anyone — including yourself. The Controller's fear: 'If I let go, everything will fall apart.'",
    ],
    storyTransformation: "At the end of the workshop, Dr. Montgomery asked each executive to share their mask with the person sitting next to them. The conversations lasted 90 minutes — long after the session was supposed to end. Two executives who'd worked together for eight years discovered they'd both been wearing the Stoic mask — and neither had ever seen the other's real face. They started meeting monthly for what they called 'maskless lunches.' One of them later said it was the most valuable professional development experience of his career — and it cost nothing but honesty.",
    reflection: [
      "Which of the five masks do you wear most often at work?",
      "What fear sits beneath your mask — and is that fear based on evidence or assumption?",
      "Who in your professional life have you never shown your real face to — and what would happen if you did?",
    ],
    closing: "The mask isn't the problem. The problem is forgetting you're wearing one. Once you see it, you get to choose: keep wearing it, or start the slow, brave work of taking it off.",
  },
  {
    number: 3,
    title: "Where the Mask Came From",
    subtitle: "Tracing your workplace identity back to its origin",
    storyOpener: "Vanessa was the youngest VP in her company\'s history. She was also the angriest. Not visibly — she\'d learned to weaponize calm — but internally, she was furious most of the day. Furious at incompetence. Furious at politics. Furious at the pace of everything. During a coaching session, Dr. Montgomery asked her, \'When is the first time you remember being told your feelings were a problem?\' Vanessa went quiet for a long time. Then she said, \'Third grade. My teacher told my mother I was too emotional and needed to learn to control myself. My mother agreed.\' She\'d been controlling herself ever since — and calling it leadership.",
    body: [
      "This is where Dr. Montgomery's F.I.S.T. Approach becomes critical. The Facts of your childhood were Interpreted by the adults around you, turned into Stories you told yourself, and eventually accepted as Truth. That 'truth' followed you into the workplace and became the mask you wear today.",
      "The Facts — Something happened. Your father lost his job and you watched the family scramble. Your teacher praised the 'quiet kids' and corrected the loud ones. Your mother worked three jobs and never complained. Your coach benched you for showing emotion after a loss. These are facts — neutral events.",
      "The Interpretation — Your developing brain assigned meaning: 'Money is always at risk.' 'Being quiet is good; being loud is bad.' 'Sacrifice without complaint is noble.' 'Emotion is weakness.' These interpretations felt like lessons — but they were really just one person's coping strategy passed down to you.",
      "The Stories — The interpretations became narratives you repeated until they calcified: 'I have to outwork everyone to be safe.' 'I can never show weakness.' 'If I ask for help, I'm a burden.' 'Real leaders don't feel.' These stories became the operating system of your professional identity.",
      "The Truth — The actual truth is almost always different from the story. The truth is that emotions are data, not weakness. The truth is that asking for help is a sign of strength, not inadequacy. The truth is that your father's job loss was not a prediction of your future. But the story is louder — unless you do the work to separate fact from fiction.",
    ],
    storyTransformation: "Vanessa traced her mask back to that third-grade classroom. She realized her entire leadership style — the controlled calm, the emotional suppression, the relentless productivity — was built on a story a teacher told her mother 30 years ago. 'I'd been leading from a wound,' she said. Over six months of coaching with Dr. Montgomery, she didn't become 'more emotional' — she became more whole. She started naming her feelings in leadership meetings. She asked her team how they felt, not just what they thought. Her team's trust scores — which had always been her weakest metric — became her strongest.",
    reflection: [
      "What's the earliest memory you have of being told to change who you are?",
      "What story from your childhood are you still living out in your professional life?",
      "If you separated the Facts from the Interpretation from the Story from the Truth — what would actually change?",
    ],
    closing: "You didn't choose the mask. A child never does. But you're not a child anymore. And the story that built the mask is not the truth that has to define your future.",
  },
  {
    number: 4,
    title: "The Cost of Keeping It On",
    subtitle: "What you're paying — in health, relationships, and performance — to maintain the mask",
    storyOpener: "Andre was 44 when he had his first panic attack. Not at work — at his son's basketball game. One minute he was cheering; the next, his chest was tight, his vision was tunneling, and he was certain he was dying. The ER doctor told him it was stress. His wife told him it was his job. His therapist told him it was the mask. 'You've been performing for 20 years,' she said. 'Your body finally sent you the invoice.'",
    body: [
      "The mask has a price tag, and the bill always comes due. Here's what the research — and Dr. Montgomery's decades of coaching — reveals about the real cost of identity suppression in the workplace:",
      "Health Costs — Chronic identity suppression activates the stress response system. Your body doesn't know the difference between performing a role and fleeing a predator — it floods you with cortisol either way. Long-term effects include hypertension, insomnia, digestive issues, weakened immune function, and — as Andre discovered — panic attacks. You can't mask 40 hours a week without your body keeping score.",
      "Relationship Costs — The mask doesn't stay at work. It follows you home. The Stoic who suppresses emotion all day doesn't magically become emotionally available at dinner. The Performer who measures worth by output starts measuring their family by productivity. The Pleaser who says yes to every colleague has no energy left to say yes to their spouse. Over time, the mask creates a version of you that even your loved ones can't reach.",
      "Performance Costs — This is the cruelest irony. The mask you wear to succeed eventually causes you to underperform. Research from Harvard Business Review shows that leaders who suppress their authentic identity experience 30% more decision fatigue, lower creativity, and diminished team trust compared to leaders who lead authentically. The mask doesn't make you better — it makes you exhausted while looking good.",
      "Legacy Costs — What do you want to be remembered for? The metrics you hit? The composure you maintained? Or the person you actually were? The mask steals your legacy by replacing it with a performance. And nobody eulogizes a performance.",
    ],
    storyTransformation: "Andre started working with Dr. Montgomery's framework after his panic attack. The first thing he did was tell his team the truth: 'I've been wearing a mask at work for 20 years, and it almost killed me. I'm done.' He expected judgment. Instead, three of his direct reports shared similar experiences. One had been taking anxiety medication for years. Another had nearly left the company. The vulnerability Andre feared would weaken his leadership actually multiplied it. His team's performance improved. His blood pressure normalized. And he started coaching in the parking lot — not hiding.",
    reflection: [
      "Where in your body do you feel the mask — tension, fatigue, tightness, pain?",
      "What relationship in your life is suffering because the mask followed you home?",
      "If you could calculate the total cost of your mask — health, relationships, joy — would you still be willing to pay it?",
    ],
    closing: "The mask is an expensive rental on a property you'll never own. Every day you wear it, the price goes up. And one day — at a basketball game, in a doctor's office, in a quiet moment alone — the bill arrives. The only question is whether you'll have already started taking it off by then.",
  },
  {
    number: 5,
    title: "Shattering the Mask",
    subtitle: "A practical framework for leading as your whole self",
    storyOpener: "Dr. Montgomery knows the mask from the inside. Before he became a coach, author, and speaker, he wore masks of his own — in corporate leadership, in ministry, in relationships. 'I didn't write Shattered Masks because I read about it,' he says. 'I wrote it because I lived it. And the day I decided to shatter my own mask was the day my real leadership began.' This final chapter isn't theory. It's the framework Dr. Montgomery uses with his clients to move from masked performance to authentic leadership.",
    body: [
      "Shattering the mask isn't a one-time dramatic moment. It's a daily practice. Here's the framework Dr. Montgomery teaches his executive and coaching clients:",
      "Step 1: Name the Mask — You can't remove what you can't see. Using the five masks from Chapter 2, identify your primary mask. Give it a name. Make it specific. 'I wear the Performer mask because I believe my worth is tied to output.' Naming it externalizes it — it turns the mask from who you are into something you carry. And things you carry can be set down.",
      "Step 2: Trace the Origin — Using the F.I.S.T. Approach from Chapter 3, trace your mask back to its source. What happened? How was it interpreted? What story did you build? What 'truth' did you accept? Write it down. The act of documenting the origin story robs it of its unconscious power.",
      "Step 3: Choose Your 'Mask Off' Moment — You don't have to take the mask off everywhere at once. Start with one relationship, one meeting, one conversation where you choose to show up differently. For the Stoic, it might be saying 'I'm struggling with this' in a team meeting. For the Pleaser, it might be saying 'I disagree' for the first time. For the Performer, it might be leaving work at 5 PM without apologizing for it.",
      "Step 4: Build Your 'Maskless' Circle — Identify 2-3 people in your life who can hold your real face — who won't punish you for vulnerability, who won't exploit your honesty, who will reflect back to you who you actually are when the mask tries to reattach. This is your accountability circle. Not for performance metrics. For identity integrity.",
      "Step 5: Lead from Identity, Not from Image — The ultimate goal isn't to be 'more vulnerable at work.' It's to lead from who you actually are — your values, your convictions, your real voice — rather than from the image you've constructed. When your leadership flows from identity instead of image, everything changes: your decisions are clearer, your relationships are deeper, your impact is greater, and your energy is sustainable.",
    ],
    storyTransformation: "One of Dr. Montgomery's clients — a CEO of a 200-person company — went through this entire five-step process over three months. At the end, she stood in front of her leadership team and said: 'For the last decade, you've worked with a version of me that I carefully constructed to look like what I thought a CEO should be. That person was exhausted. Starting today, you're going to meet the real version. She's messy. She asks questions she doesn't know the answer to. She cries sometimes. But she's the one who actually built this company — and she's the one who's going to take it to the next level.' The room gave her a standing ovation. Not because it was brave. Because it was true.",
    reflection: [
      "If you committed to one 'mask off' moment this week — just one — what would it be?",
      "Who are the 2-3 people who could be your 'maskless' circle?",
      "What would your leadership look like if you led from identity instead of image — starting tomorrow?",
    ],
    closing: "The mask shatters the moment you decide it's no longer worth the cost. Not in one dramatic explosion — but in a thousand small acts of honesty, vulnerability, and courage. You are more than the role you play. And the world needs the person behind the mask more than it needs another perfect performance. Shatter it. Shatter it gently. Shatter it bravely. And lead as the person you were always meant to be.",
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

const MaskAtWorkEbook = () => {
  const [currentChapter, setCurrentChapter] = useState(0);

  return (
    <div className="min-h-screen">
      <Helmet>
        <title>The Mask You Wear at Work™ | Free Ebook by Dr. Lyman Montgomery</title>
        <meta name="description" content="A free 5-chapter ebook exploring workplace identity, the five professional masks, and how to lead authentically. Based on Shattered Masks by Dr. Lyman Montgomery." />
        <link rel="canonical" href={`${SITE_URL}/ebook/mask-you-wear-at-work`} />
        <meta property="og:title" content="The Mask You Wear at Work™ — Free Ebook" />
        <meta property="og:description" content="A 5-chapter guide to identifying your workplace mask and leading authentically." />
        <meta property="og:url" content={`${SITE_URL}/ebook/mask-you-wear-at-work`} />
        <meta property="og:type" content="book" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Book",
          name: "The Mask You Wear at Work™",
          author: { "@type": "Person", name: "Dr. Lyman A. Montgomery", url: SITE_URL },
          description: "A 5-chapter ebook exploring workplace identity masks and authentic leadership, based on the Shattered Masks framework.",
          url: `${SITE_URL}/ebook/mask-you-wear-at-work`,
          inLanguage: "en",
          genre: ["Self-Help", "Leadership", "Workplace Psychology"],
          numberOfPages: 5,
          isAccessibleForFree: true,
        })}</script>
      </Helmet>
      <Header />
      <Breadcrumbs items={[{ label: "The Mask You Wear at Work™" }]} />

      <section className="py-16 md:py-24 bg-gradient-to-b from-[hsl(225,35%,8%)] to-background">
        <div className="container mx-auto px-4">
          <motion.div variants={staggerContainer(0.1)} initial="hidden" animate="visible" className="max-w-3xl mx-auto text-center">
            <motion.div variants={lineGrow} className="w-16 h-1 bg-primary mx-auto mb-6 rounded-full" />
            <motion.p variants={fadeUp} className="text-xs uppercase tracking-[0.25em] text-primary font-body font-bold mb-3">
              Free Ebook — 5 Chapters
            </motion.p>
            <motion.h1 variants={textReveal} className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
              The Mask You Wear <span className="text-accent">at Work</span>™
            </motion.h1>
            <motion.p variants={fadeUp} className="text-lg text-white/60 font-body leading-relaxed max-w-2xl mx-auto mb-8">
              Five chapters on the masks professionals wear, where they came from, what they cost — and how to lead without them. Based on Shattered Masks by Dr. Lyman A. Montgomery.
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
            <h2 className="font-heading text-2xl md:text-3xl font-bold mb-4">Ready to Shatter Your Mask?</h2>
            <p className="text-muted-foreground font-body mb-8 max-w-xl mx-auto">
              Go deeper with Dr. Montgomery's book, coaching, or a free strategy call to start your unmasking journey.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/books">
                <Button size="lg" className="gap-2 font-semibold">Read Shattered Masks <BookOpen className="w-4 h-4" /></Button>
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

export default MaskAtWorkEbook;

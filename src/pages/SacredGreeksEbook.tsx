import { useState } from "react";
import { InteractiveReflection, EbookProgressBar } from "@/components/InteractiveReflection";
import { Helmet } from "react-helmet-async";
import { motion, AnimatePresence } from "framer-motion";
import { fadeUp, staggerContainer, textReveal, lineGrow } from "@/lib/motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import ScrollReveal from "@/components/ScrollReveal";
import { BookOpen, ChevronRight, ChevronLeft, ArrowRight, Cross, Users, Church } from "lucide-react";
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
    title: "The Tension Nobody Talks About",
    subtitle: "Why pastors, parents, and students are struggling in silence",
    storyOpener: "Pastor Williams had led his church for 22 years. He'd counseled couples through divorce, walked families through funerals, and preached through every crisis the community had faced. But when Jasmine — a 19-year-old college sophomore and the church's best soprano — told him she was pledging a sorority, he froze. He didn't know what to say. Not because he lacked opinions, but because every opinion he had came from secondhand information, old assumptions, and fear. 'I realized I was about to counsel this young woman based on a conversation I'd never actually studied,' he admitted.",
    body: [
      "The tension between faith and Greek-letter life is one of the most common — and most avoided — conversations in the Black church. Pastors don't address it because they don't feel equipped. Parents don't discuss it because they're conflicted. And students? Students stop asking the church for guidance because the church keeps giving answers without understanding the question.",
      "This silence has consequences. Young people leave churches not because they lose faith, but because they lose trust in leaders who won't engage honestly with their reality. Meanwhile, Greek-letter organizations continue to shape identity, community, and purpose in ways the church hasn't learned to speak to — or speak with.",
      "The Sacred Greeks™ framework doesn't ask you to endorse or condemn Greek life. It asks you to understand it — its history, its rituals, its cultural significance — well enough to lead the conversation with biblical clarity instead of cultural anxiety.",
      "Dr. Montgomery's P.R.O.O.F.™ framework provides the theological lens: Purpose, Roots, Order, Obedience, and Fellowship. These five pillars map directly to the questions students are actually asking — 'Can I belong to both?' 'Does pledging conflict with my covenant with God?' 'Am I being unfaithful?' — and gives leaders a framework to answer with depth, not deflection.",
    ],
    storyTransformation: "Pastor Williams attended Dr. Montgomery's Sacred Greeks™ training, read 'Sacred, Not Sinful,' and came back with something he'd never had before: a framework. The following Sunday, he preached a sermon called 'Covenant, Community, and the Call' — addressing Greek life directly for the first time in his 22-year pastorate. Jasmine was in the front row. She cried. Not because the sermon told her what to do — but because it was the first time her pastor treated her question as worthy of a real answer.",
    reflection: [
      "Have you ever avoided a conversation about Greek life because you didn't feel equipped?",
      "What assumptions about fraternities and sororities are you carrying that you've never examined?",
      "If a student in your ministry asked you today, 'Can I be Greek and Christian?' — what would you say, and how confident would you feel saying it?",
    ],
    closing: "The conversation is already happening. The only question is whether you'll be in the room when it does — or whether you'll let silence speak for you.",
  },
  {
    number: 2,
    title: "The History You Were Never Taught",
    subtitle: "Understanding Black Greek-letter organizations through a faith lens",
    storyOpener: "Deacon Harris had been Alpha Phi Alpha since 1987. He'd never once discussed it in church. Not because he was ashamed — but because every time Greek life came up, someone called it 'demonic' or 'idol worship,' and he didn't want the fight. So for 35 years, one of the most formative experiences of his life — the brotherhood, the service, the accountability — remained invisible inside the one community that was supposed to know him best. 'I split myself in two,' he said. 'Greek on Saturday, Christian on Sunday. And nobody ever asked me to bring both halves into the same room.'",
    body: [
      "Black Greek-letter organizations (BGLOs) were founded in the early 1900s at a time when Black students were excluded from white fraternities, denied housing, and systematically marginalized on college campuses. These organizations weren't social clubs — they were survival networks. They provided mentorship, scholarship, advocacy, and community when the broader institution refused to.",
      "The nine historically Black Greek-letter organizations — known as the Divine Nine — have produced some of the most significant leaders in American history: Martin Luther King Jr. (Alpha Phi Alpha), Thurgood Marshall (Alpha Phi Alpha), Dorothy Height (Delta Sigma Theta), and countless pastors, educators, and civic leaders whose faith and fraternity coexisted without contradiction.",
      "Understanding this history is essential for any faith leader who wants to engage the conversation honestly. When you don't know the history, you default to stereotypes. You confuse stepping with worship. You mistake rituals of bonding for rituals of idolatry. And in doing so, you alienate the very people you're called to shepherd.",
      "The P.R.O.O.F.™ framework starts with 'Roots' for a reason. Before you can lead a conversation about faith and fraternity, you have to understand what you're actually talking about. Not the Hollywood version. Not the YouTube exposé version. The real, documented, historically grounded version — and then hold it up against Scripture with intellectual honesty.",
    ],
    storyTransformation: "After attending Dr. Montgomery's workshop, Deacon Harris did something he'd never done: he gave his testimony in church — the full version. Including Alpha. He talked about the brother who held him accountable during his alcoholism. The chapter that paid for his mother's funeral. The mentorship that led him to faith. 'For 35 years, I thought the church couldn't hold my whole story,' he said. 'Turns out, the church was waiting for it.'",
    reflection: [
      "How much do you actually know about the history of BGLOs — not from social media, but from scholarship?",
      "Have you ever asked a Greek-letter member in your congregation to share their experience?",
      "What would it look like to study this history with the same seriousness you'd bring to any other cultural or theological topic?",
    ],
    closing: "You can't lead a conversation you haven't studied. The history of Black Greek-letter organizations is rich, complex, and deeply intertwined with the Black church itself. Ignore it, and you lose credibility. Learn it, and you gain the authority to guide.",
  },
  {
    number: 3,
    title: "The P.R.O.O.F.™ Framework",
    subtitle: "A biblical lens for faith and fraternity",
    storyOpener: "Campus chaplain Rev. Angela Davis (no relation) had a ministry of 200 students — and at least 60 of them were Greek. Every semester, she watched the same painful cycle: students would pledge, then disappear from ministry for weeks. Some came back guilty. Some came back defensive. And some never came back at all. 'I kept trying to compete with their chapter,' she admitted. 'I didn't realize I needed to complement it.'",
    body: [
      "The P.R.O.O.F.™ Framework is Dr. Montgomery's theological lens for navigating the intersection of faith and Greek-letter life. Each letter represents a biblical principle that speaks directly to the questions students, parents, and leaders are asking:",
      "Purpose — Every believer is called to a purpose. Greek-letter organizations, at their best, are built around purpose: service, scholarship, uplift. The question isn't whether Greek life has purpose — it's whether that purpose aligns with or distracts from your God-given calling. Leaders who understand this can help students evaluate membership through purpose, not fear.",
      "Roots — Know where it came from. As covered in Chapter 2, understanding the historical roots of BGLOs prevents leaders from making uninformed judgments. Scripture calls us to 'study to show ourselves approved' (2 Timothy 2:15) — and that includes studying the cultural context of the people we serve.",
      "Order — God is a God of order (1 Corinthians 14:40). The question for students isn't 'Is Greek life orderly?' — it's 'Does your membership create order or chaos in your spiritual life?' This is a discipleship question, not a doctrinal one. A good chaplain can walk a student through this without condemning the organization itself.",
      "Obedience — Obedience to God supersedes all other commitments. If a chapter expectation conflicts with biblical instruction, the student has a clear guide. But here's the nuance most leaders miss: obedience also means being obedient to the call to love, to serve, and to build community — all things Greek-letter organizations often exemplify.",
      "Fellowship — The church doesn't have a monopoly on fellowship. Acts 2:42 describes early believers 'devoted to fellowship' — and many Greek-letter members describe their chapter experience in strikingly similar terms. The question for faith leaders isn't 'Is this real fellowship?' but 'How do we integrate this into the broader fellowship of believers?'",
    ],
    storyTransformation: "Rev. Davis restructured her campus ministry using the P.R.O.O.F.™ framework. She stopped competing with chapters and started creating spaces where Greek and non-Greek students could worship together. She invited chapter leaders to co-facilitate discussions. She used 'Sacred, Not Sinful' as a small group curriculum. Attendance grew by 40% — and for the first time, Greek students brought their line brothers and sisters to church. 'I stopped trying to pull them away from their chapter,' she said. 'I started pulling their chapter closer to Christ.'",
    reflection: [
      "Which of the five P.R.O.O.F.™ pillars challenges your current thinking the most?",
      "How might you use this framework in a sermon series, small group, or counseling session?",
      "What would it look like to create a ministry space where Greek and non-Greek students felt equally welcomed and challenged?",
    ],
    closing: "The P.R.O.O.F.™ framework doesn't give you permission to endorse everything. It gives you the tools to engage everything — with Scripture in one hand and compassion in the other.",
  },
  {
    number: 4,
    title: "Conversations That Change Everything",
    subtitle: "Practical scripts for pastors, parents, and campus leaders",
    storyOpener: "Sandra's daughter came home from college wearing letters. Sandra didn't yell. She didn't quote Scripture. She did something worse — she went silent. For three months, she and her daughter barely spoke. Not because Sandra was angry. She just didn't know what to say. Every response she could think of felt like either an endorsement or an attack. So she said nothing. And her daughter interpreted that silence as rejection.",
    body: [
      "The biggest gap in the faith-and-Greek-life conversation isn't theological — it's conversational. Leaders, parents, and mentors don't know how to start the dialogue without it becoming a debate. This chapter gives you the practical language to bridge that gap.",
      "For Pastors — When a member tells you they're pledging or have pledged: Start with curiosity, not correction. 'Tell me what drew you to this organization.' 'What does membership mean to you personally?' 'How do you see this connecting to your faith journey?' These questions do three things: they show respect, they gather information, and they create trust. Only after listening should you guide — and when you do, use the P.R.O.O.F.™ framework as your map.",
      "For Parents — When your child announces they're going Greek: Resist the urge to react from your own experience or your church's tradition. Instead: 'I want to understand this. Can you walk me through what this means to you?' 'What do you know about the history of this organization?' 'How are you thinking about balancing this with your faith?' Your child doesn't need your verdict. They need your engagement.",
      "For Campus Leaders — When building programming around Greek life: Don't make it 'us vs. them.' Frame it as 'faith AND fraternity,' not 'faith OR fraternity.' Partner with Greek organizations for service projects. Invite chapter leaders to share their experiences. Use 'Sacred, Not Sinful' as a book club selection. The goal isn't to convert Greek students away from their organizations — it's to disciple them within them.",
      "For University Administrators — When navigating Greek life policies: Engage faith-based student organizations as partners, not competitors. Create shared spaces for dialogue. Fund training for chaplains and student life staff using the Sacred Greeks™ curriculum. When faith and fraternity are positioned as complementary, the entire campus culture benefits.",
    ],
    storyTransformation: "Sandra's pastor gave her a copy of 'Sacred, Not Sinful' and suggested she read it before her next conversation with her daughter. She did. The following weekend, Sandra called her daughter and said five words that changed everything: 'Tell me about your chapter.' They talked for two hours. Her daughter cried — not because of what Sandra said, but because she finally felt heard. 'I was so afraid of saying the wrong thing,' Sandra said later, 'that I forgot the most powerful thing I could say was nothing — and just listen.'",
    reflection: [
      "Think about the last time someone in your world brought up Greek life. How did you respond — and how do you wish you'd responded?",
      "Which conversation script resonates most with your current situation?",
      "Who in your life needs you to start this conversation — and what's stopping you?",
    ],
    closing: "The right words at the right time can heal decades of silence. You don't need a perfect script. You need an open posture — and the courage to say, 'Tell me more.'",
  },
  {
    number: 5,
    title: "Building a Sacred Greeks™ Ministry",
    subtitle: "From one conversation to a movement in your church or campus",
    storyOpener: "Pastor Terrence started with one conversation. A college junior named David asked if he could meet after service to talk about 'something personal.' That something was his upcoming initiation into Kappa Alpha Psi. Terrence — who'd been through Dr. Montgomery's training — didn't panic. He listened. He asked questions. He walked David through P.R.O.O.F.™. Word got around. The next Sunday, three more students asked for the same conversation. Within two months, Terrence had an unofficial Greek ministry — and he hadn't even planned one.",
    body: [
      "The most impactful ministries don't start with programs. They start with one honest conversation that creates demand for more. If you've made it to this chapter, you're already equipped to have that first conversation. This chapter is about what comes next.",
      "Step 1: Start a Sacred Greeks™ Small Group — Use 'Sacred, Not Sinful' as your curriculum. A 6-week study works perfectly: one chapter per session, with P.R.O.O.F.™ as the framework. Invite both Greek and non-Greek members. The best conversations happen when both perspectives are in the room.",
      "Step 2: Host a Faith & Fraternity Forum — A single event can shift your entire culture. Invite Greek-letter members to share their testimonies. Have a panel discussion. Use Dr. Montgomery as a keynote or virtual speaker. Frame it as 'A Conversation, Not a Condemnation.' This positioning removes defensiveness and invites honest dialogue.",
      "Step 3: Train Your Leadership Team — Your youth leaders, small group facilitators, and campus ministers need the same framework you have. Bring them through the Sacred Greeks™ training so the conversation doesn't depend on one person. Build a team that can hold this space consistently.",
      "Step 4: Create Ongoing Programming — Integrate faith-and-Greek-life content into your annual calendar: homecoming season conversations, NPHC Week collaborations, pledge season check-ins, and graduation blessings that honor both identities. When students see that their church calendar includes them — not just tolerates them — everything changes.",
      "Step 5: Book Dr. Montgomery — Whether it's a keynote at your conference, a training workshop for your staff, or a consultation for your campus ministry, Dr. Montgomery brings 20+ years of experience bridging these two worlds. This isn't theory for him — it's testimony.",
    ],
    storyTransformation: "Two years later, Pastor Terrence's 'unofficial' Greek ministry is now one of the largest young adult ministries in his city. They meet twice a month. Greek-letter members lead worship. Non-Greek members lead discussion. And every semester, at least one student who was on the verge of leaving the church stays — because they finally found a space where both identities were honored. 'I didn't build a Greek ministry,' Terrence says. 'I built a ministry that refuses to leave anyone's identity at the door.'",
    reflection: [
      "If you started a Sacred Greeks™ small group next month, who are the first five people you'd invite?",
      "What's the biggest obstacle to hosting a Faith & Fraternity Forum at your church or campus — and is it a real obstacle or a perceived one?",
      "What would it mean for your ministry if Greek-letter members felt fully seen, fully valued, and fully discipled?",
    ],
    closing: "You don't need a budget. You don't need a committee. You need one conversation, one framework, and the courage to say: 'Your whole identity is welcome here.' The Sacred Greeks™ movement starts with you.",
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

const SacredGreeksEbook = () => {
  const [currentChapter, setCurrentChapter] = useState(0);

  return (
    <div className="min-h-screen">
      <Helmet>
        <title>Sacred Greeks™ Field Guide | Faith & Greek Life for Pastors & Leaders</title>
        <meta name="description" content="A free 5-chapter ebook for pastors, parents, and campus leaders navigating the intersection of faith and Greek-letter life. Built on the P.R.O.O.F.™ framework by Dr. Lyman Montgomery." />
        <link rel="canonical" href={`${SITE_URL}/ebook/sacred-greeks-field-guide`} />
        <meta property="og:title" content="Sacred Greeks™ Field Guide — Free Ebook" />
        <meta property="og:description" content="A 5-chapter guide for faith leaders navigating the intersection of Christianity and Greek-letter life." />
        <meta property="og:url" content={`${SITE_URL}/ebook/sacred-greeks-field-guide`} />
        <meta property="og:type" content="book" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Book",
          name: "Sacred Greeks™ Field Guide",
          author: { "@type": "Person", name: "Dr. Lyman A. Montgomery", url: SITE_URL },
          description: "A 5-chapter guide for pastors, parents, and campus leaders navigating faith and Greek-letter life using the P.R.O.O.F.™ framework.",
          url: `${SITE_URL}/ebook/sacred-greeks-field-guide`,
          inLanguage: "en",
          genre: ["Religion & Spirituality", "Leadership", "Christianity"],
          numberOfPages: 5,
          isAccessibleForFree: true,
        })}</script>
      </Helmet>
      <Header />
      <Breadcrumbs items={[{ label: "Sacred Greeks™ Field Guide" }]} />

      <section className="py-16 md:py-24 bg-gradient-to-b from-[hsl(225,35%,8%)] to-background">
        <div className="container mx-auto px-4">
          <motion.div variants={staggerContainer(0.1)} initial="hidden" animate="visible" className="max-w-3xl mx-auto text-center">
            <motion.div variants={lineGrow} className="w-16 h-1 bg-primary mx-auto mb-6 rounded-full" />
            <motion.p variants={fadeUp} className="text-xs uppercase tracking-[0.25em] text-primary font-body font-bold mb-3">
              Free Ebook — 5 Chapters
            </motion.p>
            <motion.h1 variants={textReveal} className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
              Sacred Greeks™ <span className="text-accent">Field Guide</span>
            </motion.h1>
            <motion.p variants={fadeUp} className="text-lg text-white/60 font-body leading-relaxed max-w-2xl mx-auto mb-8">
              For pastors, parents, and campus leaders ready to engage the faith-and-Greek-life conversation with biblical clarity — not cultural anxiety. By Dr. Lyman A. Montgomery.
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
            <h2 className="font-heading text-2xl md:text-3xl font-bold mb-4">Ready to Lead This Conversation?</h2>
            <p className="text-muted-foreground font-body mb-8 max-w-xl mx-auto">
              Book Dr. Montgomery for a keynote, workshop, or Sacred Greeks™ training at your church, campus, or conference.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/sacred-greeks">
                <Button size="lg" className="gap-2 font-semibold">Explore Sacred Greeks™ <ArrowRight className="w-4 h-4" /></Button>
              </Link>
              <Link to="/strategy-call">
                <Button size="lg" variant="outline" className="gap-2 font-semibold">Book a Strategy Call <BookOpen className="w-4 h-4" /></Button>
              </Link>
            </div>
          </div>
        </section>
      </ScrollReveal>

      <Footer />
    </div>
  );
};

export default SacredGreeksEbook;

import { useState } from "react";
import { InteractiveReflection, EbookProgressBar } from "@/components/InteractiveReflection";
import { Helmet } from "react-helmet-async";
import { motion, AnimatePresence } from "framer-motion";
import { fadeUp, staggerContainer, textReveal, lineGrow } from "@/lib/motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import ScrollReveal from "@/components/ScrollReveal";
import { BookOpen, ChevronRight, ChevronLeft, XCircle, CheckCircle2, Brain, Heart, Hand, ArrowRight, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { downloadIWillEbookPdf } from "@/lib/generateIWillEbookPdf";
import FreeGuideDialog from "@/components/books/FreeGuideDialog";

const SITE_URL = "https://coachlyman.com";

interface Chapter {
  number: number;
  cantLetter: string;
  cantWord: string;
  willLetter: string;
  willWord: string;
  subtitle: string;
  cantQuote: string;
  willQuote: string;
  storyOpener: string;
  storyTransformation: string;
  opening: string;
  cantBody: string[];
  shift: string;
  willBody: string[];
  reflection: string[];
  closing: string;
}

export const chapters: Chapter[] = [
  {
    number: 1,
    cantLetter: "I",
    cantWord: "Inaction",
    willLetter: "I",
    willWord: "Intention",
    subtitle: "From Waiting to Choosing",
    cantQuote: "I will wait and see.",
    willQuote: "I choose my direction.",
    storyOpener: "Marcus had been sitting on his business idea for three years. He had the plan. He had the skills. He even had seed money from his father-in-law. But every Monday morning, he'd look at his notebook, close it, and drive to a job that made him miserable. 'I'm just waiting for the right time,' he told his wife. She stopped asking about it after year two. His brother-in-law launched a similar concept nine months later — and by year three, that business was doing $400K in revenue. Marcus still had the notebook.",
    storyTransformation: "Everything shifted when Marcus attended a workshop led by Dr. Montgomery. During a breakout session, Dr. Montgomery looked at him and said, 'Marcus, you're not waiting for the right time — you're hiding from the wrong fear.' That night, Marcus opened the notebook. By Friday, he'd filed his LLC. Within 90 days, he had his first three clients. 'I didn't need the perfect plan,' Marcus said later. 'I needed to stop treating my fear like wisdom.'",
    opening: "Every stuck season starts with the same silent agreement: I'll wait and see. It feels safe. Reasonable even. But inaction is never neutral — it's a vote for the status quo. When you refuse to move, you're not pressing pause; you're giving permission for your circumstances to decide your future.",
    cantBody: [
      "Inaction disguises itself as wisdom. It sounds like patience, but it's actually fear wearing a lab coat. You tell yourself you're gathering information, being strategic, waiting for the right moment. But the right moment is a myth. There is no traffic-free highway to your destiny.",
      "The I CAN'T cycle begins here — with hesitation. You see the gap between where you are and where you want to be, and instead of stepping forward, you freeze. The gap feels too wide. The risk feels too real. So you wait. And while you wait, the gap grows wider.",
      "Inaction compounds. Every day you don't act, the emotional weight of not acting gets heavier. The task that would have taken an hour last month now feels like it needs a full retreat. What started as a pause becomes paralysis. What started as caution becomes a cage.",
    ],
    shift: "The antidote to inaction isn't recklessness — it's intention. Intention means choosing your direction before you see the full path. It means deciding that forward motion, even imperfect motion, is better than comfortable stagnation.",
    willBody: [
      "When you operate from intention, you don't wait for clarity to act — you act your way into clarity. You take the first call. You write the first draft. You show up to the meeting you've been avoiding. Intention doesn't require certainty; it requires commitment.",
      "Dr. Montgomery teaches that intention is the first letter of the I WILL framework for a reason. Everything else — worthiness, integrity, learning, and leverage — depends on this initial decision to move. Without intention, the rest of the framework has no engine.",
      "Intention also changes how you experience setbacks. When you've chosen your direction, obstacles become navigation challenges, not stop signs. You expected the road to have turns. The I CAN'T person sees a detour and quits. The I WILL person sees a detour and recalculates.",
    ],
    reflection: [
      "Where in your life are you calling inaction 'patience'?",
      "What decision have you been postponing that you could make today?",
      "If you chose your direction right now — not perfectly, just intentionally — what would your first step be?",
    ],
    closing: "You don't need the whole map. You need a compass and the courage to start walking. The I WILL leader chooses direction. Today, that leader is you.",
  },
  {
    number: 2,
    cantLetter: "C",
    cantWord: "Cost",
    willLetter: "W",
    willWord: "Worthiness",
    subtitle: "From Scarcity to Self-Worth",
    cantQuote: "It costs too much.",
    willQuote: "I deserve to grow and heal.",
    storyOpener: "Denise was a gifted counselor who'd been told by three different mentors that she needed to get her coaching certification. Each time, she pulled up the program page, saw the tuition, and closed the tab. 'I just can't justify spending that on myself,' she'd say — while spending $300 a month on subscriptions she barely used. When her best friend got certified and tripled her income in 18 months, Denise didn't celebrate. She cried in her car. Not because she was jealous — but because she knew she'd told herself she wasn't worth the investment.",
    storyTransformation: "Denise finally enrolled after a conversation with Dr. Montgomery at a conference. He asked her one question: 'Denise, if your daughter came to you and said she wasn't worth investing in, what would you tell her?' She couldn't answer without tears. She enrolled the next week. Within a year, she'd built a private practice earning more than her full-time salary — and she'd stopped apologizing for investing in herself.",
    opening: "The second lie of the I CAN'T cycle is about cost. Not just financial cost — emotional cost, social cost, the cost of being seen trying and possibly failing. 'It costs too much' is rarely about money. It's about worth. People who believe they're not worth the investment will always find the price too high.",
    cantBody: [
      "Cost-based thinking is scarcity thinking. It counts what you'll lose instead of what you'll gain. It calculates the risk of action while ignoring the compounding cost of inaction. The coaching program is too expensive — but what's the cost of another year stuck? The certification takes too long — but how long have you already been waiting?",
      "When you focus on cost, you make yourself small. You negotiate against your own future. You settle for the free version of the life you were designed to live. And the cruelest part? You call it being 'responsible.' You call it being 'realistic.' But you're really just afraid you're not worth the bet.",
      "The I CAN'T cycle loves to dress up fear as financial prudence. It whispers: 'Maybe next quarter. Maybe when things settle down. Maybe after the kids are older.' There's always a reason to wait — because waiting is free. But free has a hidden price, and the invoice comes due later with interest.",
    ],
    shift: "The shift from cost to worthiness changes the question from 'Can I afford this?' to 'Am I worth this?' And the answer, every single time, is yes. You are worth the investment in your growth, your healing, your leadership, and your future.",
    willBody: [
      "Worthiness isn't arrogance — it's alignment. It's the quiet inner knowing that you were designed for more and that investing in your development is not a luxury; it's stewardship. You are managing the potential God gave you, and underinvesting in yourself is poor stewardship.",
      "When you embrace worthiness, your spending patterns change. You stop buying distractions and start investing in transformation. You stop shopping for the cheapest option and start asking, 'Which investment will move me closest to the person I'm becoming?'",
      "Dr. Montgomery's framework positions worthiness as the second pillar because until you believe you deserve growth, no amount of strategy, tools, or resources will matter. You'll buy the course and never open it. You'll book the session and cancel it. Worthiness isn't about spending more — it's about believing you're worth the effort.",
    ],
    reflection: [
      "What investment in yourself have you been avoiding because you 'can't afford it'?",
      "Is the real cost financial, or is it that you're not sure you're worth the risk?",
      "What would change if you treated your personal growth with the same urgency as a bill that's past due?",
    ],
    closing: "You don't need permission to grow. You don't need to earn the right to heal. You are already worthy. The only question is whether you'll act like it.",
  },
  {
    number: 3,
    cantLetter: "A",
    cantWord: "Authority",
    willLetter: "I",
    willWord: "Integrity",
    subtitle: "From Permission to Alignment",
    cantQuote: "I need permission first.",
    willQuote: "My actions match my beliefs.",
    storyOpener: "Pastor James had been leading his congregation for 14 years. When a group of college students asked him to address the tension between their faith and Greek-letter membership, he froze. Not because he didn't have an opinion — he had a strong one. But he wouldn't share it without the district superintendent's written blessing. He drafted the email three times. Never sent it. Months passed. The students stopped coming to church. They didn't leave because Pastor James said the wrong thing. They left because he said nothing at all.",
    storyTransformation: "When Pastor James finally attended a Sacred Greeks™ training led by Dr. Montgomery, something broke open. 'You already have the authority,' Dr. Montgomery told the room. 'Your integrity gives you permission.' Pastor James went home that weekend and delivered a sermon on identity, covenant, and belonging that became the most shared message in his church's history. Three of those college students came back. One of them is now a youth leader.",
    opening: "The third link in the I CAN'T chain is the need for external authority — the compulsive search for someone else's approval before you'll trust your own conviction. 'I need permission first' sounds humble. But it's actually a refusal to own your power.",
    cantBody: [
      "The authority trap is seductive because it looks like wisdom. You consult leaders, mentors, boards, committees. You run polls. You ask for opinions. And none of this is inherently wrong — until it becomes a substitute for your own decision-making. When you won't move without someone else's sign-off, you've outsourced your calling.",
      "This is especially common in ministry, leadership, and entrepreneurship. Pastors wait for denominational approval to address real issues. Coaches wait for another certification before they'll take a client. Agency owners wait for a consultant's say-so before implementing what they already know needs to change.",
      "The need for authority is really the fear of accountability. If you act on someone else's permission and it fails, you're covered. If you act on your own conviction and it fails, you're exposed. The I CAN'T cycle prefers a borrowed failure to a personal risk.",
    ],
    shift: "Integrity replaces the need for external authority with internal alignment. When your actions match your beliefs, you don't need someone else to validate your direction. You've already validated it — with your character.",
    willBody: [
      "Integrity in the I WILL framework means living in a state of wholeness. Your public leadership and your private convictions are the same. You don't need to ask if it's okay to lead with courage — your integrity already told you the answer.",
      "This doesn't mean ignoring wise counsel. It means integrating counsel rather than depending on it. The I WILL leader listens to advisors but decides from conviction. They consult, then commit. They respect authority but refuse to hide behind it.",
      "When you walk in integrity, people trust you faster. Your team doesn't wonder what you really think. Your congregation doesn't question if your words match your life. Your clients don't doubt your expertise. Integrity is the fastest trust accelerator in any relationship.",
    ],
    reflection: [
      "Where are you seeking permission when you already know what to do?",
      "Is there a decision you've been outsourcing to a committee, mentor, or spouse that is actually yours to make?",
      "What would it look like to lead from conviction this week — not recklessly, but with quiet integrity?",
    ],
    closing: "You don't need a title to lead. You don't need a certificate to act. You need integrity — the alignment of belief and behavior. When those match, authority follows.",
  },
  {
    number: 4,
    cantLetter: "N",
    cantWord: "Need",
    willLetter: "L",
    willWord: "Learning",
    subtitle: "From Denial to Discovery",
    cantQuote: "I don't really need it.",
    willQuote: "I stay open to feedback.",
    storyOpener: "Tamika ran a DODD agency with 45 employees. On paper, everything was fine. But her incident reports had tripled in six months, staff turnover was at 38%, and her last two reviews had required corrective action plans. When a colleague suggested she hire a compliance consultant, Tamika bristled. 'I've been doing this for 12 years. I don't need someone to tell me how to run my agency.' She said it with conviction. But the numbers told a different story.",
    storyTransformation: "It took a near-decertification scare to crack Tamika's armor. She finally reached out to Dr. Montgomery's Focused Driven Compliance™ program — not because she suddenly believed she needed help, but because she was out of options. 'The first session humbled me,' she admitted later. 'He didn't tell me anything I didn't already know deep down. He just created a space where I could finally hear it.' Within six months, her incident rate dropped by 60%, turnover fell to 15%, and she passed her next review with zero findings. 'I didn't need to know more,' Tamika said. 'I needed to stop pretending I knew enough.'",
    opening: "Of all five links in the I CAN'T chain, this one might be the most dangerous — because it feels the most logical. 'I don't really need it' is the ultimate self-deception. It turns willful ignorance into a strategy and calls stubbornness self-sufficiency.",
    cantBody: [
      "The denial of need is a survival mechanism. You've built your identity around competence, independence, and self-reliance. Admitting you need help feels like admitting you're not enough. So you rationalize. You tell yourself you've read enough books. You've been doing this long enough. You don't need coaching, accountability, or feedback.",
      "But growth requires need. A plant that doesn't need water is dead. An engine that doesn't need fuel is broken. The moment you stop needing input, feedback, and challenge is the moment you stop growing — and you start decaying while calling it stability.",
      "In the I CAN'T cycle, 'I don't need it' is the defense mechanism of the ego. It protects you from vulnerability. It shields you from the discomfort of being a beginner again. But it also locks you out of every breakthrough waiting on the other side of humility.",
    ],
    shift: "Learning replaces denial with curiosity. The I WILL leader doesn't pretend to have all the answers — they stay hungry for better questions. They replace 'I don't need it' with 'What can I learn from this?'",
    willBody: [
      "A learning posture is the mark of every great leader in history. The CEOs who built empires had coaches. The pastors who changed cultures had mentors. The coaches who transformed lives never stopped being students themselves. Learning isn't a sign of weakness — it's the discipline of the strong.",
      "Dr. Montgomery emphasizes that learning in the I WILL framework isn't just about acquiring knowledge — it's about remaining coachable. It's a posture, not a program. You can attend every conference and still refuse to learn if your posture is closed. And you can grow exponentially with one honest conversation if your posture is open.",
      "Staying open to feedback means inviting truth-tellers into your circle. It means asking, 'What am I not seeing?' and actually wanting the answer. It means creating environments — in your church, your business, your family — where honest feedback is rewarded, not punished.",
    ],
    reflection: [
      "What area of your life have you declared 'good enough' that actually needs attention?",
      "Who in your circle has the permission to tell you the truth — and when is the last time you asked them to?",
      "What would it look like to spend the next 30 days in a learning posture — reading, listening, and asking better questions?",
    ],
    closing: "You don't know what you don't know. And that's not a weakness — it's an invitation. Stay open. Stay curious. Stay teachable. The I WILL leader is always learning.",
  },
  {
    number: 5,
    cantLetter: "T",
    cantWord: "Trust",
    willLetter: "L",
    willWord: "Leverage",
    subtitle: "From Self-Doubt to Strategic Strength",
    cantQuote: "I can't change.",
    willQuote: "I use my strengths wisely.",
    storyOpener: "Darnell grew up hearing one phrase more than any other: 'People like us don't do things like that.' When he told his family he wanted to start a coaching practice, his uncle laughed. His mother said, 'Just keep your good job, baby.' His best friend said, 'That's a white people thing.' By the time Darnell was 35, he'd internalized the message so deeply that he couldn't even write 'Life Coach' on a business card without feeling like a fraud. He had the training. He had the testimonials from people he'd helped for free. But he couldn't charge for it — because deep down, he believed he couldn't really change what he was.",
    storyTransformation: "Darnell's turning point came during a group coaching session with Dr. Montgomery. They were working through the F.I.S.T. Approach, and when Dr. Montgomery asked the group to trace their 'I can't change' belief back to its source, Darnell broke down. 'It was never my belief,' he said. 'It was my uncle's fear, dressed up as love.' That week, Darnell printed business cards. Within a year, he had a full roster of clients, a podcast, and a waitlist. He didn't become someone new. He leveraged who he'd always been — a natural coach who finally stopped apologizing for the gift.",
    opening: "The final lie of the I CAN'T cycle is the deepest wound: 'I can't change.' This isn't about logistics or resources. It's about identity. When you believe you can't change, you've made your limitations your permanent address. You've decided that who you are now is who you'll always be.",
    cantBody: [
      "This belief is the bedrock of every other excuse in the I CAN'T cycle. Inaction persists because you believe change is impossible. Cost feels too high because transformation seems out of reach. You seek authority because you don't trust yourself. You deny need because growth feels pointless if change can't happen.",
      "'I can't change' often originates in childhood and is reinforced by environment. This is where Dr. Montgomery's F.I.S.T. Approach becomes critical. The Facts of your upbringing were Interpreted through family and culture, turned into Stories you repeat, and eventually accepted as Truth. But environmental truth is not actual truth.",
      "The closed fist cannot receive. When your identity is locked into 'I can't change,' your hands, your heart, and your head are all clenched shut. You fight anyone who tries to open them. You reject evidence of your own potential. You sabotage the very breakthroughs you pray for.",
    ],
    shift: "Leverage is the final and most powerful pillar of the I WILL framework. It doesn't ask you to become someone you're not — it asks you to strategically deploy who you already are. You don't need to change your core. You need to leverage it.",
    willBody: [
      "Leverage means taking your existing strengths — your story, your skills, your scars, your network — and using them with wisdom and precision. The coach who survived burnout doesn't hide that story; they leverage it. The pastor who navigated doubt doesn't bury that season; they leverage it. The agency owner who failed an audit doesn't deny it; they leverage the lesson.",
      "When you move from 'I can't change' to 'I use my strengths wisely,' you stop trying to be someone else and start maximizing who you are. This is where identity becomes strategy. Your unique combination of experience, gifting, and perspective is your unfair advantage — if you'll deploy it.",
      "Dr. Montgomery teaches that leverage is also about stewardship of relationships. You leverage your network — not manipulatively, but wisely. You leverage your mentors. You leverage your community. You leverage the frameworks you've learned. You stop trying to do it alone and start building with what you have.",
    ],
    reflection: [
      "What story from your past have you been hiding that could actually be your greatest teaching tool?",
      "What strength do you take for granted that others would pay to learn from?",
      "If you could only leverage three assets you already have — skills, relationships, experiences — to build your next chapter, which three would you choose?",
    ],
    closing: "You were never meant to change into someone else. You were meant to fully become who you already are — and then leverage that identity to serve others. Open your hands. Open your heart. Open your head. The I WILL leader uses their strengths wisely. And so will you.",
  },
  {
    number: 6,
    cantLetter: "ALL",
    cantWord: "Self-Sabotage",
    willLetter: "ALL",
    willWord: "Self-Awareness",
    subtitle: "Stop Tripping Before You Fall",
    cantQuote: "I keep hitting the same wall.",
    willQuote: "I see the pattern — and I'm breaking it.",
    storyOpener: "Keisha had started and stalled three businesses in five years. Each one followed the same pattern: a burst of inspiration, a flurry of activity, then a slow fade into nothing. She blamed the economy, her business partner, the algorithm. But when she sat down with Dr. Montgomery for a strategy session and he walked her through the five I CAN'T trip wires, she went quiet. 'That's all of them,' she whispered. 'I've tripped on every single one.' Inaction killed her first business — she waited eight months to launch her website. Cost killed the second — she refused to invest in ads because 'it's too risky.' And trust killed the third — she didn't believe someone with her background could build something sustainable.",
    storyTransformation: "Dr. Montgomery gave Keisha one assignment: run the Trip Wire Audit every Sunday night for 90 days. Just five questions. Which wire caught you this week? She texted him after week three: 'I can see it now. I can actually see the wire before I hit it.' By month six, Keisha had launched her fourth business — but this time, she launched it differently. She launched with intention, invested in herself, made decisions without waiting for permission, stayed coachable, and leveraged her story of three failures as her unique selling point. That business crossed six figures in its first year.",
    opening: "You've read the five letters. You understand the cycle. Now it's time to face the uncomfortable truth that ties them all together: most business owners don't fail because of the market, the economy, or bad luck. They fail because they keep tripping over the same five wires — and they never look down to see what's catching their feet.",
    cantBody: [
      "Here's how it plays out in real business: You delay launching the new offer because you're waiting for the 'perfect' time (Inaction). You refuse to hire a coach or consultant because it's 'too expensive' while hemorrhaging revenue from mistakes you keep repeating (Cost). You won't make a bold move without your business partner, spouse, or mentor signing off first (Authority). You insist your systems are 'fine' while your team is burning out and clients are quietly leaving (Need). And underneath it all, you secretly believe that businesses like yours just don't scale — that you're not the type of owner who builds something big (Trust).",
      "These five trip wires don't announce themselves. They hide inside your habits, your language, and your decision-making patterns. The owner who says 'Let me think about it' every time an opportunity appears isn't being strategic — they're tripping on Inaction. The owner who cuts the marketing budget first every quarter isn't being fiscally responsible — they're tripping on Cost. The owner who calls three people before making any decision isn't being collaborative — they're tripping on Authority.",
      "The most dangerous part? These patterns feel productive. Hesitation feels like discernment. Frugality feels like wisdom. Consensus-seeking feels like good leadership. But when every decision runs through the same fear filter, you're not leading your business — your I CAN'T cycle is leading it for you.",
    ],
    shift: "The shift in this chapter isn't about adding a new letter — it's about seeing all five at once. When you can identify which trip wire is active in any given moment, you move from reactive to strategic. You stop tripping because you finally see the wires.",
    willBody: [
      "The Trip Wire Audit is a practice, not a one-time exercise. Every quarter — or every time you feel stuck — run through these five diagnostic questions: Am I delaying a decision I already know the answer to? (Inaction) Am I letting cost anxiety override growth investment? (Cost) Am I waiting for someone else's permission to lead? (Authority) Am I denying a gap that my team, clients, or numbers are clearly showing me? (Need) Am I operating from a belief that I can't actually pull this off? (Trust)",
      "Business owners who break the cycle don't do it by accident. They build self-awareness into their operating system. They schedule honest reviews. They hire coaches who won't coddle them. They create cultures where their team can flag the trip wires too. The I WILL business owner treats self-sabotage detection like a compliance check — it's not optional, and it happens on a schedule.",
      "Here's what changes when you stop tripping: You launch faster because you've separated real risk from fear-based hesitation. You invest in growth because you've redefined 'cost' as 'what it costs to stay the same.' You make decisions from conviction because your integrity is your authority. You stay coachable because learning is your competitive advantage. And you scale with confidence because you've replaced 'I can't change' with 'I leverage everything I have.'",
    ],
    reflection: [
      "Which of the five trip wires (Inaction, Cost, Authority, Need, Trust) has caused you the most damage in the last 12 months?",
      "Think about your last three major business decisions. Which I CAN'T pattern influenced each one?",
      "If you conducted a Trip Wire Audit with your leadership team this week, which wire do you think they would identify as your biggest blind spot?",
      "What is one decision you're currently 'thinking about' that you already know the answer to?",
    ],
    closing: "You don't fail because the game is rigged. You fail because you keep tripping over wires you refuse to see. But now you see them. All five. Laid out in front of you. The question is no longer 'Why do I keep falling?' The question is 'Will I keep walking the same path — or will I step over the wire?' The I WILL leader stops tripping. And starting today, so do you.",
  },
];

const ChapterNav = ({ current, total, onPrev, onNext }: { current: number; total: number; onPrev: () => void; onNext: () => void }) => (
  <div className="flex items-center justify-between py-6 border-t border-border/50">
    <Button variant="ghost" onClick={onPrev} disabled={current === 0} className="gap-2">
      <ChevronLeft className="w-4 h-4" /> Previous
    </Button>
    <span className="text-sm text-muted-foreground font-body">
      Chapter {current + 1} of {total}
    </span>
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
    {/* Chapter header */}
    <div className="text-center mb-12">
      <p className="text-xs uppercase tracking-[0.25em] text-primary font-body font-bold mb-2">
        Chapter {chapter.number}
      </p>
      <h2 className="font-heading text-3xl md:text-4xl font-bold mb-2">
        <span className="text-destructive">{chapter.cantWord}</span>
        {" → "}
        <span className="text-accent">{chapter.willWord}</span>
      </h2>
      <p className="text-lg text-muted-foreground font-body italic">{chapter.subtitle}</p>
    </div>

    {/* Story Opener */}
    <div className="my-10 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-6 md:p-8">
      <h3 className="font-heading text-lg font-bold text-amber-600 dark:text-amber-400 mb-4 m-0">📖 Real Story</h3>
      <p className="text-foreground/80 font-body leading-relaxed italic">{chapter.storyOpener}</p>
    </div>

    {/* Opening */}
    <p className="text-foreground/90 font-body text-lg leading-relaxed first-letter:text-5xl first-letter:font-heading first-letter:font-bold first-letter:text-primary first-letter:float-left first-letter:mr-2 first-letter:mt-1">
      {chapter.opening}
    </p>

    {/* I CAN'T section */}
    <div className="my-10 rounded-2xl border-2 border-destructive/20 bg-destructive/5 p-6 md:p-8">
      <div className="flex items-center gap-3 mb-4">
        <XCircle className="w-6 h-6 text-destructive" />
        <h3 className="font-heading text-xl font-bold text-destructive m-0">
          The "{chapter.cantLetter}" in I CAN'T: {chapter.cantWord}
        </h3>
      </div>
      <blockquote className="border-l-4 border-destructive/40 pl-4 italic text-muted-foreground my-4">
        "{chapter.cantQuote}"
      </blockquote>
      {chapter.cantBody.map((para, i) => (
        <p key={i} className="text-foreground/80 font-body leading-relaxed">{para}</p>
      ))}
    </div>

    {/* Story Transformation */}
    <div className="my-10 rounded-2xl border border-accent/20 bg-accent/5 p-6 md:p-8">
      <h3 className="font-heading text-lg font-bold text-accent mb-4 m-0">✨ The Transformation</h3>
      <p className="text-foreground/80 font-body leading-relaxed italic">{chapter.storyTransformation}</p>
    </div>

    {/* The Shift */}
    <div className="my-10 text-center">
      <div className="inline-flex items-center gap-3 bg-primary/10 border border-primary/20 rounded-full px-6 py-3">
        <ArrowRight className="w-5 h-5 text-primary" />
        <span className="font-heading font-bold text-primary text-sm uppercase tracking-widest">The Shift</span>
      </div>
      <p className="mt-4 text-lg font-body text-foreground/90 max-w-2xl mx-auto leading-relaxed">
        {chapter.shift}
      </p>
    </div>

    {/* I WILL section */}
    <div className="my-10 rounded-2xl border-2 border-accent/20 bg-accent/5 p-6 md:p-8">
      <div className="flex items-center gap-3 mb-4">
        <CheckCircle2 className="w-6 h-6 text-accent" />
        <h3 className="font-heading text-xl font-bold text-accent m-0">
          The "{chapter.willLetter}" in I WILL: {chapter.willWord}
        </h3>
      </div>
      <blockquote className="border-l-4 border-accent/40 pl-4 italic text-muted-foreground my-4">
        "{chapter.willQuote}"
      </blockquote>
      {chapter.willBody.map((para, i) => (
        <p key={i} className="text-foreground/80 font-body leading-relaxed">{para}</p>
      ))}
    </div>

    {/* Reflection Questions */}
    <InteractiveReflection
      guideSlug="i-cant-to-i-will"
      chapterIndex={chapterIndex}
      questions={chapter.reflection}
      totalChapters={totalChapters}
    />

    {/* Closing */}
    <div className="my-10 text-center border-t border-border/50 pt-8">
      <p className="text-lg font-body text-foreground/90 italic max-w-2xl mx-auto leading-relaxed">
        {chapter.closing}
      </p>
    </div>
  </motion.article>
);

const IWillEbook = () => {
  const [currentChapter, setCurrentChapter] = useState(0);

  return (
    <div className="min-h-screen">
      <Helmet>
        <title>From I CAN'T to I WILL™ Ebook | Coach Lyman Montgomery</title>
        <meta name="description" content="Read the free 6-chapter ebook based on Dr. Lyman Montgomery's transformative framework. Explore Inaction, Cost, Authority, Need, Trust — plus a business-owner capstone on self-sabotage." />
        <link rel="canonical" href={`${SITE_URL}/ebook/i-cant-to-i-will`} />
        <meta property="og:title" content="From I CAN'T to I WILL™ — Free Ebook" />
        <meta property="og:description" content="A 6-chapter guide to breaking the cycle of excuses and stepping into empowered leadership." />
        <meta property="og:url" content={`${SITE_URL}/ebook/i-cant-to-i-will`} />
        <meta property="og:type" content="book" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Book",
          name: "From I CAN'T to I WILL™",
          author: { "@type": "Person", name: "Dr. Lyman A. Montgomery", url: SITE_URL },
          description: "A 6-chapter transformative guide exploring how to break free from Inaction, Cost, Authority, Need, and Trust barriers — plus a business-owner capstone on self-sabotage.",
          url: `${SITE_URL}/ebook/i-cant-to-i-will`,
          inLanguage: "en",
          genre: ["Self-Help", "Leadership", "Coaching", "Business"],
          numberOfPages: 6,
          isAccessibleForFree: true,
        })}</script>
      </Helmet>
      <Header />
      <Breadcrumbs items={[{ label: "Ebook: From I CAN'T to I WILL™" }]} />
      <EbookProgressBar guideSlug="i-cant-to-i-will" totalChapters={chapters.length} />

      {/* Hero */}
      <section className="py-16 md:py-24 bg-gradient-to-b from-[hsl(225,35%,8%)] to-background">
        <div className="container mx-auto px-4">
          <motion.div
            variants={staggerContainer(0.1)}
            initial="hidden"
            animate="visible"
            className="max-w-3xl mx-auto text-center"
          >
            <motion.div variants={lineGrow} className="w-16 h-1 bg-primary mx-auto mb-6 rounded-full" />
            <motion.p variants={fadeUp} className="text-xs uppercase tracking-[0.25em] text-primary font-body font-bold mb-3">
              Free Ebook — 6 Chapters
            </motion.p>
            <motion.h1 variants={textReveal} className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
              From <span className="text-destructive">I CAN'T</span> to <span className="text-accent">I WILL</span>™
            </motion.h1>
            <motion.p variants={fadeUp} className="text-lg text-white/60 font-body leading-relaxed max-w-2xl mx-auto mb-8">
              Five chapters. Five lies that keep you stuck. Five shifts that set you free. Plus a bonus capstone for business owners. Based on the coaching framework by Dr. Lyman A. Montgomery.
            </motion.p>

            <motion.div variants={fadeUp} className="mb-10">
              <FreeGuideDialog
                title="Get the free I WILL eBook"
                description="Tell us where to reach you and your PDF downloads right away."
                submitLabel="Send me the eBook"
                onUnlocked={() => downloadIWillEbookPdf(chapters)}
                trigger={<Button size="lg" className="gap-2 font-body font-bold"><Download className="h-4 w-4" />Download Free PDF</Button>}
              />
            </motion.div>

            {/* Table of Contents */}
            <motion.div variants={fadeUp} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 max-w-4xl mx-auto">
              {chapters.map((ch, i) => (
                <button
                  key={ch.number}
                  onClick={() => {
                    setCurrentChapter(i);
                    document.getElementById("ebook-reader")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className={`rounded-xl p-3 border text-center transition-all duration-300 ${
                    currentChapter === i
                      ? "border-primary bg-primary/20 text-white"
                      : "border-white/10 bg-white/5 text-white/60 hover:border-primary/40 hover:text-white"
                  }`}
                >
                  <span className="block text-xs font-body font-bold uppercase tracking-wider text-primary">Ch {ch.number}</span>
                  <span className="block text-sm font-heading font-bold mt-1">{ch.cantWord}</span>
                </button>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Reader */}
      <section id="ebook-reader" className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <AnimatePresence mode="wait">
              <ChapterContent chapter={chapters[currentChapter]} chapterIndex={currentChapter} totalChapters={chapters.length} />
            </AnimatePresence>
            <ChapterNav
              current={currentChapter}
              total={chapters.length}
              onPrev={() => setCurrentChapter(c => Math.max(0, c - 1))}
              onNext={() => setCurrentChapter(c => Math.min(chapters.length - 1, c + 1))}
            />
          </div>
        </div>
      </section>

      {/* CTA */}
      <ScrollReveal>
        <section className="py-16 bg-gradient-to-b from-background to-[hsl(225,35%,8%)]">
          <div className="container mx-auto px-4 text-center">
            <h2 className="font-heading text-2xl md:text-3xl font-bold mb-4">Ready to Break the Cycle?</h2>
            <p className="text-muted-foreground font-body mb-8 max-w-xl mx-auto">
              This ebook is just the beginning. Work with Dr. Montgomery directly through coaching, membership, or a free strategy call.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/strategy-call">
                <Button size="lg" className="gap-2 font-semibold">
                  Book a Free Strategy Call <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link to="/focus-driven-coaching">
                <Button size="lg" variant="outline" className="gap-2 font-semibold">
                  Explore Coaching <BookOpen className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </ScrollReveal>

      <Footer />
    </div>
  );
};

export default IWillEbook;

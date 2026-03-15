import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { motion, AnimatePresence } from "framer-motion";
import { fadeUp, staggerContainer, textReveal, lineGrow } from "@/lib/motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import ScrollReveal from "@/components/ScrollReveal";
import { BookOpen, ChevronRight, ChevronLeft, ArrowRight, Cross, Users, Church, MessageCircle, ClipboardList, AlertTriangle, Lightbulb, BookMarked, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "react-router-dom";

const SITE_URL = "https://coachlyman.com";

interface ConversationStarter {
  situation: string;
  question: string;
}

interface RedFlag {
  sign: string;
  response: string;
}

interface WorkshopActivity {
  title: string;
  duration: string;
  instructions: string;
  discussionQuestions: string[];
}

interface Chapter {
  number: number;
  proofLetter: string;
  title: string;
  subtitle: string;
  storyOpener: string;
  body: string[];
  storyTransformation: string;
  conversationStarters: ConversationStarter[];
  redFlags: RedFlag[];
  actionSteps: { forLeader: string[]; forStudent: string[] };
  scriptureAnchors: { verse: string; application: string }[];
  workshopActivity: WorkshopActivity;
  reflection: string[];
  closing: string;
}

const chapters: Chapter[] = [
  {
    number: 1,
    proofLetter: "P",
    title: "Purpose Check",
    subtitle: "Helping students clarify WHY they joined — and align it with calling",
    storyOpener: "I remember sitting in the interest meeting my sophomore year, looking around the room at 40 other young men all chasing the same thing — belonging. But nobody called it that. We called it 'legacy.' We called it 'brotherhood.' We called it 'networking.' It took me years to admit the truth: I walked into that room because I was searching for purpose, and I didn't know the church had language for what I was feeling. I wasn't running from God. I was running toward identity — and the chapter got to the conversation before the sanctuary did.",
    body: [
      "Every student who walks into an interest meeting is answering a question — even if they can't articulate it yet. The question isn't 'Should I go Greek?' The question is: 'Who am I becoming, and who will walk with me while I figure it out?'",
      "As a pastor or youth leader, your job isn't to answer that question for them. It's to help them hear it clearly enough to answer it for themselves. The Purpose Check is the first pillar of P.R.O.O.F.™ because everything else flows from it.",
      "When a student says 'I want to pledge,' most church leaders hear a statement. But it's actually an invitation. They're telling you what matters to them — community, legacy, service, identity. These are the same things Scripture speaks to powerfully. The tragedy isn't that students want these things. The tragedy is when the church treats the wanting as sin instead of treating it as a doorway to deeper discipleship.",
      "Purpose alignment doesn't mean the student's chapter purpose and their God-given purpose must be identical. It means the student should be able to articulate how they relate. A student who can say 'My sorority's commitment to scholarship and service reinforces my calling to teach and serve in ministry' has done the work. A student who can only say 'Everyone in my family is a Delta' hasn't — yet. And that's where your coaching comes in.",
    ],
    storyTransformation: "I had a mentor — not my pastor, because my pastor wouldn't touch the subject — who sat me down during my process and asked one question: 'What are you really looking for?' I gave him the rehearsed answer about leadership and legacy. He nodded. Then he asked again. 'No, Lyman. What are you really looking for?' That second question cracked me open. I was looking for a father figure. I was looking for men who would hold me accountable without judging me. I was looking for proof that I mattered. He didn't tell me to quit. He helped me see that what I was looking for was also what God was offering — and that both could coexist if I was honest about it.",
    conversationStarters: [
      { situation: "Student announces they're going through intake", question: "That's exciting — tell me what drew you to this organization specifically. What are you hoping it gives you that you don't have right now?" },
      { situation: "Parent calls concerned about their child pledging", question: "I hear your concern. Before we talk about what to do, can you help me understand — has your child told you what they're looking for in this experience?" },
      { situation: "Student seems to be drifting from ministry during pledge process", question: "I've noticed you've been away for a few weeks. No judgment — I just want to check in. How are you doing spiritually right now, honestly?" },
      { situation: "Student is torn between church obligations and chapter obligations", question: "Let's not make this about choosing sides. Can we map out what both communities are asking of you and find where they overlap?" },
    ],
    redFlags: [
      { sign: "Student can't articulate why they want to join beyond 'everyone does it'", response: "Don't challenge the desire — explore it. 'What would it mean for you specifically? What do you imagine your life looking like inside this organization?'" },
      { sign: "Student's only reason is family legacy or social pressure", response: "Gently distinguish between honoring legacy and being owned by it. 'Your family's legacy is beautiful. But God also has a unique legacy for YOU. Have you spent time asking what that is?'" },
      { sign: "Student expresses fear of missing out rather than genuine desire", response: "Name the FOMO without shaming it. 'It's normal to feel like you'll miss out. But joining out of fear is different from joining out of purpose. Which one is driving you right now?'" },
    ],
    actionSteps: {
      forLeader: [
        "Schedule a 30-minute 'Purpose Conversation' with any student considering Greek life — before they start the process, not after",
        "Create a one-page 'Purpose Reflection' worksheet students can complete before their interest meeting",
        "Host a 'Calling & Community' panel with Greek-letter members who are active in ministry",
        "Study the stated mission and values of the Divine Nine organizations to understand their language of purpose",
      ],
      forStudent: [
        "Write a one-page letter to yourself explaining why you want to join — be brutally honest",
        "Ask three people who know you well: 'Does this decision align with who you're becoming?'",
        "Identify three ways your potential chapter's mission connects to your spiritual gifts",
        "Pray specifically about this decision for 7 consecutive days before making it",
      ],
    },
    scriptureAnchors: [
      { verse: "Jeremiah 29:11", application: "God has plans for you — including plans for community. The question isn't whether you need belonging, but whether you're seeking it with intention." },
      { verse: "Proverbs 19:21", application: "Many are the plans in a person's heart, but it is the Lord's purpose that prevails. Help students hold their plans loosely while holding God's purpose tightly." },
      { verse: "Ephesians 2:10", application: "We are God's handiwork, created for good works prepared in advance. Greek-letter service can be one expression of those prepared works." },
    ],
    workshopActivity: {
      title: "The Purpose Mapping Exercise",
      duration: "25 minutes",
      instructions: "Give each participant two columns on a sheet. Left column: 'What I'm looking for in Greek life.' Right column: 'What God has already promised me.' After 10 minutes of individual writing, pair up and compare lists. Where do the columns overlap? Where do they diverge? Discuss as a group.",
      discussionQuestions: [
        "Were you surprised by how much overlap there was between your two columns?",
        "Is there anything on the 'Greek life' column that God hasn't already offered you? If so, why do you think that is?",
        "How would your decision change if you approached it as a calling rather than a choice?",
      ],
    },
    reflection: [
      "When a student tells you they want to pledge, what is your instinctive first reaction? Is it pastoral or personal?",
      "Have you ever asked a Greek-letter student to share how their chapter experience deepened their faith?",
      "What would change in your ministry if you treated Greek life as a discipleship opportunity rather than a threat?",
    ],
    closing: "Purpose isn't something you find in an organization. It's something you bring to it. Your role as a leader isn't to direct the student's decision — it's to make sure they bring their full, God-given purpose into whatever room they walk into.",
  },
  {
    number: 2,
    proofLetter: "R",
    title: "Real Talk",
    subtitle: "Creating safe space for honest conversations about pressure, hazing, and spiritual drift",
    storyOpener: "There was a night during my process that I'll never forget — not because of what happened to me, but because of what I couldn't tell anyone about it. I sat in my dorm room at 2 AM, exhausted, conflicted, and wondering if God was disappointed in me. I wanted to call my pastor. But I already knew what he'd say: 'I told you so.' So I called nobody. I prayed alone. And I made a silent vow that if I ever became a leader, I would be the person students could call at 2 AM without fear of judgment. That vow is why this guide exists.",
    body: [
      "Real Talk is the hardest pillar because it requires something most churches struggle with: unconditional safety. Not unconditional agreement — safety. A student needs to know they can tell you the truth about what's happening without you weaponizing their honesty against them.",
      "Let's be direct about what students face: pressure to drink, pressure to conform, sleep deprivation, psychological stress, physical hazing (despite every organization's official anti-hazing policy), sexual pressure, academic neglect, and — for many — a genuine spiritual crisis. These are real. They are common. And students are far less likely to tell you about them if they think you'll use their vulnerability as evidence for your predetermined conclusion.",
      "The church's typical response to Greek life falls into two failing categories: blanket condemnation ('It's demonic, stay away') or total avoidance ('That's not a church matter'). Both responses abandon the student. Condemnation pushes them underground. Avoidance tells them their struggle doesn't matter to God's people.",
      "Real Talk means sitting in the mess. It means hearing a student say 'I was hazed' and not responding with 'Well, you chose this.' It means hearing 'I'm struggling with my faith' and not responding with 'That's what happens when you join a worldly organization.' Real Talk meets people where they are — which, if you recall, is exactly what Jesus did.",
      "Your role in Real Talk isn't to rescue the student from Greek life. It's to make sure they don't lose themselves — or their faith — inside it.",
    ],
    storyTransformation: "Years later, I became that 2 AM phone call for a young man named Marcus. He called me during his pledge process, voice shaking, and said, 'Dr. Lyman, I don't know if I can do this. But I don't know if I can quit either.' I didn't give him advice. I asked him questions. I prayed with him. I told him my own story. And I said the words nobody had said to me: 'Whatever you decide, I'm still here. And so is God.' Marcus finished his process. He also finished his theology degree. He's now a youth pastor in Atlanta — and every fall, he hosts a 'Real Talk' session for freshmen considering Greek life. The cycle broke because one leader refused to judge.",
    conversationStarters: [
      { situation: "You suspect a student is being hazed", question: "I care about you — not my opinion about your organization. Something seems off. Can you tell me what's really going on, knowing that whatever you say stays between us?" },
      { situation: "Student is drinking or partying more since joining", question: "I've noticed a shift. I'm not here to lecture — I'm here to listen. Are you making choices right now that feel like yours, or choices that feel like someone else's?" },
      { situation: "Student expresses guilt about enjoying Greek life", question: "Why do you feel guilty? Is it because something is actually wrong, or because someone told you it should feel wrong?" },
      { situation: "Student stopped attending church entirely", question: "I miss you, and I mean that genuinely. I'm not asking you to come back — I'm asking if you're okay. Are you still connecting with God, even if it doesn't look like church right now?" },
    ],
    redFlags: [
      { sign: "Sudden personality change — withdrawn, anxious, secretive", response: "Don't interrogate. Create space. 'You seem different lately, and I want you to know this is a judgment-free zone. Whenever you're ready to talk, I'm here.'" },
      { sign: "Academic performance dropping significantly", response: "Address the symptom without assuming the cause. 'Your grades are part of your stewardship. Let's figure out what's pulling your focus and build a plan.'" },
      { sign: "Student defends clearly harmful behavior as 'tradition'", response: "Challenge the framing gently. 'Tradition can be beautiful, but tradition doesn't make something right. Can we look at this specific thing through God's eyes together?'" },
      { sign: "Physical signs of distress — weight loss, bruises, exhaustion", response: "This crosses into mandatory reporting territory. Know your institution's policies. 'I care about your safety more than your privacy on this one. Let me help you get support.'" },
    ],
    actionSteps: {
      forLeader: [
        "Establish a confidential 'open door' policy specifically for students in Greek life — make it known and repeat it often",
        "Learn the difference between organizational hazing and individual misconduct so you can respond accurately",
        "Partner with campus counseling services to know referral pathways for students in crisis",
        "Create a 'Real Talk' small group that meets bi-weekly during pledge seasons (spring and fall)",
      ],
      forStudent: [
        "Identify one person outside your chapter who you can be 100% honest with — a pastor, mentor, counselor, or family member",
        "Set three personal boundaries before your process begins — write them down and review them weekly",
        "If you experience something that violates your conscience, document it privately and tell your trusted person",
        "Maintain at least one spiritual practice throughout your process — prayer, journaling, or Scripture reading — even if it's just 5 minutes",
      ],
    },
    scriptureAnchors: [
      { verse: "James 5:16", application: "Confess your sins to each other and pray for each other so that you may be healed. Confession requires safety. Are you creating spaces where students can confess their struggles?" },
      { verse: "Galatians 6:2", application: "Carry each other's burdens. You can't carry a burden you refuse to hear about. Real Talk starts with real listening." },
      { verse: "1 John 4:18", application: "Perfect love drives out fear. If students are afraid to tell you the truth, the problem isn't their Greek organization — it's the culture of your ministry." },
    ],
    workshopActivity: {
      title: "The Safe Space Simulation",
      duration: "30 minutes",
      instructions: "Pair leaders up. One plays a student who is going through a difficult pledge process. The other plays the pastor/youth leader. Give the 'student' a scenario card (examples: 'I was told to drink until I threw up,' 'I missed church for 6 weeks,' 'My grades are failing but I can't quit now'). The leader must respond without judgment, advice-giving, or condemnation — only with empathy, questions, and presence. Debrief: How hard was it to listen without fixing?",
      discussionQuestions: [
        "What was your instinct when you heard the student's scenario? Did you want to fix, judge, or rescue?",
        "How did it feel to sit with discomfort without offering a solution?",
        "What would you need from a leader if you were the student in that scenario?",
      ],
    },
    reflection: [
      "If a student told you they were being hazed, what would your first three words be? Are those words safe?",
      "Have you created a ministry culture where vulnerability is rewarded or punished?",
      "What is the 2 AM phone call you never received but desperately needed?",
    ],
    closing: "Real Talk isn't a program. It's a posture. It says: 'You can bring your whole truth into this space, and you won't be punished for it.' That posture saves students. That posture saves faith. That posture is the gospel in action.",
  },
  {
    number: 3,
    proofLetter: "O",
    title: "Open Eyes",
    subtitle: "Teaching leaders to recognize warning signs — and respond with wisdom, not panic",
    storyOpener: "My mother was the first person to see it. Not my pastor, not my academic advisor — my mother. She called me three weeks into my process and said, 'Lyman, you sound different.' I denied it. She pressed. 'You're not sleeping. You're not eating. You haven't mentioned God in a month. Something is wrong.' She was right. Everything was wrong. But I was too deep in the fog to see it myself. I needed someone with open eyes who loved me enough to name what I couldn't see — without making me feel like a failure for being in it.",
    body: [
      "Open Eyes is the recognition pillar. Before you can coach a student through anything, you have to see what's actually happening. Not what you assume is happening based on your theology of Greek life. Not what you fear is happening based on secondhand stories. What is actually, observably, specifically happening with this particular student.",
      "Most pastors and youth leaders miss warning signs because they're looking for the wrong things. They look for theological compromise — 'Are they worshipping idols?' — when they should be looking for human distress signals: isolation, exhaustion, personality shifts, academic decline, emotional volatility, and spiritual numbness.",
      "Open Eyes also means seeing the positive. Some students genuinely thrive in Greek life. Their leadership grows. Their service deepens. Their community expands. Their faith integrates. If you only look for negatives, you'll find them — or manufacture them. A leader with Open Eyes sees the full picture.",
      "This pillar also addresses something most guides won't: sometimes the problem isn't the fraternity or sorority. Sometimes the problem is pre-existing — depression, family trauma, identity confusion, spiritual doubt — and Greek life simply surfaces it. A student who was already struggling may not need to leave their chapter. They may need counseling, mentorship, and pastoral care that addresses the root, not the symptom.",
    ],
    storyTransformation: "After my mother's phone call, I didn't quit. But I did something harder — I got honest. I called my mentor and told him everything. The exhaustion. The pressure. The moments I questioned if God had abandoned me. He listened. Then he said something I'll never forget: 'God didn't abandon you, Lyman. You just stopped looking for Him in this part of your life. He's still there — even in the hard parts.' That reframe changed everything. I didn't separate my faith from my fraternity experience. I integrated them. And the men who walked through that process with me? Three of them are pastors today.",
    conversationStarters: [
      { situation: "You notice a student has lost weight or looks exhausted", question: "Hey, I'm asking this because I care — not because I'm trying to get information. How are you taking care of yourself right now?" },
      { situation: "A parent reports their child has changed since joining", question: "Let's distinguish between normal growth and concerning change. Can you give me specific examples of what's different?" },
      { situation: "Student seems emotionally flat or disengaged during worship", question: "I've noticed you seem distant lately. That's not a criticism — it's a concern. What's taking up your emotional energy right now?" },
    ],
    redFlags: [
      { sign: "Student's social circle has completely changed — they've cut off all non-Greek friends", response: "Isolation from previous community is a major warning sign. 'Having new friends is great. Losing old ones isn't. Are you choosing to step back, or does it feel like you have to?'" },
      { sign: "Student becomes defensive or angry when asked about their experience", response: "Defensiveness often masks distress. Don't escalate. 'I hear you, and I'm not attacking your organization. I'm checking on you. Those are different things.'" },
      { sign: "Student who was previously vocal about faith becomes silent", response: "Name it without shaming. 'You used to talk about God with fire. I miss that version of you. Is your faith changing, or is something keeping you from expressing it?'" },
    ],
    actionSteps: {
      forLeader: [
        "Create a simple observation checklist: attendance patterns, emotional state, physical appearance, academic engagement, spiritual participation",
        "Check in with Greek-life students at least twice a month during active semesters — not to monitor, but to connect",
        "Build relationships with chapter advisors and campus Greek life offices so you have context for what students are experiencing",
        "Know the difference between a student who needs pastoral care and a student who needs professional help — and have referral resources ready",
      ],
      forStudent: [
        "Choose an 'Open Eyes Partner' — someone outside your chapter who has permission to tell you the truth about what they see",
        "Keep a weekly journal during your process: rate your spiritual, emotional, physical, and academic health on a 1–10 scale",
        "Set a personal 'red line' — one thing that, if it happens, signals you need to seek help immediately",
        "Schedule a monthly check-in with a mentor or counselor, even if everything feels fine",
      ],
    },
    scriptureAnchors: [
      { verse: "Proverbs 27:6", application: "Faithful are the wounds of a friend. Open Eyes means being willing to name hard truths because you love someone, not because you want to control them." },
      { verse: "Matthew 7:3–5", application: "Before you point out the speck in a student's eye, examine the log in your own. Are your concerns about them, or about your assumptions?" },
      { verse: "Hebrews 10:24", application: "Spur one another on toward love and good deeds. Open Eyes isn't surveillance — it's spurring. You're watching so you can encourage, not so you can condemn." },
    ],
    workshopActivity: {
      title: "The Warning Signs Gallery Walk",
      duration: "20 minutes",
      instructions: "Post 8 scenario cards around the room. Each describes a student's behavior over 6 weeks (e.g., 'Week 1: Excited and energetic. Week 3: Missing Bible study. Week 5: Failing two classes. Week 6: Says everything is fine.'). Participants walk the room in pairs, read each scenario, and answer: What do you see? What might be causing it? What would you do? Gather and discuss as a group.",
      discussionQuestions: [
        "Which scenario was hardest to assess? Why?",
        "In how many scenarios was the chapter itself the problem vs. the student's pre-existing struggles?",
        "How do you balance concern with trust? When do you intervene vs. when do you observe?",
      ],
    },
    reflection: [
      "Are you watching your students with eyes of love or eyes of suspicion?",
      "When was the last time you noticed something positive about a Greek-letter student's growth?",
      "If someone had been watching you at that age, what would they have seen that you were too close to see yourself?",
    ],
    closing: "Open Eyes see the whole person — not just the letters on their chest. When you learn to observe without judgment, you earn the trust to speak into what you see. That trust is the foundation of every conversation that follows.",
  },
  {
    number: 4,
    proofLetter: "O",
    title: "Ownership",
    subtitle: "Guiding students to own their choices without abandoning their faith OR their organization",
    storyOpener: "I'll be honest — there was a season where I blamed everything on my fraternity. When my grades slipped, it was because of chapter obligations. When I missed church, it was because of community service events. When I was exhausted, it was because of the process. My mentor listened to me blame my organization for six straight months. Then he looked at me and said, 'Lyman, you chose this. You're not a victim of your fraternity — you're a steward of it. So steward it.' That one sentence rewired my entire relationship with Greek life. I stopped being passive. I started leading — in my chapter AND in my faith.",
    body: [
      "Ownership is the turning point in the P.R.O.O.F.™ framework. It's where coaching moves from observation to activation. The first three pillars — Purpose, Real Talk, Open Eyes — are about understanding. Ownership is about responsibility.",
      "Many students enter Greek life in a reactive posture. They react to peer pressure. They react to chapter expectations. They react to family opinions. They react to church judgments. Ownership means shifting from reaction to intention. A student who owns their Greek experience makes active choices instead of passive accommodations.",
      "For pastors and youth leaders, coaching Ownership means resisting two temptations. The first is rescuing — making decisions for the student because you think you know better. The second is condemning — withdrawing support because the student made a choice you disagree with. Neither produces mature disciples.",
      "Ownership also applies to you as a leader. Own your gaps. If you've been avoiding this conversation, own that. If you've been judgmental, own that. If you don't understand Greek life well enough to coach through it, own that — and then learn. Students can smell inauthenticity. They respect leaders who say 'I don't know, but I'm willing to learn' far more than leaders who pretend to have answers they don't have.",
      "The goal of Ownership coaching isn't to make the student choose between their chapter and their church. It's to help them show up fully in both — bringing their faith into their fraternity and their fraternity experience into their faith community, without compartmentalizing either one.",
    ],
    storyTransformation: "After my mentor's challenge, I did something radical — I started a Bible study in my chapter house. Not a church-sponsored event. Not something my pastor organized. Something I owned. Five brothers showed up the first week. By the end of the semester, we had twelve. Some of those men hadn't opened a Bible since high school. My chapter didn't make me less faithful. My ownership of my faith inside my chapter made both stronger. And it started because one mentor refused to rescue me and instead challenged me to lead.",
    conversationStarters: [
      { situation: "Student is blaming their chapter for everything going wrong", question: "I hear that the chapter is demanding a lot. And I also know you chose to join. What would it look like to take ownership of how you show up — in your chapter and in your faith?" },
      { situation: "Student feels caught between chapter and church obligations", question: "Let's stop treating this as either/or. What would it look like for you to be a leader in both spaces? What would you bring from one into the other?" },
      { situation: "Student wants to quit their chapter out of guilt", question: "Before you decide, let's separate guilt from conviction. Is God asking you to leave, or is someone else's expectation making you feel like you should?" },
    ],
    redFlags: [
      { sign: "Student refuses to take any responsibility for their situation", response: "Compassionately challenge the narrative. 'I believe you're going through something hard. I also believe you have more power in this situation than you're seeing right now. Can we explore that together?'" },
      { sign: "Student is using faith as an excuse to avoid difficult chapter responsibilities", response: "Name the avoidance gently. 'Sometimes we use spiritual language to avoid hard things. Is 'God is telling me to step back' actually a conviction, or is it a way to avoid discomfort?'" },
      { sign: "Student compartmentalizes completely — different person in chapter vs. church", response: "Address the split. 'You don't have to be two people. What would it look like to be the same person in your chapter house and in this sanctuary?'" },
    ],
    actionSteps: {
      forLeader: [
        "Ask students: 'What's ONE thing you can do this week to bring your faith into your chapter experience?' — and follow up",
        "Stop positioning church and chapter as competitors. Celebrate when students lead in both spaces",
        "Share your own stories of ownership — times you had to take responsibility for choices the church didn't fully endorse",
        "Create a 'Leadership Integration' session where Greek students discuss how to lead with faith inside their organizations",
      ],
      forStudent: [
        "Write a personal covenant: 'As a member of [organization] AND a follower of Christ, I commit to…'",
        "Identify one area where you've been passive and make an active decision this week",
        "Start something faith-based within your chapter — a prayer group, service project, or discussion series",
        "Have an honest conversation with a chapter leader about your faith — you might be surprised by their response",
      ],
    },
    scriptureAnchors: [
      { verse: "Romans 14:12", application: "Each of us will give an account of ourselves to God. Not your chapter. Not your pastor. You. Ownership starts with accountability to the One who matters most." },
      { verse: "1 Peter 4:10", application: "Each of you should use whatever gift you have received to serve others. Your chapter is a mission field. What gifts are you bringing to it?" },
      { verse: "Colossians 3:23", application: "Whatever you do, work at it with all your heart, as working for the Lord. If you're going to be Greek, be Greek with excellence — and let that excellence glorify God." },
    ],
    workshopActivity: {
      title: "The Ownership Audit",
      duration: "25 minutes",
      instructions: "Each participant draws a circle divided into four quadrants: Faith, Chapter, Academics, Relationships. In each quadrant, write one thing you've been passive about and one thing you'd like to own. Share with a partner. Then write one action step per quadrant that you'll take this week. Close with partner prayer over each other's action steps.",
      discussionQuestions: [
        "Which quadrant was hardest to address? Why?",
        "Is there a connection between the areas where you're passive in faith and where you're passive in your chapter?",
        "What would change if you approached your chapter experience as a ministry assignment from God?",
      ],
    },
    reflection: [
      "Where have you been blaming someone else — your chapter, your church, your family — for something that's actually yours to own?",
      "If a student started a Bible study in their chapter house, would your church celebrate it or feel threatened by it?",
      "What would change in your ministry if you saw every Greek-letter student as a potential campus missionary?",
    ],
    closing: "Ownership isn't about being perfect. It's about being intentional. A student who owns their faith inside their fraternity is more powerful than a student who hides their faith outside of it. Your job is to help them see that.",
  },
  {
    number: 5,
    proofLetter: "F",
    title: "Faith Forward",
    subtitle: "Building a practical plan for thriving in both faith and fraternity",
    storyOpener: "I crossed into my fraternity on a Saturday. I was back in church on Sunday. Not because someone told me to — because by that point, I'd built a faith practice that wasn't dependent on my pastor's approval or my chapter's schedule. I'd learned to pray in my dorm room at 5 AM. I'd memorized Scripture that sustained me during the hardest nights of my process. I'd found brothers in my chapter who shared my faith — and we held each other accountable. None of this happened by accident. It happened because someone helped me build a plan. That plan is what this chapter gives to your students.",
    body: [
      "Faith Forward is the action pillar. It's where everything you've discussed, observed, and owned becomes a concrete, sustainable plan. Without this pillar, the previous four are just good conversations. With it, they become transformation.",
      "The Faith Forward plan has four components: Rhythm, Accountability, Integration, and Witness. These form the infrastructure that keeps a student's faith alive and growing inside their Greek experience — not in spite of it.",
      "Rhythm means establishing non-negotiable spiritual practices. Not 'try to read your Bible when you can.' Specific commitments: 'I will spend 10 minutes in Scripture every morning before chapter activities. I will pray before every meeting. I will worship weekly — either at church or in my personal space.' Rhythm survives pressure because it's built into the schedule, not added on top of it.",
      "Accountability means choosing people — inside and outside the chapter — who have permission to ask hard questions. 'Are you reading? Are you praying? Are you compromising? Are you growing?' Every student needs at least two accountability partners: one who understands Greek life and one who doesn't.",
      "Integration means refusing to compartmentalize. The student who is a servant leader in their chapter but silent about faith in their chapter house hasn't integrated. The student who prays in church but parties without boundaries at chapter events hasn't integrated. Integration means living one life, not two.",
      "Witness means allowing your faith to be visible — not performative, but authentic. When brothers or sisters see you pray before a meal, when you choose not to drink at an event, when you serve with genuine joy — that's witness. Greek-letter organizations are full of people searching for exactly what faith offers. Your students may be the only Bible some of their chapter members ever read.",
    ],
    storyTransformation: "Twenty-three years after I crossed, I received a message from a man I'll call James. He'd been in my chapter — not someone I was close to, honestly. His message said: 'Dr. Lyman, you probably don't remember me. But I remember you praying before we ate dinner at the chapter house. I thought it was corny at the time. I want you to know that I accepted Christ six years ago, and the seed was planted by watching you pray over a plate of cafeteria food. Thank you for not hiding.' I cried for an hour. Not because of what I did — but because of what God did with the little I offered. That's Faith Forward. It's not about grand gestures. It's about consistent, quiet, unashamed presence.",
    conversationStarters: [
      { situation: "Student has successfully navigated their process and crossed", question: "Congratulations! Now the real work begins. Let's build a plan for how you're going to thrive — spiritually, academically, and in your chapter — for the next 12 months." },
      { situation: "Student wants to be a faith leader in their chapter", question: "I love that. Let's be strategic about it. What's one small thing you can start this week that would be authentic to you and welcoming to your chapter?" },
      { situation: "Student feels like their faith is a liability in their chapter", question: "Your faith is never a liability — but how you express it matters. Let's talk about being a witness without being a sermon. What does authentic faith look like for YOU in that context?" },
    ],
    redFlags: [
      { sign: "Student claims to have a 'plan' but has no specifics", response: "Push for concrete commitments. 'A plan without specifics is a wish. Let's turn this into something you can actually follow. What will you do tomorrow morning?'" },
      { sign: "Student wants to be a witness but is afraid of judgment from chapter members", response: "Normalize the fear while building courage. 'Fear of judgment is human. But hiding your faith is exhausting. What's one small way you could be yourself this week?'" },
      { sign: "Student's faith practice has become performative — going through motions without connection", response: "Address the heart. 'You're doing all the right things on the outside. How's your actual relationship with God right now — not the performance, the real thing?'" },
    ],
    actionSteps: {
      forLeader: [
        "Help each Greek-letter student create a written 'Faith Forward Plan' with specific rhythms, accountability partners, and integration goals",
        "Host a quarterly 'Greek & God' gathering — a safe space for Greek-letter students across organizations to worship, fellowship, and encourage each other",
        "Connect students with older Greek-letter members who are thriving in both faith and chapter life as mentors",
        "Celebrate faith milestones publicly — when a student starts a chapter Bible study or leads a service project, recognize it from the pulpit",
        "Consider bringing Dr. Lyman's Sacred Greeks™ training to your campus, church, or conference for comprehensive leader equipping",
      ],
      forStudent: [
        "Write your Faith Forward Plan this week: daily rhythm, weekly rhythm, monthly rhythm, and one integration goal",
        "Choose your two accountability partners — one Greek, one not — and have your first check-in within 7 days",
        "Identify one way to serve in your chapter that aligns with your spiritual gifts",
        "Commit to one year of consistent faith practice inside your Greek experience before evaluating whether they can coexist — give it a real chance",
        "Read 'Sacred, Not Sinful' by Dr. Montgomery Lyman for the full theological framework that supports your journey",
      ],
    },
    scriptureAnchors: [
      { verse: "Matthew 5:14–16", application: "You are the light of the world. A city on a hill cannot be hidden. Your chapter house is a hill. Your chapter meetings are a hill. Let your light shine there — not to judge, but to illuminate." },
      { verse: "Philippians 1:6", application: "He who began a good work in you will carry it on to completion. Your faith journey inside Greek life isn't finished. Trust the process — God's process, not just your chapter's." },
      { verse: "2 Timothy 1:7", application: "God has not given us a spirit of fear, but of power, love, and self-discipline. You don't need to be afraid of being faithful in any environment. You were built for this." },
    ],
    workshopActivity: {
      title: "The Faith Forward Plan Builder",
      duration: "30 minutes",
      instructions: "Provide each participant with the Faith Forward Plan template (four sections: Rhythm, Accountability, Integration, Witness). Guide them through filling each section with specific, measurable commitments. Pair participants to share plans and pray over each other's commitments. Close with a group commissioning prayer: 'We send you into your chapters as ambassadors of Christ. Go with power, love, and self-discipline.'",
      discussionQuestions: [
        "Which of the four components (Rhythm, Accountability, Integration, Witness) is your strongest? Your weakest?",
        "What's the one commitment on your plan that scares you the most? That's probably the one that matters most.",
        "How will you know, six months from now, if your Faith Forward plan is working?",
      ],
    },
    reflection: [
      "If your students followed your example of faith integration, would they learn to bring God into every space — or only into church?",
      "What legacy are you building for the next generation of Greek-letter Christians? Is it a legacy of fear or a legacy of faith?",
      "Twenty years from now, what do you want a student to say you taught them about navigating faith and fraternity?",
    ],
    closing: "Faith Forward isn't the end of the journey — it's the beginning of living it fully. You've checked your purpose. You've created safe space. You've opened your eyes. You've taken ownership. Now it's time to move forward — with faith as your compass and your fraternity as one of the many mission fields God has placed you in. Go forward. Go faithfully. Go with P.R.O.O.F.™",
  },
];

const PROOF_COLORS: Record<string, string> = {
  P: "bg-amber-500/10 text-amber-600 border-amber-500/30",
  R: "bg-rose-500/10 text-rose-600 border-rose-500/30",
  O: "bg-sky-500/10 text-sky-600 border-sky-500/30",
  F: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
};

export default function ProofPastoralGuide() {
  const [currentChapter, setCurrentChapter] = useState(0);
  const chapter = chapters[currentChapter];
  const progress = ((currentChapter + 1) / chapters.length) * 100;

  return (
    <>
      <Helmet>
        <title>P.R.O.O.F.™ Pastoral Guide — Coaching Students Through Greek Life with Faith | Coach Lyman</title>
        <meta name="description" content="A 3-in-1 guide for pastors and youth leaders: practical playbook, deep pastoral resource, and workshop tool for coaching students through Greek life using the P.R.O.O.F.™ framework." />
        <link rel="canonical" href={`${SITE_URL}/ebook/proof-pastoral-guide`} />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Book",
          name: "The P.R.O.O.F.™ Pastoral Guide: Coaching Students Through Greek Life with Faith",
          author: { "@type": "Person", name: "Dr. Montgomery Lyman" },
          bookFormat: "EBook",
          numberOfPages: 5,
          genre: "Faith-based Leadership",
          url: `${SITE_URL}/ebook/proof-pastoral-guide`,
        })}</script>
      </Helmet>
      <Header />
      <main className="min-h-screen bg-background">
        <Breadcrumbs items={[
          { label: "Home", href: "/" },
          { label: "Free Gifts", href: "/gifts" },
          { label: "P.R.O.O.F.™ Pastoral Guide" },
        ]} />

        {/* Hero */}
        <section className="relative py-16 md:py-24 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[hsl(var(--navy))] via-[hsl(var(--navy)/0.95)] to-[hsl(var(--navy)/0.85)]" />
          <div className="relative container mx-auto px-4 text-center max-w-3xl">
            <motion.div variants={staggerContainer()} initial="hidden" animate="visible" className="space-y-6">
              <motion.div variants={fadeUp}>
                <Badge className="bg-primary/20 text-primary-foreground border-primary/30 text-xs mb-4">Free Pastoral Resource · 3-in-1 Guide</Badge>
              </motion.div>
              <motion.h1 variants={textReveal} className="text-3xl md:text-5xl font-bold text-primary-foreground leading-tight">
                The P.R.O.O.F.™ Guide
              </motion.h1>
              <motion.p variants={fadeUp} className="text-lg md:text-xl text-primary-foreground/80">
                Coaching Students Through Greek Life with Faith
              </motion.p>
              <motion.p variants={fadeUp} className="text-sm text-primary-foreground/60 max-w-xl mx-auto">
                A complete 3-in-1 resource for pastors, youth leaders, and campus ministers — practical playbook, deep pastoral resource, and ready-to-use workshop guide. Woven with Dr. Lyman's personal Greek life journey.
              </motion.p>
              <motion.div variants={lineGrow} className="h-px bg-primary-foreground/20 mx-auto w-48" />
              <motion.div variants={fadeUp} className="flex flex-wrap justify-center gap-3 text-xs text-primary-foreground/50">
                <span className="flex items-center gap-1"><Church className="w-3 h-3" /> For Pastors & Youth Leaders</span>
                <span className="flex items-center gap-1"><Users className="w-3 h-3" /> Campus Ministers</span>
                <span className="flex items-center gap-1"><Cross className="w-3 h-3" /> P.R.O.O.F.™ Framework</span>
                <span className="flex items-center gap-1"><GraduationCap className="w-3 h-3" /> 5 Chapters</span>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Progress */}
        <div className="sticky top-16 z-30 bg-background/95 backdrop-blur border-b border-border">
          <div className="container mx-auto px-4 py-2 flex items-center gap-3">
            <div className="flex items-center gap-1.5 flex-wrap">
              {chapters.map((c, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentChapter(i)}
                  className={`w-7 h-7 rounded-full text-[10px] font-bold transition-all ${i === currentChapter ? "bg-primary text-primary-foreground scale-110" : i < currentChapter ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}`}
                >
                  {c.proofLetter}
                </button>
              ))}
            </div>
            <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
              <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
            <span className="text-[10px] text-muted-foreground font-medium whitespace-nowrap">{currentChapter + 1}/{chapters.length}</span>
          </div>
        </div>

        {/* Chapter Content */}
        <section className="py-10 md:py-16">
          <div className="container mx-auto px-4 max-w-3xl">
            <AnimatePresence mode="wait">
              <motion.div key={currentChapter} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }} className="space-y-8">
                {/* Chapter header */}
                <div className="space-y-3">
                  <Badge className={`${PROOF_COLORS[chapter.proofLetter]} text-xs`}>
                    {chapter.proofLetter} — {chapter.proofLetter === "P" ? "Purpose" : chapter.proofLetter === "R" ? "Real Talk" : chapter.proofLetter === "O" ? "Open" : "Faith"} · Chapter {chapter.number}
                  </Badge>
                  <h2 className="text-2xl md:text-3xl font-bold">{chapter.title}</h2>
                  <p className="text-muted-foreground text-sm">{chapter.subtitle}</p>
                </div>

                {/* Dr. Lyman's Story */}
                <div className="rounded-lg border-l-4 border-primary bg-primary/5 p-5 space-y-2">
                  <p className="text-xs font-semibold text-primary flex items-center gap-1.5"><BookMarked className="w-3 h-3" /> Dr. Lyman's Story</p>
                  <p className="text-sm text-muted-foreground leading-relaxed italic">"{chapter.storyOpener}"</p>
                </div>

                {/* Body */}
                <div className="space-y-4">
                  {chapter.body.map((para, i) => (
                    <p key={i} className="text-sm text-foreground/90 leading-relaxed">{para}</p>
                  ))}
                </div>

                {/* 3-in-1 Tabbed Content */}
                <Tabs defaultValue="playbook" className="space-y-4">
                  <TabsList className="grid grid-cols-3 w-full">
                    <TabsTrigger value="playbook" className="text-xs gap-1">
                      <ClipboardList className="w-3 h-3" /> Playbook
                    </TabsTrigger>
                    <TabsTrigger value="pastoral" className="text-xs gap-1">
                      <MessageCircle className="w-3 h-3" /> Pastoral
                    </TabsTrigger>
                    <TabsTrigger value="workshop" className="text-xs gap-1">
                      <Users className="w-3 h-3" /> Workshop
                    </TabsTrigger>
                  </TabsList>

                  {/* PLAYBOOK TAB */}
                  <TabsContent value="playbook" className="space-y-5">
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5 text-destructive" /> Red Flags to Watch For</h4>
                      {chapter.redFlags.map((rf, i) => (
                        <div key={i} className="rounded-md border border-destructive/20 bg-destructive/5 p-3 space-y-1">
                          <p className="text-xs font-medium text-destructive">⚠️ {rf.sign}</p>
                          <p className="text-xs text-muted-foreground"><span className="font-medium">Respond:</span> {rf.response}</p>
                        </div>
                      ))}
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <h4 className="text-xs font-semibold text-primary">Action Steps for Leaders</h4>
                        <ul className="space-y-1.5">
                          {chapter.actionSteps.forLeader.map((step, i) => (
                            <li key={i} className="text-xs text-muted-foreground flex gap-2">
                              <span className="text-primary font-bold mt-0.5">→</span>{step}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="space-y-2">
                        <h4 className="text-xs font-semibold text-amber-600">Action Steps for Students</h4>
                        <ul className="space-y-1.5">
                          {chapter.actionSteps.forStudent.map((step, i) => (
                            <li key={i} className="text-xs text-muted-foreground flex gap-2">
                              <span className="text-amber-600 font-bold mt-0.5">→</span>{step}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </TabsContent>

                  {/* PASTORAL TAB */}
                  <TabsContent value="pastoral" className="space-y-5">
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold flex items-center gap-1.5"><MessageCircle className="w-3.5 h-3.5 text-primary" /> Conversation Starters</h4>
                      {chapter.conversationStarters.map((cs, i) => (
                        <div key={i} className="rounded-md border border-border bg-muted/30 p-3 space-y-1.5">
                          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Situation: {cs.situation}</p>
                          <p className="text-xs text-foreground italic">"{cs.question}"</p>
                        </div>
                      ))}
                    </div>
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold flex items-center gap-1.5"><Cross className="w-3.5 h-3.5 text-primary" /> Scripture Anchors</h4>
                      {chapter.scriptureAnchors.map((sa, i) => (
                        <div key={i} className="rounded-md border border-primary/20 bg-primary/5 p-3 space-y-1">
                          <p className="text-xs font-bold text-primary">{sa.verse}</p>
                          <p className="text-xs text-muted-foreground">{sa.application}</p>
                        </div>
                      ))}
                    </div>
                  </TabsContent>

                  {/* WORKSHOP TAB */}
                  <TabsContent value="workshop" className="space-y-5">
                    <div className="rounded-md border border-border bg-card p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-semibold">{chapter.workshopActivity.title}</h4>
                        <Badge variant="outline" className="text-[10px]">⏱ {chapter.workshopActivity.duration}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{chapter.workshopActivity.instructions}</p>
                      <div className="space-y-2 pt-2">
                        <p className="text-xs font-semibold">Discussion Questions:</p>
                        {chapter.workshopActivity.discussionQuestions.map((q, i) => (
                          <p key={i} className="text-xs text-muted-foreground flex gap-2">
                            <span className="text-primary font-bold">{i + 1}.</span>{q}
                          </p>
                        ))}
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>

                {/* Transformation Story */}
                <div className="rounded-lg border-l-4 border-emerald-500 bg-emerald-500/5 p-5 space-y-2">
                  <p className="text-xs font-semibold text-emerald-600 flex items-center gap-1.5"><Lightbulb className="w-3 h-3" /> Transformation</p>
                  <p className="text-sm text-muted-foreground leading-relaxed italic">"{chapter.storyTransformation}"</p>
                </div>

                {/* Reflection */}
                <div className="space-y-3 bg-muted/30 rounded-lg p-5">
                  <h4 className="text-sm font-semibold">Reflect</h4>
                  {chapter.reflection.map((q, i) => (
                    <p key={i} className="text-xs text-muted-foreground italic flex gap-2">
                      <span className="text-primary font-bold">{i + 1}.</span>{q}
                    </p>
                  ))}
                </div>

                {/* Closing */}
                <blockquote className="border-l-2 border-primary pl-4">
                  <p className="text-sm text-foreground/80 italic leading-relaxed">{chapter.closing}</p>
                </blockquote>

                {/* Navigation */}
                <div className="flex items-center justify-between pt-4">
                  <Button variant="outline" size="sm" disabled={currentChapter === 0} onClick={() => setCurrentChapter(c => c - 1)} className="gap-1 text-xs">
                    <ChevronLeft className="w-3 h-3" /> Previous
                  </Button>
                  {currentChapter < chapters.length - 1 ? (
                    <Button size="sm" onClick={() => setCurrentChapter(c => c + 1)} className="gap-1 text-xs">
                      Next Chapter <ChevronRight className="w-3 h-3" />
                    </Button>
                  ) : (
                    <Link to="/sacred-greeks">
                      <Button size="sm" className="gap-1 text-xs">
                        Explore Sacred Greeks™ Training <ArrowRight className="w-3 h-3" />
                      </Button>
                    </Link>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* CTA */}
        <ScrollReveal>
          <section className="py-16 bg-gradient-to-br from-[hsl(var(--navy))] to-[hsl(var(--navy)/0.9)]">
            <div className="container mx-auto px-4 text-center max-w-2xl space-y-6">
              <h2 className="text-2xl md:text-3xl font-bold text-primary-foreground">Ready to Lead This Conversation?</h2>
              <p className="text-primary-foreground/70 text-sm">Bring Dr. Lyman's Sacred Greeks™ training to your campus, church, or conference. Comprehensive leader equipping for navigating faith and Greek life.</p>
              <div className="flex flex-wrap justify-center gap-3">
                <Link to="/sacred-greeks">
                  <Button size="lg" className="gap-2">
                    <Church className="w-4 h-4" /> Sacred Greeks™ Training
                  </Button>
                </Link>
                <Link to="/strategy-call">
                  <Button size="lg" variant="outline" className="gap-2 text-primary-foreground border-primary-foreground/30 hover:bg-primary-foreground/10">
                    <MessageCircle className="w-4 h-4" /> Book a Strategy Call
                  </Button>
                </Link>
              </div>
            </div>
          </section>
        </ScrollReveal>
      </main>
      <Footer />
    </>
  );
}

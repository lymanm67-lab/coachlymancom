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

const PROOF_LABELS: Record<string, string> = {
  P: "Pledging",
  R: "Rituals",
  O1: "Oaths",
  O2: "Obscurity",
  F: "Founders",
};

const chapters: Chapter[] = [
  {
    number: 1,
    proofLetter: "P",
    title: "Pledging",
    subtitle: "Addressing the objection: 'You had to PLEDGE to people? Why not just pledge to God?'",
    storyOpener: "The first question my pastor asked me when I told him I was going through the interest process wasn't about the organization's mission, community service, or scholarship focus. It was: 'So you're going to pledge to MEN instead of God?' That question carried an assumption I didn't have the language to challenge at 19 — the assumption that pledging allegiance to a brotherhood automatically meant betraying my allegiance to Christ. It didn't. But the way the conversation was framed left me silent, ashamed, and alone in navigating one of the most meaningful commitments of my young adult life. If someone had helped me — and my pastor — understand what pledging actually means in context, the next two years of spiritual isolation could have been avoided.",
    body: [
      "Of all the objections pastors and youth leaders raise about Greek life, pledging is the most common — and the most misunderstood. When church leaders hear 'pledge,' they hear worship. They hear idolatry. They hear a student placing an organization above God. But that's rarely what's happening.",
      "Pledging, in the context of Black Greek-letter organizations and many other fraternities and sororities, is a commitment to uphold the values, mission, and standards of an organization. It's a promise to serve, to grow, and to hold yourself accountable to a set of ideals — scholarship, service, uplift, sisterhood, brotherhood. These are not anti-God values. In many cases, they are deeply aligned with biblical principles.",
      "The real question isn't 'Should a Christian pledge?' The question is: 'What are they pledging to, and does it conflict with their covenant with God?' When you frame it that way, the conversation shifts from blanket condemnation to discerning evaluation — which is exactly what Scripture calls us to do.",
      "Consider this: every church member makes pledges. We pledge tithes. We pledge membership vows. We pledge to serve on ministry teams. We pledge loyalty to denominations. The act of pledging is not inherently sinful — it's the object and content of the pledge that matters. Your role as a leader is to help students evaluate the content, not condemn the act.",
      "Many students who pledge also report that the discipline, accountability, and commitment required during the process actually strengthened their faith. They learned to rely on God during difficult moments. They discovered brothers and sisters who shared their beliefs. They found purpose in service. The pledge process, when navigated with integrity, can be a crucible for spiritual growth — not a substitute for it.",
    ],
    storyTransformation: "Years after crossing, I sat with a young woman named Deja who was being told by her youth pastor that pledging a sorority was 'spiritual adultery.' She was devastated — she loved her church AND she loved the mission of her organization. I asked her one question: 'What did you actually pledge to do?' She pulled out her organization's creed and read it to me. Every single line was about service, scholarship, sisterhood, and community uplift. I said, 'Deja, read Micah 6:8 and tell me if there's a conflict.' She read it — 'Act justly, love mercy, walk humbly with your God' — and started crying. 'It's the same thing,' she whispered. 'It's the same heart.' That moment changed her relationship with both her faith and her letters. She didn't have to choose. She had to integrate.",
    conversationStarters: [
      { situation: "Student tells you they're about to pledge a Greek organization", question: "That's a significant commitment — I respect that. Can you walk me through what you'll actually be pledging to do? Let's look at the mission and values together." },
      { situation: "Parent says 'My child is pledging to people instead of God'", question: "I understand that concern. Have you read the organization's creed together? Let's examine what the pledge actually involves before we decide it conflicts with faith." },
      { situation: "Fellow pastor says all pledging is idolatry", question: "I hear you. But when we take church membership vows, aren't we also pledging? The question is whether the content of the pledge opposes Scripture — shall we examine it together?" },
      { situation: "Student feels guilty about their pledge because of church pressure", question: "Let's separate what you actually committed to from what people assume you committed to. Read me your organization's creed — is there anything in there that contradicts your faith?" },
    ],
    redFlags: [
      { sign: "Student can't articulate what they actually pledged to — they just know it 'felt wrong'", response: "Help them get specific. 'Feelings are valid, but let's get clarity. Pull up your organization's stated values and let's read them together through a biblical lens.'" },
      { sign: "Church leader uses 'pledging' as a blanket condemnation without examining the content", response: "Gently challenge the generalization. 'I want to make sure we're being fair. Can we look at what this specific organization asks its members to commit to before we label it?'" },
      { sign: "Student's pledge process involves commitments that genuinely conflict with Scripture", response: "If the content itself is problematic, name it specifically. 'This particular element concerns me — not because it's Greek life, but because of what it asks of you. Let's talk about how to navigate this specific issue.'" },
    ],
    actionSteps: {
      forLeader: [
        "Read the stated mission, creed, and values of all nine Divine Nine organizations before counseling any student about pledging",
        "Create a 'Pledge vs. Covenant' teaching session that helps students understand the difference between organizational commitment and spiritual idolatry",
        "Invite Greek-letter members who are active in ministry to share how their pledge experience strengthened their faith",
        "Develop a one-page comparison sheet: 'Church Membership Pledges vs. Greek Organization Pledges' to help parents and leaders see the parallels",
      ],
      forStudent: [
        "Write out your organization's creed and highlight every line that aligns with Scripture — you may be surprised how much overlap there is",
        "Ask yourself honestly: 'Am I placing this organization above God, or alongside my service to God?' The answer matters",
        "Find one Scripture passage that resonates with your organization's mission and memorize it as your personal anchor",
        "Have a conversation with your pastor about what you actually pledged — bring the creed and let them read it firsthand",
      ],
    },
    scriptureAnchors: [
      { verse: "Micah 6:8", application: "Act justly, love mercy, walk humbly with your God. Many Greek organizations' creeds echo these exact values. The question isn't whether the values conflict — it's whether the student lives them out authentically." },
      { verse: "Ecclesiastes 5:4-5", application: "When you make a vow to God, do not delay to fulfill it. This applies to ALL pledges — church and organizational. Teach students that integrity means honoring every commitment they make." },
      { verse: "Romans 14:1-4", application: "Accept the one whose faith is weak, without quarreling over disputable matters. Pledging is a disputable matter — not a salvation issue. Lead with discernment, not dogma." },
    ],
    workshopActivity: {
      title: "The Pledge Audit",
      duration: "25 minutes",
      instructions: "Provide participants with printed creeds from three Greek organizations (without naming them) alongside three church membership vow statements (also unnamed). Ask participants to sort them: which are 'church' and which are 'Greek'? Most participants will struggle to tell the difference. Reveal the sources. Discuss: If the values are this similar, where does the real conflict lie — in the pledge itself, or in our assumptions about it?",
      discussionQuestions: [
        "Were you able to distinguish between church membership vows and Greek organization creeds? What does that tell you?",
        "If a student pledges to uphold scholarship, service, and community — is that competing with God or cooperating with God's mission?",
        "How would your counseling change if you evaluated the CONTENT of each pledge rather than condemning the ACT of pledging?",
      ],
    },
    reflection: [
      "Have you ever read the actual creed of the organization you're counseling a student about — or are you reacting to what you've heard secondhand?",
      "When you took your church membership vows, did anyone accuse you of 'pledging to people instead of God'? Why do we apply that standard differently?",
      "What would change in your ministry if you approached pledging as a discipleship conversation rather than a spiritual threat?",
    ],
    closing: "Pledging is a commitment — and commitments matter. Your role isn't to eliminate commitments from a student's life. It's to help them evaluate each one with wisdom, discernment, and Scripture. A student who pledges to serve, uplift, and grow — and who does so while walking with God — hasn't betrayed their faith. They've extended its reach.",
  },
  {
    number: 2,
    proofLetter: "R",
    title: "Rituals",
    subtitle: "Addressing the objection: 'Those rituals are demonic — it's witchcraft disguised as tradition'",
    storyOpener: "The word that almost cost me my church home wasn't 'fraternity.' It was 'ritual.' My mother's best friend heard I was going through a process and called my mother in tears: 'They do rituals, you know. Candles, robes, chanting — it's demonic.' My mother, a prayer warrior who loved Jesus with everything she had, was terrified. She called me crying. I didn't have the vocabulary to explain what a ritual actually was — because nobody had taught me. All I could say was, 'Mama, it's not like that.' But I couldn't explain what it WAS like, because I was bound by organizational confidentiality. That gap — between what ritual actually means and what the church assumes it means — has destroyed more relationships between Greek students and their faith communities than any other issue.",
    body: [
      "Ritual is perhaps the most loaded word in the conversation about Greek life and faith. For many church leaders, 'ritual' automatically means 'occult.' It conjures images of secret ceremonies, dark spiritual practices, and demonic influence. This reaction, while understandable given certain theological traditions, reveals a fundamental misunderstanding of what ritual actually is — and ironically ignores the fact that Christianity is one of the most ritualistic faiths on earth.",
      "What is a ritual? At its core, a ritual is a formalized, repeatable practice that carries symbolic meaning within a community. By that definition, communion is a ritual. Baptism is a ritual. The call to worship is a ritual. Lighting Advent candles is a ritual. Anointing with oil is a ritual. Laying on hands is a ritual. The church is built on rituals — we just call them 'ordinances' or 'sacraments' because they're ours.",
      "Greek-letter organizations use rituals to mark transitions, honor founding principles, and bind members to shared values. These rituals often involve candles (symbolizing light and knowledge), recitation of creeds (affirming organizational values), and ceremonial dress (signifying the gravity of the commitment). Sound familiar? It should — because the church uses identical symbolic language for identical purposes.",
      "The question is never 'Does this organization have rituals?' Every meaningful organization does. The question is: 'What do these specific rituals ask the participant to believe, affirm, or do?' If a ritual asks a student to renounce Christ, invoke spirits, or pledge allegiance to a deity other than God — that's a problem. But if a ritual asks them to affirm scholarship, service, and brotherhood by candlelight — that's ceremony, not sorcery.",
      "As a pastoral leader, your job is to teach students the difference between discernment and paranoia. Discernment examines evidence and evaluates specifically. Paranoia assumes the worst based on aesthetics. A candle isn't demonic. A robe isn't demonic. Repetition isn't demonic. Context determines meaning — and context requires investigation, not assumption.",
    ],
    storyTransformation: "A campus minister named Pastor Daniels came to one of my Sacred Greeks™ trainings convinced that all Greek rituals were satanic. I didn't argue with him. Instead, I asked him to describe his church's baptism ceremony to the room. He described robes, water, spoken vows, witnesses, and symbolic death and resurrection. Then I asked a Greek-letter member to describe their organization's initiation ceremony — without revealing confidential details, just the general elements. She described formal attire, spoken commitments, witnesses, candles representing knowledge, and a symbolic transition from one stage to another. Pastor Daniels sat quietly for a long time. Then he said, 'I've been calling their ceremony demonic while asking people to participate in ours. I need to rethink this.' He didn't change all his views that day. But he stopped using the word 'demonic' without evidence. That's progress.",
    conversationStarters: [
      { situation: "Parent says 'They do rituals — that's demonic'", question: "I understand the concern. Can I ask — when we light candles during our Christmas Eve service and recite the Apostles' Creed together in robes, is that demonic? Let's talk about what makes a ritual spiritually dangerous vs. simply ceremonial." },
      { situation: "Student is anxious about upcoming ritual elements they've heard about", question: "It's wise to think about this. Let's separate what you actually know from what you've heard. Has anyone who's been through it told you specifically what happens, or are you working from rumors?" },
      { situation: "Church member claims Greek rituals invoke evil spirits", question: "That's a serious accusation. Can you point me to specific evidence — not secondhand accounts, but verified information? Because if we're going to label something demonic, we need to be sure. False accusation is also sin." },
      { situation: "Student feels spiritually conflicted after participating in a ceremony", question: "Tell me specifically what happened — not what you think it meant, but what actually occurred. Sometimes our emotions interpret neutral acts through a fear-based lens. Let's look at this together with clarity." },
    ],
    redFlags: [
      { sign: "Leader uses 'ritual' as automatic proof of demonic activity without examining the content", response: "Challenge the assumption respectfully. 'We use rituals in church every Sunday. The word itself isn't the problem — the content and intent are what matter. Can we evaluate this specific practice rather than the category?'" },
      { sign: "Student reports being asked to do something in a ceremony that genuinely violated their conscience", response: "Take it seriously AND be specific. 'Tell me exactly what you were asked to do or say. We need to distinguish between discomfort with unfamiliarity and genuine spiritual violation. Both are valid, but they require different responses.'" },
      { sign: "Misinformation is spreading through the congregation based on viral social media posts about Greek rituals", response: "Address it head-on. 'I've seen those posts too. Before we accept them as truth, let's apply the same standard we'd want applied to claims about our church. Let's verify before we vilify.'" },
    ],
    actionSteps: {
      forLeader: [
        "Study the definition of ritual from an anthropological and theological perspective — understand that ritual is a neutral tool, not an inherently spiritual category",
        "Create a teaching series on 'Sacred Rituals in Christianity' — communion, baptism, anointing, laying on hands — to help your congregation understand that ritual is central to faith",
        "Before counseling a student about Greek rituals, ask yourself: 'Do I have firsthand, verified information, or am I reacting to hearsay?'",
        "Invite a Greek-letter member who is also a minister to discuss how they reconciled ritual and faith — their perspective is invaluable",
      ],
      forStudent: [
        "If you're uncomfortable with any element of a ceremony, you have the right to ask questions beforehand — and any healthy organization will respect that",
        "Study your own church's rituals — baptism, communion, confirmation — and understand why symbolic ceremony is a tool of community, not an enemy of faith",
        "Keep a private journal during your process: note what actually happened vs. what you felt. Sometimes anxiety distorts experience. Writing helps you separate the two",
        "If anything in a ceremony asks you to renounce your faith or invoke a spiritual entity other than God, that IS a red line — and you should speak with a trusted leader immediately",
      ],
    },
    scriptureAnchors: [
      { verse: "1 Corinthians 11:23-26", application: "Paul instituted the ritual of communion — 'Do this in remembrance of me.' Ritual, when pointing toward truth and community, is a gift. Teach students to evaluate rituals by their content, not their aesthetics." },
      { verse: "1 Thessalonians 5:21", application: "Test everything; hold fast what is good. This verse is the blueprint for evaluating rituals — test, don't assume. Hold onto what's good. Release what isn't. But test FIRST." },
      { verse: "Colossians 2:8", application: "See to it that no one takes you captive by hollow and deceptive philosophy. This verse warns against empty rituals — but note it says 'hollow and deceptive,' not 'all.' Discernment is about specificity." },
    ],
    workshopActivity: {
      title: "Ritual or Religion? A Sorting Exercise",
      duration: "30 minutes",
      instructions: "Prepare 15 cards, each describing a ritualistic practice (lighting candles, wearing robes, reciting creeds, anointing with oil, singing in unison, processional walks, symbolic meals, etc.). Do NOT label whether they come from church, Greek life, military, or cultural traditions. Ask participants to sort them into 'Acceptable' and 'Concerning.' After sorting, reveal the sources. Most 'concerning' rituals will turn out to be church practices described without religious context. Discuss what this reveals about our biases.",
      discussionQuestions: [
        "How many practices did you label 'concerning' that turned out to be church rituals described differently? What does that reveal?",
        "If the same act (candle lighting, robe wearing, creed recitation) is sacred in church but 'demonic' in a Greek organization, what's actually driving your evaluation — content or context?",
        "How can we teach students to evaluate rituals with biblical discernment rather than cultural fear?",
      ],
    },
    reflection: [
      "When you hear the word 'ritual,' does your mind go to communion and baptism — or to fear and suspicion? Why?",
      "Have you ever investigated what actually happens in a Greek ceremony, or have you relied entirely on secondhand accounts?",
      "If a student told you their church's baptism ceremony involved robes, water immersion, spoken vows, and witnesses — but didn't call it 'baptism' — would you call it demonic?",
    ],
    closing: "Ritual is not the enemy. Ignorance is. A candle is a candle until intention gives it meaning. A robe is a robe until purpose gives it significance. Your job as a leader is to teach students how to discern the meaning behind the form — not to condemn every form that looks unfamiliar. The church that understands ritual isn't threatened by it. The church that doesn't understand ritual fears everything.",
  },
  {
    number: 3,
    proofLetter: "O",
    title: "Oaths",
    subtitle: "Addressing the objection: 'The Bible says don't swear oaths — Matthew 5:34 settles it'",
    storyOpener: "I had a seminary professor who told me point-blank: 'You took an oath to a fraternity. Jesus said don't swear oaths. You're in sin.' He quoted Matthew 5:34 like it was a gavel. Case closed. No discussion. No context. No exegesis. Just condemnation. I spent three months in spiritual torment over that conversation — until I studied the passage myself. When I finally read the full context of Jesus' teaching on oaths, I realized my professor had done what many well-meaning leaders do: he pulled a verse out of its historical and literary context and wielded it as a weapon against something he didn't understand. That experience taught me two things: context matters, and leaders who don't study before they counsel can cause deep spiritual harm.",
    body: [
      "The 'oaths' objection is one of the most frequently cited biblical arguments against Greek life. It sounds airtight: Jesus said 'Do not swear an oath at all' (Matthew 5:34). Greek organizations require oaths. Therefore, Greek life is unbiblical. But this argument falls apart under serious exegetical examination — and as pastors and leaders, we owe our students serious exegesis, not surface-level proof-texting.",
      "What was Jesus actually addressing in Matthew 5:33-37? He was confronting a specific cultural practice among first-century Jews: the habit of swearing deceptive oaths — invoking God's name to guarantee statements that were misleading or false. The Pharisees had created an elaborate system where some oaths were considered binding and others weren't, depending on what you swore by. Jesus was dismantling that system of manipulation, not prohibiting all formal commitments.",
      "If Jesus was prohibiting ALL oaths, then courtroom testimony ('Do you swear to tell the truth?'), marriage vows ('I pledge to love and honor you'), church membership commitments ('I covenant to uphold the mission of this church'), and even pastoral ordination vows would all be sinful. The Bible itself records God making oaths (Hebrews 6:13-17), angels making oaths (Revelation 10:5-6), and Paul making oath-like affirmations (2 Corinthians 1:23, Galatians 1:20).",
      "The Greek organizational oath is, at its core, a formal commitment to uphold specific values — scholarship, service, brotherhood or sisterhood, and community uplift. It is a promise to live according to the standards of the organization. This is functionally identical to marriage vows, church membership covenants, military oaths of service, and professional ethical pledges (such as the Hippocratic Oath for doctors).",
      "The pastoral response should not be 'Don't take oaths — the Bible forbids it.' The pastoral response should be: 'Let's examine what you're being asked to affirm. If the oath asks you to uphold values consistent with your faith, it's a commitment — not a sin. If it asks you to compromise your faith, let's talk about that specifically.' Discernment, not dismissal.",
    ],
    storyTransformation: "I mentored a pre-law student named Kwame who was weeks away from crossing into his fraternity when his church's elder board called him in for a meeting. They told him that taking an oath to a fraternity was a violation of Matthew 5:34 and that he would be placed under church discipline if he proceeded. Kwame was devastated. I sat with him and we studied Matthew 5:33-37 together — the full passage, in context, alongside the Greek word study and the historical background. Then we looked at James 5:12, the parallel passage. We compared it to Hebrews 6 where God Himself takes an oath. By the end, Kwame had tears in his eyes — not from guilt, but from relief. He told his elder board, respectfully, that he had studied the passage and wanted to share what he found. Two of the five elders changed their position after the conversation. Kwame crossed. He also stayed in his church. And he became the young adult Bible study leader who taught other students how to study Scripture in context. That elder board didn't lose a member — they gained a theologian.",
    conversationStarters: [
      { situation: "Church leader quotes Matthew 5:34 as a blanket prohibition against Greek oaths", question: "I value that Scripture. Can we study the full passage together — verses 33 through 37 — and look at what Jesus was specifically addressing? I think the context might expand our understanding." },
      { situation: "Student is afraid their Greek oath puts them in sin", question: "Let's look at this together. Can you tell me — or share generally — what the oath commits you to? Then let's compare it to your church membership vows and your understanding of Matthew 5." },
      { situation: "Parent says 'You can't serve two masters — you took an oath to them, not God'", question: "I hear you citing Matthew 6:24. But that verse is about money and materialism, not community commitments. Would you say a soldier who takes a military oath is serving two masters?" },
    ],
    redFlags: [
      { sign: "Leader uses Matthew 5:34 without reading 5:33-37 in context", response: "This is a teaching opportunity. 'Jesus was addressing deceptive oaths — the practice of swearing falsely and manipulating oath systems. Let's read the full passage and the historical context together.'" },
      { sign: "Student is being threatened with church discipline for taking a Greek oath", response: "This requires careful advocacy. 'Church discipline is for clear, unrepentant sin — not for disputable matters. Let's bring the Scriptural evidence to the conversation and ask for a fair hearing.'" },
      { sign: "The oath content itself genuinely asks the student to place the organization above God or renounce their faith", response: "If this is the case, it's a legitimate concern. 'This specific element IS problematic — let's talk about how to address it within your organization or whether this particular group aligns with your values.'" },
    ],
    actionSteps: {
      forLeader: [
        "Do a deep-dive Bible study on oaths: Matthew 5:33-37, James 5:12, Hebrews 6:13-17, Acts 18:18, 2 Corinthians 1:23, Galatians 1:20 — understand the full biblical picture before counseling",
        "Prepare a one-page 'Oaths in Context' resource sheet for students and parents that explains the Matthew 5 passage in its historical and literary context",
        "Acknowledge that church membership vows, marriage vows, and ordination vows are all oaths — and model consistency in how you evaluate formal commitments",
        "If you believe all oaths are prohibited, apply that standard consistently — no courtroom testimony, no marriage vows, no church membership covenants. If you can't, reconsider the interpretation",
      ],
      forStudent: [
        "Study Matthew 5:33-37 yourself — don't just accept someone's interpretation. Read commentaries. Look at the Greek. Understand what Jesus was actually confronting",
        "If you can, review your organization's oath language and evaluate each line: does it ask me to do anything that contradicts my faith? Be specific",
        "Remember: an oath to uphold scholarship, service, and brotherhood is not an oath against God. It can be an extension of your service TO God",
        "If anyone challenges your oath, respond with grace and Scripture — not defensiveness. Your knowledge of the Word is your best defense",
      ],
    },
    scriptureAnchors: [
      { verse: "Matthew 5:33-37", application: "Read the FULL passage, not just verse 34. Jesus is confronting oath manipulation — swearing by heaven vs. earth to create loopholes. He's calling for integrity in all speech, not prohibiting all formal commitments." },
      { verse: "Hebrews 6:13-17", application: "When God made his promise to Abraham, since there was no one greater for him to swear by, he swore by himself. God Himself takes oaths. If oaths were inherently sinful, God would be sinning." },
      { verse: "Acts 18:18", application: "Paul himself took a vow (a Nazirite vow). If all oaths and vows were prohibited by Jesus' teaching, Paul — the greatest apostle and theologian — was in sin. He wasn't. Context matters." },
    ],
    workshopActivity: {
      title: "The Oath Exegesis Workshop",
      duration: "30 minutes",
      instructions: "Divide participants into three groups. Group 1 studies Matthew 5:33-37 with a commentary guide. Group 2 studies Hebrews 6:13-17 and Acts 18:18. Group 3 collects examples of oaths we accept without question (marriage vows, courtroom testimony, military oaths, medical oaths, church membership). Each group presents their findings. Then discuss as a whole: Is the Bible prohibiting all oaths, or is it calling for integrity in our commitments?",
      discussionQuestions: [
        "After studying the full context, has your understanding of Matthew 5:34 changed? How?",
        "If God takes oaths and Paul takes vows, how do we reconcile that with a blanket prohibition reading of Matthew 5?",
        "How many oaths do we take in everyday life that we never question — yet we single out Greek oaths? What drives that inconsistency?",
      ],
    },
    reflection: [
      "Have you ever quoted Matthew 5:34 to a student without studying the full passage in context? What would you say differently now?",
      "Do you apply the 'no oaths' standard consistently to marriage vows, church membership, and courtroom testimony — or only to Greek life?",
      "How would your credibility with students increase if you demonstrated careful biblical scholarship rather than surface-level proof-texting?",
    ],
    closing: "The Bible doesn't prohibit commitment. It demands integrity within commitment. A student who takes an oath to serve, to lead, and to uplift their community — and who does so honestly, without deception — is living the very integrity Jesus was calling for in Matthew 5. The oath isn't the problem. The question is whether we're willing to study deeply enough to see that.",
  },
  {
    number: 4,
    proofLetter: "O",
    title: "Obscurity",
    subtitle: "Addressing the objection: 'It's a SECRET society — if it's not evil, why hide it?'",
    storyOpener: "My uncle — a deacon, a good man, and someone I loved deeply — pulled me aside at Thanksgiving my junior year and said: 'Lyman, Jesus said everything done in darkness will be brought to light. If your fraternity operates in secret, it's operating in darkness.' He wasn't malicious. He was genuinely worried about my soul. But he was also conflating two very different things: secrecy and privacy. I didn't have the tools then to explain the difference. So I just changed the subject and carried his words like a stone in my chest for the next year. That stone didn't need to be there. And the students you lead don't need to carry it either.",
    body: [
      "The 'secret society' objection taps into a deep human fear — that anything hidden must be dangerous. It's the same logic that drives conspiracy thinking: if I can't see it, it must be sinister. But this logic, applied consistently, would condemn confessional booths, closed-door prayer meetings, elder board executive sessions, private pastoral counseling, and any conversation marked 'confidential.' Privacy is not darkness. Discretion is not deception.",
      "Greek-letter organizations are not secret societies. They are private organizations with confidential elements. There is a critical distinction. A secret society hides its existence, its membership, and its purposes. Greek organizations publicly announce their existence, proudly display their membership (through letters, calls, symbols, and public events), and publish their missions, values, and community service records. The 'secrets' that exist — certain ritual elements, specific organizational traditions, and internal proceedings — are confidential, not hidden. Just as your church board's executive sessions are confidential. Just as pastoral counseling is confidential. Just as your personal prayer life is confidential.",
      "Jesus' teaching about light and darkness (John 3:19-21, Matthew 10:27) is about moral transparency, not organizational privacy. When Jesus said 'What I tell you in the dark, speak in the daylight,' He was talking about broadcasting the gospel — not eliminating all private spaces. Jesus Himself had an inner circle (Peter, James, and John) who witnessed things the other disciples didn't see. He pulled them aside for private moments — the Transfiguration, Gethsemane. Was Jesus operating a 'secret society' within the twelve? Obviously not. He was modeling appropriate levels of trust and access.",
      "The real question for leaders is: 'What is the PURPOSE of the confidentiality?' If confidentiality protects meaningful tradition and creates a shared bond of trust, it's healthy — just like confidential counseling or closed-door prayer. If confidentiality is used to hide abuse, hazing, or harmful practices, it's a problem. But the solution isn't to eliminate privacy — it's to ensure that what happens in private is consistent with what the organization professes publicly.",
      "When you teach students about obscurity vs. secrecy, you equip them with discernment that applies far beyond Greek life. You teach them to evaluate workplace confidentiality, marital privacy, professional ethics, and even church governance with wisdom rather than suspicion.",
    ],
    storyTransformation: "A youth pastor named Rev. Carter reached out to me after reading about Sacred Greeks™. She said, 'I've lost four college students from my ministry because I told them Greek organizations were secret societies. They didn't leave because they chose Greeks over church — they left because I made them feel like they had to choose.' I walked her through the distinction between secrecy and privacy. She pushed back hard at first. Then I asked her: 'When a young woman comes to you for pastoral counseling about her marriage, do you share what she says with the congregation?' She said, 'Of course not — that's confidential.' I said, 'So you operate with obscurity too. You just call it pastoral ethics.' Silence. Then: 'I never thought about it that way.' Rev. Carter didn't just change her mind — she created a 'Reclaiming Our Students' initiative that brought 11 students back into active ministry within one semester. All because she stopped labeling their privacy as darkness.",
    conversationStarters: [
      { situation: "Parent says 'It's a secret society — what are they hiding?'", question: "I understand the concern. But let me ask — is your family's dinner conversation secret, or private? There's a difference. Let's talk about what Greek organizations actually keep confidential and why." },
      { situation: "Student is being told their organization is 'operating in darkness'", question: "Let's look at John 3 together. Jesus is talking about moral evil preferring hiddenness — not about organizational confidentiality. Does your organization hide its existence, or does it protect certain traditions? Those are different things." },
      { situation: "Church leader equates Greek confidentiality with occult secrecy", question: "I want to take that seriously. Can you point to specific evidence of occult practice — not just 'they have secrets'? Because our church keeps confidential information too. The question is what's being kept private, not whether privacy exists." },
    ],
    redFlags: [
      { sign: "Leader conflates all organizational privacy with spiritual darkness without evidence", response: "Redirect to specifics. 'Darkness in Scripture refers to moral evil, not privacy. If privacy itself is darkness, then pastoral counseling, confessionals, and closed-door elder meetings are all 'dark.' Can we evaluate the content rather than the structure?'" },
      { sign: "Student uses organizational secrecy to avoid accountability for harmful behavior", response: "This is a legitimate concern. 'Confidentiality exists to protect tradition, not to cover harm. If something is happening that violates your values or safety, the confidentiality argument doesn't apply.'" },
      { sign: "Conspiracy theories about Greek organizations are spreading through the youth group", response: "Address it with truth, not counter-conspiracy. 'I've seen those videos too. Let's apply critical thinking — who made them? What's their evidence? Would we accept that standard of proof about our own church?'" },
    ],
    actionSteps: {
      forLeader: [
        "Teach a series on 'Privacy, Confidentiality, and Darkness in Scripture' — help your congregation understand that Jesus' teaching about light is about moral transparency, not organizational transparency",
        "Acknowledge the confidential elements of church life — board meetings, pastoral counseling, membership rolls, financial details — and draw explicit parallels to organizational confidentiality",
        "Stop using 'secret society' as a label unless you can demonstrate that the organization hides its existence, membership, and purpose. If it doesn't, it's not a secret society — it's a private one",
        "Address conspiracy theories about Greek life directly from the pulpit or in youth settings — silence allows misinformation to fill the void",
      ],
      forStudent: [
        "Learn to articulate the difference between secrecy and privacy. Practice saying: 'My organization isn't secret — we're public. Some of our traditions are private, just like some family traditions are private. That's not the same as hiding something wrong.'",
        "If someone calls your organization a 'secret society,' ask them: 'What do you think we're hiding?' Then address the specific concern rather than the general label",
        "Hold your organization accountable: confidentiality should protect tradition, not cover misconduct. If you see something wrong, the obligation to do right outweighs the obligation to stay silent",
        "Study Jesus' inner circle — Peter, James, and John — and understand that even Christ practiced levels of trust and access within His community",
      ],
    },
    scriptureAnchors: [
      { verse: "John 3:19-21", application: "This passage is about people who do evil preferring darkness so their deeds won't be exposed. It's about moral transparency — not a prohibition against organizational privacy. Context, context, context." },
      { verse: "Matthew 6:6", application: "When you pray, go into your room, close the door, and pray to your Father who is unseen. Jesus literally commands private spiritual practice. Privacy is not darkness — it's where intimacy with God happens." },
      { verse: "Mark 9:2-9", application: "Jesus took Peter, James, and John up a mountain — privately. After the Transfiguration, He told them not to tell anyone. Jesus Himself practiced selective disclosure. Privacy within community is modeled by Christ." },
    ],
    workshopActivity: {
      title: "Secret vs. Private — The Spectrum Exercise",
      duration: "25 minutes",
      instructions: "Draw a horizontal line on a whiteboard: 'Fully Public' on the left, 'Fully Secret' on the right. Give participants sticky notes with examples: pastoral counseling sessions, church board executive meetings, family dinner conversations, Greek ritual ceremonies, confessional booths, surprise birthday parties, classified government information, prayer journals, AA meetings. Ask them to place each one on the spectrum. Discuss: very few things in life are either fully public or fully secret. Most exist in a healthy middle called 'private.' Where do Greek traditions fall?",
      discussionQuestions: [
        "Did anything surprise you about where practices fell on the spectrum? Did Greek rituals end up near church practices?",
        "Why do we extend grace to pastoral confidentiality but suspicion to organizational confidentiality?",
        "How can we teach young people to discern between healthy privacy and harmful secrecy — in Greek life AND in the church?",
      ],
    },
    reflection: [
      "Do you hold Greek organizations to a standard of transparency that you don't apply to your own church's private proceedings?",
      "If a student can't tell you everything about their organization's internal traditions, does that mean they're 'in darkness' — or does it mean they're honoring a commitment to discretion?",
      "How would you respond if someone called your pastoral counseling sessions a 'secret practice'?",
    ],
    closing: "Obscurity is not darkness. Privacy is not deception. The church that understands this distinction will keep its students — because it will meet them with discernment rather than suspicion. Jesus had an inner circle, closed-door moments, and private instructions. He wasn't hiding. He was building trust at appropriate levels. That's exactly what healthy organizations do.",
  },
  {
    number: 5,
    proofLetter: "F",
    title: "Founders",
    subtitle: "Addressing the objection: 'The founders weren't Christians — you're building on a godless foundation'",
    storyOpener: "The conversation that almost broke my faith didn't happen during my process. It happened two years after I crossed, in a seminary classroom. A classmate — someone I respected — said: 'You know your fraternity's founders were Masons, right? Freemasonry is anti-Christian. Your whole organization is built on a godless foundation.' He said it with such certainty that I went home and spent three days in a research spiral. What I found surprised me. Not because the founders had no connection to Freemasonry — some did, as did many prominent leaders of that era, including pastors, deacons, and even bishops. What surprised me was that this standard — judging an organization by every belief and affiliation of its founders — was one we would never apply to our own institutions. Not to our universities. Not to our denominations. Not to America itself.",
    body: [
      "The 'founders' objection is one of the most emotionally powerful arguments against Greek life because it feels like it undermines the foundation itself. If the people who started it weren't Christians — or if they held beliefs we find troubling — doesn't that taint everything built on top of it? This argument sounds logical. But applied consistently, it would dismantle virtually every institution in Western civilization.",
      "Let's be honest about history — and honest about WHY. Many founders of Black Greek-letter organizations had connections to Freemasonry, as did the vast majority of educated Black men and women of the early 20th century. But here's what most critics never ask: WHY were Black people joining Masonic lodges during the Jim Crow era? The answer isn't theological — it's economic and survival-driven. During Jim Crow, Black families were systematically excluded from banks, insurance companies, and professional networks. Masonic lodges provided what white America denied: burial insurance so families could bury their dead with dignity, access to small loans when no bank would lend to a Black man, business networking when Black professionals were locked out of white commerce, and mutual aid funds that kept families fed during economic crises. For most Black Masons, joining was not a spiritual decision — it was a practical necessity. It was how you survived. It was how you provided for your family when every other door was closed. Many of these same founders were also active church members, Sunday School teachers, deacons, choir directors, and ordained ministers. Their Masonic membership didn't replace their faith — it supplemented the economic infrastructure their faith community alone couldn't provide under the crushing weight of institutional racism.",
      "But even if we accept that some founders held beliefs outside of orthodox Christianity, the question remains: does a founder's personal theology permanently define the organization they created? If so, then we have a much bigger problem than Greek life. Thomas Jefferson, who wrote 'all men are created equal,' was a slaveholder and a Deist who edited the miracles out of the New Testament. Do we reject the Declaration of Independence? Martin Luther, who sparked the Reformation, wrote deeply anti-Semitic texts. Do we abandon Protestantism? The Southern Baptist Convention was founded explicitly to defend slavery. Should 47,000 SBC churches close?",
      "Organizations evolve. Missions are refined. Values deepen. The question for any institution — Greek, religious, political, or academic — is not 'Were the founders perfect?' but 'What does this organization stand for TODAY, and does it align with my values?' An organization founded 100+ years ago by imperfect people can be a powerful force for good today — just as a church founded by imperfect people can be a force for the gospel.",
      "As a pastoral leader, your job is to teach students critical historical thinking alongside spiritual discernment. Help them understand that they can honor a legacy without deifying the legators. Help them see that God has always worked through flawed people and imperfect institutions — including the church itself. The question isn't 'Were the founders sinless?' The question is: 'Is this organization producing fruit consistent with the Kingdom of God today?'",
    ],
    storyTransformation: "I was invited to speak at a church that had just expelled a college student for joining a fraternity. The pastor's primary argument was about the founders — their alleged Masonic ties and their lack of documented Christian faith. I didn't attack his position. Instead, I asked the congregation a series of questions: 'What denomination is this church?' Southern Baptist. 'Do you know what the Southern Baptist Convention was founded to defend?' Uncomfortable silence. 'Slavery.' Then: 'Has this denomination evolved since then? Is this church defined by the sins of its founders, or by the gospel it preaches today?' The pastor — to his enormous credit — stood up and said, 'You've made your point.' He didn't reinstate the student that day. But he called me the following week and said, 'We're bringing her back, and I owe her an apology. I applied a standard to her organization that I'd never applied to my own.' That conversation opened the door for a Sacred Greeks™ training at his church. Fifteen leaders attended. The conversation in that community has never been the same.",
    conversationStarters: [
      { situation: "Someone says 'The founders were Masons — that makes it anti-Christian'", question: "I hear that concern. Can we also discuss the founders of this denomination? Or the founders of most American universities? Many had Masonic ties too. The question isn't about founder perfection — it's about what the organization stands for today. Can we examine that?" },
      { situation: "Student is researching their organization's founding and is troubled by what they find", question: "Research is good — I'm proud of you for digging in. Now let's apply the same research standard to every institution you're part of. What will you find about this church's founding? About your university? No institution survives a founder-perfection test." },
      { situation: "Church member says 'You can't build something good on a bad foundation'", question: "I appreciate that principle. But can I ask — do you believe God can redeem imperfect things? Because if He can redeem people, He can certainly redeem organizations. What fruit is this organization producing today?" },
      { situation: "Parent is concerned about 'spiritual roots' of Greek organizations", question: "That's worth exploring. Let's look at the actual founding documents together — the mission, the principles, the stated values. Then let's compare them to the organization's current work. Are you seeing alignment with biblical values, or conflict?" },
    ],
    redFlags: [
      { sign: "Leader uses founder imperfection to dismiss an entire organization without examining its current mission and fruit", response: "Apply the standard consistently. 'If we judge organizations by their founders' flaws, no church, denomination, or institution survives. Let's evaluate current mission, current values, and current fruit — that's the biblical standard (Matthew 7:16).'" },
      { sign: "Student idolizes founders and refuses to acknowledge any historical complexity", response: "Encourage honesty without destruction. 'You can honor a legacy and still be honest about its complexities. That's maturity. Let's learn to hold admiration and awareness together.'" },
      { sign: "Conspiracy-level claims about founder intentions with no credible sourcing", response: "Demand evidence, gently. 'That's a significant claim. Can you show me a credible, verifiable source for that? Because if we're going to make accusations, we need to meet the standard of truth — especially as people of faith.'" },
    ],
    actionSteps: {
      forLeader: [
        "Study the founding history of your own denomination, church, and alma mater with the same scrutiny you apply to Greek organizations — you'll find imperfect founders everywhere",
        "Teach your congregation about the genetic fallacy — the logical error of judging something solely by its origin rather than by its current reality",
        "Examine the current mission statements, service records, and scholarship programs of Greek organizations and evaluate them by their FRUIT (Matthew 7:16-20)",
        "Bring Dr. Lyman's Sacred Greeks™ training to your campus, church, or conference for comprehensive historical and theological context that equips leaders to counsel with confidence",
      ],
      forStudent: [
        "Study your organization's founding history honestly — including the cultural context of the era. Understand WHY the founders made certain choices given the options available to them",
        "Be prepared to articulate what your organization stands for TODAY — current mission, current service, current values. The fruit of the tree matters more than the seed it grew from",
        "Read Matthew 7:16-20 and apply it: 'By their fruit you will recognize them.' What fruit is your organization producing right now? Scholarship? Service? Community? Let the fruit speak",
        "Read 'Sacred, Not Sinful' by Dr. Montgomery Lyman for the full theological and historical framework that addresses the founders question in depth",
      ],
    },
    scriptureAnchors: [
      { verse: "Matthew 7:16-20", application: "By their fruit you will recognize them. Jesus didn't say 'By their founders you will judge them.' He said fruit. Current, visible, ongoing fruit. Evaluate Greek organizations — and every institution — by the fruit they produce today." },
      { verse: "2 Corinthians 5:17", application: "If anyone is in Christ, the new creation has come; the old has gone, the new is here. If God can make individuals new, He can certainly redeem institutions. The question is whether the organization's current mission aligns with Kingdom values." },
      { verse: "Romans 8:28", application: "God works all things together for good. This includes imperfect origins. God has used imperfect people, imperfect churches, and imperfect organizations throughout history to accomplish His purposes." },
    ],
    workshopActivity: {
      title: "The Founder Test — Applied Consistently",
      duration: "30 minutes",
      instructions: "Give each table a card with a real historical founding fact (unnamed): 'Founded to defend slavery' (SBC), 'Founder denied miracles of Christ' (Jefferson/Declaration of Independence), 'Founder wrote anti-Semitic texts' (Luther/Protestantism), 'Founded with Masonic influence' (Most early-1900s Black organizations), 'Founder had 13 children, abandoned most' (prominent denomination founder). Ask tables to discuss: Should the modern institution be rejected based on this founding reality? After discussion, reveal the identities. Process: If we don't reject these institutions, why do we single out Greek organizations for the same standard?",
      discussionQuestions: [
        "Were you surprised by any of the founding facts? Did it change how you view those institutions?",
        "If you wouldn't close your church over its denomination's founding sins, why would you ask a student to leave an organization over its founders' imperfections?",
        "How do we hold historical honesty and present-day grace together? What does 'redemption' look like for institutions?",
      ],
    },
    reflection: [
      "Have you applied the 'founder test' to your own denomination, your alma mater, or your country? What did you find?",
      "If you learned something troubling about your church's founder, would you leave — or would you evaluate the church by its current mission and fruit?",
      "What would change if you evaluated Greek organizations the way Jesus taught us to evaluate ALL things — by their fruit?",
    ],
    closing: "No founder was perfect. Not your church's founder. Not your denomination's founder. Not your country's founder. And not the founders of any Greek-letter organization. Perfection of origin is a standard that nothing on earth survives — except the gospel itself. Your role as a leader is to teach students to evaluate by fruit, not by genealogy. By what an organization does today, not by what its founders believed a century ago. That's not compromise. That's Matthew 7. That's discernment. That's P.R.O.O.F.™",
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

  const getProofLabel = (letter: string, chapterNum: number) => {
    if (letter === "O") return chapterNum === 3 ? "Oaths" : "Obscurity";
    return PROOF_LABELS[letter] || letter;
  };

  return (
    <>
      <Helmet>
        <title>P.R.O.O.F.™ Pastoral Guide — Addressing Common Objections to Greek Life | Coach Lyman</title>
        <meta name="description" content="A 3-in-1 guide for pastors and youth leaders addressing the 5 most common objections to Greek life: Pledging, Rituals, Oaths, Obscurity, and Founders. Built on Dr. Lyman's P.R.O.O.F.™ framework." />
        <link rel="canonical" href={`${SITE_URL}/ebook/proof-pastoral-guide`} />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Book",
          name: "The P.R.O.O.F.™ Pastoral Guide: Addressing Common Objections to Greek Life",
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
                Addressing Common Objections to Greek Life with Faith & Scripture
              </motion.p>
              <motion.p variants={fadeUp} className="text-sm text-primary-foreground/60 max-w-xl mx-auto">
                A complete 3-in-1 resource for pastors, youth leaders, and campus ministers — practical playbook, deep pastoral resource, and ready-to-use workshop guide. Each chapter dismantles a common objection with theology, context, and Dr. Lyman's personal Greek life journey.
              </motion.p>
              <motion.div variants={fadeUp} className="flex flex-wrap justify-center gap-2 text-[10px] text-primary-foreground/70 font-semibold">
                <span className="bg-amber-500/20 border border-amber-500/30 rounded-full px-3 py-1">P — Pledging</span>
                <span className="bg-rose-500/20 border border-rose-500/30 rounded-full px-3 py-1">R — Rituals</span>
                <span className="bg-sky-500/20 border border-sky-500/30 rounded-full px-3 py-1">O — Oaths</span>
                <span className="bg-sky-500/20 border border-sky-500/30 rounded-full px-3 py-1">O — Obscurity</span>
                <span className="bg-emerald-500/20 border border-emerald-500/30 rounded-full px-3 py-1">F — Founders</span>
              </motion.div>
              <motion.div variants={lineGrow} className="h-px bg-primary-foreground/20 mx-auto w-48" />
              <motion.div variants={fadeUp} className="flex flex-wrap justify-center gap-3 text-xs text-primary-foreground/50">
                <span className="flex items-center gap-1"><Church className="w-3 h-3" /> For Pastors & Youth Leaders</span>
                <span className="flex items-center gap-1"><Users className="w-3 h-3" /> Campus Ministers</span>
                <span className="flex items-center gap-1"><Cross className="w-3 h-3" /> Scripture-Based Responses</span>
                <span className="flex items-center gap-1"><GraduationCap className="w-3 h-3" /> 5 Objections Addressed</span>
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
                    {chapter.proofLetter} — {getProofLabel(chapter.proofLetter, chapter.number)} · Chapter {chapter.number}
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
                      <h4 className="text-sm font-semibold flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5 text-destructive" /> Common Missteps to Watch For</h4>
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
      </main>
      <Footer />
    </>
  );
}

export type NewsletterPillar = "faith" | "compliance" | "coaching";

export interface Newsletter {
  slug: string;
  title: string;
  pillar: NewsletterPillar;
  publishedAt: string; // ISO date, 1st of month
  excerpt: string;
  bodyMarkdown: string;
  cta: { label: string; href: string };
}

export const PILLAR_META: Record<
  NewsletterPillar,
  { label: string; chip: string; badge: string; ring: string; accent: string }
> = {
  faith: {
    label: "Faith",
    chip: "bg-amber-500/15 text-amber-300 border-amber-500/40",
    badge: "bg-amber-500 text-amber-950",
    ring: "ring-amber-500/30",
    accent: "text-amber-400",
  },
  compliance: {
    label: "Compliance",
    chip: "bg-teal-500/15 text-teal-300 border-teal-500/40",
    badge: "bg-teal-500 text-teal-950",
    ring: "ring-teal-500/30",
    accent: "text-teal-400",
  },
  coaching: {
    label: "Coaching",
    chip: "bg-yellow-500/15 text-yellow-200 border-yellow-500/40",
    badge: "bg-yellow-500 text-yellow-950",
    ring: "ring-yellow-500/30",
    accent: "text-yellow-300",
  },
};

const CTA_FAITH = {
  label: "Join the Leadership Network",
  href: "/network/courses",
};
const CTA_COMPLIANCE = {
  label: "Run the Compliance Scorecard",
  href: "/compliance-scorecard",
};
const CTA_COACHING = {
  label: "Book a Clarity Call",
  href: "/strategy-call",
};

const signoff = `\n\n---\n\nFrom the Desk of Dr. Lyman Montgomery\n\nFounder, Focused Driven Coaching Academy`;

function body(intro: string, sections: Array<{ h: string; p: string }>, close: string): string {
  const parts = [intro, ...sections.map((s) => `## ${s.h}\n\n${s.p}`), close];
  return parts.join("\n\n") + signoff;
}

// ============ FAITH (Amber) ============
const faith: Newsletter[] = [
  {
    slug: "faith-2025-07-faith-as-a-founders-operating-system",
    title: "Faith as a Founder's Operating System",
    pillar: "faith",
    publishedAt: "2025-07-01",
    excerpt: "Most founders run on caffeine and pressure. The few who scale without burning out run on a quiet, repeatable rhythm of faith.",
    cta: CTA_FAITH,
    bodyMarkdown: body(
      "Most founders I meet are not short on talent. They are short on operating system. They sprint on adrenaline, crash on Sunday, and start again on Monday hoping willpower will hold. Faith, for the believing founder, is not decoration. It is the operating system underneath every decision you make about money, people, and time.",
      [
        { h: "The Three Anchors", p: "When you treat faith as your operating system, three anchors hold the week steady. The first is identity. You stop performing for approval because your worth is already decided. The second is calling. You stop chasing every shiny opportunity because you know which lane you were built for. The third is rhythm. You stop running flat out because you trust the harvest more than the hustle." },
        { h: "What Changes on Tuesday Morning", p: "A faith operating system is not a Sunday feeling. It shows up at 9 a.m. on Tuesday when a customer churns, a hire flakes, and your spouse needs you present. You make the next right move from a settled place instead of a panicked one. That settled place is the moat. Competitors can copy your funnel. They cannot copy a founder who is not for sale." },
        { h: "Install It This Week", p: "Pick one daily anchor and one weekly anchor. Daily, take fifteen minutes before email to read scripture and write the one decision you will not negotiate today. Weekly, take a real sabbath, twenty four hours where you do not sell, ship, or scroll. That is it. Do that for ninety days and your business will feel different even if the numbers do not move yet. The numbers will follow a leader who is steady." },
      ],
      "Faith is not the thing you do when the plan fails. Faith is the plan you build the business on."
    ),
  },
  {
    slug: "faith-2025-08-stewardship-over-hustle",
    title: "Stewardship Over Hustle",
    pillar: "faith",
    publishedAt: "2025-08-01",
    excerpt: "Hustle asks how much can I take. Stewardship asks how well can I tend what I was already given. One burns out. The other compounds.",
    cta: CTA_FAITH,
    bodyMarkdown: body(
      "Hustle culture told a generation of founders that effort equals worth. The result is a graveyard of strong people who built impressive revenue and lost their families, their health, and their faith on the way. Stewardship is the older, quieter story. It asks a different question. Not how much can I grab, but how well can I tend what I was already given.",
      [
        { h: "The Steward's Question", p: "A steward does not own. A steward manages on behalf of an Owner. That single shift changes how you treat money, time, and people. You stop hoarding because none of it was yours to keep. You stop overworking because the harvest does not depend on you alone. You stop fearing loss because what you carry is on loan, and the Owner is good." },
        { h: "Three Stewardship Checks", p: "Ask these once a quarter. Am I tending the people in my house before the people in my pipeline. Am I paying off old debts before chasing new revenue. Am I giving away the first portion of profit before I spend on growth. If you answer no to any of these, hustle is winning and stewardship is losing." },
        { h: "What Stewards Build", p: "Stewards build companies that last past them. Hustlers build companies that collapse the week they take vacation. If your business cannot survive a week without you touching it, you are not a founder yet. You are a freelancer with employees. Stewardship is the path out." },
      ],
      "The market rewards hustle for a season. The market rewards stewardship for a lifetime."
    ),
  },
  {
    slug: "faith-2025-09-prayer-planned-quarters",
    title: "Prayer Planned Quarters",
    pillar: "faith",
    publishedAt: "2025-09-01",
    excerpt: "Goals are a guess. Prayer is alignment. Plan your next ninety days with both and watch which one keeps you sane.",
    cta: CTA_FAITH,
    bodyMarkdown: body(
      "Every founder I know runs quarterly planning. Few run quarterly prayer. The result is a calendar full of goals nobody believes in by week three. A prayer planned quarter is not a religious overlay on top of business goals. It is the order reversed. You listen first, then you plan.",
      [
        { h: "The Half Day Reset", p: "Block a half day before the quarter starts. No laptop. Bring a notebook, your scripture, last quarter's numbers, and one honest question. What does faithfulness look like in the next ninety days. Sit with it longer than is comfortable. Write what surfaces. Then and only then, open the planner." },
        { h: "Three Verbs, Not Twelve Goals", p: "Most quarterly plans fail because they have twelve goals and a founder has bandwidth for three. After the prayer block, name three verbs for the quarter. Build, simplify, restore. Launch, repair, give. Whatever surfaced. Every goal you set must serve one of the three verbs or it gets cut." },
        { h: "Weekly Recommit", p: "On Sunday night, take ten minutes and ask whether the week matched the verbs. Not whether you crossed off tasks. Whether the week matched. If it did not, the next week is a course correction, not a guilt trip. A prayer planned quarter is built to flex, not to fail." },
      ],
      "The founders who feel the most peace at the end of a quarter are the ones who started the quarter in silence."
    ),
  },
  {
    slug: "faith-2025-10-tithing-your-time",
    title: "Tithing Your Time",
    pillar: "faith",
    publishedAt: "2025-10-01",
    excerpt: "You tithe money to remember it is not yours. Do the same with hours. Ten percent off the top, given before it is spent.",
    cta: CTA_FAITH,
    bodyMarkdown: body(
      "Most believing founders tithe money. Few tithe time. The result is a generous bank account and a calendar that belongs to whoever yelled loudest this morning. Tithing time is the same principle moved to a different ledger. You give the first ten percent of your week back to people and causes that do not pay you, before the rest of the week eats it.",
      [
        { h: "Run the Math", p: "A standard work week is fifty hours. Ten percent is five. Pick five hours every week that get protected before you book anything else. Mentoring a younger leader. Serving at church. Sitting with your kids on the floor with no phone. Hospital visits. Whatever the Spirit puts in front of you. Block it on the calendar in ink, not pencil." },
        { h: "Why It Works", p: "When you give the first portion of time, you stop treating people as interruptions to your real work. People become your real work, and the deals become the support function. That shift, more than any productivity hack, is what protects founders from becoming the people their own kids do not recognize." },
        { h: "The First Push Back", p: "The week you start tithing time, something urgent will fight for that block. Hold the line. The urgent thing will resolve. The relationship you canceled to fix it will not bounce back as easily. Stewardship of time is built in the small refusals." },
      ],
      "You will not regret the meeting you missed to be present for someone. You will regret the reverse."
    ),
  },
  {
    slug: "faith-2025-11-gratitude-as-a-growth-lever",
    title: "Gratitude as a Growth Lever",
    pillar: "faith",
    publishedAt: "2025-11-01",
    excerpt: "Gratitude is not a soft skill. It is the cheapest, fastest tool a founder has to reset perception and unlock the next move.",
    cta: CTA_FAITH,
    bodyMarkdown: body(
      "Founders default to scarcity. The pipeline is thin, the team is short, the bank is bleeding. Gratitude is not denial of those facts. Gratitude is the discipline of seeing what is also true in the same picture. Customers stayed. Payroll cleared. A hard hire showed up and did the work. Gratitude widens the frame.",
      [
        { h: "The Five Minute Audit", p: "Every morning, before email, write five things you would lose if today went sideways. The team member who stayed loyal. The client who paid early. The spouse who covered for you. The body that still works. The faith that still holds. Read it back to yourself. Then open the inbox." },
        { h: "What It Unlocks", p: "A grateful founder makes calmer decisions. Calm decisions compound. You stop overreacting to one bad review. You stop firing the team member who had one bad week. You stop chasing the loud opportunity because you already see the quiet abundance in front of you. That patience is a growth lever, not a brake." },
        { h: "Give Thanks Out Loud", p: "Once a week, send three voice notes or short emails to people who helped you this week and tell them specifically what they did. Your team. Your spouse. A vendor. A pastor. Gratitude that stays in your head decays. Gratitude that goes out loud builds a network that runs through walls for you." },
      ],
      "The founders who finish the year strong are usually the ones who took time to say thank you in the middle of the year."
    ),
  },
  {
    slug: "faith-2025-12-sabbath-for-builders",
    title: "Sabbath for Builders",
    pillar: "faith",
    publishedAt: "2025-12-01",
    excerpt: "Sabbath is not for tired people. Sabbath is for trusting people. The day you take off is the day you confess the business is not yours.",
    cta: CTA_FAITH,
    bodyMarkdown: body(
      "Builders hate sabbath. Builders measure days by output, and sabbath has none. That is the point. Sabbath is the weekly act of confession that says the business is not held together by you. If God can hold the universe for a day without your help, the business will be fine.",
      [
        { h: "Pick the Day, Then Defend It", p: "Sabbath is not the day after every fire is out. There will always be one more fire. Pick a day, mark it, and defend it like payroll. For most founders, Saturday or Sunday works. The point is not which day. The point is twenty four hours of no selling, no shipping, no scrolling work feeds." },
        { h: "What to Do Instead", p: "Sabbath is not nap day. It is rest, worship, and delight. Eat a slow meal. Walk somewhere with no destination. Be present for a person you love. Sing. Pray. Read something that is not strategy. Sabbath is the founder version of a system reset, and the system you are resetting is your soul." },
        { h: "The Six Day Argument", p: "Founders who keep sabbath ship more in six days than founders who grind seven. The math is not magic. A rested mind sees the unlock the tired mind cannot. A rested body holds boundaries the tired body collapses on. Sabbath is not lost output. Sabbath is the engineering that protects the output for the next forty years." },
      ],
      "The week is not your enemy. The week is the field. Sabbath is the fence that keeps the field from swallowing the farmer."
    ),
  },
  {
    slug: "faith-2026-01-calling-vs-career",
    title: "Calling vs Career",
    pillar: "faith",
    publishedAt: "2026-01-01",
    excerpt: "A career is a job you can quit. A calling is a job that quits you. Knowing the difference changes how you handle the worst quarter of your life.",
    cta: CTA_FAITH,
    bodyMarkdown: body(
      "Every founder hits a season where the work stops making sense. Revenue dips. Friends question the path. The voice in your head whispers maybe this was a mistake. In that moment, the difference between a career and a calling becomes very clear. A career, you walk away from. A calling, you cannot.",
      [
        { h: "How To Tell", p: "A career is what you were trained to do. A calling is what you were made to do. A career rewards you when things go well. A calling stays with you when things go poorly. A career is mostly about you. A calling is mostly about the people on the other side of you. Ask which side your work is on." },
        { h: "Calling Does Not Mean Easy", p: "People assume that if it is your calling, it will feel light. The opposite is closer to true. A calling brings the right kind of hard. Hard that grows you. Hard that surprises you with grace at the bottom of it. If your work is hard in a way that produces fruit, even slowly, you may be exactly where you belong." },
        { h: "Build the Career Around the Calling", p: "The career is the structure that pays for the calling to keep going. Pricing, ops, taxes, contracts. Boring on purpose, because the boring stuff protects the holy stuff. Do not despise the career layer. Do not worship it either. Build it strong enough to carry the calling for the next thirty years." },
      ],
      "If you walked away tomorrow and someone else picked it up and did it better, it was a career. If they could not, it was a calling."
    ),
  },
  {
    slug: "faith-2026-02-covenant-partnerships",
    title: "Covenant Partnerships",
    pillar: "faith",
    publishedAt: "2026-02-01",
    excerpt: "Most business partnerships are contracts. The ones that survive are covenants. The difference is what you do when the other person fails.",
    cta: CTA_FAITH,
    bodyMarkdown: body(
      "Founders enter partnerships the way couples enter marriage in a romantic comedy. Excited, optimistic, and unprepared. Then the first hard quarter hits and the partnership reveals what it actually was. A contract walks away when the other person fails. A covenant stays in the room and fights for the relationship first, the deal second.",
      [
        { h: "The Three Covenant Tests", p: "Before you sign anything with anyone, run three tests. First, do we agree on the mission of the business and the place of family inside it. Second, do we have the same definition of integrity, even when no one is watching. Third, do we have a written process for what happens when one of us wants out. If any answer is fuzzy, slow the deal down." },
        { h: "Put It On Paper Anyway", p: "Covenant does not mean naive. Strong covenants have strong paperwork. Operating agreements. Buy sell terms. Insurance. Boundaries about who handles money. The paperwork is not lack of trust. The paperwork is the trellis the trust grows on." },
        { h: "Repair Is the Real Skill", p: "Every partnership will hit a breach. The covenant partners are the ones who learned how to repair. They name the offense, sit with it, apologize specifically, and rebuild the trust in small increments. Contract partners skip repair and just renegotiate the contract. The first kind builds a thirty year company. The second kind builds a lawsuit." },
      ],
      "Pick partners you would still want at your kid's wedding ten years after the company is gone."
    ),
  },
  {
    slug: "faith-2026-03-faith-through-the-drought",
    title: "Faith Through the Drought",
    pillar: "faith",
    publishedAt: "2026-03-01",
    excerpt: "Every founder gets a drought season. The point of the drought is not punishment. The point is to teach you what the rain could not.",
    cta: CTA_FAITH,
    bodyMarkdown: body(
      "Drought seasons in business feel like punishment. Nothing closes. The launch flops. The hire quits. The pipeline that was full last quarter is bone dry. The temptation in the drought is to panic and to do more. The faith move in the drought is to listen and to do less.",
      [
        { h: "What Droughts Reveal", p: "Droughts reveal what you were really trusting. If the rain made you confident, the drought will make you anxious, because the rain was your god. If your peace held in the rain because of something deeper, your peace will hold in the drought too. The drought is the audit." },
        { h: "Three Things to Do Less Of", p: "In a drought, cut three things. Cut comparison. Stop reading other founders' victory posts. Cut speculation. Stop running fifteen worst case scenarios. Cut volume. Stop trying to outwork the drought. Replace those three with one prayer walk, one honest conversation with a trusted friend, and one small obedience." },
        { h: "Droughts End", p: "They always do. And when the rain returns, you will be a different founder. Less arrogant in the harvest, less crushed in the lean season, more useful to the people coming behind you who are about to enter their own drought. That preparation is part of the harvest you cannot see yet." },
      ],
      "The drought is not the end of the story. The drought is the chapter where the main character gets the strength they will need for the chapter after."
    ),
  },
  {
    slug: "faith-2026-04-resurrection-math",
    title: "Resurrection Math",
    pillar: "faith",
    publishedAt: "2026-04-01",
    excerpt: "Failed launches do not subtract. They compound, if you know how to recover the lesson from them. That is resurrection math.",
    cta: CTA_FAITH,
    bodyMarkdown: body(
      "Every founder has a graveyard. Failed launches. Closed product lines. Hires that did not work. The temptation is to bury them quietly and never speak of them. Resurrection math says the opposite. Walk back through the graveyard on purpose and recover what is still alive in there.",
      [
        { h: "Name the Failure Out Loud", p: "Most failed launches die unnamed. A vague memory of a hard quarter. Take a notebook and a friend who will tell you the truth, and write down what you actually tried, what actually happened, and what you actually felt. Naming it is the first resurrection." },
        { h: "Recover the Three Lessons", p: "Every failed effort holds three lessons. One about the market. One about your craft. One about you. Write all three. Do not skip the third. Founders love business lessons and hate personal ones. The personal one is usually the most valuable." },
        { h: "Reinvest the Lessons", p: "Put each lesson into the next attempt. Not a copy of the old attempt with new colors, but a new attempt that could not have been built without what the old one taught you. That is the compounding. The failure did not subtract. It funded the next try." },
      ],
      "Easter math says the worst day in the story turned into the day everything else was built on. Your business can run on the same math."
    ),
  },
  {
    slug: "faith-2026-05-discipleship-in-the-workplace",
    title: "Discipleship in the Workplace",
    pillar: "faith",
    publishedAt: "2026-05-01",
    excerpt: "You are already discipling someone at work. The only question is what you are teaching them about money, character, and pressure.",
    cta: CTA_FAITH,
    bodyMarkdown: body(
      "Believing founders worry about how to bring faith to work without crossing legal or relational lines. The good news is that discipleship in the workplace does not require a sermon. It requires a life. Every team you lead is watching how you handle money, character, and pressure. They are already being discipled. The only question is by whom and to what.",
      [
        { h: "Discipled By Your Calendar", p: "Your team learns what you value by where your time goes. If your calendar is wall to wall sales calls and zero one on ones, the team learns the company values revenue over people. If you cancel the strategy meeting to be at the hospital with a team member's family, the team learns something very different. The calendar is the sermon." },
        { h: "Discipled By Your Repair", p: "Every leader messes up. You snap, you miss the call, you make the wrong promise. What you do after is the lesson. If you apologize specifically and make it right, you teach the team that being wrong is not the end of the world. That single lesson lowers fear across the whole organization." },
        { h: "Make the Faith Available, Not Mandatory", p: "Hold the faith conversations on your time, off the clock, voluntary, and warm. Coffee. Lunch. A small group on Thursday morning. People sense who can be trusted with the deeper questions. When you are that person, doors open that no policy could open." },
      ],
      "The greatest discipleship tool a founder has is a life that holds together when nobody is watching."
    ),
  },
  {
    slug: "faith-2026-06-generosity-that-compounds",
    title: "Generosity That Compounds",
    pillar: "faith",
    publishedAt: "2026-06-01",
    excerpt: "Small consistent generosity beats big sporadic generosity every time. It rewires the founder before it ever moves the world.",
    cta: CTA_FAITH,
    bodyMarkdown: body(
      "Founders dream of the big check. The day they sell the company and donate seven figures. That day might come. But the founder who arrives at that day is built by the small generosity of every month before it. Generosity is a muscle. You cannot skip the small reps and expect the big lift to be there.",
      [
        { h: "Three Tiers to Run", p: "Run three tiers. Tier one, give to your local church every month before any other line item. Tier two, fund one or two causes for the long haul, not the trendy ones. Tier three, keep a small monthly fund for spontaneous generosity. The single mom at the next table. The intern who needs gas money. The pastor whose car broke down. Tier three rewires you the most." },
        { h: "Generosity Inside the Business", p: "The most underrated generosity is the kind that happens inside the company. Pay a fair wage early. Bonus the team when the quarter beats plan. Forgive a customer's late invoice without making them ask. Quiet generosity inside the company creates loyalty money cannot rent." },
        { h: "Why It Compounds", p: "Generosity is not a tax on growth. Generosity is the soil growth is healthier in. Generous founders attract generous customers, generous partners, and generous team members. The opposite is also true. Greedy founders end up alone with their stack." },
      ],
      "The point of having more is being able to do more good with it. The practice of doing good now prepares you to handle having more later."
    ),
  },
];

// ============ COMPLIANCE (Teal) ============
const compliance: Newsletter[] = [
  {
    slug: "compliance-2025-07-the-founders-compliance-audit",
    title: "The Founder's Compliance Audit",
    pillar: "compliance",
    publishedAt: "2025-07-01",
    excerpt: "Most founders do not have a compliance problem. They have a documentation problem dressed up as a compliance problem.",
    cta: CTA_COMPLIANCE,
    bodyMarkdown: body(
      "Founders treat compliance the way they treat the dentist. Avoid it until something hurts. By then the bill is much larger than it needed to be. A simple founder's compliance audit, run once a quarter, removes ninety percent of the risk that turns into a six figure problem later.",
      [
        { h: "The Seven Domains", p: "Audit seven domains. Entity status. Tax filings and sales tax. Payroll and contractor classification. Customer contracts and privacy. Insurance coverage. Intellectual property. Industry licensing. Score each one red, yellow, or green. Reds get fixed this month. Yellows go on the next quarter's plan." },
        { h: "Documentation Is the Audit", p: "Compliance is not what you did. Compliance is what you can prove you did. If the IRS, a customer's legal team, or a regulator asked tomorrow, could you produce the file in fifteen minutes. If not, that domain is not compliant no matter how good your intentions were." },
        { h: "Run It With a Second Set of Eyes", p: "Do not run the audit alone. Bring in a fractional COO, a CPA, or a compliance partner for two hours. The blind spots you cannot see are exactly the ones a second set of eyes catches in the first ten minutes." },
      ],
      "Compliance is cheap when it is proactive and expensive when it is reactive. Pick now or pay later."
    ),
  },
  {
    slug: "compliance-2025-08-contracts-that-protect-cash-flow",
    title: "Contracts That Protect Cash Flow",
    pillar: "compliance",
    publishedAt: "2025-08-01",
    excerpt: "Most small businesses lose more money to weak contracts than to weak marketing. Tighten three clauses and stop the bleed.",
    cta: CTA_COMPLIANCE,
    bodyMarkdown: body(
      "The slowest leak in most small businesses is not marketing waste. It is the gap between work delivered and money collected. Almost every late payment, scope creep argument, and refund request can be traced back to a weak contract signed in a moment of excitement.",
      [
        { h: "Payment Terms In Plain Language", p: "Write payment terms a sixth grader could explain. When is the deposit due. When is the next milestone. When is final payment due. What is the late fee. What is the right to suspend work. Plain language plus a specific number beats lawyer jargon every time, because plain language is what gets enforced." },
        { h: "Scope and Change Orders", p: "List exactly what is included and exactly what is not. List the price of any add on so the client cannot pretend to be surprised when extra work costs extra. Require change orders in writing. Verbal yes from the client's assistant does not authorize anything." },
        { h: "Termination and Refunds", p: "Write what happens if either side walks. Who keeps what. What deliverables are refundable and which are not. Founders who skip this clause discover their refund policy is whatever the angriest customer demands. Decide your policy before you need it." },
      ],
      "A good contract is a love letter to your future self. Write it when you are calm, not when you are panicked."
    ),
  },
  {
    slug: "compliance-2025-09-hr-risk-for-lean-teams",
    title: "HR Risk for Lean Teams",
    pillar: "compliance",
    publishedAt: "2025-09-01",
    excerpt: "Small teams think HR is a big company problem. Small teams are exactly where the most preventable HR lawsuits come from.",
    cta: CTA_COMPLIANCE,
    bodyMarkdown: body(
      "Founders with three to twenty employees carry the most HR risk per dollar of revenue. Big companies have legal teams. Solo founders have no employees yet. The danger zone is the lean team in the middle, where there is real exposure and zero infrastructure.",
      [
        { h: "The Four Documents", p: "Before headcount five, have four documents in place. An offer letter template with at will language. An employee handbook that covers harassment, discrimination, and complaint procedures. A clear job description for every role. A simple performance review template. These four cost very little to create and save five and six figure settlements later." },
        { h: "Train the Manager Layer", p: "The single biggest source of lawsuits is an untrained first time manager who says the wrong thing in a one on one. Two hours of manager training per year on what they can and cannot say about pay, family status, medical leave, and discipline removes most of the risk." },
        { h: "Document Performance Before You Need To", p: "Founders fire people in their head for six months before they fire them in real life. By the time the firing happens, there is no paper trail and the lawsuit writes itself. Document concerns the day they happen, in writing, kindly. If you ever have to part ways, you have the receipts." },
      ],
      "HR done right is not bureaucracy. HR done right is the protection that lets a small team behave like a real company."
    ),
  },
  {
    slug: "compliance-2025-10-documentation-discipline",
    title: "Documentation Discipline",
    pillar: "compliance",
    publishedAt: "2025-10-01",
    excerpt: "The team that documents what it does outlasts the team that just does it. Documentation is how a business stops being a personality cult.",
    cta: CTA_COMPLIANCE,
    bodyMarkdown: body(
      "Every business eventually faces the same test. Can it run for a week without the founder. The answer comes down to one thing. Whether the work was documented or whether it lived only in someone's head. Documentation is not paperwork. Documentation is the bridge from a personality driven shop to a real company.",
      [
        { h: "The One Page Rule", p: "Every recurring process should fit on one page. If you cannot fit it on one page, the process is too complicated and the team will not follow it. One page. The trigger that starts it. The five to seven steps. The tool used at each step. The owner. The check that proves it was done." },
        { h: "Document While You Do", p: "Do not block off a week for documentation. It will never happen. Document while you do the work. Loom recording while you process a refund. Notion page written while you onboard a customer. The byproduct of doing the work becomes the training material for the next person." },
        { h: "Audit Quarterly", p: "Pick ten random processes each quarter and test them. Hand the doc to someone unfamiliar and watch them try to follow it. The gaps you find are the next sprint. Documentation rots. Treat it like product code that needs maintenance." },
      ],
      "A business with documented processes can be sold, scaled, or stepped away from. A business without them is a job pretending to be a company."
    ),
  },
  {
    slug: "compliance-2025-11-vendor-and-1099-cleanup",
    title: "Vendor and 1099 Cleanup Before Year End",
    pillar: "compliance",
    publishedAt: "2025-11-01",
    excerpt: "The cheapest tax move you can make in November is also the most ignored. Clean up your vendor list before December rolls in.",
    cta: CTA_COMPLIANCE,
    bodyMarkdown: body(
      "Every January, founders scramble to figure out who they paid more than six hundred dollars last year and which of those people need a 1099. The scramble is unnecessary. A simple November cleanup makes January a non event and protects you from penalties no one budgets for.",
      [
        { h: "Pull the Vendor List Now", p: "Export every vendor you paid this year from your accounting system. Sort by total paid. Any vendor over the threshold who is not a corporation needs a W9 on file and a 1099 issued in January. Do not wait until January to ask for the W9. People go silent in January." },
        { h: "Reclassify the Misclassified", p: "While you are in the vendor list, look for anyone who has been paid like a contractor but functions like an employee. Working set hours. Using your equipment. Reporting only to you. The IRS rules are real and the penalties are larger than the back payroll taxes themselves. Better to reclassify in November than to be audited in May." },
        { h: "Cut the Zombies", p: "Cancel every subscription, retainer, and tool you have not used in ninety days. Founders typically find one to three thousand dollars a month of zombie spend in a single sitting. That is real money that can fund the right hire instead." },
      ],
      "Two hours in November buys you a quiet January and a cleaner P and L heading into the new year."
    ),
  },
  {
    slug: "compliance-2025-12-year-end-books-and-tax-posture",
    title: "Year End Books and Tax Posture",
    pillar: "compliance",
    publishedAt: "2025-12-01",
    excerpt: "Tax planning in April is damage control. Tax planning in December is strategy. The difference is the size of your check.",
    cta: CTA_COMPLIANCE,
    bodyMarkdown: body(
      "The founders who pay the most tax are the ones who never talk to their CPA until April. The founders who pay the least are the ones who treat December as the real tax season. You still have weeks to move levers that disappear at midnight on December thirty one.",
      [
        { h: "Clean the Books First", p: "Tax strategy on dirty books is guesswork. Before you call your CPA, reconcile every bank and credit card account through December. Categorize every transaction. Match every invoice to its payment. Two to four hours of cleanup yields a real forecast your CPA can plan on." },
        { h: "Run the Three Levers", p: "Three levers move the most. First, accelerate or defer income depending on which side of the line is better. Second, prepay deductible expenses you would pay in January anyway. Third, fund retirement accounts to the legal maximum. A short call with your CPA confirms which combination fits your year." },
        { h: "Set Up Next Year On the Way Out", p: "While you are in the books, set up next year. Adjust quarterly estimates. Open or update the SEP IRA or solo 401k. Decide on the S election timing if you are growing past the right threshold. The energy you have in December is rare. Use it on January's structure too." },
      ],
      "December is where smart tax bills are made. April is where dumb ones are accepted."
    ),
  },
  {
    slug: "compliance-2026-01-entity-structure-refresh",
    title: "Entity Structure Refresh",
    pillar: "compliance",
    publishedAt: "2026-01-01",
    excerpt: "The entity that fit you at fifty thousand in revenue probably does not fit you at five hundred thousand. Time to re check.",
    cta: CTA_COMPLIANCE,
    bodyMarkdown: body(
      "Founders pick an entity in year one and rarely touch it again. The problem is that the right structure changes as the business grows. The single member LLC that was perfect at fifty thousand in revenue can cost you tens of thousands in self employment tax at five hundred thousand. January is the right window to refresh.",
      [
        { h: "Three Triggers To Re Check", p: "Re check the entity when any of three things happen. Revenue crosses a major threshold and self employment tax starts to sting. You bring on a partner or investor. You add liability exposure such as employees, physical premises, or regulated services. Any of the three should trigger a sixty minute conversation with a CPA and an attorney together." },
        { h: "The Common Upgrades", p: "Most growing founders move from sole proprietor to single member LLC, then elect S corp status when reasonable salary plus distributions clearly beats straight self employment tax. Multi owner businesses look at partnerships, multi member LLCs, or full corporations depending on goals. There is no universal right answer. There is a right answer for your numbers." },
        { h: "Update the Paperwork", p: "Whatever you choose, follow through with the paperwork. New EIN if needed. New operating agreement. Banking accounts in the right name. Payroll set up for the salary portion if you elected S corp. The election is meaningless if the operations do not match." },
      ],
      "An out of date entity is the most expensive piece of furniture in your business."
    ),
  },
  {
    slug: "compliance-2026-02-data-privacy-without-a-legal-team",
    title: "Data Privacy Without a Legal Team",
    pillar: "compliance",
    publishedAt: "2026-02-01",
    excerpt: "You do not need a legal team to handle data privacy. You need three habits and a written policy your team actually follows.",
    cta: CTA_COMPLIANCE,
    bodyMarkdown: body(
      "Data privacy law has gotten serious in the last few years. State laws stack on top of federal expectations on top of platform requirements. The good news is that you do not need a full legal team to handle it well. Three habits and one written policy cover most small businesses.",
      [
        { h: "Collect Less", p: "The cheapest way to handle data privacy is to not have the data in the first place. Audit every form, intake, and integration. For each field, ask whether you actually use it. If not, delete the field. Less data collected means less data to protect, less to disclose, less to lose in a breach." },
        { h: "Write the Policy in Plain English", p: "Your privacy policy should explain what you collect, why you collect it, who you share it with, and how someone can request deletion. Plain English, not template legalese. Post it in the footer. The point is to be honest, not impressive. Honest is what regulators reward." },
        { h: "Honor the Rights Promptly", p: "If a customer asks what data you have on them or asks you to delete it, treat it like a sales request. Same day acknowledgement. Same week resolution. Most enforcement actions start with one ignored request. Treat the first one well and you almost never see an enforcement letter." },
      ],
      "Privacy is no longer a legal department concern. Privacy is a trust signal customers pay attention to before they pay you."
    ),
  },
  {
    slug: "compliance-2026-03-employment-classification-rules",
    title: "Employment Classification Rules",
    pillar: "compliance",
    publishedAt: "2026-03-01",
    excerpt: "Calling someone a contractor does not make them a contractor. The IRS and the state have their own opinions, and they win.",
    cta: CTA_COMPLIANCE,
    bodyMarkdown: body(
      "The most common compliance mistake in small business is treating long term, full time help as contractors to save on payroll tax. It feels harmless until the state Department of Labor sends a letter, or a former contractor files for unemployment, or the IRS opens a worker classification review. Then the saved payroll tax comes back with interest and penalties.",
      [
        { h: "The Real Test", p: "Calling someone a 1099 contractor does not make them one. The test is behavioral, financial, and relational. Do you set their hours. Do you provide the tools. Do they work for other clients. Do they have their own business presence. The more yes answers to control questions, the more likely they are an employee in the eyes of the law." },
        { h: "When To Reclassify", p: "If someone has been with you full time for six months or more, doing only your work, on your schedule, you almost certainly have an employee. Run the numbers honestly. Payroll, taxes, and benefits feel expensive but are far cheaper than back payroll, interest, and penalties after an audit." },
        { h: "Build Real Contractor Relationships", p: "If you want real contractors, build real contractor relationships. Project based work. Defined deliverables. Independent invoices on their letterhead. Freedom to work for others. That is what a contractor is. Anything else is an employee in a costume." },
      ],
      "The right classification protects the worker, protects you, and lets the business sleep at night."
    ),
  },
  {
    slug: "compliance-2026-04-insurance-coverage-founders-skip",
    title: "Insurance Coverage Founders Skip",
    pillar: "compliance",
    publishedAt: "2026-04-01",
    excerpt: "Most founders carry the wrong insurance. They overpay for general liability and skip the policies that actually save the business.",
    cta: CTA_COMPLIANCE,
    bodyMarkdown: body(
      "Founders buy general liability insurance because the landlord required it, then assume they are covered. They are not. The policies that save businesses in the worst quarter are the ones founders never get around to buying. A one hour review with a commercial broker fixes most of this.",
      [
        { h: "The Four Often Skipped Policies", p: "First, professional liability or errors and omissions, which covers the lawsuit when a client claims your work caused them harm. Second, cyber liability, which covers data breaches, ransomware, and wire fraud. Third, employment practices liability, which covers the wrongful termination or harassment claim. Fourth, key person life insurance, which keeps the business running if the founder is suddenly gone." },
        { h: "Match Coverage to Real Risk", p: "Coverage is not about peace of mind. Coverage is about specific scenarios. Walk a broker through your actual operations and have them name the three most expensive things that could go wrong. Insure those first. Decline the rest until they become real." },
        { h: "Re Bid Every Two Years", p: "Insurance pricing drifts. The carrier that was great two years ago may be terrible now. Re bid the whole package every two years with two brokers. Most founders save fifteen to thirty percent the first time they do this." },
      ],
      "Insurance is boring until it is the only thing standing between the business and an event that would have ended it."
    ),
  },
  {
    slug: "compliance-2026-05-policy-library-every-startup-needs",
    title: "Policy Library Every Startup Needs",
    pillar: "compliance",
    publishedAt: "2026-05-01",
    excerpt: "A policy library is not red tape. It is the lever that lets a small team answer hard questions without waking up the founder.",
    cta: CTA_COMPLIANCE,
    bodyMarkdown: body(
      "Founders avoid policies because they associate them with corporate bureaucracy. The truth is the opposite. Clear policies are what let a small team make decisions without bothering you, and what protect the company when a hard situation comes up. A small policy library, written in plain language, is one of the highest leverage things a growing business can build.",
      [
        { h: "The Starter Eight", p: "Eight policies cover most of the field. Code of conduct and harassment policy. PTO and leave policy. Remote work and equipment policy. Expense and travel policy. Communication and confidentiality policy. Security and password policy. Customer refund and dispute policy. AI use policy. Each one fits on one page." },
        { h: "Write For The Team You Have", p: "Do not copy a Fortune 500 handbook. Write each policy for the team you actually have. Honest. Warm. Specific. Cover the ninety percent case clearly and trust people to bring the unusual case to a manager. Overwritten policies get ignored. Underwritten ones leak liability." },
        { h: "Train Then Review", p: "Roll out new policies in a thirty minute meeting and a signed acknowledgement. Review the library every twelve months. The world changes. Your team changes. The policies should be a living asset, not a binder no one opens." },
      ],
      "Policies are how a small company sounds like a real company when it counts."
    ),
  },
  {
    slug: "compliance-2026-06-mid-year-compliance-reset",
    title: "Mid Year Compliance Reset",
    pillar: "compliance",
    publishedAt: "2026-06-01",
    excerpt: "Halfway through the year is the right window to fix everything you let slide in Q1 and Q2. One day of work saves a thousand future hours.",
    cta: CTA_COMPLIANCE,
    bodyMarkdown: body(
      "By June, you know what slid. The contractor agreements you meant to update. The privacy policy you promised the website would refresh. The vendor list that grew without anyone tracking it. A one day mid year compliance reset clears the deck before the second half of the year buries it again.",
      [
        { h: "The One Day Agenda", p: "Block one day on the calendar. Morning, run the seven domain audit. Entity, tax, payroll and contractor, contracts and privacy, insurance, intellectual property, licensing. Afternoon, fix the top three reds. Late afternoon, file the easy wins. Cancel zombie tools. Update the signature blocks. Refresh the about page. Small wins build the muscle." },
        { h: "Bring The Right People", p: "Do not run the day alone. Pull in your CPA for an hour, your insurance broker for thirty minutes, and your second in command for the whole day. Outside eyes catch what inside eyes have stopped seeing." },
        { h: "Schedule the Next One", p: "Before you close the laptop, schedule the December version of the same day. Two compliance days per year, six months apart, keeps a growing business from accumulating the kind of debt that takes weeks to dig out of." },
      ],
      "The compliance work you do in the calm months is the gift you give to your future self in the loud ones."
    ),
  },
];

// ============ COACHING (Gold) ============
const coaching: Newsletter[] = [
  {
    slug: "coaching-2025-07-clarity-beats-hustle",
    title: "Clarity Beats Hustle",
    pillar: "coaching",
    publishedAt: "2025-07-01",
    excerpt: "Hustle without clarity is just noise. Clarity without hustle is just talk. The combination, in that order, is the unlock.",
    cta: CTA_COACHING,
    bodyMarkdown: body(
      "Most founders do not have a work ethic problem. They have a clarity problem dressed up as a work ethic problem. They are running fast in five directions, calling it hustle, and wondering why the numbers will not move. Clarity is the unlock. Clarity is the willingness to name the one thing that matters most this quarter and let everything else wait.",
      [
        { h: "The One Question", p: "Ask one question every Monday morning. If I only got one thing done this week and nothing else, what would move the business the most. Write the answer at the top of your task list. Everything else is optional until that one thing is done. You will be amazed how much else falls away when the one thing is named." },
        { h: "Clarity At The Offer Level", p: "Founders try to sell five things to seven audiences in three formats. Buyers cannot tell what to buy or why. Pick one core offer, one core audience, one core promise. Sell that for ninety days like it is the only thing you do. The market will respond to confidence and specificity faster than it ever responded to variety." },
        { h: "Hustle Comes After", p: "Once clarity is locked, then hustle becomes useful. Hustle in service of the one thing is fuel. Hustle in service of nothing is just exhaust. The order matters. Clarity first. Effort second. Speed third." },
      ],
      "The founders who scale are not the ones who work the most. They are the ones who decide the fastest and protect that decision the longest."
    ),
  },
  {
    slug: "coaching-2025-08-the-profit-first-calendar",
    title: "The Profit First Calendar",
    pillar: "coaching",
    publishedAt: "2025-08-01",
    excerpt: "Profit is not what is left over after the calendar. Profit is what gets protected when you design the calendar.",
    cta: CTA_COACHING,
    bodyMarkdown: body(
      "Most founders design the calendar around demand. Whatever the loudest customer or team member needs goes in first, and the work that actually creates profit gets squeezed into whatever scraps remain. The profit first calendar inverts that order. The activities that produce margin go in the calendar before anything else.",
      [
        { h: "Identify the Margin Makers", p: "Look at the last ninety days and circle the activities that actually produced revenue at the highest margin. Probably three to five. Sales calls with qualified leads. Delivery of the core offer. Writing the email that drives bookings. Now ask how many hours per week each of those needs and protect that time before anything else touches the calendar." },
        { h: "Default Block The Week", p: "Build a default week that pre blocks the margin makers. Tuesday and Thursday mornings are sales. Monday afternoon is content. Wednesday is delivery deep work. Friday is internal meetings. Everything else fits around. When chaos hits, you do not have to rebuild from scratch. You have a default to fall back to." },
        { h: "Audit Time Like Money", p: "Once a month, run a time audit. Look at where the week actually went. Compare to the default week. Where did the leak happen. Founders find that meetings, unscheduled calls, and Slack drift eat the most. Cut ruthlessly. Time is the only resource you cannot manufacture more of." },
      ],
      "The profit first calendar is not about working less. It is about working on the things that pay."
    ),
  },
  {
    slug: "coaching-2025-09-hire-the-bottleneck",
    title: "Hire the Bottleneck",
    pillar: "coaching",
    publishedAt: "2025-09-01",
    excerpt: "The right first hire is not the one you can afford. The right first hire is the one who removes the bottleneck choking growth.",
    cta: CTA_COACHING,
    bodyMarkdown: body(
      "Founders hire by salary range instead of by impact. They look at what they can afford and pick a generalist to handle a little of everything. The result is a team member who relieves a little of the founder's stress and almost none of the actual constraint. Hire the bottleneck instead.",
      [
        { h: "Name The Bottleneck Honestly", p: "Sit down on a Friday and ask which single function, if it were running at twice the capacity, would unlock the most growth. For some founders the answer is sales. For others it is delivery. For others it is content production or operations or finance. There is one answer that is bigger than the rest. That is the hire." },
        { h: "Hire Above Your Comfort Level", p: "Once you know the bottleneck, hire a real specialist for it, even if the price feels uncomfortable. A great salesperson, fractional CFO, or operations lead will pay for themselves within a quarter if the bottleneck was real. A cheap generalist will not move the constraint at all." },
        { h: "Give Them Authority To Match", p: "The most common hiring failure is bringing in a senior person and refusing to delegate the decisions that come with the role. If you hired the bottleneck and then keep the bottleneck on your plate, you wasted the hire. Hand them the authority on day one and review weekly." },
      ],
      "Hiring is the highest leverage decision a founder makes. Hire the constraint, not the comfort."
    ),
  },
  {
    slug: "coaching-2025-10-selling-without-shouting",
    title: "Selling Without Shouting",
    pillar: "coaching",
    publishedAt: "2025-10-01",
    excerpt: "The loudest marketers are usually the ones losing the most deals. Quiet, specific, repeated promises beat noise every time.",
    cta: CTA_COACHING,
    bodyMarkdown: body(
      "Marketing advice online keeps pushing volume. Post more. Shout louder. Be everywhere. The founders actually winning are doing the opposite. They are quietly making the same specific promise to the same narrow audience over and over and watching the right buyers raise their hands.",
      [
        { h: "Pick One Promise", p: "Write down the one specific outcome you can deliver more reliably than anyone else for one specific kind of buyer. Not three outcomes for five buyers. One outcome for one buyer. That sentence is your promise. Everything you publish for the next ninety days reinforces that promise." },
        { h: "Repeat Without Apology", p: "Founders rotate messages every two weeks because they get bored. Buyers do not see it as often as you do. The promise that feels repetitive to you is the promise that is finally starting to land for them. Repeat it without apology for a full quarter before you change anything." },
        { h: "Make The Next Step Tiny", p: "The biggest reason qualified buyers do not act is the next step feels too big. Replace book a call with a free five minute scorecard. Replace buy now with see a sample. Make the first commitment small enough that people who already trust you have no reason to delay." },
      ],
      "Quiet, specific, repeated. That is what a real brand sounds like."
    ),
  },
  {
    slug: "coaching-2025-11-offer-stack-engineering",
    title: "Offer Stack Engineering",
    pillar: "coaching",
    publishedAt: "2025-11-01",
    excerpt: "Most founders sell one offer at one price. The leverage shows up when the same audience can buy from you at three prices.",
    cta: CTA_COACHING,
    bodyMarkdown: body(
      "Selling a single offer at a single price ignores the reality that buyers are at different stages. Some are window shopping. Some are committed but cautious. Some are ready to go all in. A well engineered offer stack lets each kind of buyer find a fit, which means more revenue from the same traffic.",
      [
        { h: "The Three Tier Stack", p: "Tier one is a low friction entry, something between zero and fifty dollars that delivers a quick specific win and proves the relationship is real. Tier two is the core offer where most of the revenue lives. Tier three is the high touch premium experience for the buyers who want full access and are willing to pay for it." },
        { h: "Design The Bridges", p: "Each tier should naturally point to the next. Tier one ends with a clear invitation into tier two. Tier two delivers in a way that makes tier three feel obvious for the right buyer. If the bridges are missing, the stack is just three random products. With the bridges, the stack is a real path." },
        { h: "Protect The Top Tier", p: "Founders accidentally sabotage tier three by overdelivering at tier two. Decide what only tier three buyers get. Live access. Custom work. Direct line to you. Without scarcity at the top, the top tier collapses." },
      ],
      "A great offer stack means the same lead can grow into the right buyer over time instead of disappearing."
    ),
  },
  {
    slug: "coaching-2025-12-year-end-founder-reset",
    title: "Year End Founder Reset",
    pillar: "coaching",
    publishedAt: "2025-12-01",
    excerpt: "Most founders end the year exhausted and start the next year on momentum that already ran out. A real reset changes that.",
    cta: CTA_COACHING,
    bodyMarkdown: body(
      "Founders treat December like a sprint to the finish line and then collapse into a holiday they cannot actually rest through. January arrives, they are still tired, and the new year starts on fumes. A real year end founder reset prevents that and lines you up to start the new year with energy and direction.",
      [
        { h: "The Three Hour Review", p: "Block three hours alone with the year's data and a notebook. What worked. What did not. What surprised you. What drained you. What energized you. Write honest answers. Most founders skip this because it is uncomfortable. The discomfort is the value." },
        { h: "Cut Before You Add", p: "Before you set a single new goal for the next year, list everything you are going to stop doing. Offers that did not work. Channels that did not produce. Commitments that drained you with no return. Cut first. The new things have nowhere to live until the dead weight is gone." },
        { h: "Plan The Rest, Not Just The Work", p: "Block your real time off for the year now, including the holidays, school breaks, and at least one full week with no work. If you do not block it now, the calendar will eat it. A rested founder ships more than a tired one. Always." },
      ],
      "The year you actually look forward to is the one you designed in December instead of the one that designed you."
    ),
  },
  {
    slug: "coaching-2026-01-12-week-plan-over-12-month-goals",
    title: "12 Week Plan Over 12 Month Goals",
    pillar: "coaching",
    publishedAt: "2026-01-01",
    excerpt: "Twelve month goals die in February. Twelve week plans force you to ship, learn, and adjust four times a year.",
    cta: CTA_COACHING,
    bodyMarkdown: body(
      "The annual planning ritual is mostly theater. Founders set ambitious twelve month goals in January, miss them by March, ignore them by July, and rewrite them in December. The twelve week plan is the alternative. Treat each ninety day window as its own year with its own outcome, review, and reset.",
      [
        { h: "One Outcome Per Twelve Weeks", p: "Pick one outcome that matters more than anything else for the next twelve weeks. A revenue number. A launch. A hire. One thing. Everything else becomes either support for that outcome or a distraction from it. Naming the one outcome forces honest prioritization." },
        { h: "Weekly Score, Not Weekly To Do", p: "Build a simple scorecard with the two or three leading indicators that predict the outcome. Sales calls booked. Content published. Customers onboarded. Track those weekly. The to do list is a guess. The scorecard is the truth." },
        { h: "Plan The Reset Days", p: "Block the day before each new twelve week cycle starts. Review the last cycle honestly. Decide what carries forward. Cut what did not work. Choose the next outcome. Those four days a year, properly used, are more valuable than any quarterly off site." },
      ],
      "Twelve week plans force urgency without sacrificing strategy. That is the rare combination that compounds."
    ),
  },
  {
    slug: "coaching-2026-02-pricing-for-profit",
    title: "Pricing for Profit",
    pillar: "coaching",
    publishedAt: "2026-02-01",
    excerpt: "Most founders underprice because they confuse price with worth. Price is what the right buyer happily pays. Worth is something else.",
    cta: CTA_COACHING,
    bodyMarkdown: body(
      "Underpricing is one of the most common and most expensive mistakes founders make. The cause is rarely a market problem. The cause is usually a self worth problem dressed up as a pricing problem. You assume the buyer thinks your work is worth what you would pay. The right buyer thinks something very different.",
      [
        { h: "Price For The Right Buyer", p: "There are buyers who will pay three times what you currently charge if the offer is clearly framed for the outcome they need. Stop pricing for the buyer who cannot afford you. Price for the buyer who can. The wrong buyer at a low price is more expensive to serve than the right buyer at a high price." },
        { h: "Raise In Public", p: "When you raise prices, do it on purpose and tell people. Email your list. Give a window for the old price. Welcome the new buyers at the new price with confidence. Hiding a price increase teaches you to feel guilty about your own work. Announcing it teaches you the opposite." },
        { h: "Margin Over Volume", p: "Twenty customers at three thousand dollars is much easier to deliver than two hundred customers at three hundred dollars. The math is obvious. The discipline is hard, because volume feels safer. It is not. Margin protects the business when things slow down. Volume does not." },
      ],
      "A fair price for the work you really do is the most respectful thing you can charge your buyer."
    ),
  },
  {
    slug: "coaching-2026-03-building-your-personal-authority",
    title: "Building Your Personal Authority",
    pillar: "coaching",
    publishedAt: "2026-03-01",
    excerpt: "Personal authority is not personal brand. It is the trust the market places in your name because of what you have actually done.",
    cta: CTA_COACHING,
    bodyMarkdown: body(
      "Personal brand has become a confused term. Most of what passes for personal branding online is performance. Personal authority is something else. It is the trust the market places in your name because of what you have done, not what you posted. Authority earns better deals, easier sales, and more aligned partnerships, and it compounds slowly.",
      [
        { h: "Pick A Lane And Stay In It", p: "Authority requires depth. Pick one topic you can talk about for the next ten years and stay there. Founders who jump from leadership to crypto to AI to wellness never become authoritative in any of them. Pick the lane that fits your real expertise and your real interest and commit to it long past the point of boredom." },
        { h: "Ship Real Work Publicly", p: "Authority comes from the body of work, not the bio. Publish case studies with real numbers. Write the deep guide nobody else wrote. Speak at the conference no one else applied to. The body of work is what people Google after they meet you. Make sure there is something there." },
        { h: "Borrow Authority, Then Build Your Own", p: "Early on, borrow authority by guesting on shows, podcasts, and stages where your audience already lives. Then graduate to building the platform yourself. The newsletter, podcast, or community you own is the long term asset. Other people's audiences are a launch pad, not a home." },
      ],
      "Personal authority is a forty year game played one quarter at a time."
    ),
  },
  {
    slug: "coaching-2026-04-systems-that-sell-while-you-sleep",
    title: "Systems That Sell While You Sleep",
    pillar: "coaching",
    publishedAt: "2026-04-01",
    excerpt: "The dream is not to work less. The dream is to keep selling whether you work or not. Build the three systems that make it real.",
    cta: CTA_COACHING,
    bodyMarkdown: body(
      "Founders dream about passive income and then build businesses that depend entirely on them showing up. The disconnect is solved by building three specific systems that keep selling, qualifying, and serving while you sleep. Each one is simple in concept and demanding in execution. Together they change the shape of the business.",
      [
        { h: "An Always On Lead Magnet", p: "One free resource so useful that strangers happily trade their email for it. Hosted on a landing page that converts above twenty percent. Promoted in every channel you touch. The lead magnet is the front door that never closes. Pick one, polish it, and let it work for years." },
        { h: "A Nurture Sequence That Sounds Like You", p: "When a stranger downloads the magnet, a written sequence introduces them to the brand, the promise, and the offer over the next two weeks. Written in your real voice. No fake urgency. Just clear value and clear next steps. Done right, this sequence converts cold leads while you are at dinner with your family." },
        { h: "A Buyer Friendly Checkout", p: "A clean checkout page with the offer, the price, the guarantee, and the buy button. No five step funnel. No tricky upsells. The simpler it is to give you money, the more often the right buyers do. Pair this with a confirmation sequence that delivers value within sixty seconds of purchase and you have a system that converts at any hour." },
      ],
      "Systems that sell while you sleep are not magic. They are the careful arrangement of three pieces most founders never finish."
    ),
  },
  {
    slug: "coaching-2026-05-from-operator-to-owner",
    title: "From Operator to Owner",
    pillar: "coaching",
    publishedAt: "2026-05-01",
    excerpt: "The operator runs the business. The owner builds the business. The transition is uncomfortable, slow, and worth every step.",
    cta: CTA_COACHING,
    bodyMarkdown: body(
      "Most founders are operators wearing an owner hat. They run the day to day, take all the urgent calls, and pour themselves into the work. The business pays them like an employee, not like an owner. The transition from operator to owner is the single biggest leverage move in a founder's career, and it cannot be rushed.",
      [
        { h: "Define Owner Work", p: "Owner work has four buckets. Strategy and vision. Capital allocation. Hiring and developing leaders. Culture and standards. Anything outside those four buckets is operator work. Write a list of everything you do in a week and tag each item. The percentage of operator work tells you exactly how far you have to go." },
        { h: "Promote Or Hire The Operator", p: "You cannot move into owner work until someone else is doing the operator work. Either promote a strong team member into the operator role or hire someone specifically to run the day to day. Pay them well, give them real authority, and resist the urge to override their decisions every week." },
        { h: "Schedule Owner Days", p: "Block at least two full days a month with no meetings, no team interruptions, no operator work. Use those days for the four owner buckets. Most founders skip this because owner work feels less urgent. It is less urgent and more important. Protect it." },
      ],
      "Operators get a paycheck. Owners get a company. Same person, different posture, very different outcome."
    ),
  },
  {
    slug: "coaching-2026-06-mid-year-pivot-playbook",
    title: "Mid Year Pivot Playbook",
    pillar: "coaching",
    publishedAt: "2026-06-01",
    excerpt: "If half the year did not produce, the second half will not either unless you actually change something. Here is the playbook.",
    cta: CTA_COACHING,
    bodyMarkdown: body(
      "By June, you know the truth about the year. Either the plan is producing or it is not. The mistake most founders make is to grind harder on a plan that already failed. The mid year pivot playbook is the structured alternative. Three honest decisions and one new ninety day plan, executed in a week.",
      [
        { h: "Honest Diagnostic", p: "Pull the year's data and answer three questions. Is the offer wrong, is the audience wrong, or is the execution wrong. Most stalled years are an execution problem, not a strategy problem, but you cannot know without looking honestly. Bring a coach or trusted peer into the room. You will see further with someone else's eyes." },
        { h: "Cut Two Things, Add One", p: "Identify the two activities consuming the most time with the least return and cut them this week. Pick one new activity that the diagnostic suggests will produce. Put all the recovered time into the new activity for the next ninety days. Test cleanly. Adjust quickly." },
        { h: "Set The Visible Marker", p: "Pick the one number that proves the pivot worked. Revenue. Qualified calls booked. Customers retained. Whatever the right leading indicator is. Track it weekly in public with your team. The visibility creates pressure that vague goals never produce." },
      ],
      "The second half of the year can outperform the first by a wide margin. It will not happen by accident. It happens by pivot."
    ),
  },
];

export const NEWSLETTERS: Newsletter[] = [...faith, ...compliance, ...coaching].sort(
  (a, b) => (a.publishedAt < b.publishedAt ? 1 : -1)
);

export function getNewsletterBySlug(slug: string): Newsletter | undefined {
  return NEWSLETTERS.find((n) => n.slug === slug);
}

export function getNewslettersByPillar(pillar: NewsletterPillar): Newsletter[] {
  return NEWSLETTERS.filter((n) => n.pillar === pillar).sort((a, b) =>
    a.publishedAt < b.publishedAt ? 1 : -1
  );
}

export function getAdjacentInPillar(current: Newsletter): {
  prev?: Newsletter;
  next?: Newsletter;
} {
  const list = getNewslettersByPillar(current.pillar);
  const idx = list.findIndex((n) => n.slug === current.slug);
  return {
    prev: idx > 0 ? list[idx - 1] : undefined,
    next: idx < list.length - 1 ? list[idx + 1] : undefined,
  };
}

export function getRelatedNewsletters(current: Newsletter, count = 3): Newsletter[] {
  return getNewslettersByPillar(current.pillar)
    .filter((n) => n.slug !== current.slug)
    .slice(0, count);
}

export function formatNewsletterDate(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

const PILLAR_PALETTE: Record<Newsletter["pillar"], { from: string; via: string; to: string; accent: string; label: string }> = {
  faith:      { from: "#1a0f00", via: "#3a1f00", to: "#7a4a00", accent: "#fbbf24", label: "Faith" },
  compliance: { from: "#001a1a", via: "#003838", to: "#006d6d", accent: "#2dd4bf", label: "Compliance" },
  coaching:   { from: "#1a1300", via: "#3a2a00", to: "#7a5a00", accent: "#eab308", label: "Coaching" },
};

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return Math.abs(h);
}

// Curated topical hero photo per newsletter (Unsplash CDN, stable IDs).
// If a photo ever fails to load, <img onError> swaps to getNewsletterFallbackImage().
const NEWSLETTER_PHOTO: Record<string, string> = {
  // FAITH (people in prayer, worship, fellowship, reflection)
  "faith-2025-07-faith-as-a-founders-operating-system": "photo-1532635241-17e820acc59f",
  "faith-2025-08-stewardship-over-hustle":              "photo-1488521787991-ed7bbaae773c",
  "faith-2025-09-prayer-planned-quarters":              "photo-1499209974431-9dddcece7f88",
  "faith-2025-10-tithing-your-time":                    "photo-1506784983877-45594efa4cbe",
  "faith-2025-11-gratitude-as-a-growth-lever":          "photo-1543269865-cbf427effbad",
  "faith-2025-12-sabbath-for-builders":                 "photo-1502920917128-1aa500764cbd",
  "faith-2026-01-calling-vs-career":                    "photo-1507003211169-0a1dd7228f2d",
  "faith-2026-02-covenant-partnerships":                "photo-1521791136064-7986c2920216",
  "faith-2026-03-faith-through-the-drought":            "photo-1469474968028-56623f02e42e",
  "faith-2026-04-resurrection-math":                    "photo-1517245386807-bb43f82c33c4",
  "faith-2026-05-discipleship-in-the-workplace":        "photo-1556761175-5973dc0f32e7",
  "faith-2026-06-generosity-that-compounds":            "photo-1518398046578-8cca57782e17",
  // COMPLIANCE (people working: meetings, signing, advising)
  "compliance-2025-07-the-founders-compliance-audit":   "photo-1573496359142-b8d87734a5a2",
  "compliance-2025-08-contracts-that-protect-cash-flow":"photo-1450101499163-c8848c66ca85",
  "compliance-2025-09-hr-risk-for-lean-teams":          "photo-1551836022-d5d88e9218df",
  "compliance-2025-10-documentation-discipline":        "photo-1542744173-8e7e53415bb0",
  "compliance-2025-11-vendor-and-1099-cleanup":         "photo-1554224154-26032ffc0d07",
  "compliance-2025-12-year-end-books-and-tax-posture":  "photo-1554224155-8d04cb21cd6c",
  "compliance-2026-01-entity-structure-refresh":        "photo-1556157382-97eda2d62296",
  "compliance-2026-02-data-privacy-without-a-legal-team":"photo-1573164713714-d95e436ab8d6",
  "compliance-2026-03-employment-classification-rules": "photo-1521737711867-e3b97375f902",
  "compliance-2026-04-insurance-coverage-founders-skip":"photo-1560250097-0b93528c311a",
  "compliance-2026-05-policy-library-every-startup-needs":"photo-1494790108377-be9c29b29330",
  "compliance-2026-06-mid-year-compliance-reset":       "photo-1573497019940-1c28c88b4f3e",
  // COACHING (founders coaching, speaking, planning, leading)
  "coaching-2025-07-clarity-beats-hustle":              "photo-1573496799652-408c2ac9fe17",
  "coaching-2025-08-the-profit-first-calendar":         "photo-1521737604893-d14cc237f11d",
  "coaching-2025-09-hire-the-bottleneck":               "photo-1542744173-8e7e53415bb0",
  "coaching-2025-10-selling-without-shouting":          "photo-1556157382-97eda2d62296",
  "coaching-2025-11-offer-stack-engineering":           "photo-1573164713988-8665fc963095",
  "coaching-2025-12-year-end-founder-reset":            "photo-1517245386807-bb43f82c33c4",
  "coaching-2026-01-12-week-plan-over-12-month-goals":  "photo-1488521787991-ed7bbaae773c",
  "coaching-2026-02-pricing-for-profit":                "photo-1573497019940-1c28c88b4f3e",
  "coaching-2026-03-building-your-personal-authority":  "photo-1475721027785-f74eccf877e2",
  "coaching-2026-04-systems-that-sell-while-you-sleep": "photo-1494790108377-be9c29b29330",
  "coaching-2026-05-from-operator-to-owner":            "photo-1560250097-0b93528c311a",
  "coaching-2026-06-mid-year-pivot-playbook":           "photo-1507003211169-0a1dd7228f2d",
};


export function getNewsletterImage(n: Pick<Newsletter, "slug" | "pillar" | "title">): string {
  const photoId = NEWSLETTER_PHOTO[n.slug];
  if (photoId) {
    return `https://images.unsplash.com/${photoId}?w=1600&h=800&fit=crop&auto=format&q=80`;
  }
  return getNewsletterFallbackImage(n);
}

export function getNewsletterFallbackImage(n: Pick<Newsletter, "slug" | "pillar" | "title">): string {
  const p = PILLAR_PALETTE[n.pillar];
  const seed = hashString(n.slug);
  const orbs = Array.from({ length: 5 }, (_, i) => {
    const s = (seed >> (i * 3)) & 0xfff;
    const cx = 100 + (s % 1000);
    const cy = 50 + ((s >> 4) % 500);
    const r = 120 + ((s >> 8) % 220);
    const op = 0.10 + (((s >> 6) % 20) / 100);
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${p.accent}" opacity="${op.toFixed(2)}"/>`;
  }).join("");
  const title = (n.title || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").slice(0, 60);
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 600'>
    <defs>
      <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
        <stop offset='0%' stop-color='${p.from}'/>
        <stop offset='55%' stop-color='${p.via}'/>
        <stop offset='100%' stop-color='${p.to}'/>
      </linearGradient>
      <filter id='b'><feGaussianBlur stdDeviation='40'/></filter>
    </defs>
    <rect width='1200' height='600' fill='url(#g)'/>
    <g filter='url(#b)'>${orbs}</g>
    <rect x='60' y='60' width='180' height='6' fill='${p.accent}' rx='3'/>
    <text x='60' y='110' font-family='Plus Jakarta Sans, system-ui, sans-serif' font-size='22' font-weight='700' fill='${p.accent}' letter-spacing='4'>${p.label.toUpperCase()}</text>
    <text x='60' y='320' font-family='Plus Jakarta Sans, system-ui, sans-serif' font-size='64' font-weight='800' fill='#ffffff'>
      <tspan x='60' dy='0'>${title}</tspan>
    </text>
    <text x='60' y='540' font-family='Plus Jakarta Sans, system-ui, sans-serif' font-size='20' font-weight='600' fill='#ffffff' opacity='0.85'>Coach Lyman Newsletter</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function getPreviousNewsletters(current: Newsletter, count = 6): Newsletter[] {
  return NEWSLETTERS.filter(
    (n) => n.slug !== current.slug && n.publishedAt < current.publishedAt,
  ).slice(0, count);
}


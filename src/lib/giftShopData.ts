import {
  User, Heart, Briefcase, Compass, Sun, BookOpen,
  Users, MessageCircle, CalendarDays, BarChart3,
  FileSearch, PenTool, Church, Flame, ScrollText,
  Focus, Zap, Trophy, Crown, DollarSign, Lightbulb,
  Mail, Sparkles, Calculator, Grid3X3, Baby,
  BookHeart, Target, Package
} from "lucide-react";

export type GiftCategory = "personal" | "family" | "business" | "sacred";

export interface GiftShopItem {
  id: string;
  title: string;
  description: string;
  category: GiftCategory;
  type: string;
  icon: any;
  includes: string[];
  bestFor: string;
  resultHelps: string;
  estimatedTime: string;
  featured?: boolean;
  tag?: string;
  interactive?: boolean;
  crossCategory?: GiftCategory;
  sacredSegmented?: boolean;
  bundleIds?: string[]; // for bundle grouping
}

export interface GiftBundle {
  id: string;
  title: string;
  description: string;
  giftIds: string[];
  category: GiftCategory | "all";
  icon: any;
  tag?: string;
}

export const CATEGORY_META: Record<GiftCategory, { label: string; tagline: string; icon: any; color: string }> = {
  personal: {
    label: "Personal",
    tagline: "Clarity, focus, and inner momentum",
    icon: User,
    color: "hsl(26, 65%, 46%)",
  },
  family: {
    label: "Family",
    tagline: "Connection, structure, and peace at home",
    icon: Heart,
    color: "hsl(16, 80%, 50%)",
  },
  business: {
    label: "Business",
    tagline: "Growth, strategy, and confident action",
    icon: Briefcase,
    color: "hsl(220, 15%, 30%)",
  },
  sacred: {
    label: "Sacred Living",
    tagline: "Faith, purpose, and spiritual grounding",
    icon: Church,
    color: "hsl(270, 45%, 45%)",
  },
};

export const GIFT_SHOP_ITEMS: GiftShopItem[] = [
  // ─── Personal ───
  {
    id: "focus_reset_system",
    title: "Focus Reset System",
    description: "A focused-driven assessment and action tool to help you clear distractions, regain your focus, and move forward with purpose.",
    category: "personal",
    type: "Interactive Tool",
    icon: Focus,
    includes: [
      "12-question Focus Assessment",
      "Personalized Focus Score & Profile",
      "One Thing Selector",
      "Distraction Waiting Room",
      "Focus Reset Ritual",
      "Sprint Builder (10–60 min)",
      "Disconnect Checklist",
      "Focus List Builder",
      "Reflection Journal",
    ],
    bestFor: "Anyone feeling scattered, overwhelmed, or stuck in distraction",
    resultHelps: "Identify why you're distracted, reset your mind, and start a focused work session in minutes",
    estimatedTime: "10–15 min",
    featured: true,
    tag: "Premium",
    interactive: true,
    crossCategory: "business",
  },
  {
    id: "personal_clarity_assessment",
    title: "Personal Clarity Assessment",
    description: "Discover what may be slowing your progress and uncover your next best step.",
    category: "personal",
    type: "Self-Assessment",
    icon: Compass,
    includes: ["Scored clarity quiz", "Personalized results", "Next-step recommendations", "Printable summary"],
    bestFor: "Anyone feeling stuck or unfocused",
    resultHelps: "Identify what is blocking your clarity, focus, confidence, or next step",
    estimatedTime: "5 min",
    featured: true,
    tag: "Most Popular",
  },
  {
    id: "morning_reset_toolkit",
    title: "Morning Reset Toolkit",
    description: "Start your day with more focus, peace, and purpose using this simple reset system.",
    category: "personal",
    type: "Toolkit Bundle",
    icon: Sun,
    includes: ["Daily reset worksheet", "Habit tracker", "Morning routine template", "Short reflection page"],
    bestFor: "People who want a calmer, more intentional start",
    resultHelps: "Build a consistent morning rhythm that fuels your best work",
    estimatedTime: "10 min daily",
  },
  {
    id: "affirmation_journal_pack",
    title: "Affirmation & Journal Prompt Pack",
    description: "Encouraging prompts and affirmations to help you reset your mind and move forward with intention.",
    category: "personal",
    type: "Printable Pack",
    icon: BookOpen,
    includes: ["30 affirmations", "20 reflection prompts", "Journal starters", "Mindset reset exercises"],
    bestFor: "Journalers, creatives, and growth-minded individuals",
    resultHelps: "Reset your mindset and move forward with clarity and confidence",
    estimatedTime: "5–15 min per session",
  },
  // NEW: Leadership Style Quiz
  {
    id: "leadership_style_quiz",
    title: "Leadership Style Quiz",
    description: "Discover your unique leadership archetype and learn how to leverage your natural strengths to lead with greater impact.",
    category: "personal",
    type: "Interactive Quiz",
    icon: Crown,
    includes: [
      "15-question leadership assessment",
      "5 leadership archetypes explained",
      "Personalized strengths report",
      "Growth areas & blind spots",
      "Shareable results card",
      "Recommended next steps",
    ],
    bestFor: "Emerging leaders, managers, coaches, and entrepreneurs",
    resultHelps: "Understand your leadership DNA and unlock your full leadership potential",
    estimatedTime: "5–7 min",
    featured: true,
    tag: "New",
    interactive: true,
    crossCategory: "business",
  },
  // NEW: 90-Day Goal Sprint Planner
  {
    id: "goal_sprint_planner",
    title: "90-Day Goal Sprint Planner",
    description: "Map your next 90 days with precision — set goals, break them into sprints, and track your momentum week by week.",
    category: "personal",
    type: "Interactive Planner",
    icon: Target,
    includes: [
      "Vision-to-action mapping tool",
      "12-week sprint breakdown",
      "Weekly milestone tracker",
      "Priority matrix builder",
      "Accountability checkpoints",
      "Printable planner export",
    ],
    bestFor: "Goal-setters, high-achievers, and anyone starting a new season",
    resultHelps: "Turn big dreams into a practical 90-day action plan with built-in accountability",
    estimatedTime: "15–20 min setup",
    interactive: true,
    tag: "High Impact",
  },
  // NEW: Decision Matrix Tool
  {
    id: "decision_matrix_tool",
    title: "Decision Matrix Tool",
    description: "Stop overthinking and make confident decisions using a weighted scoring framework trusted by top leaders.",
    category: "personal",
    type: "Interactive Tool",
    icon: Grid3X3,
    includes: [
      "Weighted criteria builder",
      "Side-by-side option comparison",
      "Visual score breakdown",
      "Confidence rating",
      "Decision summary export",
      "Re-usable for any decision",
    ],
    bestFor: "Anyone facing a tough choice — career, business, or personal",
    resultHelps: "Make clear, confident decisions by removing emotion and adding structure",
    estimatedTime: "10 min",
    interactive: true,
  },

  // ─── Family ───
  {
    id: "family_meeting_toolkit",
    title: "Family Meeting Toolkit",
    description: "Bring more structure, connection, and clarity to your household with a simple family meeting system.",
    category: "family",
    type: "Planning Toolkit",
    icon: Users,
    includes: ["Meeting agenda template", "Family discussion questions", "Action plan sheet", "Family goals page"],
    bestFor: "Parents and families wanting more unity",
    resultHelps: "Create a simple rhythm for family communication and goal-setting",
    estimatedTime: "30 min weekly",
    featured: true,
    tag: "Editor's Pick",
  },
  {
    id: "family_communication_pack",
    title: "Family Communication Starter Pack",
    description: "Helpful prompts to strengthen communication, trust, and connection at home.",
    category: "family",
    type: "Conversation Toolkit",
    icon: MessageCircle,
    includes: ["Conversation starters", "Connection prompts", "Reflection questions", "Listening exercises"],
    bestFor: "Couples and families seeking deeper connection",
    resultHelps: "Open honest conversations and strengthen emotional bonds",
    estimatedTime: "10–20 min",
  },
  {
    id: "weekly_family_planner",
    title: "Weekly Family Planner",
    description: "Plan your week with more peace and less chaos using this practical family planning tool.",
    category: "family",
    type: "Printable Planner",
    icon: CalendarDays,
    includes: ["Weekly calendar view", "Meal planning section", "Chore tracker", "Priorities & prayer section"],
    bestFor: "Busy families juggling schedules",
    resultHelps: "Reduce overwhelm and bring order to your household week",
    estimatedTime: "15 min weekly",
  },
  // NEW: Family Budget Reset Kit
  {
    id: "family_budget_reset_kit",
    title: "Family Budget Reset Kit",
    description: "Take control of your family finances with this interactive calculator and budgeting toolkit — no spreadsheet skills needed.",
    category: "family",
    type: "Calculator + Toolkit",
    icon: Calculator,
    includes: [
      "Monthly income & expense calculator",
      "Budget category breakdown",
      "Savings goal tracker",
      "Debt payoff priority ranker",
      "Emergency fund roadmap",
      "Printable budget template",
    ],
    bestFor: "Families wanting financial clarity and a fresh start",
    resultHelps: "See exactly where your money goes and build a realistic family budget in one sitting",
    estimatedTime: "15–20 min",
    featured: true,
    tag: "High Impact",
    interactive: true,
  },
  // NEW: Couple's Connection Challenge
  {
    id: "couples_connection_challenge",
    title: "7-Day Couple's Connection Challenge",
    description: "Reconnect with your partner through 7 days of intentional conversations, activities, and shared reflections.",
    category: "family",
    type: "7-Day Challenge",
    icon: Heart,
    includes: [
      "7 daily connection activities",
      "Conversation prompt cards",
      "Shared reflection journal",
      "Gratitude exercises",
      "Date night ideas",
      "Relationship pulse check",
    ],
    bestFor: "Couples wanting to deepen connection and create new rhythms",
    resultHelps: "Build stronger communication and emotional intimacy in just one week",
    estimatedTime: "15–30 min daily",
    interactive: true,
    tag: "New",
  },
  // NEW: Kids Character Builder Activity Pack
  {
    id: "kids_character_builder",
    title: "Kids Character Builder Activity Pack",
    description: "Fun, printable activities that help kids ages 5–12 build character traits like kindness, courage, and responsibility.",
    category: "family",
    type: "Printable Activities",
    icon: Baby,
    includes: [
      "12 character trait activity sheets",
      "Story-based scenarios",
      "Coloring & reflection pages",
      "Family discussion guides",
      "Achievement badges to color",
      "Weekly character challenges",
    ],
    bestFor: "Parents, teachers, and youth leaders who want to build character in kids",
    resultHelps: "Give kids a fun, engaging way to learn values and build strong character habits",
    estimatedTime: "15 min per activity",
  },

  // ─── Business ───
  {
    id: "business_clarity_scorecard",
    title: "Business Clarity Scorecard",
    description: "Find the gap that may be slowing your growth and get clarity on what to fix first.",
    category: "business",
    type: "Assessment",
    icon: BarChart3,
    includes: ["Scored business audit", "Growth bottleneck identifier", "Priority action steps", "Benchmark comparison"],
    bestFor: "Entrepreneurs and small business owners",
    resultHelps: "Identify the biggest bottleneck in your business growth",
    estimatedTime: "8 min",
    featured: true,
    tag: "High Impact",
  },
  {
    id: "offer_funnel_audit",
    title: "Offer & Funnel Audit Worksheet",
    description: "Review your offer and funnel to spot the gaps that may be costing you leads and sales.",
    category: "business",
    type: "Worksheet",
    icon: FileSearch,
    includes: ["Offer clarity questions", "Funnel review prompts", "CTA review checklist", "Conversion friction audit"],
    bestFor: "Business owners with an existing offer or funnel",
    resultHelps: "Spot and fix the gaps costing you leads and revenue",
    estimatedTime: "20 min",
  },
  {
    id: "content_sales_swipe_file",
    title: "Content & Sales Swipe File",
    description: "Skip the blank page and use these copy starters to market your business with more clarity and confidence.",
    category: "business",
    type: "Swipe File",
    icon: PenTool,
    includes: ["Hook ideas", "CTA starters", "Email openers", "Caption templates", "Promotional lines"],
    bestFor: "Anyone who struggles with marketing copy",
    resultHelps: "Create marketing content faster with proven frameworks",
    estimatedTime: "Use anytime",
  },
  // NEW: ROI & Pricing Calculator
  {
    id: "roi_pricing_calculator",
    title: "ROI & Pricing Calculator",
    description: "Calculate the real ROI of your offers, services, or coaching packages — and find the perfect price point for maximum profit.",
    category: "business",
    type: "Interactive Calculator",
    icon: DollarSign,
    includes: [
      "Revenue projection calculator",
      "Cost-per-acquisition estimator",
      "Profit margin analyzer",
      "Pricing sweet spot finder",
      "Break-even calculator",
      "Visual ROI dashboard",
    ],
    bestFor: "Coaches, consultants, and service-based business owners",
    resultHelps: "Price your offers confidently and see exactly how much revenue you're leaving on the table",
    estimatedTime: "10 min",
    featured: true,
    tag: "Premium",
    interactive: true,
  },
  // NEW: Email Sequence Swipe File
  {
    id: "email_sequence_swipe_file",
    title: "Email Sequence Swipe File",
    description: "7 proven email sequences you can copy, customize, and deploy today — welcome, launch, nurture, re-engagement, and more.",
    category: "business",
    type: "Swipe File Pack",
    icon: Mail,
    includes: [
      "7-day welcome sequence",
      "5-email launch sequence",
      "Nurture & value sequence",
      "Re-engagement win-back series",
      "Cart abandonment flow",
      "Testimonial request sequence",
      "Subject line swipe file (50+)",
    ],
    bestFor: "Business owners, marketers, and coaches who use email",
    resultHelps: "Launch professional email campaigns without hiring a copywriter",
    estimatedTime: "Use anytime",
    tag: "Swipe File",
  },
  // NEW: AI Caption Generator
  {
    id: "ai_caption_generator",
    title: "AI Caption Generator",
    description: "Generate scroll-stopping social media captions, hooks, and CTAs in seconds — powered by AI trained on high-converting frameworks.",
    category: "business",
    type: "AI-Powered Tool",
    icon: Sparkles,
    includes: [
      "Caption generator for 5 platforms",
      "Hook formula selector",
      "CTA builder",
      "Hashtag suggestions",
      "Tone & voice customizer",
      "Save & export favorites",
    ],
    bestFor: "Creators, coaches, and business owners who post on social media",
    resultHelps: "Create a week's worth of engaging social media content in under 10 minutes",
    estimatedTime: "2–5 min per caption",
    featured: true,
    tag: "AI-Powered",
    interactive: true,
    crossCategory: "personal",
  },

  // ─── Sacred Living ───
  {
    id: "sacred_living_devotional",
    title: "7-Day Purpose Devotional",
    description: "A week of short, grounding devotionals to reconnect with your purpose and walk in greater clarity.",
    category: "sacred",
    type: "Devotional Guide",
    icon: Flame,
    includes: ["7 daily readings", "Reflection prompts", "Prayer starters", "Scripture anchors"],
    bestFor: "Faith-driven leaders, pastors, and anyone seeking spiritual grounding",
    resultHelps: "Start each day rooted in purpose and spiritual clarity",
    estimatedTime: "10 min daily",
    featured: true,
    tag: "Soul Fuel",
    sacredSegmented: true,
  },
  {
    id: "sacred_greeks_field_guide",
    title: "Sacred Greeks Field Guide",
    description: "Explore the intersection of ancient wisdom and modern faith with this curated leadership guide.",
    category: "sacred",
    type: "Field Guide",
    icon: ScrollText,
    includes: ["Key Greek concepts explained", "Leadership application notes", "Discussion questions", "Personal reflection exercises"],
    bestFor: "Pastors, youth leaders, and faith-based educators",
    resultHelps: "Integrate timeless wisdom into your leadership and teaching",
    estimatedTime: "30 min",
    sacredSegmented: true,
  },
  {
    id: "sacred_community_conversation_kit",
    title: "Community Conversation Kit",
    description: "Spark meaningful conversations in your small group, ministry team, or faith community.",
    category: "sacred",
    type: "Conversation Toolkit",
    icon: Church,
    includes: ["20 discussion prompts", "Icebreaker questions", "Group prayer guide", "Follow-up action steps"],
    bestFor: "Small group leaders, ministry teams, and community organizers",
    resultHelps: "Create deeper connection and spiritual growth in your community",
    estimatedTime: "Use per gathering",
    sacredSegmented: true,
  },
  // NEW: Faith & Purpose Assessment
  {
    id: "faith_purpose_assessment",
    title: "Faith & Purpose Assessment",
    description: "A reflective assessment to measure your spiritual alignment, purpose clarity, and faith-driven leadership readiness.",
    category: "sacred",
    type: "Interactive Quiz",
    icon: Lightbulb,
    includes: [
      "12-question spiritual assessment",
      "Purpose clarity score",
      "Faith alignment profile",
      "Leadership readiness indicator",
      "Personalized growth path",
      "Shareable results",
    ],
    bestFor: "Faith-driven leaders, pastors, and anyone seeking deeper purpose",
    resultHelps: "Understand where you are spiritually and get a clear path to deeper alignment and impact",
    estimatedTime: "5–7 min",
    featured: true,
    tag: "New",
    interactive: true,
    sacredSegmented: true,
  },
  // NEW: Scripture Study Companion
  {
    id: "scripture_study_companion",
    title: "Scripture Study Companion",
    description: "A guided, interactive scripture study tool with daily passages, reflection questions, and journaling space.",
    category: "sacred",
    type: "Interactive Guide",
    icon: BookHeart,
    includes: [
      "21-day scripture plan",
      "Daily reflection questions",
      "Journaling prompts per passage",
      "Context & application notes",
      "Prayer response starters",
      "Community discussion guides",
    ],
    bestFor: "Anyone seeking deeper scripture engagement — individuals or groups",
    resultHelps: "Build a consistent, meaningful scripture study habit with depth and personal application",
    estimatedTime: "15–20 min daily",
    interactive: true,
    sacredSegmented: true,
  },
];

// ─── Gift Bundles ───
export const GIFT_BUNDLES: GiftBundle[] = [
  {
    id: "entrepreneur_starter",
    title: "The Entrepreneur Starter Pack",
    description: "Everything you need to launch, price, and market your business — 4 gifts bundled together.",
    giftIds: ["business_clarity_scorecard", "roi_pricing_calculator", "email_sequence_swipe_file", "content_sales_swipe_file"],
    category: "business",
    icon: Briefcase,
    tag: "Best Value",
  },
  {
    id: "focus_momentum",
    title: "The Focus & Momentum Pack",
    description: "Reset your focus, plan your goals, and build daily momentum — 4 personal growth gifts in one.",
    giftIds: ["focus_reset_system", "leadership_style_quiz", "goal_sprint_planner", "morning_reset_toolkit"],
    category: "personal",
    icon: Zap,
    tag: "Most Popular",
  },
  {
    id: "family_foundation",
    title: "The Family Foundation Pack",
    description: "Build stronger communication, finances, and connection at home — 4 family gifts bundled together.",
    giftIds: ["family_meeting_toolkit", "family_budget_reset_kit", "couples_connection_challenge", "family_communication_pack"],
    category: "family",
    icon: Heart,
  },
  {
    id: "faith_leader",
    title: "The Faith Leader Pack",
    description: "Deepen your faith, discover your purpose, and equip your community — 4 sacred living gifts in one.",
    giftIds: ["faith_purpose_assessment", "sacred_living_devotional", "scripture_study_companion", "sacred_community_conversation_kit"],
    category: "sacred",
    icon: Church,
    tag: "New",
  },
];

export const FOLLOW_UP_RECOMMENDATIONS: Record<GiftCategory, { label: string; description: string; link: string; cta: string }> = {
  personal: {
    label: "Continue Your Personal Growth",
    description: "Explore coaching, assessments, and resources designed to help you gain clarity and build momentum.",
    link: "/focus-driven-coaching",
    cta: "Explore Coaching",
  },
  family: {
    label: "Strengthen Your Family",
    description: "Discover workshops, devotionals, and relationship resources for couples and families.",
    link: "/sacred-greeks",
    cta: "Explore Family Resources",
  },
  business: {
    label: "Grow Your Business",
    description: "Access webinars, consulting, courses, and tools built for entrepreneurs and founders.",
    link: "/products",
    cta: "Explore Business Tools",
  },
  sacred: {
    label: "Deepen Your Faith & Purpose",
    description: "Explore devotionals, leadership guides, and community resources rooted in faith and ancient wisdom.",
    link: "/sacred-greeks",
    cta: "Explore Sacred Living",
  },
};

/** Get recommended gifts based on claimed gifts */
export function getRecommendedGifts(claimedIds: Set<string>, limit = 3): GiftShopItem[] {
  if (claimedIds.size === 0) {
    // Return featured gifts they haven't claimed
    return GIFT_SHOP_ITEMS.filter(g => g.featured).slice(0, limit);
  }

  // Find categories the user is interested in
  const claimedGifts = GIFT_SHOP_ITEMS.filter(g => claimedIds.has(g.id));
  const categoryCounts: Record<string, number> = {};
  claimedGifts.forEach(g => {
    categoryCounts[g.category] = (categoryCounts[g.category] || 0) + 1;
    if (g.crossCategory) {
      categoryCounts[g.crossCategory] = (categoryCounts[g.crossCategory] || 0) + 0.5;
    }
  });

  // Sort categories by interest
  const sortedCategories = Object.entries(categoryCounts)
    .sort(([, a], [, b]) => b - a)
    .map(([cat]) => cat);

  // Get unclaimed gifts from preferred categories
  const unclaimed = GIFT_SHOP_ITEMS.filter(g => !claimedIds.has(g.id));
  const recommended: GiftShopItem[] = [];

  for (const cat of sortedCategories) {
    const catGifts = unclaimed.filter(g => g.category === cat);
    // Prefer featured, then interactive, then others
    catGifts.sort((a, b) => {
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      if (a.interactive && !b.interactive) return -1;
      if (!a.interactive && b.interactive) return 1;
      return 0;
    });
    recommended.push(...catGifts);
    if (recommended.length >= limit) break;
  }

  // Fill remaining from other categories
  if (recommended.length < limit) {
    const remaining = unclaimed.filter(g => !recommended.includes(g));
    remaining.sort((a, b) => (a.featured ? -1 : 1) - (b.featured ? -1 : 1));
    recommended.push(...remaining.slice(0, limit - recommended.length));
  }

  return recommended.slice(0, limit);
}

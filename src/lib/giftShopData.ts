import {
  User, Heart, Briefcase, Compass, Sun, BookOpen,
  Users, MessageCircle, CalendarDays, BarChart3,
  FileSearch, PenTool, Church, Flame, ScrollText,
  Focus, Zap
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
  interactive?: boolean;        // opens full-page interactive experience
  crossCategory?: GiftCategory; // secondary category for recommendations
  sacredSegmented?: boolean;    // requires Greek Life segmentation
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

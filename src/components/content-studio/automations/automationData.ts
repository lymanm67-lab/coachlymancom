import { Share2, MapPin, Star, Building2, PenTool, Youtube, CalendarClock, Mail } from "lucide-react";
import React from "react";

export interface SetupStep {
  title: string;
  description: string;
  action?: string; // label for a button/CTA in the step
}

export interface AutomationInfo {
  id: string;
  name: string;
  description: string;
  iconName: string;
  gradient: string;
  borderColor: string;
  features: string[];
  status: "active" | "inactive" | "coming_soon";
  howItWorks: string;
  prerequisites: string[];
  setupSteps: SetupStep[];
  configOptions: { label: string; description: string; type: "toggle" | "select" | "text" }[];
}

export const AUTOMATIONS: AutomationInfo[] = [
  {
    id: "social-ai",
    name: "Social AI",
    description: "Your social media on autopilot. AI creates brand-aligned posts with custom images and videos, then publishes them across all your platforms.",
    iconName: "Share2",
    gradient: "from-violet-500/20 to-fuchsia-500/20",
    borderColor: "border-violet-500/30",
    features: ["Auto-generate posts", "Multi-platform publishing", "Brand voice matching", "Image & video creation"],
    status: "inactive",
    howItWorks: "Social AI analyzes your brand voice profile and automatically generates platform-specific posts (text, images, and short videos). It publishes to all connected social accounts on an optimized schedule. You review and approve posts from the queue, or let it run fully autonomous.",
    prerequisites: [
      "Connect at least one social platform (Facebook, Instagram, LinkedIn, or X/Twitter) in Brand & Integrations",
      "Set up a Brand Voice Profile in Content Studio so AI matches your tone",
    ],
    setupSteps: [
      { title: "Connect Social Accounts", description: "Link your Facebook, Instagram, LinkedIn, or X accounts via Brand & Integrations.", action: "Go to Integrations" },
      { title: "Choose Brand Voice", description: "Select or create a Brand Voice Profile so generated content matches your style." },
      { title: "Set Posting Frequency", description: "Choose how many posts per week you want generated (e.g., 3x/week, daily, 2x/day)." },
      { title: "Review & Activate", description: "Preview a sample post, then activate to start the automation." },
    ],
    configOptions: [
      { label: "Auto-publish", description: "Publish posts without manual approval", type: "toggle" },
      { label: "Post frequency", description: "Number of posts generated per week", type: "select" },
      { label: "Include images", description: "Auto-generate images for each post", type: "toggle" },
      { label: "Platforms", description: "Which platforms to post to", type: "select" },
    ],
  },
  {
    id: "listings-ai",
    name: "Listings AI",
    description: "Keeps your business info updated across directories and ensures your listings stay consistent everywhere.",
    iconName: "MapPin",
    gradient: "from-sky-500/20 to-cyan-500/20",
    borderColor: "border-sky-500/30",
    features: ["Directory sync", "NAP consistency", "Duplicate detection", "Listing optimization"],
    status: "inactive",
    howItWorks: "Listings AI monitors your business Name, Address, and Phone (NAP) across 50+ online directories. It detects inconsistencies, duplicates, and missing listings, then automatically submits corrections to keep everything in sync.",
    prerequisites: [
      "Enter your business NAP details (Name, Address, Phone) in your profile",
      "Provide your Google Business Profile credentials",
    ],
    setupSteps: [
      { title: "Enter Business Info", description: "Provide your official business name, address, phone, website, and hours of operation." },
      { title: "Connect Google Business", description: "Link your Google Business Profile to enable automatic syncing.", action: "Connect GBP" },
      { title: "Run Initial Scan", description: "We'll scan 50+ directories to find your existing listings and flag inconsistencies.", action: "Start Scan" },
      { title: "Review & Fix", description: "Review detected issues and approve automatic corrections, then activate ongoing monitoring." },
    ],
    configOptions: [
      { label: "Auto-fix inconsistencies", description: "Automatically submit corrections when issues are found", type: "toggle" },
      { label: "Scan frequency", description: "How often to check directory listings", type: "select" },
      { label: "Alert on changes", description: "Get notified when a listing changes unexpectedly", type: "toggle" },
    ],
  },
  {
    id: "reviews-ai",
    name: "Reviews AI",
    description: "Check, connect, and sync review platforms. Respond to Google, Facebook, and more reviews from one place.",
    iconName: "Star",
    gradient: "from-amber-500/20 to-orange-500/20",
    borderColor: "border-amber-500/30",
    features: ["Review monitoring", "AI auto-responses", "Sentiment analysis", "Multi-platform sync"],
    status: "inactive",
    howItWorks: "Reviews AI connects to Google, Facebook, Yelp, and other review platforms. When a new review comes in, AI analyzes the sentiment and drafts a personalized response. You can auto-send positive review responses or manually approve responses to negative reviews.",
    prerequisites: [
      "Connect your Google Business Profile",
      "Connect your Facebook Business Page",
    ],
    setupSteps: [
      { title: "Connect Review Platforms", description: "Link Google, Facebook, and any other review platforms you use.", action: "Connect Platforms" },
      { title: "Set Response Rules", description: "Choose how to handle positive vs. negative reviews (auto-respond or require approval)." },
      { title: "Customize Response Tone", description: "Set the tone for AI-generated responses (professional, friendly, grateful)." },
      { title: "Activate Monitoring", description: "Start monitoring for new reviews and enable auto-responses." },
    ],
    configOptions: [
      { label: "Auto-respond to positive reviews", description: "Automatically reply to 4-5 star reviews", type: "toggle" },
      { label: "Flag negative reviews", description: "Send alerts for 1-2 star reviews for manual response", type: "toggle" },
      { label: "Response tone", description: "AI response style", type: "select" },
    ],
  },
  {
    id: "google-business-ai",
    name: "Google Business AI",
    description: "Optimize your Google Business Profile automatically. Post updates, respond to Q&A, and boost local SEO.",
    iconName: "Building2",
    gradient: "from-emerald-500/20 to-teal-500/20",
    borderColor: "border-emerald-500/30",
    features: ["GBP post automation", "Q&A management", "Photo optimization", "Local SEO insights"],
    status: "inactive",
    howItWorks: "Google Business AI keeps your GBP active and optimized. It auto-publishes weekly updates, responds to customer questions, suggests photo improvements, and provides local SEO recommendations to help you rank higher in local search results.",
    prerequisites: [
      "A verified Google Business Profile",
      "Google account connected in Brand & Integrations",
    ],
    setupSteps: [
      { title: "Connect Google Account", description: "Link your Google account that manages your Business Profile.", action: "Connect Google" },
      { title: "Select Business Profile", description: "Choose which GBP listing to manage if you have multiple locations." },
      { title: "Set Update Schedule", description: "Choose how often to post updates to your profile (weekly, bi-weekly)." },
      { title: "Enable Q&A Monitoring", description: "Turn on auto-responses for common customer questions, then activate." },
    ],
    configOptions: [
      { label: "Auto-post updates", description: "Publish AI-generated updates to your GBP", type: "toggle" },
      { label: "Q&A auto-respond", description: "Automatically answer common questions", type: "toggle" },
      { label: "Post frequency", description: "How often to publish GBP updates", type: "select" },
      { label: "Photo suggestions", description: "Get recommendations for photo improvements", type: "toggle" },
    ],
  },
  {
    id: "blogging-ai",
    name: "Blogging AI",
    description: "Performs SEO research, writes optimized articles with images, and publishes them to your site on autopilot.",
    iconName: "PenTool",
    gradient: "from-rose-500/20 to-pink-500/20",
    borderColor: "border-rose-500/30",
    features: ["SEO keyword research", "Long-form article generation", "Auto image creation", "Scheduled publishing"],
    status: "inactive",
    howItWorks: "Blogging AI researches trending keywords in your niche, generates SEO-optimized long-form articles (1,500-3,000+ words), creates featured images, and publishes them on a schedule. Each article is scored for SEO, readability, and E-E-A-T compliance before publishing.",
    prerequisites: [
      "Set up your target keywords or niche in Content Studio",
      "A Brand Voice Profile for consistent writing style",
    ],
    setupSteps: [
      { title: "Define Your Niche", description: "Enter your industry, target audience, and primary topics so AI knows what to write about." },
      { title: "Set Keywords", description: "Add target keywords or let AI research and suggest high-opportunity keywords for you.", action: "Research Keywords" },
      { title: "Choose Publishing Schedule", description: "Set how often articles are published (e.g., 2x/week on Mon & Thu)." },
      { title: "Review & Activate", description: "Preview a sample article, approve the quality, then turn on autopilot." },
    ],
    configOptions: [
      { label: "Auto-publish articles", description: "Publish without manual review", type: "toggle" },
      { label: "Article length", description: "Target word count for generated articles", type: "select" },
      { label: "Publishing schedule", description: "Days and frequency of publishing", type: "select" },
      { label: "Generate images", description: "Auto-create featured images for each article", type: "toggle" },
    ],
  },
  {
    id: "youtube-ai",
    name: "YouTube AI",
    description: "Auto-publish videos, optimize titles and descriptions, generate thumbnails, and track channel analytics.",
    iconName: "Youtube",
    gradient: "from-red-500/20 to-rose-500/20",
    borderColor: "border-red-500/30",
    features: ["Video auto-upload", "Title & description optimization", "Thumbnail generation", "Analytics tracking"],
    status: "inactive",
    howItWorks: "YouTube AI manages your channel by auto-uploading videos from your content pipeline, optimizing titles and descriptions for search, generating eye-catching thumbnails, and tracking performance analytics. It suggests topics based on trending searches in your niche.",
    prerequisites: [
      "A YouTube channel connected via Google account in Brand & Integrations",
      "Video content ready for upload (or use with Blogging AI to repurpose articles into videos)",
    ],
    setupSteps: [
      { title: "Connect YouTube Channel", description: "Link your Google account with YouTube channel access.", action: "Connect YouTube" },
      { title: "Set Upload Preferences", description: "Choose default visibility (public/unlisted), category, and tags for uploads." },
      { title: "Configure Thumbnails", description: "Set your thumbnail style preferences (colors, fonts, layout) for AI-generated thumbnails." },
      { title: "Activate Automation", description: "Enable auto-upload and optimization, then review your first optimized video." },
    ],
    configOptions: [
      { label: "Auto-optimize titles", description: "AI rewrites titles for better click-through rates", type: "toggle" },
      { label: "Generate thumbnails", description: "Auto-create thumbnails for uploaded videos", type: "toggle" },
      { label: "Default visibility", description: "Set uploaded videos to public, unlisted, or private", type: "select" },
      { label: "Analytics reports", description: "Get weekly performance summaries", type: "toggle" },
    ],
  },
  {
    id: "social-scheduler",
    name: "Social Scheduler",
    description: "Queue and schedule posts across all connected platforms with AI-powered optimal timing and a visual content calendar.",
    iconName: "CalendarClock",
    gradient: "from-indigo-500/20 to-blue-500/20",
    borderColor: "border-indigo-500/30",
    features: ["Visual content calendar", "Optimal send times", "Cross-platform queue", "Bulk scheduling"],
    status: "inactive",
    howItWorks: "Social Scheduler provides a visual calendar view of all your scheduled posts across every connected platform. AI analyzes your audience engagement patterns to suggest the best times to post. You can drag-and-drop to reschedule, bulk-upload content, and manage your entire content queue from one place.",
    prerequisites: [
      "Connect at least one social platform in Brand & Integrations",
      "Content to schedule (manual posts or generated by Social AI)",
    ],
    setupSteps: [
      { title: "Connect Platforms", description: "Ensure your social accounts are connected in Brand & Integrations.", action: "Go to Integrations" },
      { title: "Set Time Preferences", description: "Choose your timezone and preferred posting windows (morning, afternoon, evening)." },
      { title: "Import Existing Content", description: "Optionally import existing draft posts or content from Social AI into the calendar." },
      { title: "Activate Scheduler", description: "Enable the scheduler to start auto-posting at optimal times." },
    ],
    configOptions: [
      { label: "AI optimal timing", description: "Let AI choose the best posting times based on engagement data", type: "toggle" },
      { label: "Timezone", description: "Your local timezone for scheduling", type: "text" },
      { label: "Auto-reschedule failed posts", description: "Retry posts that fail to publish", type: "toggle" },
      { label: "Weekly digest", description: "Get a summary of scheduled vs. published posts each week", type: "toggle" },
    ],
  },
  {
    id: "email-ai",
    name: "Email AI",
    description: "Draft and send personalized email campaigns, newsletters, and drip sequences powered by AI with smart segmentation.",
    iconName: "Mail",
    gradient: "from-teal-500/20 to-cyan-500/20",
    borderColor: "border-teal-500/30",
    features: ["AI-drafted campaigns", "Smart segmentation", "Drip sequences", "Open/click analytics"],
    status: "inactive",
    howItWorks: "Email AI generates personalized email campaigns based on your audience segments and brand voice. It crafts subject lines optimized for open rates, writes compelling body copy, and schedules sends at the best times. It also powers automated drip sequences that nurture leads through your funnel.",
    prerequisites: [
      "An email sending service configured (e.g., Resend) in your backend",
      "A contact list or subscriber base imported into the Broadcast system",
    ],
    setupSteps: [
      { title: "Verify Email Sender", description: "Confirm your sending domain and 'from' address are configured.", action: "Check Settings" },
      { title: "Import Contacts", description: "Import or sync your subscriber list from the Broadcast contacts." },
      { title: "Set Campaign Goals", description: "Choose campaign types: newsletter, promotion, drip sequence, or re-engagement." },
      { title: "Activate Email AI", description: "Enable AI-powered drafting and scheduling for your email campaigns." },
    ],
    configOptions: [
      { label: "Auto-send campaigns", description: "Publish email campaigns without manual approval", type: "toggle" },
      { label: "Subject line A/B testing", description: "Test two subject lines per campaign", type: "toggle" },
      { label: "Send frequency", description: "Max emails per subscriber per week", type: "select" },
      { label: "Smart segmentation", description: "AI auto-segments contacts by engagement level", type: "toggle" },
    ],
  },
];

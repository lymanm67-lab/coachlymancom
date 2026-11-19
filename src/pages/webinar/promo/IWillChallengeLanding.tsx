import { PromoLanding, type PromoConfig } from "./PromoLanding";
import poster from "@/assets/webinar-promo/iwill-poster.jpg";
import promo from "@/assets/videos/iwill_challenge_promo.mp4.asset.json";

const c: PromoConfig = {
  path: "/i-will-challenge", signupSlug: "i-will-day-1", poster, videoUrl: promo.url,
  seoTitle: "Free From I CAN'T to I WILL 3 Day Challenge",
  seoDescription: "Three free sessions that move you from doubt to daily action. Name your I CAN'T, build your I WILL plan and keep the momentum.",
  eyebrow: "Free 3 day challenge", h1: "From I CAN'T to I WILL 3 Day Challenge",
  hook: "You have said it before. I can't grow this business. I can't find the time. In three days, we change that sentence.",
  schedule: "Sessions every day at 12:00 PM and 7:00 PM Eastern. Replays stay open 48 hours.", ctaLabel: "Save my free seat",
  sections: [{ title: "What happens each day", items: [
    { title: "Day 1: Name Your I CAN'T", body: "Find the exact belief holding your business back and see how to flip it." },
    { title: "Day 2: Build Your I WILL Plan", body: "Use the I WILL framework to set three actions you will finish this week." },
    { title: "Day 3: Keep the Momentum", body: "Build habits and accountability so your progress lasts after the challenge." },
  ] }],
  whoFor: ["Entrepreneurs who feel stuck between ideas and action", "Founders who keep putting off the next big step", "Business owners ready to trade excuses for a plan", "Anyone who has said \"I can't\" one too many times"],
  offer: { title: "Pre-order From I CAN'T to I WILL", body: "The book arrives December 8, 2026. Paperback $14.99 or hardcover $24.99, plus shipping and handling.", label: "Pre-order the book", href: "/preorder-i-will" },
};
export default function IWillChallengeLanding() { return <PromoLanding c={c} />; }

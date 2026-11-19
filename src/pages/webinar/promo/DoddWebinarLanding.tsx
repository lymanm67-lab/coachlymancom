import { PromoLanding, type PromoConfig } from "./PromoLanding";
import poster from "@/assets/webinar-promo/dodd-poster.jpg";
import promo from "@/assets/videos/dodd_webinar_promo.mp4.asset.json";

const c: PromoConfig = {
  path: "/dodd-webinar", signupSlug: "dodd-compliance-webinar", poster, videoUrl: promo.url,
  seoTitle: "Free DODD Compliance Webinar for Ohio Providers",
  seoDescription: "Free training for Ohio provider owners: top DODD citation risks, what reviewers look for and a monthly checklist to stay review ready.",
  eyebrow: "Free training for Ohio providers", h1: "DODD Compliance Made Simple",
  hook: "If you run an Ohio provider agency, one review can put everything you built at risk. Walk into your next one with confidence.",
  schedule: "A new session starts every 15 minutes. Replays stay open 48 hours.", ctaLabel: "Save my free seat",
  sections: [{ title: "What you will learn", items: [
    { title: "The most common citation risks", body: "See where agencies most often get cited and how to close those gaps." },
    { title: "What reviewers look for", body: "Know which records, notes and staff files matter most during a review." },
    { title: "A simple monthly checklist", body: "Leave with a self check routine that keeps you ready all year." },
  ] }],
  whoFor: ["Owners of Ohio Department of Developmental Disabilities provider agencies", "Administrators preparing for a review", "New providers building systems from day one", "Agencies that want fewer surprises at review time"],
  offer: { title: "Get the DODD Compliance Guide", body: "A practical guide to keeping your agency organized and review ready.", label: "Get the guide", href: "/dodd-ebook" },
};
export default function DoddWebinarLanding() { return <PromoLanding c={c} />; }

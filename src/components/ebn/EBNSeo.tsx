import { useEffect } from "react";
import { Helmet } from "react-helmet-async";

export const EBN_SITE = "https://akroncantonbobcats.com";
const SHARE_IMAGE = `${EBN_SITE}/ebn/share.jpg`;

type PageMeta = { path: string; title: string; description: string; noindex?: boolean };

export const EBN_PAGES = {
  home: { path: "/", title: "Akron-Canton Bobcat Hub | Ebony Bobcat Network", description: "Akron Canton EBN Affiliate of Ohio University alumni. Monthly meetings, events, photos, scholarships and the T-BAR 2028 reunion." },
  agendas: { path: "/ebn/agendas", title: "Meeting Agendas & Recordings | Akron-Canton Bobcats", description: "Monthly meeting agendas, Zoom join link, past recordings and meeting notes for the Akron-Canton Ebony Bobcat Network." },
  events: { path: "/ebn/events", title: "Events | Akron-Canton Bobcat Hub", description: "Upcoming and past Akron-Canton EBN events: tailgates, Homecoming, People Feeding People, Keep Akron Beautiful and more." },
  videos: { path: "/ebn/videos", title: "Videos | Akron-Canton Bobcat Hub", description: "Videos from Akron-Canton Ebony Bobcat Network meetings, events and gatherings." },
  photos: { path: "/ebn/photos", title: "Photo Albums | Akron-Canton Bobcat Hub", description: "Photo albums from Akron-Canton Ebony Bobcat Network gatherings, service projects, reunions and Ohio University events." },
  tbar: { path: "/ebn/tbar", title: "T-BAR 2028 Alumni Reunion | Akron-Canton Bobcats", description: "Celebrate the legacy and reconnect across generations at T-BAR 2028, the Templeton-Blackburn Alumni Reunion. Compare VIP Legacy, All Access and Build Your Own Weekend tickets and sponsorships." },
  join: { path: "/ebn/join", title: "Join | Akron-Canton Bobcat Hub", description: "Two ways to get involved: join the Akron-Canton EBN chapter with Joinit dues, or join the T-BAR 2028 planning committee." },
  start: { path: "/ebn/start", title: "Start Here | Akron-Canton Bobcat Hub", description: "New to the Akron-Canton Bobcat Hub? See how to join a meeting, pay dues, help plan T-BAR 2028 and upload reports." },
  tbarCommittee: { path: "/ebn/tbar-committee", title: "T-BAR 2028 Planning Committee | Akron-Canton Bobcats", description: "Join the T-BAR 2028 planning committee and help shape the Templeton-Blackburn Alumni Reunion for every decade of Bobcats." },
  tbarSurvey: { path: "/ebn/tbar/survey", title: "Templeton-Blackburn Alumni Reunion Interest Survey", description: "Help shape T-BAR 2028, the Templeton-Blackburn Alumni Reunion at Ohio University, marking 200 years since John Newton Templeton graduated in 1828 and honoring Martha Jane Hunley Blackburn, first Black woman to graduate in 1916. 11 quick questions on tickets and lodging." },
  faq: { path: "/ebn/faq", title: "FAQ | Akron-Canton Bobcat Hub", description: "Answers about meetings, the Zoom link, membership dues, T-BAR 2028, scholarships and volunteering with Akron-Canton EBN." },
  businesses: { path: "/ebn/businesses", title: "Bobcat Businesses | Akron-Canton Bobcat Hub", description: "Support Black-owned Akron and Canton businesses run by Ohio University Bobcats. Browse the Bobcat Business directory." },
  scholarship: { path: "/ebn/scholarship", title: "Urban Scholars Scholarship | Akron-Canton Bobcats", description: "Learn about the EBN Urban Scholarship endowment, our Urban Scholars and how to support students from Akron and Canton." },
  history: { path: "/ebn/history", title: "Our Story | Akron-Canton EBN Affiliate", description: "The Akron Canton EBN Affiliate since February 2020: our history, Dads of Distinction, service projects and leadership." },
  documents: { path: "/ebn/documents", title: "Bylaws & Notes | Akron-Canton Bobcat Hub", description: "Bylaws, meeting notes, reports and shared documents for the Akron-Canton Ebony Bobcat Network affiliate." },
  volunteer: { path: "/ebn/volunteer", title: "Volunteer Sign-Up | Akron-Canton Bobcat Hub", description: "Volunteer with Akron-Canton EBN for People Feeding People, Dads of Distinction and Keep Akron Beautiful." },
  benefits: { path: "/ebn/benefits", title: "Member Benefits | Akron-Canton Bobcat Hub", description: "What Akron-Canton Ebony Bobcat Network members get when they pay chapter dues: access, events, networking and more." },
  affiliates: { path: "/ebn/affiliates", title: "EBN Affiliates | Akron-Canton Bobcat Hub", description: "Find Ebony Bobcat Network affiliates in Cleveland, Columbus, Cincinnati/Dayton, Washington D.C. and Florida, with meeting times and links." },
  textReminders: { path: "/ebn/text-reminders", title: "Meeting Text Reminders | Akron-Canton Bobcat Hub", description: "Get a free text reminder before each monthly Akron-Canton Ebony Bobcat Network meeting on Zoom." },
  video: { path: "/ebn/video", title: "Chapter Update Video | Akron-Canton Bobcats", description: "Watch the 60 second Akron-Canton Ebony Bobcat Network update covering our momentum, goals and what is ahead." },
  login: { path: "/ebn/login", title: "Member Login | Akron-Canton Bobcat Hub", description: "Member sign in for the Akron-Canton Bobcat Hub.", noindex: true },
  setPassword: { path: "/ebn/set-password", title: "Set Password | Akron-Canton Bobcat Hub", description: "Set your Akron-Canton Bobcat Hub password.", noindex: true },
  myHub: { path: "/ebn/my-hub", title: "My Hub | Akron-Canton Bobcat Hub", description: "Your Akron-Canton Bobcat Hub member area.", noindex: true },
  share: { path: "/ebn/share", title: "Share | Akron-Canton Bobcat Hub", description: "Share with the Akron-Canton Bobcat Hub.", noindex: true },
} satisfies Record<string, PageMeta>;

export type EBNPageKey = keyof typeof EBN_PAGES;

/** Per-page title, description, share preview and address for Bobcat Hub pages. */
export default function EBNSeo({ page }: { page: EBNPageKey }) {
  const m: PageMeta = EBN_PAGES[page];
  const url = `${EBN_SITE}${m.path}`;

  // The site-wide Coach Lyman canonical in index.html would otherwise ship alongside ours.
  useEffect(() => {
    // Same for the Coach Lyman share tags, so link previews show the hub, not CoachLyman.com.
    document
      .querySelectorAll(
        'link[rel="canonical"]:not([data-rh]), meta[property^="og:"]:not([data-rh]), meta[name^="twitter:"]:not([data-rh]), meta[name="description"]:not([data-rh]), meta[name="robots"]:not([data-rh])',
      )
      .forEach((el) => el.remove());
    // Hub pages show the EBN logo in the browser tab; Coach Lyman pages keep their own icon.
    const icons = [...document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]')];
    const prev = icons.map((l) => l.href);
    icons.forEach((l) => (l.href = "/ebn/favicon.png"));
    return () => icons.forEach((l, i) => (l.href = prev[i]));
  }, []);

  return (
    <Helmet>
      <title>{m.title}</title>
      <meta name="description" content={m.description} />
      {m.noindex && <meta name="robots" content="noindex" />}
      <link rel="canonical" href={url} />
      <meta property="og:site_name" content="Akron-Canton Bobcat Hub" />
      <meta property="og:title" content={m.title} />
      <meta property="og:description" content={m.description} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content="website" />
      <meta property="og:image" content={SHARE_IMAGE} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={m.title} />
      <meta name="twitter:description" content={m.description} />
      <meta name="twitter:image" content={SHARE_IMAGE} />
    </Helmet>
  );
}

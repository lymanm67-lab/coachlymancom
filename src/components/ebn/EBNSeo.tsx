import { useEffect } from "react";
import { Helmet } from "react-helmet-async";

export const EBN_SITE = "https://akroncantonbobcats.com";
const SHARE_IMAGE = `${EBN_SITE}/ebn/hub-share.jpg`;

type PageMeta = { path: string; title: string; description: string; noindex?: boolean };

export const EBN_PAGES = {
  home: { path: "/", title: "Akron-Canton Alumni Bulletin | Independent alumni information site", description: "Find local alumni stories, public events, and resources for Ohio University graduates and friends in the Akron-Canton area." },
  agendas: { path: "/ebn/agendas", title: "Meeting Agendas & Recordings | Akron-Canton Alumni Bulletin", description: "Monthly meeting agendas, Zoom join link, past recordings and meeting notes for the Akron-Canton Bobcats." },
  events: { path: "/ebn/events", title: "Events | Akron-Canton Alumni Bulletin", description: "Upcoming and past Akron-Canton Bobcats events: tailgates, Homecoming, People Feeding People, Keep Akron Beautiful and more." },
  videos: { path: "/ebn/videos", title: "Videos | Akron-Canton Alumni Bulletin", description: "Videos from Akron-Canton Bobcats meetings, events and gatherings." },
  photos: { path: "/ebn/photos", title: "Photo Albums | Akron-Canton Alumni Bulletin", description: "Photo albums from Akron-Canton Bobcats gatherings, service projects and reunions." },
  tbar: { path: "/ebn/tbar", title: "T-BAR 2028 Alumni Reunion | Akron-Canton Alumni Bulletin", description: "Celebrate the legacy and reconnect across generations at T-BAR 2028, the Templeton-Blackburn Alumni Reunion. Compare VIP Legacy, All Access and Build Your Own Weekend tickets and sponsorships." },
  join: { path: "/ebn/join", title: "Join | Akron-Canton Alumni Bulletin", description: "Two ways to get involved: come to a monthly Akron-Canton Bobcats meeting, or join the T-BAR 2028 planning committee." },
  start: { path: "/ebn/start", title: "Start Here | Akron-Canton Alumni Bulletin", description: "New to the Akron-Canton Bobcats? See how to join a meeting, get reminders, help plan T-BAR 2028 and upload reports." },
  tbarCommittee: { path: "/ebn/tbar-committee", title: "T-BAR 2028 Planning Committee | Akron-Canton Alumni Bulletin", description: "Join the T-BAR 2028 planning committee and help shape the Templeton-Blackburn Alumni Reunion for every decade of Bobcats." },
  tbarSurvey: { path: "/ebn/tbar/survey", title: "Templeton-Blackburn Alumni Reunion Interest Survey", description: "Help shape T-BAR 2028, the Templeton-Blackburn Alumni Reunion at Ohio University, marking 200 years since John Newton Templeton graduated in 1828 and honoring Martha Jane Hunley Blackburn, first Black woman to graduate in 1916. 11 quick questions on tickets and lodging." },
  faq: { path: "/ebn/faq", title: "FAQ | Akron-Canton Alumni Bulletin", description: "Answers about meetings, the Zoom link, T-BAR 2028, scholarships and volunteering with the Akron-Canton Bobcats." },
  businesses: { path: "/ebn/businesses", title: "Bobcat Businesses | Akron-Canton Alumni Bulletin", description: "Support Black-owned Akron and Canton businesses run by Ohio University Bobcats. Browse the Bobcat Business directory." },
  scholarship: { path: "/ebn/scholarship", title: "Urban Scholars Scholarship | Akron-Canton Alumni Bulletin", description: "Learn about the Urban Scholarship endowment and the Urban Scholars from Akron and Canton." },
  history: { path: "/ebn/history", title: "Our Story | Akron-Canton Alumni Bulletin", description: "The Akron-Canton Bobcats since February 2020: our history, Dads of Distinction, service projects and leadership." },
  documents: { path: "/ebn/documents", title: "Bylaws & Notes | Akron-Canton Alumni Bulletin", description: "Bylaws, meeting notes, reports and shared documents for the Akron-Canton Bobcats." },
  volunteer: { path: "/ebn/volunteer", title: "Volunteer Sign-Up | Akron-Canton Alumni Bulletin", description: "Volunteer with the Akron-Canton Bobcats for People Feeding People, Dads of Distinction and Keep Akron Beautiful." },
  benefits: { path: "/ebn/benefits", title: "Member Benefits | Akron-Canton Alumni Bulletin", description: "What Akron-Canton Bobcats members get: access, events, networking and more." },
  textReminders: { path: "/ebn/text-reminders", title: "Meeting Text Reminders | Akron-Canton Alumni Bulletin", description: "Get a free text reminder before each monthly Akron-Canton Bobcats meeting on Zoom." },
  video: { path: "/ebn/video", title: "Chapter Update Video | Akron-Canton Alumni Bulletin", description: "Watch the 60 second Akron-Canton Bobcats update covering our momentum, goals and what is ahead." },
  login: { path: "/ebn/login", title: "Member Login | Akron-Canton Alumni Bulletin", description: "Member sign in for the Akron-Canton Alumni Bulletin.", noindex: true },
  setPassword: { path: "/ebn/set-password", title: "Set Password | Akron-Canton Alumni Bulletin", description: "Set your Akron-Canton Alumni Bulletin password.", noindex: true },
  myHub: { path: "/ebn/my-hub", title: "My Hub | Akron-Canton Alumni Bulletin", description: "Your Akron-Canton Alumni Bulletin member area.", noindex: true },
  share: { path: "/ebn/share", title: "Share | Akron-Canton Alumni Bulletin", description: "Share with the Akron-Canton Alumni Bulletin.", noindex: true },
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
    // Hub pages show the Akron-Canton Alumni Bulletin text icon in the browser tab; Coach Lyman pages keep their own icon.
    const icons = [...document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]')];
    const prev = icons.map((l) => l.href);
    icons.forEach((l) => (l.href = "/ebn/hub-icon.png"));
    return () => icons.forEach((l, i) => (l.href = prev[i]));
  }, []);

  return (
    <Helmet>
      <title>{m.title}</title>
      <meta name="description" content={m.description} />
      {m.noindex && <meta name="robots" content="noindex" />}
      <link rel="canonical" href={url} />
      <meta property="og:site_name" content="Akron-Canton Alumni Bulletin" />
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

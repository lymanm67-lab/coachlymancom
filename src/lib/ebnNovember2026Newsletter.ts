// November 2026 Akron/Canton EBN newsletter: copy, segments and the Dec 1 send rows. One version per group, no A/B test.
// Only EBN-tagged contacts receive it. Out-of-state members are excluded from the local send so nobody gets two copies.
import pfpGroup from "@/assets/ebn-newsletter/pfp_thanksgiving_group.jpg.asset.json";
import welcomeThumb from "@/assets/ebn-newsletter/hub_welcome_video_thumb.jpg.asset.json";
import pfpGroceries from "@/assets/ebn-newsletter/pfp_groceries.jpg.asset.json";
import tracyHeadshot from "@/assets/ebn-history/tracy_carter_headshot.jpg.asset.json";
import trailheadGift from "@/assets/ebn-history/trailhead_foodbank_gift.jpg.asset.json";
import childsAward from "@/assets/ebn-spot/winning_dr._francine_childs_legacy_award_at_natinal_ebn_conference._2.jpg.asset.json";
import lillianWilliams from "@/assets/ebn-history/lillian_williams_women_to_watch.jpg.asset.json";

export const ISSUE_KEY = "ebn-2026-11";
/** Tuesday, December 1, 2026 at 9:00 AM Eastern (EST, UTC-5). */
export const SEND_AT_ISO = "2026-12-01T14:00:00.000Z";
export const TEST_RECIPIENT = "lymanm67@gmail.com";

const SITE = "https://www.coachlyman.com";
const HUB = "https://www.akroncantonbobcats.com";
const GREEN = "#00694e";
const GOLD = "#b8860b";

export const NL_DECEMBER_MEETING = {
  startsAt: "2026-12-12T17:00:00.000Z",
  endsAt: "2026-12-12T18:30:00.000Z",
  reserveBy: "2026-12-09",
  venue: "Portage Country Club",
  address: "240 N. Portage Path, Akron, Ohio 44303",
};
const meetingDate = new Date(NL_DECEMBER_MEETING.startsAt).toLocaleDateString("en-US", {
  timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric", year: "numeric",
});
const reserveDate = new Date(`${NL_DECEMBER_MEETING.reserveBy}T12:00:00-05:00`).toLocaleDateString("en-US", {
  timeZone: "America/New_York", month: "long", day: "numeric", year: "numeric",
});

export const NEWSLETTER_LINKS = {
  groupMe: "https://groupme.com/join_group/118752528/slQfFiNk",
  dues: "https://app.joinit.com/o/ebony-bobcat-network-1/",
  bobcatNetwork: "https://bobcatnetwork.ohio.edu/groups/189/feed",
  zoom: "https://us06web.zoom.us/j/5590911918?pwd=0rafTI5b2OvJGRjHi1z3lzZePsGGnh.1",
  decAgenda: `${HUB}/ebn/agendas/special-meeting-t-bar-updates-and-new-year-planning-2026-12-02`,
  surveyResults: `${HUB}/ebn/tbar#survey-results`,
  survey: `${HUB}/ebn/tbar/survey`,
  committee: `${HUB}/ebn/tbar-committee`,
  tbar: `${HUB}/ebn/tbar`,
  sponsors: `${HUB}/ebn/tbar#sponsors`,
  spotlight: `${HUB}/ebn/history#spotlight`,
  photos: `${HUB}/ebn/photos`,
  nominate: `${HUB}/ebn/share`,
  donate: "https://www.givecampus.com/campaigns/47567/donations/new?designation=ebonybobcatnetworkurbanscholarshipen",
  facebook: "https://www.facebook.com/EBN330",
  hub: HUB,
  register: "https://hub.akroncantonbobcats.com/ebn/join",
  welcomeVideo: "https://youtu.be/6w32U2nSgv4",
};

export type NlSegment = "local" | "outofstate";

/** Contacts with this tag get no EBN newsletter (Danita Cornute asked off, Nov 23 2026). */
export const NL_OPT_OUT_TAG = "ebn-no-newsletter";

export const NL_SEGMENTS: Record<NlSegment, { label: string; kicker: string; tags: string[]; excludeTags: string[] }> = {
  local: { label: "Akron/Canton members", kicker: "For our Akron and Canton alumni and friends", tags: ["ebn-akron-canton"], excludeTags: ["ebn-out-of-state", NL_OPT_OUT_TAG] },
  outofstate: { label: "Out-of-state members", kicker: "For alumni and friends connected from out of state", tags: ["ebn-out-of-state"], excludeTags: [NL_OPT_OUT_TAG] },
};

/** One subject and opening per group. No A/B test for this issue. */
export const NL_COPY: Record<NlSegment, { subject: string; opening: string }> = {
  local: {
    subject: "November with Akron/Canton alumni and friends: what we did and what is next",
    opening: "November reminded me why this chapter matters. We showed up for Akron families, cheered on fellow alumni, and pushed T-BAR 2028 forward.",
  },
  outofstate: {
    subject: "From Akron to wherever you are: your November alumni update",
    opening: "You may be miles from Akron and Canton, but this month proved that distance does not keep you out of the work.",
  },
};

export type NlStats = {
  responses: number;
  firstReunion: string;
  paymentPlan: string;
  vip: string;
  tailgate: string;
  volunteers: number;
  committeeRequests: number;
};

/** Figures shown until the live survey totals load. */
export const FALLBACK_STATS: NlStats = {
  responses: 204, firstReunion: "", paymentPlan: "", vip: "", tailgate: "", volunteers: 0, committeeRequests: 0,
};

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
const abs = (u: string) => `${SITE}${u}`;

const h2 = (t: string) =>
  `<h2 style="margin:30px 0 10px;font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:${GREEN};font-weight:800;">${esc(t)}</h2>`;
const p = (t: string, color = "#334155") =>
  `<p style="margin:0 0 14px;font-size:16px;line-height:1.65;color:${color};">${t}</p>`;
const btn = (label: string, url: string, bg = GREEN) =>
  `<a href="${esc(url)}" target="_blank" rel="noopener" style="display:inline-block;background:${bg};color:#ffffff;text-decoration:none;font-size:14px;font-weight:800;padding:12px 20px;border-radius:10px;margin:4px 6px 4px 0;">${esc(label)}</a>`;
const img = (src: string, alt: string, w = 544) =>
  `<img src="${esc(src)}" alt="${esc(alt)}" width="${w}" style="display:block;width:100%;max-width:${w}px;height:auto;border:0;border-radius:12px;margin:0 auto;" />`;
const caption = (t: string) =>
  `<p style="margin:8px 0 0;font-size:12px;line-height:1.5;color:#4b5563;font-style:italic;text-align:center;">${esc(t)}</p>`;

function statCell(value: string, label: string, first = false) {
  return `<td width="33%" style="padding:16px 8px;text-align:center;${first ? "" : "border-left:1px solid rgba(255,255,255,.25);"}">
    <p style="margin:0;font-size:22px;font-weight:800;color:#ffffff;">${esc(value)}</p>
    <p style="margin:2px 0 0;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#a7f3d0;font-weight:700;">${esc(label)}</p></td>`;
}

function surveyRows(s: NlStats) {
  const rows: [string, string][] = [
    [s.firstReunion, "would be coming to their first reunion"],
    [s.paymentPlan, "would or might use a monthly payment plan"],
    [s.vip, "are interested or maybe on the VIP Legacy Pass"],
    [s.tailgate, "want a game day tailgate in the mix"],
  ].filter(([v]) => v) as [string, string][];
  if (!rows.length) return "";
  return `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;margin:0 0 12px;">${rows
    .map(([v, t], i) => `<tr><td width="28%" style="padding:10px 10px 10px 0;font-size:20px;font-weight:800;color:${GREEN};${i ? "border-top:1px solid #e2e8f0;" : ""}">${esc(v)}</td><td style="padding:10px 0;font-size:15px;line-height:1.5;color:#334155;${i ? "border-top:1px solid #e2e8f0;" : ""}">${esc(t)}</td></tr>`)
    .join("")}</table>`;
}

export function buildNovemberHtml(seg: NlSegment, stats: NlStats = FALLBACK_STATS) {
  const cfg = NL_SEGMENTS[seg];
  const copy = NL_COPY[seg];
  const L = NEWSLETTER_LINKS;
  const local = seg === "local";

  const segmentBlock = local
    ? `${h2("Close to home")}
      <div style="border-left:3px solid ${GREEN};padding-left:14px;">
        ${p("Hunger in Summit and Stark counties does not take a holiday after Thanksgiving. Our food insecurity work continues into the new year, and the next service date will go out on GroupMe first, so join the group if you want to be on the next shift.", "#475569")}
        ${p(`Join us in person on ${meetingDate} at ${NL_DECEMBER_MEETING.venue}. Please reply to this newsletter by ${reserveDate} to reserve your place so we can have an accurate head count.`, "#475569")}
      </div>`
    : `${h2("Alumni beyond Ohio")}
      <div style="border-left:3px solid ${GREEN};padding-left:14px;">
        ${p("You do not have to live in Akron or Canton to belong here. Stay connected through GroupMe, and several T-BAR committees do their work entirely online, from sponsorship outreach to media relations. Our December chapter meeting will be in person; if you will be in town, we would love to see you.", "#475569")}
        ${p("If you are thinking about coming home to Athens for T-BAR 2028, tell us on the survey. Your answers on travel, lodging and pricing shape the plan for alumni coming from out of state.", "#475569")}
      </div>`;

  return `<div style="margin:0;padding:0;background:#f5f5f4;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(copy.opening)}</div>
  <div style="max-width:600px;width:100%;margin:0 auto;background:#ffffff;font-family:'Plus Jakarta Sans',Arial,Helvetica,sans-serif;box-sizing:border-box;">
    <div style="background:${GREEN};padding:22px 28px;text-align:center;">
            <p style="margin:0;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#d1fae5;font-weight:700;">${esc(cfg.kicker)}</p>
      <p style="margin:6px 0 0;font-size:20px;font-weight:800;color:#ffffff;">Alumni & Friends Updates</p>
      <p style="margin:4px 0 0;font-size:12px;color:#a7f3d0;">November 2026 Newsletter | An affiliate of the Ohio University Alumni Association</p>
    </div>

    <div style="padding:26px 28px 8px;">
      <p style="margin:0 0 6px;font-size:14px;color:#64748b;">Hi {{first_name}},</p>
      <h1 style="margin:0 0 14px;font-size:26px;line-height:1.25;font-weight:800;color:#0f172a;">We showed up in November</h1>
      ${p(esc(copy.opening), "#0f172a")}
      ${p("Here is what your chapter did this month, the people who made us proud, where T-BAR 2028 stands, and the easiest ways to jump in before the year ends.")}

      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:${GREEN};border-radius:12px;margin:6px 0 4px;"><tr>
        ${statCell(String(stats.responses), "Survey responses", true)}
        ${statCell(stats.committeeRequests ? String(stats.committeeRequests) : "4", stats.committeeRequests ? "Committee requests" : "Events in November")}
        ${statCell("$819K+", "Urban Scholarship endowment")}
      </tr></table>

      ${h2("November recap: Thanksgiving with People Feeding People")}
      ${p("Ohio University alumni and friends from Akron and Canton gave back at the Akron Urban League with People Feeding People, part of our food insecurity initiative. We bagged groceries, packed boxes and sent families home with food for the holiday. People Feeding People is a great resource for the Akron area, so get involved if you can.")}
      ${img(abs(pfpGroup.url), "Akron/Canton alumni and friends together at the People Feeding People distribution")}
      ${caption("Akron/Canton alumni at People Feeding People, including Tracy Carter, Dr. Lyman Montgomery, Kateri Hargrove Montgomery and Josh Cosper")}
      <div style="height:14px;"></div>
      ${img(abs(pfpGroceries.url), "Volunteers beside tables of groceries ready for families")}
      ${caption("Groceries lined up and ready for Akron families")}
      <div style="margin:12px 0 0;">${btn("See all the photos", L.photos, "#0f172a")}</div>

      ${h2("Website update: Alumni Bulletin and member access")}
      ${p("Akron-Canton members: our website is password protected. Register on the website to request access and set up your own password. New registrations require approval before members can view the protected pages.")}
      ${p("The Ohio University Alumni Association (OUAA) emailed us to say the site was out of compliance. In response, I removed the EBN and Ohio University branding and renamed the site Alumni Bulletin. It is still our site, with information about our alumni network, activities, survey and T-BAR committees, but it is independent and is not currently affiliated with Ohio University or EBN. I will discuss this further at our in-person meeting.")}
      <div style="margin:12px 0 0;">${btn("Register for website access", L.register)}</div>
      <a href="${esc(L.welcomeVideo)}" target="_blank" rel="noopener" style="display:block;text-decoration:none;">${img(abs(welcomeThumb.url), "Play the welcome video: a quick tour of the new Alumni Bulletin")}</a>
      ${caption("Tap to watch the welcome and a quick tour of the website")}
      <div style="margin:12px 0 0;">${btn("Watch the welcome video", L.welcomeVideo)}${btn("Visit the website", L.hub, "#0f172a")}</div>

      ${h2("Also this month")}
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;">
        ${[
          ["Nov 3", "OU vs. Akron Zips tailgate. Alumni came out to cheer on the Green and White in our backyard."],
          ["Nov 17", "We supported our Cleveland Affiliate's first Spotlight, featuring Nadra Tyus, DrPH, MPH, by sharing it on our site. Due to schedules, we were not able to attend in person."],
          ["Nov 19", "The EBN Alumni Board Service and Awards Committee (ABSAC) showed members how to nominate a fellow alum for an Ohio University Alumni Association award or board seat. Know someone? Start a nomination now."],
        ]
          .map(([d, t], i) => `<tr><td width="20%" style="padding:10px 10px 10px 0;vertical-align:top;font-size:13px;font-weight:800;color:${GREEN};${i ? "border-top:1px solid #e2e8f0;" : ""}">${esc(d)}</td><td style="padding:10px 0;font-size:15px;line-height:1.6;color:#334155;${i ? "border-top:1px solid #e2e8f0;" : ""}">${esc(t)}</td></tr>`)
          .join("")}
      </table>

      ${h2("Alumni Spotlight: 2026 highlights")}
      ${p("Our Spotlight series began in 2025 under former Akron/Canton EBN President Ebony Porter. It started with our founders and officers and now celebrates members, community leaders and alumni making news. Three stories made us proud this year.")}
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border:2px solid ${GOLD};border-radius:12px;margin:0 0 16px;"><tr><td style="padding:18px;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%"><tr>
          <td width="34%" style="vertical-align:top;padding:0 14px 0 0;">${img(abs(tracyHeadshot.url), "Tracy Carter", 170)}</td>
          <td style="vertical-align:top;">
            <p style="margin:0 0 6px;font-size:12px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:${GOLD};">2026 Spotlight</p>
            <p style="margin:0 0 8px;font-size:18px;font-weight:800;color:#0f172a;">Tracy Carter marks Trailhead's first year</p>
            <p style="margin:0;font-size:15px;line-height:1.6;color:#334155;">Our founding president now leads the Trailhead Community Health Foundation of Greater Akron as President and CEO, and this month she shared the foundation's first community report.</p>
          </td></tr></table>
        <p style="margin:14px 0 12px;font-size:15px;line-height:1.6;color:#334155;font-style:italic;">"To close out the evening, we addressed an urgent community need regarding food insecurity and hunger. We presented a $250,000 crisis gift to Katie Carver, executive vice president of the Akron Canton Regional Foodbank."</p>
        ${img(abs(trailheadGift.url), "Trailhead Community Health Foundation presents a $250,000 check to the Akron Canton Regional Foodbank", 504)}
        ${caption("A $250,000 crisis gift to the Akron Canton Regional Foodbank")}
        <p style="margin:14px 0 8px;font-size:15px;line-height:1.6;color:#334155;">Know a fellow alum whose story should be next? Read Tracy's full Spotlight and nominate someone on our Spotlight page.</p>
        <div>${btn("Read Tracy's Spotlight", L.spotlight, GOLD)}${btn("Nominate someone", L.nominate, "#0f172a")}</div>
      </td></tr></table>
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border:2px solid ${GOLD};border-radius:12px;margin:0 0 12px;"><tr><td style="padding:18px;">
        ${img(abs(childsAward.url), "Dr. Lyman Montgomery receives the Dr. Francine Childs Legacy Award", 504)}
        ${caption("2026 National EBN Conference, Washington, DC")}
        <p style="margin:14px 0 6px;font-size:18px;font-weight:800;color:#0f172a;">Dr. Francine Childs Legacy Award</p>
        <p style="margin:0;font-size:15px;line-height:1.6;color:#334155;">Our chapter president received the Dr. Francine Childs Legacy Award at the National EBN Conference. It is named for Dr. Francine "Mama" Childs, the Ohio University professor who taught so many of us to not just witness history, but to make it.</p>
      </td></tr></table>
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border:2px solid ${GOLD};border-radius:12px;margin:0 0 12px;"><tr><td style="padding:18px;">
        ${img(abs(lillianWilliams.url), "Dr. Lillian D. Williams, Black Leaders Worldwide 2026 Women To Watch Awards honoree", 504)}
        ${caption("Black Leaders Worldwide 2026 Women To Watch Awards")}
        <p style="margin:14px 0 6px;font-size:18px;font-weight:800;color:#0f172a;">Dr. Lillian Williams named a 2026 Woman To Watch</p>
        <p style="margin:0;font-size:15px;line-height:1.6;color:#334155;">Congratulations to Dr. Lillian Williams, DHA, MHHS, ACHE, a Black Leaders Worldwide 2026 Women To Watch Awards honoree. She joins a global list of phenomenal leaders who are innovative, inspiring and impactful. We celebrate her presence, perseverance and purpose.</p>
      </td></tr></table>
      <div>${btn("Read the Spotlight stories", L.spotlight)}${btn("Nominate someone", L.nominate, "#0f172a")}</div>

      ${h2("T-BAR 2028 update")}
      ${p("The Templeton-Blackburn Alumni Reunion, known before 2028 as the Black Alumni Reunion (BAR), is proposed for August 25 to 27, 2028 in Athens. Akron/Canton chairs the planning committee, and the plan is still a proposal, not final.")}
      ${p("The T-BAR Level 2 support application is being reviewed by all EBN affiliate presidents. Although objections were raised, it was decided that the Columbus EBN affiliate would submit the application on behalf of the affiliates. Review is still underway; this is not an announcement of application approval.")}
      <p style="margin:0 0 6px;font-size:16px;font-weight:800;color:#0f172a;">What ${esc(String(stats.responses))} alumni told us in the interest survey</p>
      ${surveyRows(stats)}
      <div style="margin:0 0 16px;">${btn("See the live survey results", L.surveyResults)}${btn("Take the survey", L.survey, "#0f172a")}</div>
      <p style="margin:0 0 6px;font-size:16px;font-weight:800;color:#0f172a;">New on the committee</p>
      <ul style="margin:0 0 14px;padding-left:20px;font-size:15px;line-height:1.65;color:#334155;">
        <li style="margin:0 0 6px;">Denise Jenkins-Agurs, Chair, Vendor Services</li>
        <li style="margin:0 0 6px;">Jeff Roberson, Chair, Entertainment</li>
        <li style="margin:0 0 6px;">Terry Harris, Chair, Media Relations</li>
        <li style="margin:0;">Our first Corporate Sponsors are on the board, with more seats open on every committee</li>
      </ul>
      ${p("We also added the stories of John Newton Templeton and Martha Jane Hunley Blackburn, the namesakes of T-BAR, to the T-BAR page. Take five minutes and read them.")}
      <div>${btn("Explore the T-BAR page", L.tbar, "#0f172a")}${btn("Become a Sponsor", L.sponsors, GOLD)}</div>

      ${segmentBlock}

      ${h2("Get involved before the year ends")}
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#f0fdf4;border-radius:12px;"><tr><td style="padding:18px 20px;">
        ${[
          ["Join a T-BAR committee", "Pick the committee that fits your gifts. Every seat helps.", L.committee, "Join a committee"],
          ["Join us on GroupMe", "Meeting reminders, service dates and quick news, right on your phone.", L.groupMe, "Join our GroupMe"],
          ["Pay or renew your EBN dues", "Dues keep our affiliate in good standing and fund local programs.", L.dues, "Pay dues on Joinit"],
          ["Join our Ohio University alumni group", "Our Akron-Canton group on Ohio University's official alumni platform.", L.bobcatNetwork, "Join the group"],
          ["Give to the Urban Scholarship", "The EBN Urban Scholarship endowment stands at $819,651.68 as of November 11, 2026, on the way to $1,000,000.", L.donate, "Give now"],
        ]
          .map(([t, d, u, b]) => `<p style="margin:0 0 4px;font-size:16px;font-weight:800;color:#14532d;">${esc(t)}</p><p style="margin:0 0 8px;font-size:14px;line-height:1.6;color:#166534;">${esc(d)}</p><div style="margin:0 0 16px;">${btn(b, u)}</div>`)
          .join("")}
      </td></tr></table>

      ${h2("Mark your calendar")}
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#0f172a;border-radius:12px;margin:4px 0 10px;"><tr><td style="padding:18px 20px;">
        <p style="margin:0 0 4px;font-size:16px;font-weight:800;color:#ffffff;">Akron-Canton EBN December Meeting: In Person</p>
        <p style="margin:0 0 8px;font-size:14px;color:#a7f3d0;">${esc(meetingDate)} from 12 noon to 1:30 PM Eastern</p>
        <p style="margin:0 0 8px;font-size:15px;color:#ffffff;">${esc(NL_DECEMBER_MEETING.venue)}<br/>${esc(NL_DECEMBER_MEETING.address)}</p>
        <p style="margin:0;font-size:14px;line-height:1.6;color:#a7f3d0;">Please reply to this newsletter by ${esc(reserveDate)} to reserve your place and help us confirm the head count.</p>
      </td></tr></table>
      ${p("This in-person December gathering is a special exception to our usual calendar. Our next monthly meeting is Wednesday, January 13, 2027 at 7:00 PM Eastern on Zoom.")}

      ${h2("Tell us what you want next")}
      ${p("This newsletter belongs to the members. Reply to this email with a story, a fellow alum to spotlight, or the one thing you want this chapter to do in 2027.")}

      <p style="margin:22px 0 0;font-size:15px;line-height:1.6;color:#334155;">With gratitude,<br/><b>Dr. Lyman Montgomery</b><br/><span style="color:#64748b;font-size:13px;">President, Akron/Canton Chapter</span></p>
    </div>

    <div style="padding:22px 28px 28px;">
      <hr style="border:none;border-top:1px solid #e2e8f0;margin:0 0 12px;"/>
      <p style="margin:0;font-size:11px;line-height:1.6;color:#94a3b8;">
        You are receiving this because you are on the Alumni & Friends Updates mailing list.<br/>
        <a href="${HUB}" style="color:#94a3b8;">Our website</a> &nbsp;|&nbsp; <a href="${L.facebook}" style="color:#94a3b8;">facebook.com/EBN330</a><br/>
        <a href="{{unsubscribe_url}}" style="color:#94a3b8;">Unsubscribe</a>
      </p>
    </div>
  </div>
</div>`;
}

export type CampaignRow = {
  name: string;
  subject: string;
  html_body: string;
  brand: string;
  campaign_type: string;
  status: "draft" | "scheduled";
  scheduled_at: string | null;
  segment_filter: Record<string, unknown>;
};

/** Two sends: one version per group. Drafts until approved. */
export function novemberCampaignRows(stats: NlStats, approved = false): CampaignRow[] {
  const rows: CampaignRow[] = [];
  for (const seg of ["local", "outofstate"] as NlSegment[]) {
    const cfg = NL_SEGMENTS[seg];
    rows.push({
      name: `EBN November 2026 Newsletter | ${cfg.label}`,
      subject: NL_COPY[seg].subject,
      html_body: buildNovemberHtml(seg, stats),
      brand: "EBN Akron/Canton",
      campaign_type: "newsletter",
      status: approved ? "scheduled" : "draft",
      scheduled_at: approved ? SEND_AT_ISO : null,
      segment_filter: {
        issue_key: ISSUE_KEY,
        segment: seg,
        tags: cfg.tags,
        exclude_tags: cfg.excludeTags,
        from_name: "Alumni & Friends Updates",
        resend_campaign_tag: seg === "local" ? "ebn-akron-canton" : "ebn-out-of-state",
      },
    });
  }
  return rows;
}

import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CalendarDays, GraduationCap, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import ebnLogo from "@/assets/ebn-logo.png.asset.json";
import ebnBanner from "@/assets/ebn-akron-banner.png.asset.json";
import ebnFbPhoto from "@/assets/ebn-center-logo.jpg.asset.json";
import ebnDadsFlyer from "@/assets/ebn-dads-flyer.jpg.asset.json";
import ebnDadsAward from "@/assets/ebn-dads-award.jpg.asset.json";
import ebnMixer1 from "@/assets/ebn-mixer-1.jpg.asset.json";
import ebnMixer2 from "@/assets/ebn-mixer-2.jpg.asset.json";
import ebnMixer3 from "@/assets/ebn-mixer-3.jpg.asset.json";
import ebnMixer4 from "@/assets/ebn-mixer-4.jpg.asset.json";
import ebnMixer5 from "@/assets/ebn-mixer-5.jpg.asset.json";
import ebnCleanup1 from "@/assets/ebn-cleanup-1.jpg.asset.json";
import ebnCleanup2 from "@/assets/ebn-cleanup-2.jpg.asset.json";
import ebnCleanup3 from "@/assets/ebn-cleanup-3.jpg.asset.json";
import ebnCleanup4 from "@/assets/ebn-cleanup-4.jpg.asset.json";
import ebnCleanup5 from "@/assets/ebn-cleanup-5.jpg.asset.json";
import ebnVideoPoster from "@/assets/ebn-video-poster.jpg.asset.json";

/**
 * Ebony Bobcat Network (EBN) Akron/Canton Affiliate newsletter.
 * Affiliate of the Ohio University Alumni Association.
 * Two segments: local Akron/Canton members and out of state members.
 */

const SITE = "https://www.coachlyman.com";
const EBN_GREEN = "#00694e";
const EBN_LOGO = `${SITE}${ebnLogo.url}`;
const EBN_BANNER = `${SITE}${ebnBanner.url}`;
const EBN_PHOTO = `${SITE}${ebnFbPhoto.url}`;
const EBN_DADS_FLYER = `${SITE}${ebnDadsFlyer.url}`;
const EBN_DADS_AWARD = `${SITE}${ebnDadsAward.url}`;
const EBN_MIXER_1 = `${SITE}${ebnMixer1.url}`;
const EBN_MIXER_2 = `${SITE}${ebnMixer2.url}`;
const EBN_MIXER_3 = `${SITE}${ebnMixer3.url}`;
const EBN_MIXER_4 = `${SITE}${ebnMixer4.url}`;
const EBN_MIXER_5 = `${SITE}${ebnMixer5.url}`;
const EBN_CLEANUP_1 = `${SITE}${ebnCleanup1.url}`;
const EBN_CLEANUP_2 = `${SITE}${ebnCleanup2.url}`;
const EBN_CLEANUP_3 = `${SITE}${ebnCleanup3.url}`;
const EBN_CLEANUP_4 = `${SITE}${ebnCleanup4.url}`;
const EBN_CLEANUP_5 = `${SITE}${ebnCleanup5.url}`;
const EBN_VIDEO = `${SITE}/ebn/video`;
const EBN_VIDEO_POSTER = `${SITE}${ebnVideoPoster.url}`;
const EBN_SITE = "https://www.ebonybobcatnetwork.org/ebnakroncanton";
const EBN_CONNECT = "https://www.ebonybobcatnetwork.org/connect";
const EBN_FACEBOOK = "https://www.facebook.com/EBN330";

export type EbnSegmentKey = "local" | "outofstate";

export const EBN_SEGMENTS: Record<EbnSegmentKey, {
  label: string;
  kicker: string;
  audience: string;
  segment: Record<string, unknown>;
}> = {
  local: {
    label: "Akron / Canton members",
    kicker: "Akron and Canton chapter members",
    audience: "the Akron/Canton Ebony Bobcat Network affiliate",
    segment: {
      tags: ["ebn-akron-canton"],
      from_name: "Akron/Canton Ebony Bobcat Network",
      from_email: "hello@coachlyman.com",
      reply_to: "hello@coachlyman.com",
      resend_campaign_tag: "ebn-akron-canton",
    },
  },
  outofstate: {
    label: "Out of state members",
    kicker: "Bobcats connected from out of state",
    audience: "the Akron/Canton Ebony Bobcat Network affiliate",
    segment: {
      tags: ["ebn-out-of-state"],
      from_name: "Akron/Canton Ebony Bobcat Network",
      from_email: "hello@coachlyman.com",
      reply_to: "hello@coachlyman.com",
      resend_campaign_tag: "ebn-out-of-state",
    },
  },
};

export const EBN_DEFAULTS = {
  issueTitle: "Honoring OUr Legacy, Fighting for OUr Future",
  intro:
    "Welcome to the first issue of the Akron/Canton Ebony Bobcat Network newsletter. We are an affiliate of the Ohio University Alumni Association, and this letter exists to keep every Black Bobcat in our region informed, connected, and organized.",
  localFocus:
    "Akron and Canton sit close enough to move as one affiliate and far enough apart that we have to be intentional about it. Expect meetups that rotate between both cities, service projects tied to local schools, and clear ways to plug in without needing a title.",
  outFocus:
    "You may not live in Akron or Canton anymore, but your name still carries weight here. Out of state members help us with mentorship calls, virtual panels, scholarship giving, and opening doors for students who want to work where you already are.",
  pillars:
    "Transformation | Rebuild trust and move from maintenance to movement\nNetworking | Reconnect alums across generations, careers, and communities\nOutreach | Grow visibility, service, and student support\nWinning Together | Produce results no one person could create alone\nAdvocacy | Speak clearly for Black alums inside OUr university family",
  spotlight:
    "This year we are focused on the students who come behind us. Every dollar we raise and every hour we mentor is a door held open. If you can give an hour, you can change a semester. If you can give a dollar, you can change a year.",
  promiseTitle: "My one year promise as your President",
  promise:
    "As President, I will move the Akron/Canton Ebony Bobcat Affiliate from occasional activity to intentional engagement by building a clear 12 month calendar around membership, service, recognition, advocacy, and alum connection.\n\nAfter being elected in June, we have been busy on your behalf to strengthen our affiliate. We will honor what already works, strengthen what needs support, and add new ways for members to reconnect, serve, lead, and win together. Through ACT NOW, we will create an affiliate that does more than meet. We will create an affiliate that moves.",
  goalsTitle: "Goals for the year ahead",
  goals:
    "Rebuild trust | Restore confidence in the affiliate and move from maintenance to movement\nReconnect members | Personal outreach, listening sessions, mixers, and a winter membership drive\nServe the region | Dads of Distinction, the food insecurity initiative, and community cleanups with measurable goals\nFund Urban Scholars | Turn reunion and event energy into scholarship dollars through tiered giving and sponsorships\nAdvocate with wisdom | Recommend a written, compliant path forward for a historically grounded, open alumni reunion\nPreserve the legacy | Ask Ohio University to protect and display our history through photos, oral histories, and archives",
  momentumTitle: "What your team has been doing since the election",
  momentumIntro:
    "Since this is July, here is where we have already put the work in, newest first. After being elected, my team and I got busy strengthening the affiliate.",
  momentum:
    "July 2026 | Kateri and I represented Akron/Canton at the Summer Mixer with our Cleveland Affiliate and their President-Elect, Imani Edwards\nJune 2026 | Met with Jennifer Bowie and Kelly Davidson of the Ohio University Alumni Association to discuss the H-Bar proposal\nJune 2026 | Dads of Distinction Signature Event, where I was honored to be awarded along with fellow OHIO alumni and EBN members Adam Stephens and Russ Neal\nApril 2026 | Akron Cleanup, our members joined the Keep Akron Beautiful and Ward 9 neighborhood clean-up project",


  eventTitle: "Next affiliate gathering",
  eventDetails:
    "Campaign and strategy meeting, Thursday at 6:30 PM. Bring one Bobcat who has not been in the room in a while. We will cover the year ahead, the calendar from June 2026 to May 2027, and how you can serve without overcommitting.",
  ctaLabel: "Confirm your spot",
  ctaUrl: EBN_CONNECT,
  askTitle: "Three ways to help this month",
  asks:
    "Update your contact information so you stop missing invitations\nForward this letter to one Akron or Canton Bobcat who is not on the list\nTell us the one thing you want this affiliate to fix first",
  ideasTitle: "Ideas and suggestions: help us make this newsletter better",
  ideasIntro:
    "This newsletter belongs to the members, not to one desk. Tell us what you want more of, what you want less of, and what we missed entirely.",
  ideasPrompts:
    "Which section did you read first, and which one did you skip?\nWho should we spotlight next, a member, a student, or a Bobcat owned business?\nWhat news would make you open this email the moment it lands?\nWhat length and how often works for you, monthly or quarterly?\nWhat service project or event should we put on the calendar?",
  ideasEmail: "info@focuseddriven.com",
};


function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function paras(text: string, color = "#334155") {
  return text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map(
      (p) =>
        `<p style="margin:0 0 14px;font-size:16px;line-height:1.65;color:${color};">${esc(p).replace(/\n/g, "<br/>")}</p>`,
    )
    .join("");
}

function pillarRows(raw: string) {
  const rows = raw
    .split("\n")
    .map((l) => l.split("|").map((s) => s.trim()))
    .filter((p) => p[0]);
  if (!rows.length) return "";
  return `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;">${rows
    .map(
      ([name, desc]) => `<tr>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;font-size:14px;font-weight:800;color:${EBN_GREEN};white-space:nowrap;vertical-align:top;">${esc(name)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;font-size:14px;line-height:1.6;color:#334155;">${esc(desc || "")}</td>
      </tr>`,
    )
    .join("")}</table>`;
}

function bulletList(raw: string) {
  const items = raw.split("\n").map((s) => s.trim()).filter(Boolean);
  if (!items.length) return "";
  return `<ul style="margin:0 0 8px;padding-left:20px;">${items
    .map((i) => `<li style="margin:0 0 8px;font-size:15px;line-height:1.6;color:#334155;">${esc(i)}</li>`)
    .join("")}</ul>`;
}

export function buildEbnNewsletterHtml(v: EbnSegmentKey, f: typeof EBN_DEFAULTS) {
  const cfg = EBN_SEGMENTS[v];
  const focus = v === "local" ? f.localFocus : f.outFocus;
  const h2 = (t: string) =>
    `<h2 style="margin:28px 0 10px;font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:${EBN_GREEN};font-weight:700;">${t}</h2>`;

  return `<div style="margin:0;padding:0;background:#f5f5f4;overflow-x:hidden;">
  <div style="max-width:600px;width:100%;margin:0 auto;background:#ffffff;font-family:'Plus Jakarta Sans',Arial,Helvetica,sans-serif;box-sizing:border-box;">
    <div style="background:${EBN_GREEN};padding:22px 28px;text-align:center;">
      <img src="${esc(EBN_LOGO)}" alt="Ebony Bobcat Network" width="150" height="110" style="display:block;margin:0 auto 10px;width:150px;max-width:80%;height:auto;max-height:130px;object-fit:contain;border:0;" />
      <p style="margin:0;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#d1fae5;font-weight:700;">${esc(cfg.kicker)}</p>
      <p style="margin:6px 0 0;font-size:20px;font-weight:800;color:#ffffff;">Akron / Canton Ebony Bobcat Network</p>
      <p style="margin:4px 0 0;font-size:12px;color:#a7f3d0;">An affiliate of the Ohio University Alumni Association</p>
    </div>

    <div style="padding:18px 28px 0;text-align:center;">
      <img src="${esc(EBN_BANNER)}" alt="Akron and Canton Ebony Bobcats with Rufus at a chapter gathering" width="420" style="display:inline-block;width:100%;max-width:420px;height:auto;border:0;border-radius:10px;" />
    </div>


    <div style="padding:26px 28px 8px;">
      <p style="margin:0 0 6px;font-size:14px;color:#64748b;">Hi {{first_name}},</p>
      <h1 style="margin:0 0 4px;font-size:26px;line-height:1.25;font-weight:800;color:#0f172a;">${esc(f.issueTitle)}</h1>
    </div>

    <div style="padding:0 28px 8px;">
      ${paras(f.intro)}

      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:${EBN_GREEN};border-radius:12px;margin:6px 0 4px;">
        <tr>
          <td width="33%" style="padding:16px 8px;text-align:center;">
            <p style="margin:0;font-size:22px;font-weight:800;color:#ffffff;">5</p>
            <p style="margin:2px 0 0;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#a7f3d0;font-weight:700;">Chapter events</p>
          </td>
          <td width="33%" style="padding:16px 8px;text-align:center;border-left:1px solid rgba(255,255,255,.25);">
            <p style="margin:0;font-size:22px;font-weight:800;color:#ffffff;">2</p>
            <p style="margin:2px 0 0;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#a7f3d0;font-weight:700;">Service projects</p>
          </td>
          <td width="33%" style="padding:16px 8px;text-align:center;border-left:1px solid rgba(255,255,255,.25);">
            <p style="margin:0;font-size:22px;font-weight:800;color:#ffffff;">3</p>
            <p style="margin:2px 0 0;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#a7f3d0;font-weight:700;">Affiliates connected</p>
          </td>
        </tr>
      </table>

      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:14px 0 4px;">
        <tr>
          <td align="center" style="padding:0;">
            <a href="${esc(f.ctaUrl)}" style="display:inline-block;background:#0f172a;color:#ffffff;text-decoration:none;font-size:15px;font-weight:800;padding:14px 26px;border-radius:10px;">${esc(f.ctaLabel)}</a>
          </td>
        </tr>
      </table>

      ${h2("Next meeting: Wednesday, September 9, 2026")}
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#0f172a;border-radius:12px;margin:4px 0 6px;">
        <tr>
          <td style="padding:18px 20px;">
            <p style="margin:0 0 4px;font-size:16px;font-weight:800;color:#ffffff;">EBN Affiliate Meeting, Virtual via Zoom</p>
            <p style="margin:0 0 12px;font-size:14px;color:#a7f3d0;">Wednesday, September 9, 2026 at 7:00 PM Eastern</p>
            <a href="https://us06web.zoom.us/j/86561495800?pwd=2y1ZHq4EJnwuJe3HdCv0ug8wzCiu17.1" target="_blank" rel="noopener" style="display:inline-block;background:${EBN_GREEN};color:#ffffff;text-decoration:none;font-size:14px;font-weight:800;padding:12px 22px;border-radius:10px;">Join the Zoom meeting</a>
            <p style="margin:10px 0 0;font-size:12px;color:#cbd5e1;">Bring one Bobcat who has not been in the room in a while.</p>
          </td>
        </tr>
      </table>

      ${h2("Time sensitive: EBN National Conference in Washington, DC")}
      <p style="margin:0 0 12px;font-size:16px;line-height:1.65;color:#334155;">Hello EBN Family, as you know, EBN is hosting our National Conference in Washington, DC from Friday, September 25, 2026 until Sunday, September 27, 2026. Registration is now LIVE.</p>
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#0f172a;border-radius:12px;margin:0 0 16px;">
        <tr>
          <td style="padding:18px 20px;">
            <p style="margin:0 0 12px;font-size:15px;line-height:1.65;color:#e2e8f0;">Registration and additional conference information are available here.</p>
            <a href="https://www.givecampus.com/schools/OhioUniversity/events/ebony-bobcat-network-national-conference" style="display:inline-block;background:${EBN_GREEN};color:#ffffff;text-decoration:none;font-size:14px;font-weight:700;padding:11px 20px;border-radius:8px;">Register for the National Conference</a>
          </td>
        </tr>
      </table>

      <p style="margin:0 0 6px;font-size:16px;font-weight:800;color:#0f172a;">EBN Charter Bus from Northeast Ohio</p>
      <p style="margin:0 0 12px;font-size:15px;line-height:1.65;color:#334155;">To make sure as many of us from Northeast Ohio can travel and support this year's National Conference, we are booking an EBN Charter Bus through GOGO Charters. Space is limited, so we need to know your interest as soon as possible. Payment is due Monday, August 31, 2026.</p>
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;margin:0 0 14px;">
        ${[
          ["Round trip cost", "$140.00 per person, due Monday, August 31, 2026. We accept cash, check, and Zelle. This cost is in addition to your EBN conference registration fee."],
          ["Departure", "Friday, September 25, 2026 at 6:30 AM from Cleveland, OU Heritage College of Osteopathic Medicine, 4180 Warrensville Center Road, Warrensville Hts., OH 44122. You can arrange a drop off or leave your vehicle parked until we return to this location."],
          ["One stop", "We will make one stop to pick up our fellow EBN members and friends from the Akron/Canton Affiliate before heading to DC. Plan on a 6 hour ride."],
          ["Return", "Sunday, September 27, 2026 following breakfast, most likely between 10:00 and 11:00 AM."],
          ["Bus amenities", "WiFi, seat belts, outlets for devices, luggage storage, ADA compliant, leather seats, bathrooms, TV screens, alcohol allowed."],
        ]
          .map(
            ([label, detail], i) => `<tr>
          <td width="30%" style="padding:10px 10px 10px 0;vertical-align:top;font-size:13px;font-weight:800;color:${EBN_GREEN};${i ? "border-top:1px solid #e2e8f0;" : ""}">${esc(label)}</td>
          <td style="padding:10px 0;vertical-align:top;font-size:14px;line-height:1.6;color:#334155;${i ? "border-top:1px solid #e2e8f0;" : ""}">${esc(detail)}</td>
        </tr>`
          )
          .join("")}
      </table>
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#f8fafc;border-left:3px solid ${EBN_GREEN};border-radius:0 12px 12px 0;margin:0 0 6px;">
        <tr>
          <td style="padding:16px 18px;">
            <p style="margin:0 0 8px;font-size:15px;line-height:1.6;color:#0f172a;font-weight:800;">Reserve your seat</p>
            <p style="margin:0 0 8px;font-size:14px;line-height:1.6;color:#334155;">If you plan to attend the conference and would like a seat for yourself or your guests, reply to this email or contact Lynn Charles at <a href="mailto:lecharles319@gmail.com" style="color:${EBN_GREEN};">lecharles319@gmail.com</a>. Please include:</p>
            ${bulletList("Your full name\nTotal number of passengers, including yourself\nYour cell phone number")}
          </td>
        </tr>
      </table>



      ${h2("Our mission")}
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#f0fdf4;border-radius:12px;margin:4px 0 6px;">
        <tr>
          <td style="padding:18px 20px;">
            <p style="margin:0 0 10px;font-size:14px;line-height:1.6;color:#14532d;">The mission of the Ebony Bobcat Network shall be to:</p>
            <p style="margin:0 0 8px;font-size:14px;line-height:1.6;color:#166534;">Encourage and support full participation and involvement in Ohio University alumni programmatic activities.</p>
            <p style="margin:0 0 8px;font-size:14px;line-height:1.6;color:#166534;">Generate financial support for the Ohio University EBN Urban Scholarship Endowment.</p>
            <p style="margin:0 0 8px;font-size:14px;line-height:1.6;color:#166534;">Engage in activities, programs, and strategies to support increasing the recruitment, enrollment, retention, and graduation of African American students at Ohio University.</p>
            <p style="margin:0;font-size:14px;line-height:1.6;color:#166534;">Honor the heritage and contributions of past and present generations of persons of color who have attended, or are currently attending, Ohio University.</p>
          </td>
        </tr>
      </table>

      ${h2("Watch: 60 second chapter update")}
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:4px 0 0;">
        <tr>
          <td align="center" style="padding:0;">
            <a href="${esc(EBN_VIDEO)}" target="_blank" rel="noopener" style="text-decoration:none;display:block;">
              <img src="${esc(EBN_VIDEO_POSTER)}" alt="Play the 60 second Ebony Bobcat Network Akron Canton newsletter video" width="544" style="display:block;width:100%;max-width:544px;height:auto;border:0;border-radius:12px;" />
            </a>
          </td>
        </tr>
        <tr>
          <td align="center" style="padding:10px 0 0;">
            <a href="${esc(EBN_VIDEO)}" target="_blank" rel="noopener" style="display:inline-block;background:${EBN_GREEN};color:#ffffff;text-decoration:none;font-size:14px;font-weight:800;padding:12px 22px;border-radius:10px;">Play the 60 second video</a>
            <p style="margin:8px 0 0;font-size:12px;color:#6b7280;font-style:italic;">One minute recap of where we are and where we are going</p>
          </td>
        </tr>
      </table>


      ${h2(v === "local" ? "Close to home" : "Bobcats beyond Ohio")}
      <div style="border-left:3px solid ${EBN_GREEN};padding-left:14px;">
        ${paras(focus, "#475569")}
      </div>

      ${h2(f.promiseTitle)}
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#f0fdf4;border-radius:12px;">
        <tr>
          <td style="padding:18px 20px;">
            ${paras(f.promise, "#14532d")}
            <p style="margin:0;font-size:13px;color:#166534;font-weight:700;">ACT NOW: Akron Canton Transformation, Networking, Outreach, and Winning Together</p>
          </td>
        </tr>
      </table>

      ${h2(f.goalsTitle)}
      ${pillarRows(f.goals)}

      ${h2(f.momentumTitle)}
      ${paras(f.momentumIntro)}
      ${pillarRows(f.momentum)}

      <p style="margin:22px 0 0;font-size:14px;font-weight:800;color:#0f172a;">Most recent: July 2026 Summer Mixer</p>
      <img src="${esc(EBN_MIXER_1)}" alt="Akron Canton and Cleveland Ebony Bobcats together at the July Summer Mixer" width="544" style="display:block;width:100%;max-width:544px;height:auto;border:0;border-radius:12px;margin:10px 0 0;" />
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
        <tr>
          <td width="50%" style="padding:12px 6px 0 0;vertical-align:top;">
            <img src="${esc(EBN_MIXER_2)}" alt="Bobcats connecting at the Summer Mixer with the Cleveland Affiliate" width="266" style="display:block;width:100%;max-width:266px;height:auto;border:0;border-radius:10px;" />
          </td>
          <td width="50%" style="padding:12px 0 0 6px;vertical-align:top;">
            <img src="${esc(EBN_MIXER_3)}" alt="Akron Canton members at the Summer Mixer" width="266" style="display:block;width:100%;max-width:266px;height:auto;border:0;border-radius:10px;" />
          </td>
        </tr>
        <tr>
          <td width="50%" style="padding:12px 6px 0 0;vertical-align:top;">
            <img src="${esc(EBN_MIXER_4)}" alt="Bobcat alumni and a next generation Bobcat at the Summer Mixer" width="266" style="display:block;width:100%;max-width:266px;height:auto;border:0;border-radius:10px;" />
          </td>
          <td width="50%" style="padding:12px 0 0 6px;vertical-align:top;">
            <img src="${esc(EBN_MIXER_5)}" alt="Dr. Lyman Montgomery with Noreen of the Cleveland Affiliate at the Summer Mixer" width="266" style="display:block;width:100%;max-width:266px;height:auto;border:0;border-radius:10px;" />
          </td>
        </tr>
        <tr>
          <td colspan="2" style="padding:10px 0 0;font-size:12px;color:#4b5563;font-style:italic;text-align:center;">
            July Summer Mixer with our Cleveland Affiliate, President-Elect Imani Edwards (left) and Noreen of the Cleveland Affiliate (right)
          </td>
        </tr>
      </table>

      <p style="margin:26px 0 0;font-size:14px;font-weight:800;color:#0f172a;">June 2026 Dads of Distinction</p>
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
        <tr>
          <td width="50%" style="padding:10px 6px 0 0;vertical-align:top;">
            <img src="${esc(EBN_DADS_FLYER)}" alt="Dads of Distinction Luncheon Event flyer hosted by OU EBN Akron Canton Affiliate" width="266" style="display:block;width:100%;max-width:266px;height:auto;border:0;border-radius:10px;" />
          </td>
          <td width="50%" style="padding:10px 0 0 6px;vertical-align:top;">
            <img src="${esc(EBN_DADS_AWARD)}" alt="Dr. Lyman Montgomery receiving the Dads of Distinction award" width="266" style="display:block;width:100%;max-width:266px;height:auto;border:0;border-radius:10px;" />
          </td>
        </tr>
        <tr>
          <td colspan="2" style="padding:8px 0 0;font-size:12px;color:#4b5563;font-style:italic;">
            Dads of Distinction Luncheon, June 6, 2026, Fairlawn, Ohio, honored along with fellow OHIO alumni and EBN members Adam Stephens and Russ Neal
          </td>
        </tr>
      </table>

      <p style="margin:26px 0 0;font-size:14px;font-weight:800;color:#0f172a;">April 2026 Akron Cleanup</p>
      <img src="${esc(EBN_CLEANUP_1)}" alt="Ebony Bobcat Network Akron Canton members at the Keep Akron Beautiful volunteer check in" width="544" style="display:block;width:100%;max-width:544px;height:auto;border:0;border-radius:12px;margin:10px 0 0;" />
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
        <tr>
          <td width="50%" style="padding:12px 6px 0 0;vertical-align:top;">
            <img src="${esc(EBN_CLEANUP_2)}" alt="Bobcat volunteers collecting litter during the Ward 9 neighborhood clean up" width="266" style="display:block;width:100%;max-width:266px;height:auto;border:0;border-radius:10px;" />
          </td>
          <td width="50%" style="padding:12px 0 0 6px;vertical-align:top;">
            <img src="${esc(EBN_CLEANUP_3)}" alt="Group of Ebony Bobcat Network volunteers at the Akron clean up" width="266" style="display:block;width:100%;max-width:266px;height:auto;border:0;border-radius:10px;" />
          </td>
        </tr>
        <tr>
          <td width="50%" style="padding:12px 6px 0 0;vertical-align:top;">
            <img src="${esc(EBN_CLEANUP_4)}" alt="Two Ebony Bobcat Network members in safety vests at the clean up" width="266" style="display:block;width:100%;max-width:266px;height:auto;border:0;border-radius:10px;" />
          </td>
          <td width="50%" style="padding:12px 0 0 6px;vertical-align:top;">
            <img src="${esc(EBN_CLEANUP_5)}" alt="Volunteer with a litter grabber and bag during the Ward 9 clean up" width="266" style="display:block;width:100%;max-width:266px;height:auto;border:0;border-radius:10px;" />
          </td>
        </tr>
        <tr>
          <td colspan="2" style="padding:8px 0 0;font-size:12px;color:#4b5563;font-style:italic;">
            April 2026 Akron Cleanup, Keep Akron Beautiful and Ward 9 neighborhood clean up project
          </td>
        </tr>
      </table>



      ${h2("What we stand on")}
      ${pillarRows(f.pillars)}

      <img src="${esc(EBN_PHOTO)}" alt="Ebony Bobcat Network Akron and Canton" width="220" style="display:block;width:220px;max-width:70%;height:auto;max-height:220px;object-fit:contain;border:0;border-radius:12px;margin:22px auto 0;" />

      ${h2("New initiatives")}
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#f0fdf4;border-radius:12px;margin:0 0 12px;">
        <tr>
          <td style="padding:16px 18px;">
            <p style="margin:0 0 6px;font-size:15px;font-weight:800;color:#14532d;">Presidents Circle</p>
            <p style="margin:0;font-size:15px;line-height:1.6;color:#166534;">Former and past Akron/Canton EBN presidents meet three times a year to discuss strategies and ensure a seamless transition of power after an election.</p>
          </td>
        </tr>
      </table>
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#f8fafc;border-left:3px solid ${EBN_GREEN};border-radius:0 12px 12px 0;">
        <tr>
          <td style="padding:16px 18px;">
            <p style="margin:0 0 6px;font-size:15px;font-weight:800;color:#0f172a;">EBN Ohio Presidents Circle</p>
            <p style="margin:0;font-size:15px;line-height:1.6;color:#334155;">Ohio EBN presidents meet quarterly to discuss challenges, opportunities, and best practices to strengthen and support the Ohio region.</p>
          </td>
        </tr>
      </table>

      ${h2("HBAR update: reimagining the Black Alumni Reunion")}
      <p style="margin:0 0 12px;font-size:16px;line-height:1.65;color:#334155;">I met with Kelly N. Davidson, Associate Director of the Ohio University Alumni Association, on June 17 to discuss a proposal to relaunch the Black Alumni Reunion as HBAR, the Historically Black Alumni Reunion.</p>
      <p style="margin:0 0 6px;font-size:15px;font-weight:800;color:#0f172a;">What we discussed</p>
      <ul style="margin:0 0 14px;padding:0 0 0 20px;font-size:15px;line-height:1.65;color:#334155;">
        <li style="margin:0 0 6px;">A possible three way partnership between Ohio University, current student organizations such as NPHC, and EBN, to strengthen student and alumni mentoring and build a sustainable programming structure</li>
        <li style="margin:0 0 6px;">Financial lessons from past reunions: realistic pricing, stronger fundraising, better financial reporting, and less reliance on university funding</li>
        <li style="margin:0 0 6px;">A proposed, not yet active, fundraising idea: alumni giving $18.04 per month for 24 months, honoring Ohio University's founding year, with additional levels for alumni leaders, businesses, and corporate partners</li>
        <li style="margin:0 0 6px;">The Urban Scholar Scholarship, a centralized EBN affiliate database, an Ohio EBN leaders roundtable, an NPHC alumni network, and a student professional development fund</li>
        <li style="margin:0;">The need for at least 30 days of promotional lead time on major events going forward</li>
      </ul>
      <p style="margin:0 0 6px;font-size:15px;font-weight:800;color:#0f172a;">What HBAR is built around</p>
      <ul style="margin:0 0 14px;padding:0 0 0 20px;font-size:15px;line-height:1.65;color:#334155;">
        <li style="margin:0 0 6px;">Preserving Black alumni history, legacy, and scholarship impact</li>
        <li style="margin:0 0 6px;">Strengthening student and alumni mentoring and relationships</li>
        <li style="margin:0 0 6px;">Open participation for all Ohio University alumni, students, families, and friends</li>
        <li style="margin:0 0 6px;">Transparent financial reporting with legal and compliance review</li>
        <li style="margin:0;">A 24 month scholarship building campaign supporting Urban Scholars, the Blue Crescent Endowment, or another approved student success fund</li>
      </ul>
      <p style="margin:0 0 12px;font-size:16px;line-height:1.65;color:#334155;">The goal is not just to bring back an event. It is a sustainable alumni legacy experience that honors those who came before us and produces measurable benefits for today's and tomorrow's Bobcats. I will keep you posted as this develops.</p>

      <p style="margin:0 0 6px;font-size:15px;font-weight:800;color:#0f172a;">Also in June: meeting with Jen Bowie</p>
      <p style="margin:0 0 10px;font-size:15px;line-height:1.65;color:#334155;">On June 15 I also met with Jennifer Bowie of the Ohio University Alumni Association. We talked about how alumni voice shapes university programming, and she shared the budget history that was given to the 2025 reunion planning committee, covering the 2016, 2019, and 2022 programs plus what had been planned for 2025. That history is the basis for the numbers below. She also pointed us to insights from the OHIO All Ways Roundtable discussions with alumni, and she welcomes our thoughts, feedback, and observations.</p>
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;margin:0 0 16px;">
        <tr>
          <td style="padding:16px 18px;background:#f1f7f4;border-left:4px solid ${EBN_GREEN};border-radius:6px;">
            <p style="margin:0 0 6px;font-size:14px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:${EBN_GREEN};">Worth your time</p>
            <p style="margin:0 0 10px;font-size:15px;line-height:1.6;color:#334155;">OHIO All Ways Roundtable discussions with alumni are online now. These conversations shape how the university thinks about alumni engagement, and your feedback matters.</p>
            <a href="https://www.ohio.edu/alumni/events/ohio-all-ways" style="color:${EBN_GREEN};font-weight:700;font-size:15px;text-decoration:underline;">View the OHIO All Ways Roundtable insights</a>
          </td>
        </tr>
      </table>



      <p style="margin:0 0 6px;font-size:15px;font-weight:800;color:#0f172a;">HBAR by the numbers: why the model has to change</p>
      <p style="margin:0 0 10px;font-size:14px;line-height:1.6;color:#334155;">Budget history shared with the reunion planning committee shows that revenue has never covered the cost of the program. The gap has been carried by the university.</p>
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;margin:0 0 10px;">
        ${[
          ["Program", "Revenue", "Expenses", "Gap"],
          ["Fall 2016", "$26,142", "$185,176", "$159,035"],
          ["Fall 2019", "$22,580", "$121,153", "$98,573"],
          ["Fall 2022", "$47,385", "$160,161", "$112,776"],
          ["Spring 2025 plan", "$65,000", "$180,000", "$115,000"],
        ]
          .map(
            (row, i) => `<tr>${row
              .map(
                (cell, c) => `<td style="padding:9px 8px;font-size:13px;line-height:1.5;${
                  i === 0
                    ? `font-weight:800;color:#ffffff;background:${EBN_GREEN};`
                    : `color:#334155;border-top:1px solid #e2e8f0;${c === 0 ? "font-weight:700;color:#0f172a;" : ""}`
                }${c === 0 ? "text-align:left;" : "text-align:right;"}">${esc(cell)}</td>`
              )
              .join("")}</tr>`
          )
          .join("")}
      </table>
      <p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:#334155;">Revenue has never covered more than about 30 percent of cost. A self sustaining HBAR needs registration, sponsorship, and giving to roughly triple that revenue line, which is exactly what the 24 month campaign is designed to do.</p>



      ${h2("What is ahead: June 2026 to May 2027")}
      <p style="margin:0 0 12px;font-size:15px;line-height:1.65;color:#334155;">Our 12-month calendar moves the affiliate from occasional activity to intentional engagement across membership, service, recognition, advocacy, and alumni connection.</p>
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;">
        ${[
          ["June 2026", "Dads of Distinction Luncheon, with digital tribute booklet, sponsor package, and a youth leadership moment"],
          ["July 2026", "Summer Alumni Mixer with the Cleveland Affiliate, affiliate update, alum spotlight, and committee sign-ups"],
          ["Aug to Sep 2026", "Student send-off and Urban Scholars support push, plus first Presidents Circle meeting"],
          ["Oct 2026", "Homecoming presence and alumni reconnect calls across Akron and Canton"],
          ["Nov 2026", "Food Insecurity Initiative with a measurable goal for food collected, funds raised, and families served"],
          ["Dec 2026 to Jan 2027", "Winter Membership Drive with a bring-a-Bobcat challenge and young alum invitations"],
          ["Feb 2027", "Black History programming and HBAR pathway advocacy update"],
          ["Mar 2027", "EBN Ohio Presidents Circle quarterly session and regional best practice exchange"],
          ["Apr 2027", "Community Cleanup with Keep Akron Beautiful and neighborhood partners"],
          ["May 2027", "Year in review, scholarship report, and leadership transition planning"],
        ]
          .map(
            ([when, what], i) => `<tr>
          <td width="34%" style="padding:10px 10px 10px 0;vertical-align:top;font-size:13px;font-weight:800;color:${EBN_GREEN};${i ? "border-top:1px solid #e2e8f0;" : ""}">${esc(when)}</td>
          <td style="padding:10px 0;vertical-align:top;font-size:14px;line-height:1.6;color:#334155;${i ? "border-top:1px solid #e2e8f0;" : ""}">${esc(what)}</td>
        </tr>`
          )
          .join("")}
      </table>

      ${h2("Reminder: EBN National Conference in Washington, DC")}
      <p style="margin:0 0 12px;font-size:16px;line-height:1.65;color:#334155;">Hello EBN Family, as you know, EBN is hosting our National Conference in Washington, DC from Friday, September 25, 2026 until Sunday, September 27, 2026. Registration is now LIVE.</p>
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#0f172a;border-radius:12px;margin:0 0 16px;">
        <tr>
          <td style="padding:18px 20px;">
            <p style="margin:0 0 12px;font-size:15px;line-height:1.65;color:#e2e8f0;">Registration and additional conference information are available here.</p>
            <a href="https://www.givecampus.com/schools/OhioUniversity/events/ebony-bobcat-network-national-conference" style="display:inline-block;background:${EBN_GREEN};color:#ffffff;text-decoration:none;font-size:14px;font-weight:700;padding:11px 20px;border-radius:8px;">Register for the National Conference</a>
          </td>
        </tr>
      </table>

      <p style="margin:0 0 6px;font-size:16px;font-weight:800;color:#0f172a;">EBN Charter Bus from Northeast Ohio</p>
      <p style="margin:0 0 12px;font-size:15px;line-height:1.65;color:#334155;">To make sure as many of us from Northeast Ohio can travel and support this year's National Conference, we are booking an EBN Charter Bus through GOGO Charters. Space is limited, so we need to know your interest as soon as possible.</p>
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;margin:0 0 14px;">
        ${[
          ["Round trip cost", "$140.00 per person, due Monday, August 31, 2026. We accept cash, check, and Zelle. This cost is in addition to your EBN conference registration fee."],
          ["Departure", "Friday, September 25, 2026 at 6:30 AM from Cleveland, OU Heritage College of Osteopathic Medicine, 4180 Warrensville Center Road, Warrensville Hts., OH 44122. You can arrange a drop off or leave your vehicle parked until we return to this location."],
          ["One stop", "We will make one stop to pick up our fellow EBN members and friends from the Akron/Canton Affiliate before heading to DC. Plan on a 6 hour ride."],
          ["Return", "Sunday, September 27, 2026 following breakfast, most likely between 10:00 and 11:00 AM."],
          ["Bus amenities", "WiFi, seat belts, outlets for devices, luggage storage, ADA compliant, leather seats, bathrooms, TV screens, alcohol allowed."],
        ]
          .map(
            ([label, detail], i) => `<tr>
          <td width="30%" style="padding:10px 10px 10px 0;vertical-align:top;font-size:13px;font-weight:800;color:${EBN_GREEN};${i ? "border-top:1px solid #e2e8f0;" : ""}">${esc(label)}</td>
          <td style="padding:10px 0;vertical-align:top;font-size:14px;line-height:1.6;color:#334155;${i ? "border-top:1px solid #e2e8f0;" : ""}">${esc(detail)}</td>
        </tr>`
          )
          .join("")}
      </table>
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#f8fafc;border-left:3px solid ${EBN_GREEN};border-radius:0 12px 12px 0;">
        <tr>
          <td style="padding:16px 18px;">
            <p style="margin:0 0 8px;font-size:15px;line-height:1.6;color:#0f172a;font-weight:800;">Reserve your seat</p>
            <p style="margin:0 0 8px;font-size:14px;line-height:1.6;color:#334155;">If you plan to attend the conference and would like a seat for yourself or your guests, reply to this email or contact Lynn Charles at <a href="mailto:lecharles319@gmail.com" style="color:${EBN_GREEN};">lecharles319@gmail.com</a>. Please include:</p>
            ${bulletList("Your full name\nTotal number of passengers, including yourself\nYour cell phone number")}
          </td>
        </tr>
      </table>


      ${h2("Member spotlight and the why")}
      ${paras(f.spotlight)}

      ${h2(f.askTitle)}
      <div style="background:#f8fafc;border-left:3px solid ${EBN_GREEN};border-radius:0 10px 10px 0;padding:16px 18px;">
        ${bulletList(f.asks)}
      </div>

      ${h2(f.ideasTitle)}
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#f0fdf4;border-radius:12px;margin:4px 0 0;">
        <tr>
          <td style="padding:18px 20px;">
            ${paras(f.ideasIntro, "#14532d")}
            ${bulletList(f.ideasPrompts)}
            <a href="mailto:${esc(f.ideasEmail)}?subject=EBN%20newsletter%20idea" style="display:inline-block;background:${EBN_GREEN};color:#ffffff;text-decoration:none;font-size:14px;font-weight:800;padding:12px 22px;border-radius:10px;margin:6px 0 0;">Send your idea</a>
            <p style="margin:10px 0 0;font-size:13px;line-height:1.6;color:#166534;">Send your ideas to me at <a href="mailto:${esc(f.ideasEmail)}" style="color:${EBN_GREEN};font-weight:700;">${esc(f.ideasEmail)}</a>, or simply reply to this email. Every suggestion gets read, and the best ones show up in the next issue with credit to the member who sent it.</p>
          </td>
        </tr>
      </table>


      <p style="margin:22px 0 0;font-size:15px;line-height:1.6;color:#334155;">Forever a Bobcat,<br/><b>Dr. Lyman Montgomery</b><br/><span style="color:#64748b;font-size:13px;">Akron/Canton Ebony Bobcat Network</span></p>

      ${h2("Stay connected")}
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#f1f5f9;border-radius:12px;">
        <tr>
          <td style="padding:16px 18px;">
            <p style="margin:0 0 10px;font-size:14px;line-height:1.6;color:#334155;">Bookmark the chapter page and follow us for meetup dates, service projects, and student support news.</p>
            <a href="${EBN_SITE}" style="display:inline-block;color:${EBN_GREEN};text-decoration:underline;font-size:13px;font-weight:700;margin:0 14px 6px 0;">Chapter website</a>
            <a href="${EBN_FACEBOOK}" style="display:inline-block;color:#1877f2;text-decoration:underline;font-size:13px;font-weight:700;margin:0 0 6px 0;">Facebook @EBN330</a>
          </td>
        </tr>
      </table>
    </div>

    <div style="padding:22px 28px 28px;">
      <hr style="border:none;border-top:1px solid #e2e8f0;margin:0 0 12px;"/>
      <p style="margin:0;font-size:11px;line-height:1.6;color:#94a3b8;">
        You are receiving this because you are on the membership roster for ${esc(cfg.audience)}.<br/>
        <a href="${EBN_SITE}" style="color:#94a3b8;">ebonybobcatnetwork.org/ebnakroncanton</a> &nbsp;|&nbsp;
        <a href="${EBN_FACEBOOK}" style="color:#94a3b8;">facebook.com/EBN330</a><br/>
        <a href="{{unsubscribe_url}}" style="color:#94a3b8;">Unsubscribe</a>
      </p>
    </div>

  </div>
</div>`;
}

export default function EBNNewsletterTemplate({ onCreated }: { onCreated?: () => void }) {
  const [f, setF] = useState(EBN_DEFAULTS);
  const [subjectLocal, setSubjectLocal] = useState("Akron and Canton Bobcats, here is the year ahead");
  const [subjectOut, setSubjectOut] = useState("You left Ohio. Your name still opens doors here.");
  const [issueLabel, setIssueLabel] = useState(() => new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);

  const set = (k: keyof typeof EBN_DEFAULTS) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF((p) => ({ ...p, [k]: e.target.value }));

  const htmlLocal = useMemo(() => buildEbnNewsletterHtml("local", f), [f]);
  const htmlOut = useMemo(() => buildEbnNewsletterHtml("outofstate", f), [f]);

  function nextDay(target: number) {
    const d = new Date();
    const diff = ((target - d.getDay() + 7) % 7) || 7;
    d.setDate(d.getDate() + diff);
    d.setHours(10, 0, 0, 0);
    return d.toISOString();
  }

  async function createDrafts(schedule: boolean) {
    setSaving(true);
    try {
      const { data: auth } = await supabase.auth.getUser();
      const rows = [
        {
          name: `EBN Akron/Canton ${issueLabel} — Local members`,
          subject: subjectLocal,
          html_body: htmlLocal,
          brand: "EBN Akron/Canton",
          campaign_type: "newsletter",
          segment_filter: EBN_SEGMENTS.local.segment as any,
          status: schedule ? "scheduled" : "draft",
          scheduled_at: schedule ? nextDay(3) : null,
          created_by: auth.user?.id ?? null,
        },
        {
          name: `EBN Akron/Canton ${issueLabel} — Out of state`,
          subject: subjectOut,
          html_body: htmlOut,
          brand: "EBN Akron/Canton",
          campaign_type: "newsletter",
          segment_filter: EBN_SEGMENTS.outofstate.segment as any,
          status: schedule ? "scheduled" : "draft",
          scheduled_at: schedule ? nextDay(4) : null,
          created_by: auth.user?.id ?? null,
        },
      ];
      const { error } = await supabase.from("broadcast_campaigns").insert(rows);
      if (error) throw error;
      toast.success(schedule ? "Both EBN segments scheduled" : "Both EBN segments saved as drafts");
      onCreated?.();
    } catch (e: any) {
      toast.error(e.message || "Could not save campaigns");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="border-primary/40">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-primary" /> EBN Akron/Canton Newsletter
        </CardTitle>
        <CardDescription>
          Ebony Bobcat Network, an affiliate of the Ohio University Alumni Association. Shared spine with one section that
          swaps between local Akron/Canton members and out of state Bobcats.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 md:grid-cols-3">
          <div>
            <Label>Issue label</Label>
            <Input value={issueLabel} onChange={(e) => setIssueLabel(e.target.value)} />
          </div>
          <div>
            <Label>Subject (local)</Label>
            <Input value={subjectLocal} onChange={(e) => setSubjectLocal(e.target.value)} />
          </div>
          <div>
            <Label>Subject (out of state)</Label>
            <Input value={subjectOut} onChange={(e) => setSubjectOut(e.target.value)} />
          </div>
        </div>

        <div>
          <Label>Issue headline</Label>
          <Input value={f.issueTitle} onChange={set("issueTitle")} />
        </div>
        <div>
          <Label>Opening</Label>
          <Textarea rows={3} value={f.intro} onChange={set("intro")} />
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <Label>Local section</Label>
            <Textarea rows={4} value={f.localFocus} onChange={set("localFocus")} />
          </div>
          <div>
            <Label>Out of state section</Label>
            <Textarea rows={4} value={f.outFocus} onChange={set("outFocus")} />
          </div>
        </div>
        <div>
          <Label>Pillars (one per line: name | description)</Label>
          <Textarea rows={5} value={f.pillars} onChange={set("pillars")} />
        </div>
        <div>
          <Label>Presidential promise title</Label>
          <Input value={f.promiseTitle} onChange={set("promiseTitle")} />
        </div>
        <div>
          <Label>Presidential promise</Label>
          <Textarea rows={5} value={f.promise} onChange={set("promise")} />
        </div>
        <div>
          <Label>Goals title</Label>
          <Input value={f.goalsTitle} onChange={set("goalsTitle")} />
        </div>
        <div>
          <Label>Goals (one per line: name | description)</Label>
          <Textarea rows={6} value={f.goals} onChange={set("goals")} />
        </div>
        <div>
          <Label>Momentum title</Label>
          <Input value={f.momentumTitle} onChange={set("momentumTitle")} />
        </div>
        <div>
          <Label>Momentum intro</Label>
          <Textarea rows={2} value={f.momentumIntro} onChange={set("momentumIntro")} />
        </div>
        <div>
          <Label>Momentum timeline (one per line: month | what happened)</Label>
          <Textarea rows={4} value={f.momentum} onChange={set("momentum")} />
        </div>
        <div>
          <Label>Spotlight</Label>
          <Textarea rows={3} value={f.spotlight} onChange={set("spotlight")} />
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <Label>Event title</Label>
            <Input value={f.eventTitle} onChange={set("eventTitle")} />
          </div>
          <div>
            <Label>Button label</Label>
            <Input value={f.ctaLabel} onChange={set("ctaLabel")} />
          </div>
        </div>
        <div>
          <Label>Event details</Label>
          <Textarea rows={3} value={f.eventDetails} onChange={set("eventDetails")} />
        </div>
        <div>
          <Label>Button URL</Label>
          <Input value={f.ctaUrl} onChange={set("ctaUrl")} />
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <Label>Ask title</Label>
            <Input value={f.askTitle} onChange={set("askTitle")} />
          </div>
          <div>
            <Label>Asks (one per line)</Label>
            <Textarea rows={3} value={f.asks} onChange={set("asks")} />
          </div>
        </div>

        <Tabs defaultValue="local">
          <TabsList>
            <TabsTrigger value="local">Preview: Local</TabsTrigger>
            <TabsTrigger value="out">Preview: Out of state</TabsTrigger>
          </TabsList>
          <TabsContent value="local">
            <div className="border rounded-md overflow-auto max-h-[520px]" dangerouslySetInnerHTML={{ __html: htmlLocal }} />
          </TabsContent>
          <TabsContent value="out">
            <div className="border rounded-md overflow-auto max-h-[520px]" dangerouslySetInnerHTML={{ __html: htmlOut }} />
          </TabsContent>
        </Tabs>

        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" disabled={saving} onClick={() => createDrafts(false)}>
            {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
            Save both as drafts
          </Button>
          <Button disabled={saving} onClick={() => createDrafts(true)}>
            {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <CalendarDays className="h-4 w-4 mr-2" />}
            Schedule Wed + Thu 10 AM
          </Button>
        </div>
        <p className="text-[11px] text-muted-foreground text-right">
          Saved campaigns appear in the campaign list where you can send a test, adjust recipients, or send.
        </p>
      </CardContent>
    </Card>
  );
}

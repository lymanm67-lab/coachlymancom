import EBNSeo from "@/components/ebn/EBNSeo";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Check, ChevronDown } from "lucide-react";
import EBNShell from "@/components/ebn/EBNShell";
import { TbarPublicCalculator, type HistoryInfo } from "@/components/ebn/TbarCalculator";
import TbarHelpCta from "@/components/ebn/TbarHelpCta";
import TbarCommitteeTally from "@/components/ebn/TbarCommitteeTally";
import TempletonBlackburnHistory from "@/components/ebn/TempletonBlackburnHistory";
import TbarApprovalBanner from "@/components/ebn/TbarApprovalBanner";
import { TbarSurveyDashboard, useTbarSurveySummary } from "@/components/ebn/TbarSurveyResults";
import { committeeOfRole, mergeApprovedSignups, nameKey, type CommitteeMember } from "@/lib/tbarCommittee";
import { useTbarFilledChairs } from "@/hooks/useTbarFilledChairs";
import { toast } from "sonner";
import TbarPaymentPlans from "@/components/ebn/TbarPaymentPlans";
import { TbarExperiences, TbarFaq, TbarHotelPriority, TbarScholarshipGoal } from "@/components/ebn/TbarExperiences";
import TbarSponsorship from "@/components/ebn/TbarSponsorship";
import TbarVendors, { TbarVendorPipeline } from "@/components/ebn/TbarVendors";
import TbarBudgetDashboard from "@/components/ebn/TbarBudgetDashboard";
import TbarPastReunions from "@/components/ebn/TbarPastReunions";
import TbarLevel2Form from "@/components/ebn/TbarLevel2Form";
import { useEbnMember } from "@/hooks/useEbnMember";
import { DEADLINE_MESSAGE, GOALS, SPONSOR_TIERS, TICKETS } from "@/lib/tbar2028";
import { EBN_THEME } from "@/lib/ebnLinks";
import { useEbnPrintMode } from "@/lib/ebnPrint";
import { TIMELINE_PHASES, latestTimelineIndex, timelineMatches, timelinePhase, timelineYear, type TimelinePhase } from "@/lib/tbarTimeline";

const usd0 = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
import dec1Agenda from "@/assets/ebn-docs/tbar_jan4_agenda.pdf.asset.json";
import TbarMeetingReplies from "@/components/ebn/TbarMeetingReplies";
import tbarSlides from "@/assets/ebn-docs/tbar_2028_slides.pdf.asset.json";

import revisedProposal from "@/assets/ebn-docs/tbar_revised_proposal.docx.asset.json";

import guideVideo from "@/assets/ebn-tbar/tbar_page_guide.mp4.asset.json";
import guidePoster from "@/assets/ebn-tbar/tbar_page_guide_poster.jpg.asset.json";
import b1 from "@/assets/ebn-tbar/ohio_black_alumni_weekend_class_photo_2025_community_meeting_copy.webp.asset.json";
import b2 from "@/assets/ebn-tbar/20220916_bar_gala_rjf_045_1.jpeg.asset.json";
import b3 from "@/assets/ebn-tbar/20220917_bar_5k_drb_011_1.jpg.asset.json";
import b4 from "@/assets/ebn-tbar/bar_10.jpg.asset.json";
import b5 from "@/assets/ebn-tbar/bar_2.jpg.asset.json";
import b6 from "@/assets/ebn-tbar/bar_3.jpg.asset.json";
import b7 from "@/assets/ebn-tbar/bar_9.jpg.asset.json";
import b8 from "@/assets/ebn-tbar/bar_header.jpg.asset.json";
import b9 from "@/assets/ebn-tbar/bar_planning_committee_2025_-_800x521.jpg.asset.json";
import reunion1970s from "@/assets/ebn-tbar/reunion_classes_1970s.jpg.asset.json";
import reunion1990s from "@/assets/ebn-tbar/reunion_classes_1990s.jpg.asset.json";
import danitaPhotoSrc from "@/assets/ebn-tbar/danita_cornute_white.jpg";
import aprilPhotoSrc from "@/assets/ebn-tbar/april_hart_centered.jpg";
import lillianPhotoSrc from "@/assets/ebn-tbar/lillian_williams_white.jpg";
import aaronPhotoSrc from "@/assets/ebn-tbar/aaron_thomas_white.jpg";
import tyPhotoSrc from "@/assets/ebn-tbar/ty_carr_white.jpg";
import kenyettaPhotoSrc from "@/assets/ebn-tbar/kenyetta_borden_white.jpg";
import terryPhotoSrc from "@/assets/ebn-tbar/terry_frazer_white.jpg";
import vincentPhotoSrc from "@/assets/ebn-tbar/vincent_briley_white.jpg";
import jillianPhotoSrc from "@/assets/ebn-tbar/jillian_causey_white.jpg";
import lymanPhotoSrc from "@/assets/ebn-tbar/lyman_montgomery_white.jpg";
import kateriPhotoSrc from "@/assets/ebn-tbar/kateri_hargrove_white.jpg";
import joshPhotoAsset from "@/assets/ebn-tbar/joshua_cosper_white.jpg.asset.json";
const joshPhotoSrc = new URL(joshPhotoAsset.url, "https://hub.akroncantonbobcats.com").href;
import danaPhotoSrc from "@/assets/ebn-tbar/dana_roberts_white.jpg";
import armanaPhotoSrc from "@/assets/ebn-tbar/armana_milbry_white.jpg";
import lawannaPhotoSrc from "@/assets/ebn-tbar/lawanna_white_portrait.jpg";
import georgePhotoSrc from "@/assets/ebn-tbar/george_wilson_white.jpg";
import kendraPhotoSrc from "@/assets/ebn-tbar/kendra_hatcher_king_white.jpg";
import veronPhotoSrc from "@/assets/ebn-tbar/veron_sykes_white.jpg";
import tracyPhotoSrc from "@/assets/ebn-tbar/tracy_carter_white.jpg";
import kellyPhotoSrc from "@/assets/ebn-tbar/kelly_davidson_white.jpg";
import angelaPhotoAsset from "@/assets/ebn-tbar/angela_elizabeth_taylor_portrait.jpg.asset.json";
import deniseAsset from "@/assets/ebn-tbar/denise_jenkins_agurs_white.jpg.asset.json";
import jeffAsset from "@/assets/ebn-tbar/jeff_roberson_headshot.jpg.asset.json";
const BAR_PHOTOS = [b1, b2, b3, b4, b5, b6, b7, b8, b9, reunion1970s, reunion1990s];

type TimelineStep = { date: string; title: string; summary: string; body: string; id?: string; letter?: string[]; commentary?: string };

const GONZALEZ_LETTER = [
  "Dear Ohio University Black Alumni Community,",
  "Thank you for your March 14 letter regarding the decision to pause this year's Black Alumni Reunion. I want to express my deep appreciation to each of you for taking the time to share your reflections, your history with the University, and your strong sense of commitment to Ohio University's values.",
  "The legacy of Black alumni at OHIO is not only respected, it is foundational. From John Newton Templeton to generations of trailblazing scholars, educators, artists, entrepreneurs, and community leaders, Black Bobcats have contributed immeasurably to the growth and impact of this institution. The Black Alumni Reunion is a visible, vibrant celebration of that legacy, one that fosters mentorship, belonging, and pride in ways that are deeply meaningful to so many across our campuses and our community.",
  "Like many institutions across the state, and nation, we are navigating a moment of uncertainty. Please know that the University did not make the decision to pause planning for BAR lightly. In the face of new federal guidance and state law, we have been working tirelessly to carefully interpret our legal obligations and ensure that all university-sponsored events and activities are in full compliance with the law.",
  "We are extremely proud of our diverse alumni body and the many ways your leadership and presence have shaped Ohio University's identity. We also know that more changes will likely need to be made, and we want to ensure those changes reflect an accurate interpretation of the law. As we learn more, we will communicate with transparency, with you, and with our entire University community.",
  "We are also truly glad to see that, despite this period of uncertainty, you persevered to organize a successful reunion weekend. Your efforts reflect the strength, resilience, and unity of our Black alumni community, and the importance of traditions like BAR in continuing to build and sustain meaningful connections across generations.",
  "We value the perspectives you've shared and the vision of unity and excellence you champion. As President, I want to affirm clearly that remain I fully committed to a future where all members of the OHIO community, past, present, and future, feel seen, valued, and celebrated.",
  "Thank you again for your advocacy and your enduring connection to Ohio University. I look forward to continued dialogue and to working together toward a future that honors both our values and our shared history.",
  "Sincerely,\nLori Stewart Gonzalez, President",
];


// Draft role descriptions, pending committee approval.
const ROLE_DUTIES: Record<string, string[]> = {
  "Chair, Registration and Attendee Services": [
    "Owns ticket types, terms, capacity limits and confirmations",
    "Runs check-in, badges and tracking of package benefits",
    "Handles attendee support, with refunds through Finance",
    "First task: draft registration needs, Basic vs All Access benefits and guest rules",
  ],
  "Chair, Legislative Affairs": [
    "Tracks state and federal bills that affect Ohio University, Black alumni and student scholarships",
    "Tracks compliance with Ohio Senate Bill 1 so T-BAR events, scholarships and campus activities follow the law",
    "Builds relationships with Ohio lawmakers and invites them to T-BAR",
    "Works with the University Liaison on official recognition of the Templeton bicentennial, such as a resolution or proclamation",
    "Reviews any public statements or advocacy before they go out",
    "First task: list the lawmakers to invite and draft a request for a bicentennial resolution",
  ],
  "OUAA Representative to the Committee": [
    "Serves as the main link between the committee and the Ohio University Alumni Association (OUAA)",
    "Coordinates university money handling: OU holds T-BAR funds, collects payments and pays approved bills",
    "Confirms insurance coverage and campus rules for every T-BAR event",
    "Reserves campus spaces and facilities provided in kind by OUAA",
    "Connects the committee with university offices for marketing, alumni lists and approvals",
    "Reports OUAA updates and deadlines at each committee meeting",
  ],
  "Chair, Events": [
    "Owns the T-BAR event calendar: the VIP Legacy Reception, Urban Scholars Gala, Stroll-Off, Gospel Showcase and campus events",
    "Confirms event dates, venues and running order with Logistics and the university",
    "Works with the Entertainment, Program & Legacy and Sponsorship chairs on each event",
    "Oversees all T-BAR events and reports to the national events committee",
    "Leads the Event Setup & Decor team: room layouts, decorations, backdrops, and day-of setup and teardown",
    "Checks every event from setup to close, including accessibility",
  ],
  "Co-Chair, Planning Committee and University Liaison": [
    "Sets meeting agendas and helps lead committee meetings",
    "Coordinates the work of the subcommittee chairs",
    "Follows up on decisions and deadlines",
    "Engages Ohio University alumni, students and campus partners in planning T-BAR 2028",
    "Serves as the main contact with the Ohio University Alumni Association and campus offices",
    "Brings committee requests to the university and reports back on approvals, funds and support",
  ],
  "Co-Chair, Planning Committee and Vendor Contracts": [
    "Sets meeting agendas and helps lead committee meetings as Co-Chair of the Planning Committee",
    "Coordinates the work of the subcommittee chairs and follows up on decisions and deadlines",
    "Negotiates and reviews agreements with food, merchandise and service vendors",
    "Secures hotel room blocks at reduced rates at preferred hotels",
    "Recommends vendor registration fees and terms for committee approval",
    "Works with the university, which signs contracts and pays the bills",
    "Owns the T-BAR budget, with financial reports coming from the Ohio University Alumni Association",
    "Tracks quotes, contracts, deposits and cancellation deadlines",
    "Keeps payment approval separate from requests and reconciliation",
  ],
  "Chair, Vendor Services": [
    "Builds the vendor fair interest list: food trucks, alumni-owned businesses, merchandise and service vendors, giving Bobcat businesses first look",
    "Shares the interest list with the Ohio University Alumni Association (OUAA) once our Level 2 event request is approved",
    "Supports the OUAA, which invites, reviews and approves every on-campus vendor and manages vendor fees and university policy",
    "Works with OUAA staff and Logistics on the vendor fair area: booth map, power, water, load-in times, parking and teardown",
    "Answers vendors' questions about the reunion and sends fee and policy questions to the OUAA",
    "Helps OUAA staff on event day with vendor check-in, setup and questions",
    "Collects vendor feedback after each event and shares lessons with the committee",
    "First task: start the vendor fair interest list so it is ready when the Level 2 event request is approved",
  ],
  "Chair, Student Engagement": [
    "Connects current Ohio University students with T-BAR events and alumni",
    "Works with Black student organizations to plan student participation",
    "Recruits student volunteers and helps them gain leadership experience",
    "Creates chances for students to meet alumni for mentoring and careers",
  ],
  "Chair, Logistics": [
    "Plans the weekend schedule, event spaces and how each event runs",
    "Coordinates campus spaces with the Ohio University Alumni Association",
    "Organizes check-in, signage and day-of setup, with volunteers placed by Alumni & Student Volunteers",
    "Makes every event accessible: ramps and entrances, seating, restrooms, parking and requests for accommodations",
    "Oversees accommodations: visitor information, accessible rooms and hotel room blocks, working with Vendor Contracts on hotel agreements",
    "Plans transportation and parking: shuttles, pickup locations, parking and dispatch",
    "Keeps a run-of-show so every event starts and ends on time",
  ],
  "Chair, Program & Legacy": [
    "Leads legacy recognition, honoring the history behind the Templeton-Blackburn name",
    "Selects and recognizes alumni honorees, from nominations to the moment they are honored",
    "Plans the VIP Legacy Reception: program, speakers, honorees and university guests",
    "Plans the Urban Scholars Gala: program, dinner, seating and order of events",
    "Works with Logistics on the reception and gala spaces and with Vendor Contracts on catering and keepsakes",
  ],
  "Chair, Historian and Archivist": [
    "Gathers photos, documents and stories of Templeton and Blackburn and Black alumni history",
    "Records short alumni interviews with permission",
    "Prepares displays and stories for the VIP Legacy Reception",
    "Works with the Program & Legacy Chair on legacy recognition",
    "First task: build a list of sources, including university archives and alumni collections",
  ],
  "Chair, Communications, Marketing and Media": [
    "Owns approved messaging, branding, outreach and the T-BAR website",
    "Publishes updates, meetings, timelines and milestones",
    "Coordinates supervised student social coverage and alumni interviews",
    "First task: propose the website, media plan and January Save the Date",
  ],
  "Secretary": [
    "Takes minutes at every T-BAR Committee meeting and shares them with members",
    "Keeps the committee roster, contact list and sign-up records up to date",
    "Tracks action items, decisions and deadlines between meetings",
    "Files reports, agendas and key documents in the Hub so everyone can find them",
  ],
};

// Vacant chair positions, taken from the nine chair portfolios in the December 1, 2026 agenda.
const OPEN_POSITIONS: { role: string; duties: string[] }[] = [
  { role: "Chair, Sponsorship and Fundraising", duties: [
    "Recruits sponsors and activity underwriters and tracks sponsor benefits",
    "Coordinates chapter launch contributions and Urban Scholars gifts",
    "Keeps pledges separate from cash received",
    "First task: build a prospect list and a plan to fund the $3,500 Stroll-Off prize pool",
  ] },
  { role: "Chair, Entertainment", duties: [
    "Plans the music, DJs and performers for the weekend",
    "Coordinates the step show and other featured entertainment",
    "Builds the entertainment schedule with the Logistics Chair",
    "Recommends performer agreements and costs for committee approval",
    "Leads photo and video coverage of the weekend, with photographers, videographers and supervised student media",
    "First task: list the performers, DJs and step show groups to approach and what each would cost",
  ] },
  { role: "Chair, Alumni & Student Volunteers", duties: [
    "Recruits, schedules and trains volunteers for every T-BAR event",
    "Works with Student Engagement on student volunteers and Logistics on day-of posts",
    "Keeps the volunteer list current and makes sure every volunteer is thanked",
    "First task: count how many volunteers each event needs and open volunteer sign-ups",
  ] },
];

const COMMITTEE: CommitteeMember[] = [
  { name: "Dr. Lyman Montgomery", role: "Co-Chair, Planning Committee and University Liaison", status: "officer", photo: lymanPhotoSrc },
  { name: "April Hart, Esq.", role: "Co-Chair, Planning Committee and Vendor Contracts", status: "officer", photo: aprilPhotoSrc },
  { name: "Danita Cornute", role: "Chair, Events", status: "officer", photo: danitaPhotoSrc },
  { name: "Denise Jenkins-Agurs", role: "Chair, Vendor Services", status: "officer", committee: "Vendor Services", photo: deniseAsset.url },
  { name: "Jeff Roberson", role: "Chair, Entertainment", status: "officer", committee: "Entertainment", photo: jeffAsset.url },
  { name: "Dr. Lillian Williams", role: "Chair, Logistics", status: "officer", photo: lillianPhotoSrc },
  { name: "Kenyetta Borden", role: "Chair, Student Engagement", status: "officer", photo: kenyettaPhotoSrc },
  { name: "Joshua Cosper", role: "Chair, Program & Legacy", status: "officer", photo: joshPhotoSrc },
  { name: "Tracy Carter", role: "Chair, Legislative Affairs", status: "officer", photo: tracyPhotoSrc },
  { name: "Kendra Hatcher King", role: "Chair, Communications, Marketing and Media", status: "officer", photo: kendraPhotoSrc },
  { name: "Kateri Hargrove-Montgomery", role: "Secretary", status: "officer", photo: kateriPhotoSrc },
  { name: "Kelly Davidson", role: "OUAA Representative to the Committee", status: "officer", photo: kellyPhotoSrc },
  { name: "Aaron Thomas", role: "Member", status: "member", photo: aaronPhotoSrc },
  { name: "Terry Frazier", role: "Member", status: "member", photo: terryPhotoSrc },
  { name: "Vincent Briley", role: "Chair, Historian and Archivist", status: "officer", photo: vincentPhotoSrc },
  { name: "Jillian Causey", role: "Member", status: "member", photo: jillianPhotoSrc },
  { name: "Ty Carr", role: "Member", status: "member", photo: tyPhotoSrc },
  { name: "Valari Biggs-Hill", role: "Member", status: "member" },
  { name: "Dana L. Roberts", role: "Member", status: "member", photo: danaPhotoSrc },
  { name: "Armana Milbry", role: "Member", status: "member", committee: "Communications, Marketing and Media", photo: armanaPhotoSrc },
  { name: "LaWanna White", role: "Member", status: "member", photo: lawannaPhotoSrc },
  { name: "George H Wilson", role: "Member", status: "member", photo: georgePhotoSrc },
  { name: "Natalie M. James", role: "Member", status: "member", committee: "Program & Legacy" },
  { name: "Dr. Jannie Wimbush-White", role: "Member", status: "member", committee: "Student Engagement" },
  { name: "Dr. Vernon Sykes", role: "Member", status: "member", committee: "Legislative Affairs", photo: veronPhotoSrc },
  { name: "Courtney Cannon Scott", role: "Member", status: "member", committee: "Historian and Archivist" },
  // Joined through the T-BAR 2028 survey (committee interest), November 2026.
  { name: "Andre Rudolph", role: "Member", status: "member" },
  { name: "Nia Posey", role: "Member", status: "member" },
  { name: "Norman Tidmore", role: "Member", status: "member" },
  { name: "Sherman Lee", role: "Member", status: "member" },
  { name: "Thomas Jeremiah Teague Jr.", role: "Member", status: "member" },
  { name: "Cameron Proctor", role: "Member", status: "member" },
  { name: "Derrick Holifield", role: "Member", status: "member" },
  { name: "Karen Goggins", role: "Member", status: "member" },
  { name: "Bose Maposa", role: "Member", status: "member", committee: "Registration and Attendee Services" },
  { name: "Raylyn Trice", role: "Member", status: "member" },
  { name: "Angela Elizabeth Taylor", role: "Member", status: "member", committee: "Event Setup & Decor", photo: angelaPhotoAsset.url },
  { name: "Lexus Davis", role: "Member", status: "member" },
  { name: "Cherrelle Turner", role: "Member", status: "member" },
  { name: "Michael Price", role: "Member", status: "member" },
  { name: "Lynnette Henderson", role: "Chair, Registration and Attendee Services", status: "officer" },
  { name: "Greg Moore", role: "Member", status: "member" },
  { name: "Shannon Ashford", role: "Member", status: "member" },
  { name: "Brittany McNeal", role: "Member", status: "member" },
  { name: "Monica Neal", role: "Member", status: "member" },
  { name: "Tia Jameson", role: "Member", status: "member" },
  { name: "Dr. Michael Wells", role: "Member", status: "pending" },
  { name: "Kylie Bridgeman", role: "Member", status: "pending" },
  { name: "Sedric Granger", role: "Member", status: "pending" },
  { name: "Dell Robinson", role: "Member", status: "pending" },
  { name: "Ashley Ferguson", role: "Member", status: "pending" },
];

// Every position in one list: filled roles (grouping shared titles) followed by open ones.
const dutiesOf = (role: string) => ROLE_DUTIES[role] ?? OPEN_POSITIONS.find((p) => p.role === role)?.duties;

const buildPositions = (roster: CommitteeMember[]): { role: string; holders: CommitteeMember[]; duties: string[] }[] => [
  ...Object.values(
    roster.filter((m) => m.status === "officer" && dutiesOf(m.role)).reduce<Record<string, { role: string; holders: CommitteeMember[]; duties: string[] }>>((acc, m) => {
      if (acc[m.role]) acc[m.role].holders.push(m);
      else acc[m.role] = { role: m.role, holders: [m], duties: dutiesOf(m.role)! };
      return acc;
    }, {}),
  ),
  ...OPEN_POSITIONS.filter((p) => !roster.some((m) => m.status === "officer" && m.role === p.role))
    .map((p) => ({ role: p.role, holders: [] as CommitteeMember[], duties: p.duties })),
];

const initialsOf = (name: string) =>
  name
    .replace(/^(Dr\.|Attorney)\s+/i, "")
    .split(" ")
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

const TIMELINE: TimelineStep[] = [
  { date: "September 2022", title: "The last Black Alumni Reunion in Athens",
    summary: "The triennial reunion drew classes from every decade and stood second only to Homecoming among OHIO alumni gatherings.",
    body: "Chaired by Ashley Ferguson and Dell Robinson, the triennial reunion was second only to Homecoming among OHIO alumni gatherings, with a gala, a 5K and classes from every decade." },
  { date: "February 14, 2025", title: "The Department of Education's Dear Colleague letter",
    summary: "The U.S. Department of Education ordered schools and universities to end any race-based practice within two weeks or risk losing federal funding. Ohio University later cited this letter as a reason for pausing the Black Alumni Reunion.",
    body: "The Dear Colleague letter, signed by acting assistant secretary for civil rights Craig Trainor, gave schools and universities two weeks to eliminate any practice that treats people differently because of their race, or risk losing federal money. It cited the Supreme Court decision banning race in college admissions and applied it broadly to admissions, hiring, financial aid, graduation ceremonies and all other aspects of student, academic and campus life. On February 25, 2025, the American Federation of Teachers and the American Sociological Association sued, arguing the letter violated the First and Fifth Amendments and was so vague that schools could not tell what crossed the line, even appearing to forbid voluntary groups like Black student unions. Ohio University cited this letter, along with proposed Ohio legislation, when it paused the 2025 reunion." },
  { date: "March 4, 2025", title: "The 2025 reunion is placed on hold",
    summary: "Ohio University paused the April 2025 reunion and canceled its signature events, and the co chairs pledged to keep honoring the legacy of Black alumni.",
    body: "Ohio University paused the April 10 to 13 reunion and canceled its signature events, citing federal Title VI guidance and proposed Ohio legislation, chiefly Senate Bill 1. Senate Bill 1, the Advance Ohio Higher Education Act, proposed banning diversity, equity and inclusion programs, offices and training at Ohio's public colleges and universities. It was signed into law on March 28, 2025 and took effect on June 27, 2025, and the Ohio University Board of Trustees voted to comply with it. Co chairs Terry Frazier and Jillian Causey pledged to keep honoring the legacy of Black alumni." },
  { date: "March 13, 2025", title: "Nearly 300 alumni write to the president",
    summary: "Alumni from 27 states, Washington, D.C. and several countries, spanning seven decades, asked the university for an explanation.",
    body: "Alumni from 27 states, Washington, D.C. and several countries, spanning seven decades, signed a letter to President Lori Stewart Gonzalez asking the university to explain the cancellation." },
  { date: "April 10 to 13, 2025", title: "“You can’t cancel what you didn’t create”",
    summary: "Alumni, students, the City of Athens and local businesses hosted their own Black Alumni Weekend on the original dates, from student networking to the Variety Show.",
    body: "Alumni, students, the City of Athens and local businesses hosted Black Alumni Weekend themselves on the original dates: student networking at Baker Center, Mt. Zion Heritage Square tours, Black Wall Street Athens, Bobcats Helping Bobcats and the Variety Show. The merch said it all: “We got it from here.”" },
  { date: "April 27, 2025", title: "President Gonzalez answers by private email", id: "president-letter",
    summary: "President Lori Stewart Gonzalez answered the March alumni letter in an email to Kyle Bowser and Bill Kent, citing federal guidance and state law for the pause.",
    body: "Her email said the university paused BAR to comply with new federal guidance and state law, praised alumni for holding their own reunion weekend, and warned that more changes would likely be needed. She promised to communicate with transparency with alumni and the whole university community.",
    letter: GONZALEZ_LETTER,
    commentary: "Dr. Lyman Montgomery: This response would have meant more if it had been shared on the university's social media or delivered to all Black alumni, instead of answering one or two individuals. Akron-Canton alumni leaders also sent the President a letter and have received no response. Black alumni are still asking for accountability and answers." },
  { date: "2025", title: "Alumni Attitude Study",
    summary: "Only 4% of the 2,354 alumni who responded were Black, and many said they feel disconnected and want engagement beyond donation requests.",
    body: "Of 2,354 alumni who responded, only 4% were Black, and just 58% of all alumni said they feel connected to OHIO. Alumni asked for engagement beyond donation requests." },
  { date: "December 2025 to May 2026", title: "OHIO All Ways roundtables",
    summary: "Roundtables in Columbus, Cleveland and Cincinnati named the alumni network and the reunion as key ways alumni stay connected, and asked for personal invitations and alumni led planning.",
    body: "Ohio University Alumni Association roundtables brought alumni together in Columbus on December 4, 2025, Cleveland on April 28, 2026, and Cincinnati on May 12, 2026. The sessions named the alumni network and the Black Alumni Reunion as key ways alumni feel connected, and called for personal invitations and alumni led planning." },
  { date: "February to March 2026", title: "Research and a white paper",
    summary: "Dr. Lyman Montgomery conducted extensive research and authored a white paper and proposals outlining a path forward for the reunion.",
    body: "Dr. Lyman Montgomery conducted extensive research and authored a white paper and proposals outlining a path forward for the reunion." },
  { date: "March 27, 2026", title: "Akron-Canton alumni write to the president",
    summary: "The national alumni network declined to add its leaders' names to the letter, so Akron-Canton alumni leaders signed it and sent it to President Stewart Gonzalez themselves.",
    body: "The letter asked the university how it is supporting Black students academically, socially and culturally; how it assesses whether they feel valued; how belonging and campus climate concerns are being handled; what is being done to reduce financial barriers to enrollment and degree completion; how it advocates regionally and nationally for Black student enrollment; and how Black student organizations are resourced. It also requested a meeting with the president. Ten Akron-Canton area alumni leaders signed: Lori Alamin, Anthony Ingram, Alisha Milbry, Kateri H. Montgomery, Dr. Lyman Montgomery, Monica Neal Davis, Russell C. Neal Jr., Patricia Porter, Dr. Lillian Williams and Joshua Cosper." },
  { date: "April 2026", title: "The proposals reach the Board of Trustees",
    summary: "The white paper and proposals were submitted to Ohio University Board of Trustees member Bill Kent.",
    body: "The white paper and proposals were submitted to Ohio University Board of Trustees member Bill Kent." },
  { date: "September 5, 2026", title: "A new name is proposed",
    summary: "Alum Vincent Briley proposed the Templeton Blackburn Alumni Reunion, honoring John Newton Templeton and Martha Jane Hunley Blackburn.",
    body: "Alum Vincent Briley proposed the Templeton Blackburn Alumni Reunion (T-BAR), honoring John Newton Templeton and Martha Jane Hunley Blackburn." },
  { date: "September 2026", title: "Board support at the National Conference",
    summary: "Trustee Bill Kent reported that the Board president supports a reimagined alumni reunion, and Executive Director Jen Bowie shared the roundtable results and emerging theme.",
    body: "At the national alumni network conference in Washington, D.C., Trustee Bill Kent acknowledged that the Board president is in favor of and supports a reimagined Alumni Reunion in September 2026. Executive Director Jen Bowie shared a presentation on the results of the roundtable discussions and the theme emerging from them." },
  { date: "September 2026", title: "Strategic plans added",
    summary: "The proposal was revised to include strategic plans.",
    body: "The proposal was revised to include strategic plans." },
  { date: "October 28, 2026", title: "Revised proposal",
    summary: "T-BAR moves to August 25 to 27, 2028, with an All Decades Tailgate, gala, step show, sponsor levels and support for Urban Scholars.",
    body: "T-BAR moves to August 25 to 27, 2028, with an All Decades Tailgate, Gala, step show, sponsor levels and support for Urban Scholars." },
  { date: "November 6, 2026", title: "The Alumni Association commits support",
    summary: "In an email after her visit to Akron, Executive Director Jennifer Bowie confirmed an event page, registration and payment processing, event space and staff support, with installments, sponsor registration and campus partner coordination still to be confirmed.",
    body: "Jennifer Bowie wrote after spending time with Lyman and Kateri in Akron: \"Here's what I know.\" An event page, yes; a dedicated website, to be decided. Registration and payment processing, yes; installment options, to be decided based on platform capability. A sponsorship page and sponsor registration, most likely, also to be decided based on platform capability. Staff support, yes: the Ohio University Alumni Association can provide alumni chapter partners with staff support for the planning committee and during the event, much like the support given at the national alumni network conference in Washington, D.C. Event space, yes; coordination with campus partners, to be decided. She said she would work to confirm the items marked to be decided over the next few weeks." },
  { date: "November 7, 2026", title: "Trustee Bill Kent endorses the proposal",
    summary: "In a reply to Lyman, Trustee Bill Kent said he will reach out to College of Fine Arts Dean Roxanne Schroeder-Arce about the original student play concept.",
    body: "Trustee Bill Kent wrote: \"Lyman, I love these ideas for T-BAR 28! I'll reach out to College of Fine Arts (CoFA) Dean Roxanne Schroeder-Arce because I know she'll be ecstatic about the original student play concept. The vision you've outlined adds depth, creativity, and educational impact that will take this event to a whole new level. Thank you for weaving these concepts into the proposal and for leading this important effort with such passion and thoughtfulness.\"" },
  { date: "November 9, 2026", title: "T-BAR moves under the national events committee",
    summary: "The national alumni network Board President placed the T-BAR Committee under the national events committee, with Dr. Lyman Montgomery and Danita Cornute serving as Co-Chairs for T-BAR.",
    body: "The national alumni network Board President decided to move the T-BAR Committee under the national events committee. Dr. Lyman Montgomery and Danita Cornute will serve as Co-Chairs for T-BAR, giving the committee a direct reporting line into the national events structure as planning continues toward August 2028." },
  { date: "November 10, 2026", title: "Lyman asks the Alumni Association for clarity",
    summary: "In an email to Executive Director Jennifer Bowie, Lyman asked four questions before the December 1 meeting: what authorization the committee already holds, whether a Memorandum of Understanding is needed, whether the reunion name and the August 2028 game date require University approval, and which work the committee may begin now.",
    body: "Lyman wrote to Jennifer Bowie thanking her for outlining Ohio University Alumni Association support and for sharing the alumni contacts, and asked for clarification on four points before December 1. Authorization and partnership: the national alumni network board voted to establish a planning committee for T-BAR 2028; does that action allow the alumni network to proceed with planning with OUAA serving as a partner, or is separate authorization from Ohio University required, and would a Memorandum of Understanding be needed to formalize the partnership and clarify roles, responsibilities, financial arrangements and decision-making authority? Reunion name: does the proposed name, Templeton-Blackburn Alumni Reunion, require University approval, or does the committee have the authority to adopt it? Event date: has the August 2028 date for the OU vs. HBCU football game been confirmed, and would holding the reunion that weekend require additional approvals? Next steps: while these questions are resolved, which activities can the committee begin, specifically recruiting chairs, contacting potential partners, exploring hotel blocks and developing sponsorship packages, and who should be the point of contact for any required approvals. The email closed by saying the committee wants clear expectations early so it can move forward confidently and accurately communicate the alumni network's role and OUAA's involvement." },
  { date: "November 10, 2026", title: "Committee structure set",
    summary: "Dr. Lyman Montgomery and April Hart, Esq. serve as Co-Chairs of the T-BAR Planning Committee. Danita Cornute, Chair, Events, oversees all T-BAR events and reports to the national events committee.",
    body: "The committee's working structure was set. Dr. Lyman Montgomery and April Hart, Esq. serve as Co-Chairs of the T-BAR Planning Committee, leading planning and the committee's chairs. Danita Cornute, Chair, Events, oversees all T-BAR events and reports to the national events committee, the national body under which the committee sits." },
  { date: "November 2026", title: "Alumni Association explains the Level 2 Event Request",
    summary: "Jennifer Bowie replied that official planning with the Alumni Association begins once an alumni chapter submits a Level 2 Event Request. No Memorandum of Understanding is required, and the committee's proposal becomes that request.",
    body: "Jennifer Bowie answered Lyman's four questions. Authorization and partnership: the official planning partnership with the Ohio University Alumni Association begins once it receives a Level 2 Event Request from an alumni chapter or chapters. Alumni Association staff will review the request, ask questions and authorize moving forward. No Memorandum of Understanding is required, and the exploratory committee is creating the reunion proposal that will be submitted as that Level 2 request. Reunion name: she recommended that the reunion planning committee discuss and approve the name once the reunion is requested and the committee is formed. Event date: the August 2028 date for the OU vs. HBCU football game has not been confirmed. She advised leaving the specific date, beyond Fall 2028, to the reunion committee, since it may be several months before the university has a full picture of that fall's schedule, and said this should not hold up the Level 2 request. Next steps: once the request is submitted and reviewed, the Alumni Association will assign a point of contact, and staff will begin working with the alumni network on recruiting chairs, contacting partners, hotel blocks and sponsorship packages." },
  { date: "November 12, 2026", title: "Lessons from the 2025 Black Alumni Weekend",
    summary: "Lyman and Joshua Cosper met with Aaron Thomas, who shared what the 2025 Black Alumni Weekend learned about university vendor rules, on campus food and facility costs, hotel shortages and the value of off campus venues.",
    body: "Lyman walked Aaron Thomas and Joshua Cosper through the planning coalition: the T-BAR Committee, the national alumni network board, Trustee Bill Kent, the Ohio University Alumni Association and Classic For Columbus, along with the Level 2 Event Request and the possible tailgate party, whose space carries a $25,000 fee. Aaron shared lessons from the 2025 Black Alumni Weekend: university policy limits outside vendors, on campus food and facilities are costly, past reunions often ran at a loss, and hotel rooms were scarce and expensive. He recommended considering off campus venues and the RECA 501(c)(3) nonprofit for funding and flexibility. Next steps: Lyman submits the Level 2 request by mid December, keeps gathering survey feedback on pricing, and meets Bill Kent, Gregory Moore and Classic For Columbus on November 18. Aaron will speak with Brandy Baker and Micah McCary, share the 2025 blueprint, contact Athens County Tourism about promotion, hotel blocks and funding, and consider handing the reunion website domain and logo to the committee. The committee will identify approved university vendors and which alumni vendors need fast approval, weigh off campus sites such as a city park, the armory, the Southeast Historical Center and Mount Zion, decide the tailgate location and funding, review proposed ticket prices against survey results, and consider a September 9 weekend, an away game, for better hotel availability." },
  { date: "November 18, 2026", title: "Introductory meeting with Trustee Bill Kent and Classic For Columbus",
    summary: "T-BAR Committee Chairs Dr. Lyman Montgomery and Danita Cornute met with Trustee Bill Kent and the Classic For Columbus leadership team, led by John Pace and including Dr. Ann Wagner Hill, for an introductory meeting to connect. Details of the discussion remain confidential.",
    body: "Trustee Bill Kent convened an introductory meeting bringing together T-BAR Committee Chairs Dr. Lyman Montgomery and Danita Cornute with Classic For Columbus leader John Pace and his team, including Dr. Ann Wagner Hill, Paula Newman, Henry Gober and Jacob Fairbanks. The group met to introduce each other, establish a working relationship, and connect on future possibilities. All specific details and preliminary discussions remain confidential." },
  { date: "December 14, 2026", title: "Level 2 Event Request due to the Alumni Association",
    summary: "Target date for an alumni chapter to submit the T-BAR proposal to the Ohio University Alumni Association as a Level 2 Event Request, which starts official planning and the assignment of an Alumni Association point of contact.",
    body: "Target date for an alumni chapter to submit the T-BAR proposal to the Ohio University Alumni Association as a Level 2 Event Request. Alumni Association staff will review it, ask questions and authorize moving forward, then assign a point of contact to work with the alumni network." },
  { date: "January 4, 2027", title: "Committee meeting",
    summary: "The T-BAR planning committee meets Monday, January 4, 2027 at 7 PM Eastern on Zoom to name chairs and assign the work on the reunion proposal. The meeting moved from December 1 because many members were traveling for the holidays.",
    body: "The T-BAR planning committee meets Monday, January 4, 2027 at 7 PM Eastern on Zoom, inviting past chairs and new alumni volunteers to help lead the way. The meeting was first set for December 1, 2026 and moved because many committee members and alumni were traveling for the holidays. Action steps: assign owners for each section of the proposal, collect each chair's one page work plan by December 8, keep the date as Fall 2028 and the name as proposed for the reunion committee to approve later, and submit the finished proposal to the Ohio University Alumni Association as a Level 2 Event Request by December 14, 2026." },
  { date: "Potential partner", title: "Classic For Columbus collaboration",
    summary: "A proposed partnership with Classic For Columbus would bring an HBCU football team and marching band to play OHIO in Athens on August 26, 2028, and turn the picnic into an All Decades Tailgate Party.",
    body: "Proposed partnership with Classic For Columbus to bring an HBCU football team and marching band to play OHIO in Athens on Saturday, August 26, 2028, during a four day celebration August 23 to 26. The traditional picnic becomes an All Decades Tailgate Party with food trucks, vendors and merchandise. Still a proposal pending university approvals." },
  { date: "January to March 2027", title: "Foundation and agreements",
    summary: "A joint executive steering committee forms, with institutional alignment, strategic planning, feasibility and the program framework.",
    body: "A joint executive steering committee forms. Institutional alignment, strategic planning, feasibility and the program framework." },
  { date: "April to June 2027", title: "Event design and partnerships",
    summary: "Football and venue coordination, visiting HBCU and alumni participation, sponsors and event partners.",
    body: "Football and venue coordination, visiting HBCU and alumni participation, sponsors and event partners." },
  { date: "July to September 2027", title: "Contracts and sponsorship",
    summary: "Institutional commitments, program host agreements, and financial and marketing readiness, with a proposed staggered ticket launch: VIP Legacy March 2027, All Access July 2027, and General and Student September 2027.",
    body: "Institutional commitments, program host agreements, financial and marketing readiness. Proposed ticket launch in stages: VIP Legacy March 1, 2027, All Access July 1, 2027 and General and Student September 1, 2027." },
  { date: "October to December 2027", title: "Programming and launch",
    summary: "Detailed programming and alumni recruitment, then a public announcement and ticket sales in December 2027.",
    body: "Detailed programming, alumni recruitment, then a public announcement and ticket sales in December 2027." },
  { date: "January to March 2028", title: "Operational development",
    summary: "Event operations, vendor and hospitality contracts, and community and marketing expansion, with a March 2028 funding review.",
    body: "Event operations, vendor and hospitality contracts, community and marketing expansion. March 2028 funding review." },
  { date: "April to June 2028", title: "Production and promotion",
    summary: "Visiting delegation and production planning, ticketing, staffing and communications, with a June 2028 funding review and operational readiness.",
    body: "Visiting delegation and production planning, ticketing, staffing and communications. June 2028 funding review and operational readiness." },
  { date: "July to August 2028", title: "Final readiness",
    summary: "Final operational confirmation, then T-BAR August 25 to 27 and the OHIO vs. HBCU Football Classic on August 26, 2028.",
    body: "Final operational confirmation, then T-BAR August 25 to 27 and the OHIO vs. HBCU Football Classic on August 26, 2028." },
];

const STORY_IDEAS: [string, string][] = [
  ["Historical program", "Include President Robert Wilson, the Rev. William Williamson and the Bingham House in Templeton's story. Give Blackburn a dedicated feature on her life and career, from graduating with highest honors in 1916 to her work as an educator. A short exhibit timeline recognizes Rufus Putnam's role in founding the university, with University Archives asked to verify the statehood vote account before it appears in public materials."],
  ["Student production", "Invite Ohio University theater faculty and students to create a short original play for the reunion weekend, researched with University Archives: Templeton at the Bingham House in one scene, Blackburn in her classroom in another."],
  ["Presidential Save the Date video", "Ask the President to record a short video for early 2027, once dates are approved, inviting alumni back to Athens in 2028. A brief acknowledgment of what BAR meant to alumni and how its cancellation affected them can help rebuild trust."],
  ["Presidential Welcome Reception", "Using campus space the university has confirmed, work with the Alumni Association and the President's Office so the President welcomes alumni and families in person, with a student and a university archivist sharing the history."],
  ["Archives and families", "Locate photographs from the 1993 auditorium renaming, identify the people pictured and confirm what can be shared. Explore whether the Templeton and Blackburn families would like to take part, then invite other families who can tell part of the story."],
];


const { GOLD, DARK, CARD, GREEN } = EBN_THEME;

const WHO_HANDLES_WHAT: [string, string[]][] = [
  ["Ohio University", [
    "Holds all T-BAR money",
    "Collects registrations and sponsor payments",
    "Pays the bills",
    "Carries the required insurance",
    "No overhead fee",
  ]],
  ["Ohio University Alumni Association", [
    "Provides campus spaces and buildings in-kind, at no cost to T-BAR",
    "Supplies staff",
  ]],
  ["T-BAR Committee", [
    "Secures hotel rooms at reduced rates and room blocks, led by April Hart, Esq., Co-Chair, Planning Committee and Vendor Contracts",
    "Negotiating tailgate party spaces, estimated at about $25,000, extra to the $55,000 shared costs",
    "Signs and manages sponsors",
  ]],
  ["Food and merchandise vendors", [
    "Pay T-BAR to use space and sell, which lowers the reunion's costs",
  ]],
];

/**
 * One collapsible section: the whole header row opens and closes it, and the
 * chevron on the right shows which way it is. Printing opens every section.
 */
function Section({ id, ariaLabel, eyebrow, title, summary, open, onToggle, mt = "mt-8", className = "", bodyClass = "px-5 pb-5", children }: {
  id?: string;
  ariaLabel?: string;
  eyebrow?: string;
  title: string;
  summary?: ReactNode;
  open: boolean;
  onToggle: () => void;
  mt?: string;
  className?: string;
  bodyClass?: string;
  children: ReactNode;
}) {
  const P = useEbnPrintMode();
  const shown = open || P;
  return (
    <section id={id} aria-label={ariaLabel} className={`${mt} scroll-mt-24 overflow-hidden rounded-2xl border border-emerald-800 ${className}`} style={{ backgroundColor: CARD }}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={shown}
        className="ebn-no-print flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-emerald-900/30"
      >
        <span className="min-w-0">
          {eyebrow && <span className="block text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>{eyebrow}</span>}
          <span className={`block font-bold ${eyebrow ? "text-xl" : "text-lg"}`}>{title}</span>
          {summary && <span className="mt-1 block text-sm font-normal text-emerald-100">{summary}</span>}
        </span>
        <ChevronDown className={`h-5 w-5 shrink-0 transition-transform duration-200 ${shown ? "rotate-180" : ""}`} style={{ color: GOLD }} />
      </button>
      {shown && <div className={bodyClass}>{children}</div>}
    </section>
  );
}

/** A smaller open/close block inside a section, with the same chevron. */
function SubSection({ title, sub, count, open, onToggle, children }: {
  title: string;
  sub?: ReactNode;
  count?: number;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const P = useEbnPrintMode();
  const shown = open || P;
  return (
    <div className="mt-6">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={shown}
        className="ebn-no-print flex w-full items-center justify-between gap-3 text-left"
      >
        <span className="min-w-0">
          <span className="block text-sm font-bold uppercase tracking-widest" style={{ color: GOLD }}>
            {title}{count != null ? ` (${count})` : ""}
          </span>
          {sub && <span className="mt-1 block text-sm font-normal text-emerald-100">{sub}</span>}
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 transition-transform duration-200 ${shown ? "rotate-180" : ""}`} style={{ color: GOLD }} />
      </button>
      {shown && <div className="mt-3">{children}</div>}
    </div>
  );
}
function Chapter({ n, title, sub }: { n: number; title: string; sub: string }) {
  return (
    <div className="ebn-keep-with-next mt-12 flex items-center gap-3">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-extrabold" style={{ backgroundColor: GOLD, color: DARK }}>{n}</span>
      <div className="min-w-0 sm:shrink-0">
        <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>{title}</p>
        <p className="text-sm text-emerald-200">{sub}</p>
      </div>
      <span className="hidden h-px flex-1 bg-emerald-800 sm:block" aria-hidden="true" />
    </div>
  );
}

type JumpTarget = "tickets" | "scholarship" | "sponsors" | "hotels" | "faq" | "story" | "plan" | "calculator" | "committee" | "help-tbar" | "survey-results" | "vendors";

const GLANCE: { big: string; label: string; sub: string; to: JumpTarget }[] = [
  { big: GOALS.guests.toLocaleString("en-US"), label: "Registered guests", sub: "Our reunion goal", to: "tickets" },
  { big: "June 30, 2028", label: "Register by", sub: "Prices increase July 1", to: "tickets" },
  { big: usd0(GOALS.scholarship), label: "Scholarship goal", sub: `Plus ${usd0(GOALS.nextReserve)} for the next T-BAR`, to: "scholarship" },
  { big: `From ${usd0(SPONSOR_TIERS[0].price)}`, label: "Sponsorships", sub: "Four levels", to: "sponsors" },
];

// Streamlined jump pills: each opens its paired sections and scrolls to the first.
const JUMPS: [string, JumpTarget, JumpTarget[]][] = [
  ["Survey Results", "survey-results", []],
  ["Tickets & Hotels", "tickets", ["hotels", "faq"]],
  ["Sponsors & Vendors", "sponsors", ["vendors", "scholarship"]],
  ["Our Story & Plan", "story", ["plan"]],
  ["Committee & Get Involved", "committee", []],
];
const HASH_TARGETS: JumpTarget[] = ["tickets", "scholarship", "sponsors", "hotels", "faq", "story", "plan", "calculator", "committee", "help-tbar", "survey-results", "vendors"];


export default function EBNTbar() {
  const [updates, setUpdates] = useState<any[]>([]);
  const [albums, setAlbums] = useState<any[]>([]);
  const [closedSteps, setClosedSteps] = useState<Record<string, boolean>>({});
  const [timelineOpen, setTimelineOpen] = useState(false);
  const [tlPhase, setTlPhase] = useState<TimelinePhase>("active");
  const [tlYear, setTlYear] = useState<number | null>(null);
  const [tlQuery, setTlQuery] = useState("");
  const [openDuties, setOpenDuties] = useState<Record<string, boolean>>({});
  const [committeeOpen, setCommitteeOpen] = useState(false);
  const [openPositionsOpen, setOpenPositionsOpen] = useState(false);
  const [allDutiesOpen, setAllDutiesOpen] = useState(false);
  const [calcOpen, setCalcOpen] = useState(false);
  const [scholarOpen, setScholarOpen] = useState(false);
  const [sponsorsOpen, setSponsorsOpen] = useState(false);
  const [hotelsOpen, setHotelsOpen] = useState(false);
  const [vendorsOpen, setVendorsOpen] = useState(false);
  const [vendorListOpen, setVendorListOpen] = useState(false);
  const [level2Open, setLevel2Open] = useState(false);
  const [faqOpen, setFaqOpen] = useState(false);
  const [surveyOpen, setSurveyOpen] = useState(false);
  const survey = useTbarSurveySummary();
  const [budgetOpen, setBudgetOpen] = useState(false);
  const [pastOpen, setPastOpen] = useState(false);
  // Budget detail is committee only (Hub editors and above).
  const { rank } = useEbnMember();
  const isCommittee = rank >= 3;
  // Approvers (rank 4+) mark chair seats filled or reopen them; the sign-up form reads the same list.
  const isApprover = rank >= 4;
  const { filled: filledChairs, reload: reloadFilled } = useTbarFilledChairs();
  const openNow = OPEN_POSITIONS.filter((p) => !filledChairs.includes(committeeOfRole(p.role)));
  const filledNow = OPEN_POSITIONS.filter((p) => filledChairs.includes(committeeOfRole(p.role)));
  const [seatBusy, setSeatBusy] = useState<string | null>(null);
  const setSeatFilled = async (role: string, fill: boolean) => {
    const committee = committeeOfRole(role);
    if (fill && !window.confirm(`Mark the ${role} seat as filled? Chair will stop showing on the sign-up form.`)) return;
    setSeatBusy(role);
    const { error } = fill
      ? await supabase.from("ebn_tbar_filled_chairs").insert({ committee })
      : await supabase.from("ebn_tbar_filled_chairs").delete().eq("committee", committee);
    setSeatBusy(null);
    if (error) return toast.error("That did not save. Please try again.");
    await reloadFilled();
    toast.success(fill ? `${role} marked filled` : `${role} reopened`);
  };
  const [serveOpen, setServeOpen] = useState(false);
  const [photosOpen, setPhotosOpen] = useState(false);
  const [proposalOpen, setProposalOpen] = useState(false);
  const [updatesOpen, setUpdatesOpen] = useState(false);
  const [whoOpen, setWhoOpen] = useState(false);
  const [ticketsOpen, setTicketsOpen] = useState(false);
  const [albumsOpen, setAlbumsOpen] = useState(false);
  const [namesakesOpen, setNamesakesOpen] = useState(false);
  const [membersOpen, setMembersOpen] = useState(true);
  const [pendingOpen, setPendingOpen] = useState(true);
  // Printing opens every section so the paper copy is complete.
  const P = useEbnPrintMode();
  // Hand-kept roster plus sign-ups a Hub approver has approved.
  const [committee, setCommittee] = useState<CommitteeMember[]>(COMMITTEE);
  const loadApproved = () => {
    supabase.rpc("ebn_tbar_approved_members").then(({ data }) => {
      if (data) setCommittee(mergeApprovedSignups(COMMITTEE, data as { name: string; committee: string | null; role: string | null }[]));
    });
  };
  useEffect(loadApproved, []);
  // Headshots members uploaded and an approver OKed fill in cards that have no photo yet.
  const [headshots, setHeadshots] = useState<Map<string, string>>(new Map());
  useEffect(() => {
    supabase.functions.invoke("ebn-headshots", { body: { action: "public" } }).then(({ data }) => {
      if (data?.ok) setHeadshots(new Map((data.photos as { name: string; url: string }[]).map((p) => [nameKey(p.name), p.url])));
    });
  }, []);
  const committeeShown = useMemo(
    () => (headshots.size ? committee.map((m) => (m.photo ? m : { ...m, photo: headshots.get(nameKey(m.name)) })) : committee),
    [committee, headshots],
  );
  const ALL_POSITIONS = useMemo(() => buildPositions(committeeShown), [committeeShown]);
  const [history, setHistory] = useState<HistoryInfo | null>(null);
  useEffect(() => {
    // Returns data only after a committee editor records a source, years and accounting basis.
    supabase.rpc("ebn_tbar_public_history").then(({ data }) => {
      const d = data as any;
      if (d && d.source) setHistory({ source: d.source, years: d.years, basis: d.basis, average_loss: Number(d.average_loss), verified: true });
    });
  }, []);
  const toggleStep = (title: string) => setClosedSteps((prev) => ({ ...prev, [title]: !prev[title] }));
  const tlLatest = useMemo(() => latestTimelineIndex(TIMELINE, new Date()), []);
  const stepId = (step: TimelineStep, i: number) => step.id ?? `timeline-${i}`;
  const tlSearching = tlQuery.trim() !== "";
  const tlYears = useMemo(
    () => [...new Set(TIMELINE.filter((s) => timelinePhase(s.date) === tlPhase).map((s) => timelineYear(s.date)).filter((y): y is number => y !== null))],
    [tlPhase],
  );
  const tlShown = TIMELINE.map((step, i) => ({ step, i })).filter(({ step }) =>
    P || (tlSearching ? timelineMatches(step, tlQuery) : timelinePhase(step.date) === tlPhase && (tlYear === null || timelineYear(step.date) === tlYear)),
  );
  const showTimelineStep = (i: number) => {
    const step = TIMELINE[i];
    if (!step) return;
    setTlQuery(""); setTlYear(null); setTlPhase(timelinePhase(step.date)); setTimelineOpen(true);
    setClosedSteps((prev) => ({ ...prev, [step.title]: false }));
    setTimeout(() => document.getElementById(stepId(step, i))?.scrollIntoView({ behavior: "smooth", block: "start" }), 300);
  };
  useEffect(() => {
    supabase.from("ebn_tbar_updates").select("*").eq("published", true).order("posted_at", { ascending: false }).then(({ data }) => setUpdates(data ?? []));
    // Reunion albums: past Black Alumni Reunion (BAR) photos now, T-BAR after August 2028.
    supabase.from("ebn_albums").select("id,title").eq("published", true).then(({ data }) =>
      setAlbums((data ?? []).filter((a) => /\b(T-)?BAR\b|Black Alumni Reunion|Templeton-Blackburn/.test(a.title ?? ""))));
  }, []);
  const jump = (to: JumpTarget, also: JumpTarget[] = []) => {
    const openers: Partial<Record<JumpTarget, (v: boolean) => void>> = {
      story: setTimelineOpen, plan: setProposalOpen, tickets: setTicketsOpen, scholarship: setScholarOpen, sponsors: setSponsorsOpen,
      hotels: setHotelsOpen, faq: setFaqOpen, calculator: setBudgetOpen, committee: setCommitteeOpen, "survey-results": setSurveyOpen, vendors: setVendorsOpen,
    };
    [to, ...also].forEach((t) => openers[t]?.(true));
    setTimeout(() => document.getElementById(to)?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
  };
  useEffect(() => {
    const go = () => {
      const h = window.location.hash.slice(1);
      if (h === "president-letter") { showTimelineStep(TIMELINE.findIndex((s) => s.id === h)); return; }
      if (h === "dec1-replies") { setServeOpen(true); setTimeout(() => document.getElementById(h)?.scrollIntoView({ behavior: "smooth", block: "start" }), 800); return; }
      if (HASH_TARGETS.includes(h as JumpTarget)) jump(h as JumpTarget);
    };
    go();
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, []);

  return (
    <EBNShell title="T-BAR 2028">
      <EBNSeo page="tbar" />
      <section className="relative overflow-hidden rounded-2xl text-center" style={{ backgroundColor: GREEN }}>
        <img
          src={reunion1970s.url}
          alt="Alumni from the Classes of the 1970s cheering together at the Black Alumni Reunion"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(180deg, rgba(4,26,21,0.78) 0%, rgba(4,26,21,0.88) 100%), linear-gradient(90deg, rgba(3,20,16,0.55) 0%, rgba(3,20,16,0.15) 50%, rgba(3,20,16,0.55) 100%)" }}
        />
        <div className="relative z-10 grid items-center gap-6 px-6 py-10 md:grid-cols-2 md:py-14 md:text-left">
          <video src={guideVideo.url} poster={guidePoster.url} controls playsInline preload="metadata" className="ebn-no-print aspect-video w-full rounded-xl bg-black shadow-2xl" aria-label="20-second welcome to T-BAR 2028 and how to use this page" />
          <div>
          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD, textShadow: "0 1px 8px rgba(0,0,0,0.8)" }}>T-BAR 2028 · Templeton-Blackburn Alumni Reunion</p>
          <h1 className="mx-auto mt-2 max-w-3xl text-3xl font-extrabold md:mx-0 md:text-4xl" style={{ textShadow: "0 2px 14px rgba(0,0,0,0.85)" }}>Celebrate the Legacy. Reconnect Across Generations.</h1>
          <p className="mx-auto mt-4 max-w-2xl text-emerald-50 md:mx-0" style={{ textShadow: "0 1px 8px rgba(0,0,0,0.8)" }}>Celebrating the legacy of John Newton Templeton and Martha Jane Hunley Blackburn, reconnecting alumni and students, and supporting future scholars at Ohio University in Athens.</p>
          <p className="mt-3 text-sm font-semibold" style={{ color: GOLD, textShadow: "0 1px 8px rgba(0,0,0,0.8)" }}>Proposed for Fall 2028. Dates and venues will be announced once approved.</p>
          <button type="button" onClick={() => jump("tickets")} className="ebn-no-print mt-6 rounded-full px-6 py-2.5 font-extrabold" style={{ backgroundColor: GOLD, color: DARK }}>Choose your experience</button>
          </div>
        </div>
      </section>

      <TbarApprovalBanner onChange={loadApproved} />


      <section aria-label="T-BAR at a glance" className="mt-6">
        <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>At a glance</p>
        <div className="mt-2 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {GLANCE.map((t) => (
            <button key={t.label} type="button" onClick={() => jump(t.to)}
              className="rounded-xl border border-emerald-800 p-4 text-left transition-colors hover:border-emerald-500 hover:bg-emerald-900/40"
              style={{ backgroundColor: CARD }}>
              <span className="block text-2xl font-extrabold tabular-nums md:text-3xl" style={{ color: GOLD }}>{t.big}</span>
              <span className="mt-1 block text-sm font-bold">{t.label}</span>
              <span className="block text-xs text-emerald-300">{t.sub}</span>
            </button>
          ))}
        </div>
        <nav aria-label="Jump to a part of this page" className="mt-4 flex flex-wrap gap-2">
          {JUMPS.map(([label, to, also]) => (
            <button key={to} type="button" onClick={() => jump(to, also)}
              className="rounded-full border border-emerald-600 px-4 py-1.5 text-sm font-semibold transition-colors hover:bg-emerald-900/40"
              style={to === "committee" ? { backgroundColor: GOLD, color: DARK, borderColor: GOLD } : undefined}>
              {label}
            </button>
          ))}
        </nav>
      </section>

      <Chapter n={1} title="What alumni are telling us" sub="Survey results, and how to add your voice" />

      <Link to="/ebn/tbar/survey" className="ebn-no-print mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 p-4 transition-colors hover:bg-emerald-900/40" style={{ borderColor: GOLD, backgroundColor: CARD }}>
        <span>
          <span className="block text-lg font-extrabold">Take the T-BAR 2028 survey</span>
          <span className="block text-sm text-emerald-200">11 quick questions on tickets, lodging and the weekend. About 2 minutes.</span>
        </span>
        <span className="rounded-full px-5 py-2 font-extrabold" style={{ backgroundColor: GOLD, color: DARK }}>Start the survey →</span>
      </Link>

      <Section id="survey-results" eyebrow="What alumni are telling us" title="Survey results"
        summary={survey.summary ? `${survey.summary.total.toLocaleString("en-US")} responses so far to the T-BAR 2028 survey. Names, emails and phone numbers stay private.` : "Live totals from the T-BAR 2028 survey."}
        open={surveyOpen} onToggle={() => setSurveyOpen((v) => !v)}>
        <TbarSurveyDashboard {...survey} committee={isCommittee} />
      </Section>

      <Chapter n={2} title="Your T-BAR experience" sub="Tickets, scholarship mission, sponsorships and hotels" />

      <Section id="tickets" mt="mt-6" eyebrow="Tickets" title="Choose your experience"
        summary={<>VIP Legacy {usd0(TICKETS.vip.early)} · All Access {usd0(TICKETS.allAccess.early)} · General {usd0(TICKETS.general.early)} · Student {usd0(TICKETS.student.early)}. These are proposed price structures. <b style={{ color: GOLD }}>{DEADLINE_MESSAGE}</b></>}
        open={ticketsOpen} onToggle={() => setTicketsOpen((v) => !v)}>
        <TbarExperiences />
      </Section>

      <Section id="scholarship" eyebrow="Scholarship mission" title="Supporting future scholars"
        summary={`${usd0(GOALS.scholarship)} in scholarship support and ${usd0(GOALS.nextReserve)} to help launch the next T-BAR.`}
        open={scholarOpen} onToggle={() => setScholarOpen((v) => !v)}>
        <TbarScholarshipGoal />
      </Section>

      <Section id="sponsors" eyebrow="Sponsorship opportunities" title="Become a Sponsor"
        summary={`${SPONSOR_TIERS.map((t) => `${t.name} ${usd0(t.price)}`).join(" · ")}. These are proposed price structures.`}
        open={sponsorsOpen} onToggle={() => setSponsorsOpen((v) => !v)}>
        <TbarSponsorship />
      </Section>

      <Section id="vendors" eyebrow="Vendors" title="Become a Vendor"
        summary="T-BAR plans a vendor fair. The Ohio University Alumni Association invites and approves vendors. Share your interest now."
        open={vendorsOpen} onToggle={() => setVendorsOpen((v) => !v)}>
        <TbarVendors />
      </Section>

      <Section id="hotels" eyebrow="Hotel information" title="Hotel priority access"
        summary="VIP Legacy first, then All Access, then General and Student. Hotels to be announced."
        open={hotelsOpen} onToggle={() => setHotelsOpen((v) => !v)}>
        <TbarHotelPriority />
      </Section>

      <Section id="faq" eyebrow="FAQs and terms" title="Questions about T-BAR 2028"
        open={faqOpen} onToggle={() => setFaqOpen((v) => !v)}>
        <TbarFaq />
      </Section>

      <Chapter n={3} title="The story" sub="How we got here, and the reunion we are bringing back" />

      <Section id="history" mt="mt-6" title="Templeton and Blackburn: read their history" summary="Who John Newton Templeton and Martha Jane Hunley Blackburn were, with links to their full stories." open={namesakesOpen} onToggle={() => setNamesakesOpen((v) => !v)}>
        <TempletonBlackburnHistory />
      </Section>

      <Section id="story" title="How we got to T-BAR" summary="From a paused reunion to an alumni led celebration. Pick a phase or year, or search, to find a date fast." open={timelineOpen} onToggle={() => setTimelineOpen((v) => !v)}>
        {!P && (
          <div className="mb-5 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {TIMELINE_PHASES.map((ph) => {
                const count = TIMELINE.filter((s) => timelinePhase(s.date) === ph.key).length;
                const on = !tlSearching && tlPhase === ph.key;
                return (
                  <button key={ph.key} type="button" aria-pressed={on} onClick={() => { setTlQuery(""); setTlYear(null); setTlPhase(ph.key); }}
                    className={`rounded-full border px-4 py-2 text-sm font-bold transition-colors ${on ? "" : "border-emerald-700 text-emerald-100 hover:bg-emerald-900/50"}`}
                    style={on ? { backgroundColor: GOLD, borderColor: GOLD, color: DARK } : undefined}>
                    {ph.label} <span className="font-semibold opacity-80">({ph.range}, {count})</span>
                  </button>
                );
              })}
              {tlLatest >= 0 && (
                <button type="button" onClick={() => showTimelineStep(tlLatest)}
                  className="rounded-full border px-4 py-2 text-sm font-bold transition-colors hover:bg-emerald-900/50" style={{ borderColor: GOLD, color: GOLD }}>
                  Jump to latest ({TIMELINE[tlLatest].date})
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {!tlSearching && tlYears.length > 1 && (
                <>
                  <span className="text-xs font-bold uppercase tracking-widest text-emerald-300">Year</span>
                  {[null, ...tlYears].map((y) => {
                    const on = tlYear === y;
                    return (
                      <button key={y ?? "all"} type="button" aria-pressed={on} onClick={() => setTlYear(y)}
                        className={`rounded-full border px-3 py-1 text-xs font-bold ${on ? "" : "border-emerald-700 text-emerald-100 hover:bg-emerald-900/50"}`}
                        style={on ? { backgroundColor: GOLD, borderColor: GOLD, color: DARK } : undefined}>
                        {y ?? "All"}
                      </button>
                    );
                  })}
                </>
              )}
              <input type="search" value={tlQuery} onChange={(e) => setTlQuery(e.target.value)} aria-label="Search the timeline"
                placeholder="Search the timeline, for example President, Level 2 or Kent"
                className="min-w-[14rem] flex-1 rounded-lg border border-emerald-700 bg-emerald-950/60 px-3 py-2 text-sm text-emerald-50 placeholder:text-emerald-300/60 focus:outline-none focus:ring-2 focus:ring-amber-400" />
            </div>
            {tlSearching && (
              <p className="text-sm text-emerald-200">
                {tlShown.length} {tlShown.length === 1 ? "match" : "matches"} across all phases.{" "}
                <button type="button" onClick={() => setTlQuery("")} className="font-bold underline" style={{ color: GOLD }}>Clear search</button>
              </p>
            )}
          </div>
        )}
        {tlShown.length === 0 && <p className="text-sm text-emerald-200">No timeline entries match that search.</p>}
        <ol className="space-y-2 border-l-2 pl-6" style={{ borderColor: GOLD }}>
          {tlShown.map(({ step, i }) => {
            const isOpen = P || !closedSteps[step.title];
            const hasDetail = step.body.trim() !== step.summary.trim();
            return (
              <li key={step.title} id={stepId(step, i)} className="relative scroll-mt-24">
                <span className="absolute -left-[33px] top-3 h-4 w-4 rounded-full border-2" style={{ backgroundColor: DARK, borderColor: GOLD }} />
                {hasDetail ? (
                  <button
                    type="button"
                    onClick={() => toggleStep(step.title)}
                    aria-expanded={isOpen}
                    className="flex w-full items-start justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-emerald-900/40"
                  >
                    <span>
                      <span className="block text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>{step.date}{i === tlLatest && <span className="ml-2 rounded-full px-2 py-0.5 text-[10px]" style={{ backgroundColor: GOLD, color: DARK }}>Latest</span>}</span>
                      <span className="mt-0.5 block font-bold">{step.title}</span>
                    </span>
                    <ChevronDown className={`mt-1 h-5 w-5 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} style={{ color: GOLD }} />
                  </button>
                ) : (
                  <div className="px-3 py-2">
                    <span className="block text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>{step.date}</span>
                    <span className="mt-0.5 block font-bold">{step.title}</span>
                  </div>
                )}
                <p className="px-3 pb-2 text-sm text-emerald-100">{step.summary}</p>
                {hasDetail && isOpen && (
                  <p className="mx-3 mb-3 rounded-lg border-l-2 bg-emerald-900/30 px-3 py-2 text-sm text-emerald-200" style={{ borderColor: GOLD }}>{step.body}</p>
                )}
                {isOpen && step.commentary && (
                  <p className="mx-3 mb-3 rounded-lg border-l-2 bg-amber-950/40 px-3 py-2 text-sm font-semibold text-amber-100" style={{ borderColor: GOLD }}>{step.commentary}</p>
                )}
                {isOpen && step.letter && (
                  <details className="mx-3 mb-3 rounded-lg border border-emerald-800 px-3 py-2 text-sm" open={P}>
                    <summary className="cursor-pointer font-bold" style={{ color: GOLD }}>Read President Gonzalez's full letter</summary>
                    <div className="mt-2 space-y-2 whitespace-pre-line text-emerald-100">{step.letter.map((l, i) => <p key={i}>{l}</p>)}</div>
                  </details>
                )}
              </li>
            );
          })}
        </ol>
      </Section>

      <Section title="Memories from the Black Alumni Reunion" summary="The reunion we are reimagining as T-BAR." open={photosOpen} onToggle={() => setPhotosOpen((v) => !v)}>
        <div className="grid grid-flow-dense grid-cols-2 gap-3 md:grid-cols-3">
          {BAR_PHOTOS.map((p, i) => (
            <a key={p.url} href={p.url} target="_blank" rel="noreferrer" className={`group overflow-hidden rounded-xl ${i === 0 ? "col-span-2 row-span-2" : ""}`}>
              <img src={p.url} alt="Black Alumni Reunion at Ohio University" loading="lazy" className="h-full min-h-40 w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            </a>
          ))}
        </div>
      </Section>

      {albums.length > 0 && (
        <Section title="Black Alumni Reunion (BAR) photos" summary="Memories from past reunions" open={albumsOpen} onToggle={() => setAlbumsOpen((v) => !v)}>
          <div className="flex flex-wrap gap-2">
            {albums.map((a) => <Link key={a.id} to={`/ebn/photos/${a.id}`} className="rounded-full border border-emerald-500 px-3 py-1 text-sm">{a.title}</Link>)}
          </div>
        </Section>
      )}

      <Chapter n={4} title="The plan" sub="What T-BAR 2028 looks like, who does what, and where we stand" />

      <Section id="plan" mt="mt-6" eyebrow="Revised proposal, October 28, 2026" title="Proposed August 25 to 27, 2028" open={proposalOpen} onToggle={() => setProposalOpen((v) => !v)}>
        <p className="mt-2 text-emerald-100">T-BAR honors John Newton Templeton and Martha Jane Hunley Blackburn, celebrates the 200th year of Templeton's graduation, reconnects alumni and students, strengthens alumni chapters and supports Urban Scholars.</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {[
            ["New August dates", "The core reunion moves to August 25 to 27, 2028, alongside the Classic For Columbus celebration."],
            ["All Decades Tailgate Party", "The picnic becomes a tailgate with food trucks, vendor tents, decade gathering areas, music and student hosts."],
            ["Registration", "Three proposed experiences: VIP Legacy $628 (50 passes, one price), All Access $228 through June 30, 2028 and $298 from July 1 (300 passes), and Build Your Own Weekend with General $48 / $68 and Student $28 / $38. Register by June 30, 2028. Prices increase July 1."],
            ["Sponsors", "Corporate $2,028 with two All Access passes. Gold $5,828 with four. Platinum $10,280 with six. Diamond $20,280 with ten and a dedicated Gala table. Benefits are proposed until approved."],
            ["Career and culture", "Mentorship connections, student event roles, cultural programming and business networking."],
            ["Key dates", "Save the Date January 2027. Proposed sales open: VIP Legacy March 1, 2027; All Access July 1, 2027; General and Student September 1, 2027. Register by June 30, 2028. Reunion proposed for Fall 2028."],
            ["Goals", "1,000 registered guests, with at least 80% of individually purchased registrations paid by June 30, 2028. Provide $20,000 in scholarship support, including $100 from each VIP pass, and reserve $10,000 to help launch the next T-BAR."],
          ].map(([t, d]) => (
            <div key={t} className="rounded-xl border border-emerald-700 p-4">
              <h3 className="font-bold" style={{ color: GOLD }}>{t}</h3>
              <p className="mt-1 text-sm text-emerald-100">{d}</p>
            </div>
          ))}
        </div>
        <h3 className="mt-6 text-lg font-bold">Telling the story</h3>
        <p className="mt-1 text-sm text-emerald-100">Ideas added November 2026 after Trustee Bill Kent's advice to "Tell the Story," keeping Templeton and Blackburn at the center. Proposed for the planning committee.</p>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {STORY_IDEAS.map(([t, d]) => (
            <div key={t} className="rounded-xl border border-emerald-700 p-4">
              <h4 className="font-bold" style={{ color: GOLD }}>{t}</h4>
              <p className="mt-1 text-sm text-emerald-100">{d}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-emerald-300">Dates, venues, partners, vendor terms and prices are proposed and still need alumni network approval. Lodging, travel and football tickets are separate.</p>
        <a href={revisedProposal.url} download className="mt-4 inline-block rounded-md px-4 py-2 font-bold" style={{ backgroundColor: GOLD, color: DARK }}>Download the full revised proposal</a>
      </Section>


      <Section eyebrow="Who handles what" title="How the money and the work are shared" open={whoOpen} onToggle={() => setWhoOpen((v) => !v)}>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {WHO_HANDLES_WHAT.map(([who, items]) => (
            <div key={who} className="rounded-xl border border-emerald-700 p-4">
              <h3 className="font-bold" style={{ color: GOLD }}>{who}</h3>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-emerald-100">
                {items.map((t) => <li key={t}>{t}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Progress updates" open={updatesOpen} onToggle={() => setUpdatesOpen((v) => !v)}>
        {updates.length === 0 && <p className="text-emerald-300">Updates coming soon.</p>}
        <div className="space-y-3">
          {updates.map((u) => (
            <article key={u.id} className="rounded-xl border border-emerald-800 p-4" style={{ backgroundColor: CARD }}>
              <p className="text-xs font-bold" style={{ color: GOLD }}>{new Date(u.posted_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
              <h3 className="font-bold">{u.title}</h3>
              {u.body && <p className="mt-1 whitespace-pre-line text-sm text-emerald-100">{u.body}</p>}
            </article>
          ))}
        </div>
      </Section>

      <Chapter n={5} title="The people" sub="Meet the committee and find your way to help" />

      <Section id="committee" mt="mt-6" title="T-BAR Committee" summary="The people planning the reunion, and those who have been invited to join." open={committeeOpen} onToggle={() => setCommitteeOpen((v) => !v)}>
        <TbarCommitteeTally onCommittee={committee.filter((m) => m.status !== "pending").length} pending={committee.filter((m) => m.status === "pending").length} />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 items-start">
          {committeeShown.filter((m) => m.status === "officer").map((m) => (
            <div key={m.name} className="rounded-xl border border-emerald-700 p-4" style={{ backgroundColor: CARD }}>
              {/* Fixed header height (fits a 2-line title and 2-line name) keeps closed cards the same size. */}
              <div className="flex min-h-[7rem] items-center gap-3">
                {m.photo ? (
                  <img src={m.photo} alt={m.name} loading="lazy" className="h-10 w-10 shrink-0 rounded-full object-cover object-top ring-2" style={{ ["--tw-ring-color" as string]: GOLD }} />
                ) : (
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-extrabold" style={{ backgroundColor: GOLD, color: DARK }}>
                  {initialsOf(m.name)}
                </span>
                )}
                <span className="min-w-0">
                  <span className="block text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>{m.role}</span>
                  <span className="block font-bold">{m.name}</span>
                </span>
              </div>
              {dutiesOf(m.role) && (
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => setOpenDuties((s) => ({ ...s, [m.name]: !s[m.name] }))}
                    aria-expanded={!!openDuties[m.name]}
                    className="ebn-no-print flex items-center gap-1 text-xs font-bold uppercase tracking-widest hover:underline"
                    style={{ color: GOLD }}
                  >
                    {openDuties[m.name] ? "See less" : "See more"}
                    <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${openDuties[m.name] ? "rotate-180" : ""}`} />
                  </button>
                  {(openDuties[m.name] || P) && (
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-emerald-100">
                      {dutiesOf(m.role)!.map((d) => <li key={d}>{d}</li>)}
                    </ul>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        <SubSection title="Open positions" count={openNow.length} sub="These roles need a leader. Interested? Tell us which one on the committee sign-up." open={openPositionsOpen} onToggle={() => setOpenPositionsOpen((v) => !v)}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 items-start">
          {openNow.map((p) => (
            <div key={p.role} className="rounded-xl border border-dashed border-emerald-600 p-4" style={{ backgroundColor: CARD }}>
              <div className="flex min-h-[5.5rem] items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-dashed text-[10px] font-extrabold uppercase tracking-wider" style={{ borderColor: GOLD, color: GOLD }}>
                  Open
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>{p.role}</span>
                  <span className="block font-bold text-emerald-100">{p.role.startsWith("Lead, ") ? "Seeking a lead" : "Seeking a chair"}</span>
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setOpenDuties((s) => ({ ...s, [p.role]: !s[p.role] }))}
                  aria-expanded={!!openDuties[p.role]}
                  className="ebn-no-print flex items-center gap-1 text-xs font-bold uppercase tracking-widest hover:underline"
                  style={{ color: GOLD }}
                >
                  {openDuties[p.role] ? "See less" : "See more"}
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${openDuties[p.role] ? "rotate-180" : ""}`} />
                </button>
                <Link to={`/ebn/tbar-committee?committee=${encodeURIComponent(committeeOfRole(p.role))}&role=chair`} className="text-xs font-bold uppercase tracking-widest text-emerald-100 hover:underline">
                  I'm interested
                </Link>
              </div>
              {(openDuties[p.role] || P) && (
                <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-emerald-100">
                  {p.duties.map((d) => <li key={d}>{d}</li>)}
                </ul>
              )}
              {isApprover && (
                <button
                  type="button"
                  disabled={seatBusy === p.role}
                  onClick={() => setSeatFilled(p.role, true)}
                  className="ebn-no-print mt-3 w-full rounded-md py-1.5 text-xs font-extrabold uppercase tracking-widest disabled:opacity-60"
                  style={{ backgroundColor: GOLD, color: DARK }}
                >
                  {seatBusy === p.role ? "Saving..." : p.role.startsWith("Lead, ") ? "Mark lead filled" : "Mark chair filled"}
                </button>
              )}
            </div>
          ))}
          {openNow.length === 0 && <p className="text-sm text-emerald-100">Every chair seat is filled.</p>}
        </div>
        {isApprover && filledNow.length > 0 && (
          <div className="ebn-no-print mt-3 rounded-xl border border-emerald-700 p-3">
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>Approvers only: seats marked filled</p>
            <ul className="mt-2 space-y-2">
              {filledNow.map((p) => (
                <li key={p.role} className="flex items-center justify-between gap-3 text-sm text-emerald-100">
                  <span>{p.role}</span>
                  <button
                    type="button"
                    disabled={seatBusy === p.role}
                    onClick={() => setSeatFilled(p.role, false)}
                    className="rounded-md border border-emerald-600 px-3 py-1 text-xs font-bold uppercase tracking-widest hover:bg-emerald-900/40 disabled:opacity-60"
                    style={{ color: GOLD }}
                  >
                    {seatBusy === p.role ? "Saving..." : "Reopen"}
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-emerald-300">To show the new chair's name and photo on their card, tell Lyman who it is.</p>
          </div>
        )}
        </SubSection>

        <SubSection title="All position descriptions" count={ALL_POSITIONS.length} sub="Every committee position and its full duties in one list." open={allDutiesOpen} onToggle={() => setAllDutiesOpen((v) => !v)}>
          <ol className="overflow-hidden rounded-2xl border border-emerald-700" style={{ backgroundColor: CARD }}>
            {ALL_POSITIONS.map((p, i) => {
              const seatFilled = p.holders.length === 0 && filledChairs.includes(committeeOfRole(p.role));
              const open = p.holders.length === 0 && !seatFilled;
              return (
                <li key={p.role} className={`grid gap-4 border-t border-emerald-800 p-5 first:border-t-0 md:grid-cols-[17rem_1fr] ${open ? "bg-emerald-950/30" : ""}`}>
                  <div className="flex gap-4">
                    <span className="text-3xl font-extrabold leading-none tabular-nums" style={{ color: GOLD }}>{String(i + 1).padStart(2, "0")}</span>
                    <div className="min-w-0">
                      <h4 className="font-bold leading-snug">{p.role}</h4>
                      {seatFilled ? (
                        <p className="mt-2 text-xs font-bold uppercase tracking-widest text-emerald-100">Seat filled, name coming soon</p>
                      ) : open ? (
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-dashed px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest" style={{ borderColor: GOLD, color: GOLD }}>
                            {p.role.startsWith("Lead, ") ? "Seeking a lead" : "Seeking a chair"}
                          </span>
                          <Link to={`/ebn/tbar-committee?committee=${encodeURIComponent(committeeOfRole(p.role))}&role=chair`} className="text-xs font-bold uppercase tracking-widest text-emerald-100 hover:underline">
                            I'm interested
                          </Link>
                        </div>
                      ) : (
                        <div className="mt-2 space-y-1.5">
                          {p.holders.map((m) => (
                            <div key={m.name} className="flex items-center gap-2">
                              {m.photo ? (
                                <img src={m.photo} alt={m.name} loading="lazy" className="h-7 w-7 shrink-0 rounded-full object-cover object-top ring-1" style={{ ["--tw-ring-color" as string]: GOLD }} />
                              ) : (
                                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10px] font-extrabold" style={{ backgroundColor: GOLD, color: DARK }}>{initialsOf(m.name)}</span>
                              )}
                              <span className="text-sm text-emerald-100">{m.name}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <ul className="space-y-2 border-emerald-800 text-sm text-emerald-100 md:border-l md:pl-5">
                    {p.duties.map((d) => (
                      <li key={d} className="flex gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: GOLD }} />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ol>
        </SubSection>

        <SubSection title="Members" count={committee.filter((m) => m.status === "member").length} open={membersOpen} onToggle={() => setMembersOpen((v) => !v)}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {committeeShown.filter((m) => m.status === "member").map((m) => (
            <div key={m.name} className="rounded-xl border border-emerald-800 p-4" style={{ backgroundColor: CARD }}>
              <div className="flex items-center gap-3">
                {m.photo ? (
                  <img src={m.photo} alt={m.name} loading="lazy" className="h-10 w-10 shrink-0 rounded-full object-cover object-top ring-2" style={{ ["--tw-ring-color" as string]: GOLD }} />
                ) : (
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border text-sm font-bold" style={{ borderColor: GOLD, color: GOLD }}>
                  {initialsOf(m.name)}
                </span>
                )}
                <span className="min-w-0">
                  <span className="block font-bold">{m.name}</span>
                  {m.committee && <span className="block text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>{m.committee}</span>}
                </span>
              </div>
            </div>
          ))}
        </div>
        </SubSection>

        <SubSection title="Pending confirmation" count={committee.filter((m) => m.status === "pending").length} open={pendingOpen} onToggle={() => setPendingOpen((v) => !v)}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {committeeShown.filter((m) => m.status === "pending").map((m) => (
            <div key={m.name} className="rounded-xl border border-dashed border-emerald-600 p-4">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-emerald-600 text-sm font-bold text-emerald-300">
                  {initialsOf(m.name)}
                </span>
                <span className="min-w-0">
                  <span className="block font-bold">{m.name}</span>
                  <span className="block text-xs uppercase tracking-widest text-emerald-300">Invited</span>
                </span>
              </div>
            </div>
          ))}
        </div>
        </SubSection>
      </Section>

      <Section title="Serve on the committee" open={serveOpen} onToggle={() => setServeOpen((v) => !v)}>
        <p className="mt-1 text-emerald-100">Next committee meeting: <b>Monday, January 4, 2027 at 7 PM Eastern</b>. Want to help plan T-BAR? Let us know.</p>
        <Link to="/ebn/tbar-committee" className="mt-4 inline-block rounded-md px-4 py-2 font-bold" style={{ backgroundColor: GOLD, color: DARK }}>
          Join the T-BAR Committee
        </Link>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href={dec1Agenda.url} target="_blank" rel="noreferrer" className="rounded-md border border-emerald-500 px-4 py-2 font-semibold">January 4 agenda and chair duties (PDF)</a>
          <a href={tbarSlides.url} target="_blank" rel="noreferrer" className="rounded-md border border-emerald-500 px-4 py-2 font-semibold">T-BAR 2028 proposal slides (PDF)</a>
        </div>
        <TbarMeetingReplies />
      </Section>

      <TbarHelpCta />

      {isCommittee && (<>
      <Chapter n={6} title="The numbers" sub="Committee only: budget, sponsor pipeline and cash plan" />

      <Section id="calculator" mt="mt-6" eyebrow="Committee only" title="Budget dashboard and sponsor pipeline"
        summary="Only signed-in Hub editors and above see this section."
        open={budgetOpen} onToggle={() => setBudgetOpen((v) => !v)}>
        <TbarBudgetDashboard />
      </Section>

      <Section id="past-reunions" eyebrow="Committee only" title="Past reunion pricing comparison"
        summary="How the proposed 2028 prices compare with past Black Alumni Reunion budgets."
        open={pastOpen} onToggle={() => setPastOpen((v) => !v)}>
        <TbarPastReunions />
      </Section>

      <Section id="level2" eyebrow="Committee only" title="OUAA Level 2 Event Support Application"
        summary="Ohio University's Alumni Association form that puts our reunion on the university calendar and unlocks campus support."
        open={level2Open} onToggle={() => setLevel2Open((v) => !v)}>
        <p className="mt-1 text-emerald-100">This is the Ohio University form that asks the Alumni Association to support our reunion. It covers the date, the spaces we want, and the vendor fair. The committee reviews what goes in it before anyone submits it.</p>
        <a href="https://www.ohio.edu/alumni/volunteers/forms/sponsored-event-support-application" target="_blank" rel="noreferrer" className="mt-4 inline-block rounded-md px-4 py-2 font-bold" style={{ backgroundColor: GOLD, color: DARK }}>
          OUAA Level 2 Event Support Application (Ohio University)
        </a>
        <p className="mt-4 text-sm text-emerald-100">Fill in the committee copy below. Everyone with committee access sees the same saved answers. When it is final, copy the answers into the university form above.</p>
        <TbarLevel2Form />
      </Section>

      <Section id="vendor-requests" eyebrow="Committee only" title="Vendor fair interest list"
        summary="Vendor Services keeps the list and shares it with the Alumni Association after our Level 2 event request is approved."
        open={vendorListOpen} onToggle={() => setVendorListOpen((v) => !v)}>
        <TbarVendorPipeline />
      </Section>

      <Section eyebrow="Committee only" title="Scenario calculator and cash plan"
        summary="The what-if calculator, graphs, printable report and payment timing."
        open={calcOpen} onToggle={() => setCalcOpen((v) => !v)}>
        <div className="space-y-6"><TbarPublicCalculator history={history} /><TbarPaymentPlans /></div>
      </Section>
      </>)}

    </EBNShell>
  );
}

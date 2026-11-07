import EBNSeo from "@/components/ebn/EBNSeo";
import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Award, BookOpen, CalendarDays, ChevronDown, Landmark, MapPin, Sparkles, Users, Video, type LucideIcon } from "lucide-react";
import EBNShell from "@/components/ebn/EBNShell";
import { EBN_LINKS, EBN_THEME } from "@/lib/ebnLinks";

import akronSkyline from "@/assets/ebn-tbar/akron_skyline.avif.asset.json";

const { GREEN, DARK, GOLD, CARD } = EBN_THEME;

const fade = {
  initial: { opacity: 0, y: 32 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.7, ease: "easeOut" as const },
};

const CHAPTERS = [
  {
    year: "2010",
    title: "The McDavis challenge",
    body: "A group of Black alumni from the 1960s attended the Black Alumni Reunion (BAR) in Athens, Ohio. They were inspired and challenged by Dr. Roderick J. McDavis '70, the first African American president of Ohio University, to organize themselves and establish an endowment to support the Urban Scholars Program. Initiated shortly after President McDavis assumed leadership of his undergraduate alma mater, the program provides scholarships and support to high achieving students from urban school districts with demonstrated financial need.",
  },
  {
    year: "Days later",
    title: "The first meeting",
    body: "A few days after the 2010 BAR, a small group of attendees met to act upon the McDavis challenge. They convened at the home of Dr. Patricia A. Ackerman '66, the first African American woman appointed to serve on and ultimately chair the Ohio University Board of Trustees. The organizers at that first meeting were Huey Ball '67, LaWanna McKinley White '65, and Dr. Everett Louis Overstreet '67. A series of meetings followed, and other OU Black alumni in the greater Cleveland area were welcomed.",
  },
  {
    year: "The vision",
    title: "A name and a network",
    body: "The founding members imagined an organization that would encourage Black alumni to become active participants in the activities, leadership and awards events of the Ohio University Alumni Association, and that would recognize the achievements and contributions of Black alumni from all decades. Seeing the potential of organizing OU Black alumni across the country and the world, they envisioned a national and international network of affiliate groups in various cities. Dr. Ackerman proposed the name: the Ebony Bobcat Network (EBN).",
  },
  {
    year: "2011",
    title: "Official alumni group",
    body: "The Ebony Bobcat Network became an official alumni group of Ohio University. Today EBN celebrates alumni achievement, student engagement and its commitment to Ohio University through events sponsored by affiliates like Akron-Canton, and affiliates have earned recognition from the Ohio University Alumni Association.",
  },
];

const FOUNDERS = [
  "Dr. Patricia A. Ackerman '66",
  "Huey Ball '67",
  "LaWanna McKinley White '65",
  "Dr. Everett Louis Overstreet '67",
];

const ACR_MISSION =
  "EBN Akron/Canton is dedicated to fulfilling the EBN mission in our community. We have, and will continue to, engage alumni, community partners, university leadership, and friends to support our efforts as we plan and host events in support of that mission.";

type Officer = { initials: string; name: string; role: string; line: string };

const OFFICERS: Officer[] = [
  { initials: "LM", name: "Dr. Lyman Montgomery", role: "President", line: "Leads the chapter and chairs the T-BAR 2028 Committee." },
  { initials: "JC", name: "Joshua Cosper", role: "Vice President", line: "Serves on the T-BAR Committee and chapter service projects." },
  { initials: "KH", name: "Kateri Hargrove-Montgomery", role: "Recording Secretary", line: "Keeps chapter records and reviews member submissions." },
];

const PAST_OFFICERS: Officer[] = [
  { initials: "TC", name: "Tracy Carter", role: "Immediate Past President", line: "Helped launch the Akron/Canton affiliate in February 2020." },
  { initials: "EP", name: "Dr. Eboni Pringle", role: "Immediate Past Vice President", line: "Served as chapter Vice President." },
];

const ACR_WORK: { tag: string; title: string; body: string; wide?: boolean }[] = [
  {
    tag: "Film screening",
    title: "Toxic: A Black Woman's Story",
    body: "A film screening of Toxic: A Black Woman's Story, presented as part of National Prematurity Awareness Month. The film was directed by alumnus Devon Collins, BS '97.",
  },
  {
    tag: "Statewide celebration",
    title: "Sojourner Truth, 170 years on",
    body: "In partnership with the University, a virtual statewide celebration to commemorate the 170th Anniversary of Sojourner Truth's historic \"Ain't I a Woman\" speech, which she presented in Akron. Several alumni served as keynote speakers for the celebration, including Ohio State Senator Dr. Vernon Sykes, BBA '74; Imani Edwards, BA '18, Executive Assistant to U.S. HUD Secretary Marcia Fudge; and ODOT Director Jack Marchbanks, PhD '18. This celebration resulted in over $19,000 in private donations to support the Urban Scholarship Endowment.",
  },
  {
    tag: "Student pathways",
    title: "Cuyahoga CC and Ohio University",
    body: "Conversations between Cuyahoga Community College and Ohio University to explore how to better transition community college students to the university.",
  },
  {
    tag: "Community service, April 2026",
    title: "Akron Neighborhood Cleanup",
    body: "Members joined Keep Akron Beautiful and the Ward 9 clean-up project alongside affiliate volunteers, including Tracy Carter, Josh Casper and Kateri Hargrove-Montgomery. It was our first hands-on service project of the year and set a repeatable spring service model.",
  },
  {
    tag: "Game day, November 2026",
    title: "OU vs. Akron Zips Tailgate",
    body: "Bobcats gathered in Akron to cheer on Ohio University against the Akron Zips, reconnecting alumni, families and friends.",
  },
  {
    tag: "Holiday service, November 2026",
    title: "Thanksgiving: People Feeding People",
    body: "A Thanksgiving service event supporting neighbors facing food insecurity in our community.",
  },
  {
    tag: "Committee leadership, 2026",
    title: "Chair of the T-BAR Committee",
    body: "EBN Akron/Canton leads the Templeton-Blackburn Alumni Reunion effort. Dr. Lyman A. Montgomery serves as Chair of the T-BAR Committee, convening the planning committee, naming its chairs and guiding the revised proposal for the proposed August 25 to 27, 2028 reunion in Athens.",
    wide: true,
  },
];

const SIGNATURE = {
  title: "Dads of Distinction",
  when: "Our signature event of the year · June 2026",
  body: "Our flagship recognition event honored four Ohio University alumni and EBN members: Dr. Lyman A. Montgomery, Adam Stephens, Russ Neal and Dr. George Ilodi. Kelly Davidson of the Ohio University Alumni Association supported registration. Each summer, Dads of Distinction gives us a visible, recurring platform to recognize Black Bobcat excellence in the Akron/Canton region.",
};


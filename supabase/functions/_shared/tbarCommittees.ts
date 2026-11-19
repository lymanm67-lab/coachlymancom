// T-BAR sign-up committees, shared by the public pages (via src/lib/tbarCommittee.ts) and backend emails.
export const TBAR_COMMITTEES: { name: string; description: string; chairOpen: boolean }[] = [
  { name: "Sponsorship and Fundraising", chairOpen: true, description: "Recruits sponsors, tracks sponsor benefits and pledges, and coordinates Urban Scholars gifts. This chair is open." },
  { name: "Vendor Contracts", chairOpen: false, description: "Works with food, merchandise and service vendors on applications, fees and agreements, helps secure hotel room blocks, and owns the budget, contract tracking and financial reports." },
  { name: "Vendor Services", chairOpen: false, description: "Builds the vendor fair interest list of food trucks, alumni-owned businesses and merchandise vendors, shares it with the Ohio University Alumni Association, which invites, approves and charges vendors, and helps plan the vendor area with Logistics, led by Chair Denise Jenkins-Agurs." },
  { name: "Events", chairOpen: false, description: "Builds the T-BAR event calendar, confirms dates and venues with Logistics and the university, oversees Event Setup & Decor, and checks each event from setup to close." },
  { name: "Event Setup & Decor", chairOpen: false, description: "Part of the Events committee, under the Events chair. Plans room layouts, decorations, centerpieces, stage and photo backdrops, and handles day-of setup and teardown for every T-BAR event, working with Logistics." },
  { name: "Entertainment", chairOpen: true, description: "Plans music, DJs and performers, and coordinates the step show and the weekend entertainment schedule, and leads photo and video coverage of the weekend. This chair is open." },
  { name: "Program & Legacy", chairOpen: false, description: "Leads legacy recognition and alumni honorees, the VIP Legacy Reception and the Urban Scholars Gala." },
  { name: "Logistics", chairOpen: false, description: "Plans the weekend schedule, event spaces, setup and safety with campus partners, makes sure every event is accessible to all guests, and oversees accommodations, transportation and parking." },
  { name: "Communications, Marketing and Media", chairOpen: false, description: "Owns messaging, outreach, the T-BAR website, updates and student media coverage, led by Chair Kendra Hatcher King." },
  { name: "Registration and Attendee Services", chairOpen: true, description: "Owns ticket types, confirmations, check-in, badges and attendee support. This chair is open." },
  { name: "Alumni & Student Volunteers", chairOpen: true, description: "Recruits, schedules and trains volunteers for every T-BAR event, working with Student Engagement and Logistics. This chair is open." },
  { name: "Historian and Archivist", chairOpen: false, description: "Gathers photos and stories of Templeton, Blackburn and Black alumni history for the VIP Legacy Reception, led by Chair Vincent Briley." },
  { name: "Student Engagement", chairOpen: false, description: "Connects current students with alumni, recruits student volunteers and works with Black student groups." },
  { name: "Legislative Affairs", chairOpen: false, description: "Works with state and local leaders on support, recognition and public partnerships for the reunion." },
];

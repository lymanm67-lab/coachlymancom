import { sendViaGmail } from "../_shared/gmailSend.ts";
import { authenticateCronRequest } from "../_shared/cron-auth.ts";

// One-time Athens strategic partner outreach for T-BAR 2028, approved by Lyman on Nov 19, 2026.
// Sent once at 8:40 AM Eastern on Fri Nov 20, 2026 (moved up at Lyman's request); the schedule is removed. The send window below
// makes any later or repeat call a no-op, so nobody gets this email twice.
const WINDOW_START = Date.parse("2026-11-20T13:38:00Z");
const WINDOW_END = Date.parse("2026-11-20T13:55:00Z");

const CC = "lymanm67@gmail.com, hartlaw1@sbcglobal.net, dcornute24@gmail.com";
const SUBJECT = "Partnering for T-BAR 2028: Honoring Ohio University History and Connecting with the Athens Community";
const RECIPIENTS = [
  "mmccarey@ci.athens.oh.us", "mccarey@ohio.edu",
  "btroyer@athensohio.com", "amys@athensohio.com",
  "president@athenschamber.com", "kristin@athenschamber.com",
  "president@mountzionathens.org", "vicepres@mountzionathens.org",
  "jessica@southeastohiohistory.org", "tom@southeastohiohistory.org",
  "cityadmin@ci.athens.oh.us",
];

const HUB = "https://hub.akroncantonbobcats.com/ebn/tbar";
const HTML = `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px;color:#14271f;line-height:1.55">
<p style="color:#b8860b;font-weight:bold;text-transform:uppercase;letter-spacing:1px">Templeton-Blackburn Alumni Reunion 2028</p>
<p>Dear Athens Community Leaders and Partners,</p>
<p>On behalf of the Ebony Bobcat Network (EBN) and our Templeton-Blackburn Alumni Reunion (T-BAR) Planning Committee, we are reaching out to invite your organization into early collaboration for an extraordinary milestone in Ohio University and Athens history.</p>
<p>In 2028, Ohio University marks the bicentennial of John Newton Templeton's graduation (Class of 1828), the university's first Black graduate and only the fourth Black college graduate in the United States. T-BAR 2028 will also celebrate Martha Jane Hunley Blackburn (Class of 1916), OHIO's first Black woman graduate.</p>
<p>Our committee is working in active partnership with the Ohio University Alumni Association to bring 600 to 1,000 alumni, students, families, and guests home to Athens. While celebrating this historic legacy, our goal is to build an inclusive, community-centered weekend that directly supports and highlights Athens local businesses, civic heritage, cultural institutions, and hospitality partners.</p>
<p><b>Key ways we hope to collaborate with our Athens partners:</b></p>
<ol style="padding-left:20px">
<li style="margin-bottom:8px"><b>Lodging and Visitor Services:</b> Partnering with Visit Athens County to coordinate hotel courtesy blocks, transit, and welcome services for returning alumni across the region.</li>
<li style="margin-bottom:8px"><b>Community &amp; Off-Campus Venues:</b> Partnering with the Mount Zion Black Cultural Center, the Southeast Ohio History Center, and City facilities to showcase Southeast Ohio's rich Black history and host shared cultural events.</li>
<li style="margin-bottom:8px"><b>Local Business &amp; Vendor Marketplace:</b> Collaborating with the Athens Area Chamber of Commerce and local culinary favorites to spotlight local merchants, food trucks, and caterers during our planned Saturday All Decades Tailgate Party.</li>
<li style="margin-bottom:8px"><b>Civic &amp; Community Equity Collaboration:</b> Aligning with the Racial Equity Coalition of Appalachia (RECA) and City leadership to ensure the reunion fosters deep community ties, student mentorship, and lasting regional impact.</li>
</ol>
<p><b>Next Steps &amp; Upcoming Meeting:</b></p>
<p>Our committee is hosting our next virtual planning session on <b>Tuesday, December 1, 2026, at 7:00 PM Eastern</b>, as we prepare our formal Level 2 event filing with the Alumni Association.</p>
<p>We would welcome the opportunity to connect with you, whether by joining a brief portion of our December 1 meeting, scheduling a dedicated 15-minute conversation, or designating a liaison from your team to collaborate with us.</p>
<p>You can learn more about our ongoing planning and the Templeton-Blackburn legacy at our hub:<br/><a href="${HUB}" style="color:#04231b;font-weight:bold">${HUB}</a></p>
<p>Thank you for your ongoing leadership in Athens. We look forward to creating a memorable, historic celebration together.</p>
<p>Warm regards,</p>
<p><b>Dr. Lyman Montgomery</b><br/>President, Akron/Canton Ebony Bobcat Network<br/>Co-Chair, T-BAR 2028 Planning Committee</p>
<p><b>April Hart, Esq.</b><br/>Co-Chair, T-BAR 2028 Planning Committee</p>
<p><b>Danita Cornute</b><br/>Chair of Events, T-BAR 2028 Planning Committee</p>
</div>`;

const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });

Deno.serve(async (request) => {
  const authFailure = authenticateCronRequest(request);
  if (authFailure) return authFailure;

  const now = Date.now();
  if (now < WINDOW_START || now > WINDOW_END) {
    console.log("partner outreach: outside send window, nothing sent");
    return json({ sent: 0, skipped: "outside send window" });
  }

  let sent = 0;
  const failed: string[] = [];
  for (const to of RECIPIENTS) {
    try {
      await sendViaGmail({ to, cc: CC, replyTo: "ebnakroncanton@gmail.com", subject: SUBJECT, html: HTML });
      sent++;
    } catch (e) {
      failed.push(`${to.split("@")[1]}: ${(e as Error).message}`);
    }
  }
  console.log(`partner outreach: sent ${sent}, failed ${failed.length}`, failed);
  return json({ sent, failed });
});

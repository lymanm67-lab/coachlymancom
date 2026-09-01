// TEMPORARY one-off sender for the EBN 9/9/2026 agenda test email. Safe to delete.
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const BASE = "https://vbslhjddwpnditniodwh.supabase.co/storage/v1/object/public/lead-magnets/ebn";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const apiKey = Deno.env.get("RESEND_API_KEY");
  if (!apiKey) {
    return new Response(JSON.stringify({ error: "RESEND_API_KEY missing" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const graphicUrl = `${BASE}/EBN_Agenda_9-9-2026_Graphic.png`;

  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:0 auto;color:#14261c">
    <div style="background:#0d4028;padding:22px 24px;border-bottom:4px solid #d4af37">
      <div style="color:#f0d98a;font-size:13px;letter-spacing:2px">EBONY BOBCAT NETWORK</div>
      <div style="color:#ffffff;font-size:22px;font-weight:bold;margin-top:4px">Akron/Canton Affiliate Virtual Meeting</div>
      <div style="color:#cfe3d5;font-size:14px;margin-top:6px">Wednesday, September 9, 2026 &middot; 7:00 to 8:15 PM ET</div>
    </div>
    <div style="padding:24px">
      <p style="font-size:15px;line-height:1.6">Both versions of the September 9 agenda are attached:</p>
      <ul style="font-size:15px;line-height:1.7">
        <li><strong>Formal agenda</strong> (PDF) with full details, links, and the National Conference flyer</li>
        <li><strong>Graphic agenda</strong> (PDF, large print) for sharing on screen and in the chat</li>
      </ul>
      <p style="font-size:15px;line-height:1.6"><strong>Zoom:</strong> Meeting ID 865 6149 5800 &middot; Passcode 283556<br>
      <a href="https://us06web.zoom.us/j/86561495800?pwd=2y1ZHq4EJnwuJe3HdCv0ug8wzCiu17.1" style="color:#0d4028">Join the meeting</a></p>
      <p style="font-size:15px;line-height:1.6">Quick links: <a href="https://app.joinit.com/o/ebony-bobcat-network-1/" style="color:#0d4028">Join and pay dues</a> &middot;
      <a href="https://bobcatnetwork.ohio.edu/home" style="color:#0d4028">OU Bobcat Network</a> &middot;
      <a href="https://www.givecampus.com/schools/OhioUniversity/events/ebony-bobcat-network-national-conference" style="color:#0d4028">National Conference</a></p>
      <p style="margin:20px 0 8px;font-size:13px;color:#5b6b63">Preview of the graphic agenda:</p>
      <img src="${graphicUrl}" alt="EBN Akron/Canton September 9 2026 agenda graphic" width="600" style="width:100%;max-width:600px;border:1px solid #e0dcc6;border-radius:6px" />
      <p style="font-size:14px;line-height:1.6;margin-top:22px">Stronger together. Connect. Engage. Lead.<br>
      Dr. Lyman A. Montgomery, President</p>
    </div>
  </div>`;

  const resp = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: "Dr. Lyman Montgomery <hello@coachlyman.com>",
      to: ["lymanm67@gmail.com"],
      reply_to: "info@focuseddriven.com",
      subject: "TEST: EBN Akron/Canton Agenda, September 9 2026 (both versions attached)",
      html,
      attachments: [
        { filename: "EBN_Agenda_9-9-2026.pdf", path: `${BASE}/EBN_Agenda_9-9-2026.pdf` },
        { filename: "EBN_Agenda_9-9-2026_Graphic.pdf", path: `${BASE}/EBN_Agenda_9-9-2026_Graphic.pdf` },
      ],
    }),
  });

  const text = await resp.text();
  return new Response(JSON.stringify({ status: resp.status, body: text }), {
    status: resp.ok ? 200 : resp.status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});

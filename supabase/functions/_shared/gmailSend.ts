// Sends mail through the connected Gmail account (ebnakroncanton@gmail.com) using the
// Lovable connector gateway. Gmail only allows an account to send as itself, so the From
// address must stay ebnakroncanton@gmail.com; anything else is rejected by Gmail.

const GATEWAY = "https://connector-gateway.lovable.dev/google_mail/gmail/v1/users/me/messages/send";

export const EBN_FROM = '"Akron/Canton Ebony Bobcat Network" <ebnakroncanton@gmail.com>';

function b64url(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// Non-ASCII text in a header must be RFC 2047 encoded or it arrives as mojibake.
const header = (v: string) => (/^[\x00-\x7F]*$/.test(v) ? v : `=?UTF-8?B?${b64url(v)}?=`);

function body(html: string, atts?: { filename: string; content: string; type?: string }[]): string[] {
  if (!atts?.length) return ['Content-Type: text/html; charset="UTF-8"', "", html];
  const b = "ebn_" + crypto.randomUUID();
  const out = [`Content-Type: multipart/mixed; boundary="${b}"`, "", `--${b}`, 'Content-Type: text/html; charset="UTF-8"', "", html];
  for (const a of atts) {
    out.push(`--${b}`, `Content-Type: ${a.type ?? "application/pdf"}; name="${a.filename}"`, `Content-Disposition: attachment; filename="${a.filename}"`, "Content-Transfer-Encoding: base64", "", (a.content.match(/.{1,76}/g) ?? []).join("\r\n"));
  }
  out.push(`--${b}--`);
  return out;
}

export async function sendViaGmail(opts: {
  to: string;
  cc?: string;
  replyTo?: string;
  subject: string;
  html: string;
  from?: string;
  attachments?: { filename: string; content: string; type?: string }[];
}) {
  const connKey = Deno.env.get("GOOGLE_MAIL_API_KEY");
  const lovableKey = Deno.env.get("LOVABLE_API_KEY");
  if (!connKey || !lovableKey) throw new Error("Gmail sending is not connected.");

  const raw = b64url(
    [
      `From: ${header(opts.from ?? EBN_FROM)}`,
      `To: ${opts.to}`,
      ...(opts.cc ? [`Cc: ${opts.cc}`] : []),
      ...(opts.replyTo ? [`Reply-To: ${opts.replyTo}`] : []),
      `Subject: ${header(opts.subject)}`,
      "MIME-Version: 1.0",
      ...body(opts.html, opts.attachments),
    ].join("\r\n"),
  );

  const r = await fetch(GATEWAY, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${lovableKey}`,
      "X-Connection-Api-Key": connKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ raw }),
  });

  if (!r.ok) throw new Error(`Gmail ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return await r.json();
}

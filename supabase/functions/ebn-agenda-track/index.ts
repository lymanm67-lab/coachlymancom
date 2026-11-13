// Open-tracking pixel for the EBN agenda emails.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { verifyCallback } from "../_shared/callbackSig.ts";

const PIXEL = Uint8Array.from([
  0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0x01, 0x00, 0x01, 0x00, 0x80, 0x00, 0x00,
  0xff, 0xff, 0xff, 0x00, 0x00, 0x00, 0x21, 0xf9, 0x04, 0x01, 0x00, 0x00, 0x00,
  0x00, 0x2c, 0x00, 0x00, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00, 0x02, 0x02,
  0x44, 0x01, 0x00, 0x3b,
]);

const pixelResponse = () =>
  new Response(PIXEL, {
    status: 200,
    headers: {
      "Content-Type": "image/gif",
      "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      "Pragma": "no-cache",
      "Access-Control-Allow-Origin": "*",
    },
  });

function decodeEmail(raw: string): string {
  try {
    const b64 = raw.replace(/-/g, "+").replace(/_/g, "/");
    const pad = b64.length % 4 ? "=".repeat(4 - (b64.length % 4)) : "";
    return atob(b64 + pad).trim().toLowerCase();
  } catch {
    return "";
  }
}

Deno.serve(async (req) => {
  try {
    const url = new URL(req.url);
    const stage = (url.searchParams.get("stage") || "").slice(0, 20);
    const email = decodeEmail(url.searchParams.get("e") || "");
    const validStage = ["initial", "friday", "monday", "tuesday"].includes(stage);
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    // Only links we signed when sending may record an open.
    const signed = validStage && validEmail &&
      await verifyCallback("ebn-agenda-open", `${stage}:${email}`, url.searchParams.get("sig"));

    if (signed) {
      const admin = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
        { auth: { persistSession: false } },
      );
      const now = new Date().toISOString();
      const { data: row } = await admin
        .from("ebn_agenda_opens")
        .select("id, open_count, first_opened_at")
        .eq("stage", stage)
        .eq("email", email)
        .maybeSingle();

      if (row) {
        await admin
          .from("ebn_agenda_opens")
          .update({
            open_count: (row.open_count ?? 0) + 1,
            last_opened_at: now,
            first_opened_at: row.first_opened_at ?? now,
          })
          .eq("id", row.id);
      } else {
        await admin.from("ebn_agenda_opens").insert({
          stage,
          email,
          open_count: 1,
          first_opened_at: now,
          last_opened_at: now,
          user_agent: (req.headers.get("user-agent") || "").slice(0, 300),
        });
      }
    }
  } catch (e) {
    console.error("ebn-agenda-track failed", e);
  }
  return pixelResponse();
});

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// 1x1 transparent GIF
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

Deno.serve(async (req) => {
  try {
    const url = new URL(req.url);
    const eid = url.searchParams.get("eid");
    if (eid) {
      const admin = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      );
      // Increment open count; set opened_at first time
      const { data: row } = await admin
        .from("iwill_application_emails")
        .select("id, opened_at, open_count")
        .eq("id", eid)
        .maybeSingle();
      if (row) {
        await admin
          .from("iwill_application_emails")
          .update({
            opened_at: row.opened_at ?? new Date().toISOString(),
            last_opened_at: new Date().toISOString(),
            open_count: (row.open_count ?? 0) + 1,
          })
          .eq("id", eid);
      }
    }
  } catch (_e) {
    // Always return pixel
  }
  return pixelResponse();
});

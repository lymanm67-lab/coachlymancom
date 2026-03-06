import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function parseCsv(text: string): { email: string; name: string; agency_name: string }[] {
  const lines = text.trim().split("\n");
  if (lines.length < 2) return [];

  const headerLine = lines[0].toLowerCase();
  const headers = headerLine.split(",").map((h) => h.trim().replace(/"/g, ""));

  const emailIdx = headers.findIndex((h) => h.includes("email"));
  const nameIdx = headers.findIndex((h) => h === "name" || h.includes("first") || h.includes("contact"));
  const agencyIdx = headers.findIndex((h) => h.includes("agency") || h.includes("company") || h.includes("organization"));

  if (emailIdx === -1) throw new Error("CSV must have an 'email' column");

  const contacts: { email: string; name: string; agency_name: string }[] = [];
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // Simple CSV parse (handles quoted fields)
    const fields: string[] = [];
    let current = "";
    let inQuotes = false;
    for (const char of line) {
      if (char === '"') { inQuotes = !inQuotes; continue; }
      if (char === "," && !inQuotes) { fields.push(current.trim()); current = ""; continue; }
      current += char;
    }
    fields.push(current.trim());

    const email = (fields[emailIdx] || "").toLowerCase().trim();
    if (!emailRegex.test(email) || email.length > 255) continue;

    contacts.push({
      email,
      name: (nameIdx >= 0 ? fields[nameIdx] : "") || "",
      agency_name: (agencyIdx >= 0 ? fields[agencyIdx] : "") || "",
    });
  }

  return contacts;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Auth check
    const authHeader = req.headers.get("Authorization")!;
    const token = authHeader.replace("Bearer ", "");
    const anonClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );
    const { data: userData } = await anonClient.auth.getUser(token);
    if (!userData.user) throw new Error("Not authenticated");

    // Admin check
    const serviceClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );
    const { data: roles } = await serviceClient
      .from("user_roles")
      .select("role")
      .eq("user_id", userData.user.id)
      .eq("role", "admin");
    if (!roles || roles.length === 0) throw new Error("Unauthorized: admin role required");

    const { csv_text, tags, source } = await req.json();
    if (!csv_text || typeof csv_text !== "string") throw new Error("csv_text is required");

    const contacts = parseCsv(csv_text);
    if (contacts.length === 0) throw new Error("No valid contacts found in CSV");
    if (contacts.length > 5000) throw new Error("Maximum 5000 contacts per import");

    // Upsert contacts
    const rows = contacts.map((c) => ({
      email: c.email,
      name: c.name || null,
      agency_name: c.agency_name || null,
      tags: tags || ["imported"],
      source: source || "csv_import",
      status: "active",
    }));

    const { data, error } = await serviceClient
      .from("broadcast_contacts")
      .upsert(rows, { onConflict: "email", ignoreDuplicates: false })
      .select("id");

    if (error) throw new Error(`Import failed: ${error.message}`);

    return new Response(
      JSON.stringify({
        success: true,
        imported: data?.length || 0,
        total_parsed: contacts.length,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[BROADCAST-IMPORT]", msg);
    return new Response(JSON.stringify({ error: msg }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});

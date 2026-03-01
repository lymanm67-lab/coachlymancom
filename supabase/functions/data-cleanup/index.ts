import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // --- Authorization: admin user OR internal cron call ---
    const authHeader = req.headers.get("Authorization");
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    // Check if this is an internal cron call (service role key as bearer)
    const token = authHeader?.replace("Bearer ", "") ?? "";
    const isServiceRole = token === serviceKey;

    if (!isServiceRole) {
      // Must be an admin user
      if (!authHeader?.startsWith("Bearer ")) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
      const authClient = createClient(supabaseUrl, anonKey, {
        global: { headers: { Authorization: authHeader } },
      });

      const { data: claimsData, error: claimsError } = await authClient.auth.getClaims(token);
      if (claimsError || !claimsData?.claims) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const userId = claimsData.claims.sub as string;
      const { data: isAdmin } = await supabase.rpc("has_role", {
        _user_id: userId,
        _role: "admin",
      });

      if (!isAdmin) {
        return new Response(JSON.stringify({ error: "Admin access required" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }
    // --- End authorization ---

    const results: Record<string, any> = {};

    // 1. Clean audit logs older than 90 days
    const { count: auditCount, error: auditError } = await supabase
      .from("audit_log")
      .delete({ count: "exact" })
      .lt("created_at", new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString());

    results.audit_logs = auditError
      ? { error: auditError.message }
      : { deleted: auditCount ?? 0 };
    console.log(`Audit logs cleanup: ${auditCount ?? 0} records deleted`);

    // 2. Clean contact rate limits older than 24 hours
    const { count: rateCount, error: rateError } = await supabase
      .from("contact_rate_limits")
      .delete({ count: "exact" })
      .lt("created_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());

    results.contact_rate_limits = rateError
      ? { error: rateError.message }
      : { deleted: rateCount ?? 0 };
    console.log(`Contact rate limits cleanup: ${rateCount ?? 0} records deleted`);

    // 3. Clean orphaned AI images older than 30 days
    // List all files in ai-images bucket
    const { data: files, error: listError } = await supabase.storage
      .from("ai-images")
      .list("", { limit: 1000, sortBy: { column: "created_at", order: "asc" } });

    if (listError) {
      results.ai_images = { error: listError.message };
      console.error("Failed to list ai-images:", listError);
    } else {
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

      // Get all image URLs referenced in blog posts
      const { data: blogPosts } = await supabase
        .from("blog_posts")
        .select("image_url")
        .not("image_url", "is", null);

      const referencedFiles = new Set(
        (blogPosts || [])
          .map((p) => p.image_url)
          .filter(Boolean)
          .map((url: string) => {
            // Extract filename from full URL
            const parts = url.split("/");
            return parts[parts.length - 1];
          })
      );

      const orphanedFiles = (files || []).filter((f) => {
        if (!f.created_at) return false;
        const fileDate = new Date(f.created_at);
        return fileDate < thirtyDaysAgo && !referencedFiles.has(f.name);
      });

      if (orphanedFiles.length > 0) {
        const filePaths = orphanedFiles.map((f) => f.name);
        const { error: deleteError } = await supabase.storage
          .from("ai-images")
          .remove(filePaths);

        results.ai_images = deleteError
          ? { error: deleteError.message }
          : { deleted: orphanedFiles.length, files: filePaths.slice(0, 10) };
        console.log(`Orphaned AI images cleanup: ${orphanedFiles.length} files deleted`);
      } else {
        results.ai_images = { deleted: 0, message: "No orphaned images found" };
        console.log("No orphaned AI images to clean up");
      }
    }

    // 4. Clean completed ai_content_tasks older than 90 days
    const { count: taskCount, error: taskError } = await supabase
      .from("ai_content_tasks")
      .delete({ count: "exact" })
      .eq("status", "completed")
      .lt("created_at", new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString());

    results.ai_content_tasks = taskError
      ? { error: taskError.message }
      : { deleted: taskCount ?? 0 };
    console.log(`AI content tasks cleanup: ${taskCount ?? 0} records deleted`);

    return new Response(JSON.stringify({
      success: true,
      cleaned_at: new Date().toISOString(),
      results,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("data-cleanup error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

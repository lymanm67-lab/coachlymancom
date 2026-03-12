import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface Tradeline {
  creditor: string;
  accountNumber: string;
  accountType: string;
  balance: number;
  creditLimit: number;
  paymentStatus: string;
  dateOpened: string;
  dateReported: string;
  utilization: number;
  isNegative: boolean;
  negativeReason?: string;
}

function parseCSVContent(text: string): { tradelines: Tradeline[]; score: number | null; negativeItems: Tradeline[] } {
  const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
  if (lines.length < 2) return { tradelines: [], score: null, negativeItems: [] };

  const headers = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/[^a-z0-9_]/g, "_"));
  const tradelines: Tradeline[] = [];
  let score: number | null = null;

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(",").map(v => v.trim().replace(/^"|"$/g, ""));
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => { row[h] = values[idx] || ""; });

    // Try to extract score
    const scoreVal = parseInt(row.score || row.credit_score || row.fico_score || "");
    if (!isNaN(scoreVal) && scoreVal >= 300 && scoreVal <= 850) score = scoreVal;

    const balance = parseFloat(row.balance || row.current_balance || "0") || 0;
    const limit = parseFloat(row.credit_limit || row.high_credit || "0") || 0;
    const utilization = limit > 0 ? Math.round((balance / limit) * 100) : 0;

    const status = (row.payment_status || row.status || row.account_status || "").toLowerCase();
    const isNegative = ["late", "delinquent", "collection", "charge-off", "chargeoff", "closed", "120", "90", "60", "30"].some(k => status.includes(k));

    tradelines.push({
      creditor: row.creditor || row.creditor_name || row.account_name || row.subscriber_name || `Account ${i}`,
      accountNumber: row.account_number || row.account_no || "****",
      accountType: row.account_type || row.type || "Unknown",
      balance,
      creditLimit: limit,
      paymentStatus: status || "current",
      dateOpened: row.date_opened || row.open_date || "",
      dateReported: row.date_reported || row.report_date || "",
      utilization,
      isNegative,
      negativeReason: isNegative ? `Account reported as: ${status}` : undefined,
    });
  }

  return {
    tradelines,
    score,
    negativeItems: tradelines.filter(t => t.isNegative),
  };
}

function parseTextContent(text: string): { tradelines: Tradeline[]; score: number | null; negativeItems: Tradeline[] } {
  // Basic text/PDF-text extraction
  const tradelines: Tradeline[] = [];
  let score: number | null = null;

  // Extract score patterns
  const scoreMatch = text.match(/(?:FICO|Score|Credit\s*Score)[:\s]*(\d{3})/i);
  if (scoreMatch) {
    const s = parseInt(scoreMatch[1]);
    if (s >= 300 && s <= 850) score = s;
  }

  // Extract account blocks
  const accountBlocks = text.split(/(?=(?:Account|Creditor|Subscriber)\s*(?:Name|:))/i);
  for (const block of accountBlocks) {
    if (block.length < 20) continue;
    const creditorMatch = block.match(/(?:Account|Creditor|Subscriber)\s*(?:Name)?[:\s]*([^\n,]+)/i);
    if (!creditorMatch) continue;

    const balanceMatch = block.match(/Balance[:\s]*\$?([\d,]+)/i);
    const limitMatch = block.match(/(?:Limit|High Credit)[:\s]*\$?([\d,]+)/i);
    const statusMatch = block.match(/(?:Status|Payment Status)[:\s]*([^\n]+)/i);
    const dateMatch = block.match(/(?:Date Opened|Opened)[:\s]*([^\n]+)/i);

    const balance = parseFloat((balanceMatch?.[1] || "0").replace(/,/g, "")) || 0;
    const limit = parseFloat((limitMatch?.[1] || "0").replace(/,/g, "")) || 0;
    const status = (statusMatch?.[1] || "").trim().toLowerCase();
    const isNegative = ["late", "delinquent", "collection", "charge", "closed"].some(k => status.includes(k));

    tradelines.push({
      creditor: creditorMatch[1].trim(),
      accountNumber: "****",
      accountType: "Unknown",
      balance,
      creditLimit: limit,
      paymentStatus: status || "current",
      dateOpened: dateMatch?.[1]?.trim() || "",
      dateReported: "",
      utilization: limit > 0 ? Math.round((balance / limit) * 100) : 0,
      isNegative,
      negativeReason: isNegative ? `Reported as: ${status}` : undefined,
    });
  }

  return { tradelines, score, negativeItems: tradelines.filter(t => t.isNegative) };
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Missing authorization");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) throw new Error("Unauthorized");

    const formData = await req.formData();
    const file = formData.get("file") as File;
    const bureau = (formData.get("bureau") as string || "equifax").toLowerCase();

    if (!file) throw new Error("No file provided");
    if (!["equifax", "experian", "transunion"].includes(bureau)) throw new Error("Invalid bureau");

    // Upload to storage
    const filePath = `${user.id}/${bureau}/${Date.now()}-${file.name}`;
    const { error: uploadError } = await supabase.storage
      .from("financial-docs")
      .upload(filePath, file, { upsert: true });
    if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`);

    const { data: urlData } = supabase.storage.from("financial-docs").getPublicUrl(filePath);

    // Parse content
    const text = await file.text();
    const isCSV = file.name.endsWith(".csv") || file.type.includes("csv");
    let isJSON = file.name.endsWith(".json") || file.type.includes("json");

    let result;
    if (isCSV) {
      result = parseCSVContent(text);
    } else if (isJSON) {
      try {
        const jsonData = JSON.parse(text);
        // Try to extract from common JSON structures
        result = {
          tradelines: Array.isArray(jsonData.tradelines) ? jsonData.tradelines : [],
          score: jsonData.score || jsonData.creditScore || null,
          negativeItems: Array.isArray(jsonData.negativeItems) ? jsonData.negativeItems : [],
        };
      } catch {
        result = parseTextContent(text);
      }
    } else {
      // PDF will come as text content from the browser
      result = parseTextContent(text);
    }

    // Save to database
    const { data: report, error: dbError } = await supabase
      .from("credit_reports")
      .insert({
        user_id: user.id,
        bureau,
        score: result.score,
        file_url: urlData.publicUrl,
        parsed_data: { fileName: file.name, fileSize: file.size, parsedAt: new Date().toISOString() },
        tradelines: result.tradelines,
        negative_items: result.negativeItems,
        status: result.tradelines.length > 0 ? "parsed" : "uploaded",
        report_date: new Date().toISOString().split("T")[0],
      })
      .select()
      .single();

    if (dbError) throw new Error(`Database error: ${dbError.message}`);

    return new Response(JSON.stringify({
      report,
      summary: {
        totalTradelines: result.tradelines.length,
        negativeItems: result.negativeItems.length,
        score: result.score,
        avgUtilization: result.tradelines.length > 0
          ? Math.round(result.tradelines.reduce((s, t) => s + t.utilization, 0) / result.tradelines.length)
          : 0,
      },
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("parse-credit-report error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

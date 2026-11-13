import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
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
      balance, creditLimit: limit, paymentStatus: status || "current",
      dateOpened: row.date_opened || row.open_date || "",
      dateReported: row.date_reported || row.report_date || "",
      utilization, isNegative,
      negativeReason: isNegative ? `Account reported as: ${status}` : undefined,
    });
  }

  return { tradelines, score, negativeItems: tradelines.filter(t => t.isNegative) };
}

async function extractPdfTextFromBytes(
  bytes: Uint8Array,
  maxPages = 8,
  maxChars = 80000,
): Promise<{ text: string; pagesParsed: number; totalPages: number }> {
  const { getDocument } = await import("https://esm.sh/pdfjs-serverless");

  const loadingTask = getDocument({
    data: bytes,
    useSystemFonts: true,
  });

  const pdf = await loadingTask.promise;
  const totalPages = pdf.numPages;
  const pagesToParse = Math.min(totalPages, maxPages);
  let combined = "";

  for (let pageNum = 1; pageNum <= pagesToParse; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item: any) => (typeof item?.str === "string" ? item.str : ""))
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();

    if (pageText) {
      combined += `\n\n--- PAGE ${pageNum} ---\n${pageText}`;
    }

    page.cleanup();

    if (combined.length >= maxChars) {
      combined = combined.slice(0, maxChars);
      break;
    }
  }

  await loadingTask.destroy();
  return { text: combined.trim(), pagesParsed: pagesToParse, totalPages };
}

async function backgroundParsePDF(
  reportId: string,
  filePath: string,
  bureau: string,
  fileMeta: { fileName: string; fileSize: number },
) {
  const apiKey = Deno.env.get("LOVABLE_API_KEY");
  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  const supabase = createClient(supabaseUrl, serviceKey);

  if (!apiKey) {
    console.error("LOVABLE_API_KEY not set");
    await supabase
      .from("credit_reports")
      .update({ status: "error", parsed_data: { ...fileMeta, error: "AI key not configured" } })
      .eq("id", reportId);
    return;
  }

  try {
    const { data: fileData, error: downloadError } = await supabase.storage
      .from("financial-docs")
      .download(filePath);

    if (downloadError || !fileData) {
      throw new Error(`Failed to download file: ${downloadError?.message ?? "unknown error"}`);
    }

    const bytes = new Uint8Array(await fileData.arrayBuffer());
    const { text: extractedText, pagesParsed, totalPages } = await extractPdfTextFromBytes(bytes);

    if (!extractedText || extractedText.length < 200) {
      throw new Error("Could not extract readable text from PDF (likely scanned/image-only)");
    }

    const prompt = `You are a credit report parser. Extract ALL tradelines/accounts from this ${bureau} credit report text.

Return ONLY valid JSON with this exact structure (no markdown):
{
  "score": <number or null>,
  "tradelines": [
    {
      "creditor": "<creditor/company name>",
      "accountNumber": "<last 4 digits or masked number>",
      "accountType": "<Revolving/Installment/Mortgage/Collection/Other>",
      "balance": <number>,
      "creditLimit": <number>,
      "paymentStatus": "<current/late/delinquent/collection/charge-off/closed/paid>",
      "dateOpened": "<MM/YYYY or date string>",
      "dateReported": "<MM/YYYY or date string>",
      "isNegative": <boolean>,
      "negativeReason": "<string or null>"
    }
  ]
}

Rules:
- Include every account/tradeline found.
- Parse currency values into numbers only.
- Mark isNegative=true for late, delinquent, collection, charge-off, repossession, bankruptcy, or derogatory remarks.
- If unknown, use sensible defaults and never omit required keys.

Credit report text:
${extractedText}`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      signal: AbortSignal.timeout(55000),
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.1,
        max_tokens: 3500,
      }),
    });

    try {
      await supabase.from("ai_usage_log").insert({
        user_id: null,
        function_name: "parse-credit-report",
        model: "google/gemini-2.5-flash",
        usage_date: new Date().toISOString().slice(0, 10),
        call_count: 1,
        cache_hit: false,
      });
    } catch (e) { console.error("parse-credit-report usage log failed", e); }

    if (!response.ok) {
      const errText = await response.text();
      console.error("AI API error:", response.status, errText);
      await supabase
        .from("credit_reports")
        .update({
          status: "error",
          parsed_data: {
            ...fileMeta,
            method: "pdf_text_extraction",
            pagesParsed,
            totalPages,
            error: `AI error ${response.status}: ${errText.slice(0, 500)}`,
          },
        })
        .eq("id", reportId);
      return;
    }

    const data = await response.json();
    const rawContent = data.choices?.[0]?.message?.content;
    const content = typeof rawContent === "string"
      ? rawContent
      : Array.isArray(rawContent)
        ? rawContent.map((part: any) => (typeof part === "string" ? part : part?.text ?? "")).join("\n")
        : "";

    const jsonStr = content.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();
    let parsed: any;
    try {
      parsed = JSON.parse(jsonStr);
    } catch {
      const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("AI response was not valid JSON");
      parsed = JSON.parse(jsonMatch[0]);
    }

    const tradelines: Tradeline[] = (parsed.tradelines || []).map((t: any) => {
      const balance = parseFloat(t.balance) || 0;
      const limit = parseFloat(t.creditLimit) || 0;
      const utilization = limit > 0 ? Math.round((balance / limit) * 100) : 0;
      return {
        creditor: t.creditor || "Unknown",
        accountNumber: t.accountNumber || "****",
        accountType: t.accountType || "Unknown",
        balance,
        creditLimit: limit,
        paymentStatus: (t.paymentStatus || "current").toLowerCase(),
        dateOpened: t.dateOpened || "",
        dateReported: t.dateReported || "",
        utilization,
        isNegative: !!t.isNegative,
        negativeReason: t.negativeReason || undefined,
      };
    });

    const score = typeof parsed.score === "number" && parsed.score >= 300 && parsed.score <= 850
      ? parsed.score
      : null;
    const negativeItems = tradelines.filter((t) => t.isNegative);

    await supabase
      .from("credit_reports")
      .update({
        score,
        tradelines,
        negative_items: negativeItems,
        status: tradelines.length > 0 ? "parsed" : "no_data",
        parsed_data: {
          ...fileMeta,
          method: "pdf_text_extraction",
          parsedAt: new Date().toISOString(),
          pagesParsed,
          totalPages,
          extractedTextLength: extractedText.length,
          totalTradelines: tradelines.length,
        },
      })
      .eq("id", reportId);

    console.log(`Report ${reportId} parsed: ${tradelines.length} tradelines, score: ${score}`);
  } catch (e) {
    console.error("Background parse error:", e);
    const errorMessage = e instanceof Error
      ? (e.name === "TimeoutError" ? "Parsing request timed out. Please retry or upload CSV for fastest parsing." : e.message)
      : "Parse failed";

    await supabase
      .from("credit_reports")
      .update({
        status: "error",
        parsed_data: { ...fileMeta, error: errorMessage },
      })
      .eq("id", reportId);
  }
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
    if (file.size > 20 * 1024 * 1024) throw new Error("File too large. Please upload a report under 20 MB.");
    if (!["equifax", "experian", "transunion"].includes(bureau)) throw new Error("Invalid bureau");

    const isPDF = file.name.toLowerCase().endsWith(".pdf") || file.type === "application/pdf";
    const isCSV = file.name.toLowerCase().endsWith(".csv") || file.type.includes("csv");
    const isJSON = file.name.toLowerCase().endsWith(".json") || file.type.includes("json");

    if (!isPDF && !isCSV && !isJSON) {
      throw new Error("Unsupported file format. Please upload PDF, CSV, or JSON.");
    }

    // Upload to storage without materializing large in-memory buffers
    const filePath = `${user.id}/${bureau}/${Date.now()}-${file.name}`;
    const { error: uploadError } = await supabase.storage
      .from("financial-docs")
      .upload(filePath, file, { upsert: true, contentType: file.type || "application/octet-stream" });
    if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`);

    const { data: urlData } = supabase.storage.from("financial-docs").getPublicUrl(filePath);

    // For CSV/JSON, parse synchronously (fast)
    if (isCSV || isJSON) {
      const text = await file.text();
      let result;
      if (isCSV) {
        result = parseCSVContent(text);
      } else {
        try {
          const jsonData = JSON.parse(text);
          result = {
            tradelines: Array.isArray(jsonData.tradelines) ? jsonData.tradelines : [],
            score: jsonData.score || jsonData.creditScore || null,
            negativeItems: Array.isArray(jsonData.negativeItems) ? jsonData.negativeItems : [],
          };
        } catch {
          result = { tradelines: [], score: null, negativeItems: [] };
        }
      }

      const { data: report, error: dbError } = await supabase.from("credit_reports").insert({
        user_id: user.id, bureau, score: result.score,
        file_url: urlData.publicUrl,
        parsed_data: { fileName: file.name, fileSize: file.size, parsedAt: new Date().toISOString() },
        tradelines: result.tradelines, negative_items: result.negativeItems,
        status: result.tradelines.length > 0 ? "parsed" : "uploaded",
        report_date: new Date().toISOString().split("T")[0],
      }).select().single();

      if (dbError) throw new Error(`Database error: ${dbError.message}`);

      return new Response(JSON.stringify({ report, summary: {
        totalTradelines: result.tradelines.length, negativeItems: result.negativeItems.length,
        score: result.score, avgUtilization: 0,
      }}), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // For PDFs: save immediately as "processing", then parse in background
    const { data: report, error: dbError } = await supabase.from("credit_reports").insert({
      user_id: user.id, bureau, score: null,
      file_url: urlData.publicUrl,
      parsed_data: { fileName: file.name, fileSize: file.size },
      tradelines: [], negative_items: [],
      status: "processing",
      report_date: new Date().toISOString().split("T")[0],
    }).select().single();

    if (dbError) throw new Error(`Database error: ${dbError.message}`);

    // Fire background AI parsing (non-blocking)
    // @ts-ignore - EdgeRuntime.waitUntil is available in Supabase Edge Functions
    EdgeRuntime.waitUntil(backgroundParsePDF(report.id, filePath, bureau, { fileName: file.name, fileSize: file.size }));

    return new Response(JSON.stringify({
      report,
      summary: { totalTradelines: 0, negativeItems: 0, score: null, avgUtilization: 0 },
      processing: true,
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

  } catch (e) {
    console.error("parse-credit-report error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

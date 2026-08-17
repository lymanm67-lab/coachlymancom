// Pulls Tally questionnaire results (Eiteljorg staff + leadership surveys)
// and returns an aggregated readout. Admin only.
import { requireAuth } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const GATEWAY_URL = "https://connector-gateway.lovable.dev/tally";

type TallyQuestion = { id: string; title: string; type: string };
type TallyResponse = { questionId: string; answer: unknown };
type TallySubmission = {
  id: string;
  isCompleted: boolean;
  submittedAt: string;
  responses: TallyResponse[];
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function tallyGet(path: string, params: Record<string, string> = {}) {
  const lovableKey = Deno.env.get("LOVABLE_API_KEY");
  const tallyKey = Deno.env.get("TALLY_API_KEY");
  if (!lovableKey) throw new Error("LOVABLE_API_KEY is not configured");
  if (!tallyKey) throw new Error("TALLY_API_KEY is not configured");

  const qs = new URLSearchParams(params).toString();
  const res = await fetch(`${GATEWAY_URL}${path}${qs ? `?${qs}` : ""}`, {
    headers: {
      Authorization: `Bearer ${lovableKey}`,
      "X-Connection-Api-Key": tallyKey,
    },
  });
  if (!res.ok) {
    const details = await res.text();
    console.error(`Tally request failed [${res.status}] ${path}: ${details}`);
    throw new Error(`[${res.status}]: ${details}`);
  }
  return await res.json();
}

async function fetchAllSubmissions(formId: string) {
  const questions: TallyQuestion[] = [];
  const submissions: TallySubmission[] = [];
  let page = 1;
  let hasMore = true;
  let counts = { all: 0, completed: 0, partial: 0 };

  while (hasMore && page <= 20) {
    const data = await tallyGet(`/forms/${formId}/submissions`, {
      limit: "50",
      page: String(page),
    });
    if (page === 1) {
      for (const q of data.questions ?? []) {
        questions.push({ id: q.id, title: q.title, type: q.type });
      }
      counts = data.totalNumberOfSubmissionsPerFilter ?? counts;
    }
    for (const s of data.submissions ?? []) submissions.push(s);
    hasMore = Boolean(data.hasMore);
    page += 1;
  }

  return { questions, submissions, counts };
}

function normalize(answer: unknown): string[] {
  if (answer === null || answer === undefined) return [];
  if (Array.isArray(answer)) return answer.map((a) => String(a)).filter(Boolean);
  if (typeof answer === "object") return [JSON.stringify(answer)];
  const s = String(answer).trim();
  return s ? [s] : [];
}

const NUMERIC_TYPES = new Set(["LINEAR_SCALE", "RATING", "INPUT_NUMBER"]);
const TEXT_TYPES = new Set(["TEXTAREA", "INPUT_TEXT", "INPUT_LINK", "INPUT_EMAIL"]);

function summarize(formId: string, name: string, data: Awaited<ReturnType<typeof fetchAllSubmissions>>) {
  const byQuestion = data.questions.map((q) => {
    const values: string[] = [];
    const numbers: number[] = [];
    for (const s of data.submissions) {
      for (const r of s.responses ?? []) {
        if (r.questionId !== q.id) continue;
        for (const v of normalize(r.answer)) {
          values.push(v);
          const n = Number(v);
          if (!Number.isNaN(n)) numbers.push(n);
        }
      }
    }

    const kind = NUMERIC_TYPES.has(q.type)
      ? "scale"
      : TEXT_TYPES.has(q.type)
      ? "text"
      : "choice";

    const tally: Record<string, number> = {};
    if (kind !== "text") for (const v of values) tally[v] = (tally[v] ?? 0) + 1;

    return {
      id: q.id,
      title: q.title,
      type: q.type,
      kind,
      responses: values.length,
      average: kind === "scale" && numbers.length
        ? Number((numbers.reduce((a, b) => a + b, 0) / numbers.length).toFixed(2))
        : null,
      distribution: Object.entries(tally)
        .sort((a, b) => b[1] - a[1])
        .map(([label, count]) => ({ label, count })),
      answers: kind === "text" ? values : [],
    };
  });

  const latest = data.submissions
    .map((s) => s.submittedAt)
    .sort()
    .reverse()[0] ?? null;

  return {
    formId,
    name,
    url: `https://tally.so/r/${formId}`,
    counts: data.counts,
    latestSubmissionAt: latest,
    questions: byQuestion,
    submissions: data.submissions.map((s) => ({
      id: s.id,
      submittedAt: s.submittedAt,
      isCompleted: s.isCompleted,
      answers: (s.responses ?? []).map((r) => ({
        questionId: r.questionId,
        value: normalize(r.answer).join(", "),
      })),
    })),
  };
}

const FORMS = [
  { id: "obaqE1", name: "Eiteljorg Staff Survey" },
  { id: "GxjZ6j", name: "Eiteljorg Leadership Survey" },
];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const guard = await requireAuth(req, { requireAdmin: true });
    if (!guard.ok) return json({ error: guard.error }, guard.status);

    const forms = [];
    for (const f of FORMS) {
      const data = await fetchAllSubmissions(f.id);
      forms.push(summarize(f.id, f.name, data));
    }

    return json({ forms, fetchedAt: new Date().toISOString() });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error("tally-results failed:", message);
    return json({ error: "Failed to load Tally results", details: message }, 500);
  }
});

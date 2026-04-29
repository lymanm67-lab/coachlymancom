import { createAIGuard } from "../_shared/aiGuard.ts";
// YouTube Content Opportunity Engine
// Searches YouTube, scores videos via Lovable AI, applies auto 9/10 triggers.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const YT_KEY = Deno.env.get("YOUTUBE_API_KEY");
const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

type Profile = "dodd" | "sacred_greeks" | "custom";

const PROFILE_QUERIES: Record<string, string[]> = {
  dodd: [
    "Ohio DODD compliance",
    "DODD provider agency citation",
    "EVV billing problems",
    "DSP staff training failure",
    "Medicaid waiver documentation",
    "provider plan of correction",
  ],
  sacred_greeks: [
    "should Christians join fraternities sororities",
    "I left my fraternity Christian testimony",
    "I left my sorority renounced",
    "BGLO renounce Divine Nine Christian",
    "Black Greek letter organizations demonic",
    "renounce fraternity oaths Christian",
    "pastor on BGLO Divine Nine",
    "Divine Nine ritual exposed Christian",
    "ex Alpha Phi Alpha testimony Christian",
    "ex AKA Delta renounce sorority faith",
    "leaving Divine Nine fraternity faith",
    "Christian fraternity sorority warning",
  ],
};

const SACRED_GREEKS_CONTEXT_TERMS = [
  "fraternity",
  "fraternities",
  "sorority",
  "sororities",
  "bglo",
  "divine nine",
  "greek life",
  "greek letter",
  "alpha phi alpha",
  "kappa alpha psi",
  "omega psi phi",
  "phi beta sigma",
  "iota phi theta",
  "alpha kappa alpha",
  "delta sigma theta",
  "zeta phi beta",
  "sigma gamma rho",
  "aka",
  "ques",
  "deltas",
  "pledge",
  "hazing",
];

const SACRED_GREEKS_BGLO_TERMS = [
  "bglo",
  "divine nine",
  "greek life",
  "greek letter",
  "black greek",
  "fraternity",
  "fraternities",
  "sorority",
  "sororities",
  "pledge",
  "pledging",
  "alpha phi alpha",
  "kappa alpha psi",
  "omega psi phi",
  "phi beta sigma",
  "iota phi theta",
  "alpha kappa alpha",
  "delta sigma theta",
  "zeta phi beta",
  "sigma gamma rho",
  "aka",
  "delta",
  "deltas",
  "ques",
  "omega psi phi",
  "alpha",
];

const SACRED_GREEKS_DENOUNCEMENT_TERMS = [
  "renounce",
  "renounced",
  "denounce",
  "denounced",
  "left my fraternity",
  "left my sorority",
  "leave the fraternity",
  "leave the sorority",
  "former member",
  "ex-member",
  "ex member",
  "testimony",
  "warning",
  "exposed",
  "demonic",
  "occult",
  "ritual",
  "oath",
  "idolatry",
  "covenant",
];

const SACRED_GREEKS_STRONG_TRIGGERS = [
  "i left my fraternity",
  "i left my sorority",
  "renounce fraternity",
  "renounce sorority",
  "renounce divine nine",
  "bglo renounce",
  "denounce fraternity",
  "denounce sorority",
  "divine nine exposed",
  "greek life testimony",
  "former fraternity member",
  "former sorority member",
  "ex alpha phi alpha",
  "ex aka",
  "ex delta",
  "ex omega",
  "ex ques",
];

const SACRED_GREEKS_CONTEXTUAL_TRIGGERS = [
  "renounce",
  "renounced",
  "denounce",
  "denounced",
  "demonic",
  "occult",
  "ritual",
  "oath",
  "covenant",
  "idolatry",
];

const DODD_TRIGGERS = [
  "citation",
  "audit",
  "compliance failure",
  "plan of correction",
  "evv",
  "documentation error",
  "shutdown",
  "dodd",
  "medicaid waiver",
  "provider",
  "dsp training",
  "staff training failure",
  "billing error",
  "lost revenue",
  "investigation",
];

function hasAnyTerm(text: string, terms: string[]) {
  return terms.some((term) => text.includes(term));
}

function isSacredGreeksDenouncementCandidate(text: string) {
  const lower = text.toLowerCase();
  const hasBgloContext = hasAnyTerm(lower, SACRED_GREEKS_BGLO_TERMS);
  const hasDenouncementLanguage = hasAnyTerm(
    lower,
    SACRED_GREEKS_DENOUNCEMENT_TERMS,
  );
  return hasBgloContext && hasDenouncementLanguage;
}

function detectAutoTriggers(text: string, profile: Profile): string[] {
  const lower = text.toLowerCase();

  if (profile === "sacred_greeks") {
    const strongHits = SACRED_GREEKS_STRONG_TRIGGERS.filter((trigger) =>
      lower.includes(trigger)
    );
    const contextualHits = isSacredGreeksDenouncementCandidate(lower)
      ? SACRED_GREEKS_CONTEXTUAL_TRIGGERS.filter((trigger) =>
        lower.includes(trigger)
      )
      : [];

    return [...new Set([...strongHits, ...contextualHits])];
  }

  const list = profile === "dodd" ? DODD_TRIGGERS : [
    ...SACRED_GREEKS_CONTEXT_TERMS,
    ...SACRED_GREEKS_STRONG_TRIGGERS,
    ...SACRED_GREEKS_CONTEXTUAL_TRIGGERS,
    ...DODD_TRIGGERS,
  ];
  return list.filter((t) => lower.includes(t));
}

async function ytSearch(query: string, publishedAfter?: string) {
  const url = new URL("https://www.googleapis.com/youtube/v3/search");
  url.searchParams.set("part", "snippet");
  url.searchParams.set("q", query);
  url.searchParams.set("type", "video");
  url.searchParams.set("maxResults", "10");
  url.searchParams.set("order", "relevance");
  url.searchParams.set("key", YT_KEY!);
  if (publishedAfter) url.searchParams.set("publishedAfter", publishedAfter);
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`YouTube search failed: ${await res.text()}`);
  return await res.json();
}

async function ytVideoStats(ids: string[]) {
  if (!ids.length) return { items: [] };
  const url = new URL("https://www.googleapis.com/youtube/v3/videos");
  url.searchParams.set("part", "statistics,contentDetails,snippet");
  url.searchParams.set("id", ids.join(","));
  url.searchParams.set("key", YT_KEY!);
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`YouTube stats failed: ${await res.text()}`);
  return await res.json();
}

async function aiScoreBatch(videos: any[], profile: Profile) {
  const profileContext = profile === "dodd"
    ? "DODD compliance and Ohio provider agency owners. Audience cares about audits, EVV, documentation, citations, staff training, lost revenue."
    : profile === "sacred_greeks"
    ? "Sacred Greeks: Christian audience debating Black Greek-letter organizations, renouncement testimony, oaths, rituals, faith-vs-fraternity identity tension."
    : "Mixed creator audience covering DODD compliance and Sacred Greeks faith content.";

  const systemPrompt =
    `You are a content strategist scoring YouTube videos for a creator. Audience: ${profileContext}

For each video, return three 1-10 integer scores and qualitative fields:

1. emotional_score (1-10): How likely to fundamentally shift how the audience feels/reacts (surprise, anger, conviction, urgency, identity tension).
2. audience_score (1-10): How valuable to THIS specific audience (relevance, practical lesson, pain-point frequency).
3. response_score (1-10): How strong the opportunity is to respond with a unique angle, correction, or testimony.

Also classify:
- segment: a short segment label (e.g. "Denouncement Testimony", "Audit Readiness", "EVV and Billing", "Pastor Critique", "Documentation Failure", etc.)
- response_format: one of "Quick Hit", "Standard Response", "Deep Dive", "Livestream Discussion", "YouTube Short", "Community Post", "Podcast Topic", "Ignore"
- why_it_matters: one short sentence
- suggested_angle: one short imperative sentence (e.g. "Give the biblical counterpoint", "Teach the compliance lesson")

Be honest with low scores when warranted. Differentiate the three scores; do not just copy one number across.`;

  const userPayload = videos.map((v, i) => ({
    idx: i,
    title: v.snippet?.title,
    channel: v.snippet?.channelTitle,
    description: (v.snippet?.description || "").slice(0, 400),
    views: v.statistics?.viewCount,
    comments: v.statistics?.commentCount,
    likes: v.statistics?.likeCount,
  }));

  const res = await fetch(
    "https://ai.gateway.lovable.dev/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: `Score these ${videos.length} videos:\n${
              JSON.stringify(userPayload)
            }`,
          },
        ],
        tools: [{
          type: "function",
          function: {
            name: "submit_scores",
            description: "Return scores for each video by idx",
            parameters: {
              type: "object",
              properties: {
                scores: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      idx: { type: "integer" },
                      emotional_score: { type: "integer" },
                      audience_score: { type: "integer" },
                      response_score: { type: "integer" },
                      segment: { type: "string" },
                      response_format: { type: "string" },
                      why_it_matters: { type: "string" },
                      suggested_angle: { type: "string" },
                    },
                    required: [
                      "idx",
                      "emotional_score",
                      "audience_score",
                      "response_score",
                      "segment",
                      "response_format",
                      "why_it_matters",
                      "suggested_angle",
                    ],
                  },
                },
              },
              required: ["scores"],
            },
          },
        }],
        tool_choice: { type: "function", function: { name: "submit_scores" } },
      }),
    },
  );

  if (!res.ok) {
    const t = await res.text();
    console.error("AI gateway error:", res.status, t);
    if (res.status === 429) throw new Error("RATE_LIMIT");
    if (res.status === 402) throw new Error("PAYMENT_REQUIRED");
    throw new Error(`AI scoring failed: ${t}`);
  }

  const data = await res.json();
  const args = data.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
  if (!args) return [];
  return JSON.parse(args).scores || [];
}

function finalLabel(priority: number, hasTrigger: boolean): string {
  if (hasTrigger && priority >= 8) return "Immediate Response";
  if (priority >= 9) return "Immediate Response";
  if (priority >= 7.5) return "Respond Soon";
  if (priority >= 6) return "Strong Opportunity";
  if (priority >= 4.5) return "Worth Testing";
  if (priority >= 3) return "Watchlist";
  return "Ignore";
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const __guard = await createAIGuard({ req, functionName: "youtube-opportunity-engine", model: "google/gemini-3-flash-preview" });
    if (__guard.quotaExceeded) return __guard.quotaResponse!;
    __guard.logUsage(false).catch(() => {});
    if (!YT_KEY) throw new Error("YOUTUBE_API_KEY not configured");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const body = await req.json();
    const profile: Profile = body.profile || "sacred_greeks";
    const customQuery: string | undefined = body.query;
    const days: number = body.days || 30;

    const queries = customQuery
      ? [customQuery]
      : (PROFILE_QUERIES[profile] || PROFILE_QUERIES.sacred_greeks);
    const publishedAfter = new Date(Date.now() - days * 86400000).toISOString();

    // Run searches in parallel (cap at 8 to balance coverage vs. quota)
    const searchResults = await Promise.all(
      queries.slice(0, 8).map((q) =>
        ytSearch(q, publishedAfter).catch((e) => {
          console.error("search err:", q, e.message);
          return { items: [] };
        })
      ),
    );

    // Dedupe video IDs
    const seen = new Set<string>();
    const allItems: any[] = [];
    for (const r of searchResults) {
      for (const item of (r.items || [])) {
        const id = item.id?.videoId;
        if (id && !seen.has(id)) {
          seen.add(id);
          allItems.push(item);
        }
      }
    }
    if (allItems.length === 0) {
      return new Response(JSON.stringify({ results: [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const ids = allItems.map((i) => i.id.videoId).slice(0, 30);
    const stats = await ytVideoStats(ids);
    const allVideos = stats.items || [];

    // Pre-AI snippet filter: drop videos whose title/description don't match profile parameters.
    // Saves AI credits and prevents off-topic results from ever reaching the UI.
    const passesSnippetFilter = (v: any): boolean => {
      const text = `${v.snippet?.title || ""} ${v.snippet?.description || ""} ${(v.snippet?.tags || []).join(" ")}`.toLowerCase();
      if (customQuery) {
        // Custom query: require at least one meaningful query word in the snippet.
        const words = customQuery.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
        return words.length === 0 || words.some((w) => text.includes(w));
      }
      if (profile === "sacred_greeks") {
        const hasBgloContext = hasAnyTerm(text, SACRED_GREEKS_BGLO_TERMS);
        const hasDenouncementLanguage = hasAnyTerm(text, SACRED_GREEKS_DENOUNCEMENT_TERMS);
        const hasStrongTrigger = SACRED_GREEKS_STRONG_TRIGGERS.some((t) => text.includes(t));
        return (hasBgloContext && hasDenouncementLanguage) || hasStrongTrigger;
      }
      if (profile === "dodd") {
        return DODD_TRIGGERS.some((t) => text.includes(t));
      }
      return true;
    };
    const videos = allVideos.filter(passesSnippetFilter);
    if (videos.length === 0) {
      return new Response(JSON.stringify({ results: [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Score in batches of 10 to stay under model context
    const scoreMap = new Map<number, any>();
    for (let i = 0; i < videos.length; i += 10) {
      const batch = videos.slice(i, i + 10);
      const scores = await aiScoreBatch(batch, profile);
      for (const s of scores) {
        scoreMap.set(i + s.idx, s);
      }
    }

    const results = videos.map((v: any, i: number) => {
      const score = scoreMap.get(i) || {
        emotional_score: 5,
        audience_score: 5,
        response_score: 5,
        segment: "Uncategorized",
        response_format: "Standard Response",
        why_it_matters: "",
        suggested_angle: "",
      };
      const text = `${v.snippet?.title || ""} ${v.snippet?.description || ""}`;
      const triggers = detectAutoTriggers(text, profile);
      const hasTrigger = triggers.length > 0;

      // Modifier logic
      const views = parseInt(v.statistics?.viewCount || "0");
      const comments = parseInt(v.statistics?.commentCount || "0");
      const engagementBoost = comments > 500 ? 0.5 : comments > 100 ? 0.25 : 0;
      const freshDate = new Date(v.snippet?.publishedAt || 0).getTime();
      const ageDays = (Date.now() - freshDate) / 86400000;
      const freshnessBoost = ageDays < 7 ? 0.5 : ageDays < 30 ? 0.25 : 0;
      const triggerBoost = hasTrigger ? 1.0 : 0;

      let priority =
        (score.emotional_score * 0.45 + score.audience_score * 0.30 +
          score.response_score * 0.25) +
        engagementBoost + freshnessBoost + triggerBoost;
      priority = Math.min(10, Math.max(1, priority));

      return {
        video_id: v.id,
        title: v.snippet?.title,
        channel: v.snippet?.channelTitle,
        published_at: v.snippet?.publishedAt,
        thumbnail: v.snippet?.thumbnails?.medium?.url,
        views,
        comments,
        likes: parseInt(v.statistics?.likeCount || "0"),
        emotional_score: score.emotional_score,
        audience_score: score.audience_score,
        response_score: score.response_score,
        priority: Math.round(priority * 10) / 10,
        priority_label: finalLabel(priority, hasTrigger),
        segment: score.segment,
        response_format: score.response_format,
        why_it_matters: score.why_it_matters,
        suggested_angle: score.suggested_angle,
        auto_triggers: triggers,
        high_alert: hasTrigger && (score.emotional_score >= 7 || priority >= 8),
        url: `https://youtube.com/watch?v=${v.id}`,
      };
    });

    // View-based tiering: exclude <450 views
    const tierOf = (views: number) => {
      if (views >= 10000) return 1;
      if (views >= 1000) return 2;
      if (views >= 450) return 3;
      return 99;
    };

    // Topical relevance gate (per profile) — drops off-topic videos even if they have high views.
    const SACRED_GREEKS_TOPIC_TERMS = [
      "fraternity",
      "fraternities",
      "sorority",
      "sororities",
      "bglo",
      "divine nine",
      "greek life",
      "greek letter",
      "alpha phi alpha",
      "kappa alpha psi",
      "omega psi phi",
      "phi beta sigma",
      "iota phi theta",
      "alpha kappa alpha",
      "delta sigma theta",
      "zeta phi beta",
      "sigma gamma rho",
      "aka",
      "ques",
      "deltas",
      "pledge",
      "hazing",
      "renounce",
      "denounce",
      "christian fraternity",
      "christian sorority",
      "leaving my",
      "i left my",
    ];
    const DODD_TOPIC_TERMS = [
      "dodd",
      "medicaid",
      "waiver",
      "evv",
      "compliance",
      "audit",
      "citation",
      "provider",
      "dsp",
      "ohio",
      "agency",
    ];
    const isTopicallyRelevant = (r: any) => {
      const text = `${r.title || ""} ${r.segment || ""} ${
        r.why_it_matters || ""
      } ${r.suggested_angle || ""}`.toLowerCase();
      if (profile === "sacred_greeks") {
        const hasBgloContext = hasAnyTerm(text, SACRED_GREEKS_BGLO_TERMS);
        const hasDenouncementLanguage = hasAnyTerm(
          text,
          SACRED_GREEKS_DENOUNCEMENT_TERMS,
        );
        const hasStrongTrigger = (r.auto_triggers || []).some((
          trigger: string,
        ) => SACRED_GREEKS_STRONG_TRIGGERS.includes(trigger));
        return (hasBgloContext && hasDenouncementLanguage) || hasStrongTrigger;
      }

      const terms = profile === "dodd"
        ? DODD_TOPIC_TERMS
        : [...SACRED_GREEKS_TOPIC_TERMS, ...DODD_TOPIC_TERMS];
      const hasTopicWord = terms.some((t) => text.includes(t));
      const hasTrigger = (r.auto_triggers || []).length > 0;
      return hasTopicWord || hasTrigger;
    };

    const filtered = results
      .filter((r) => r.views >= 450)
      .filter(isTopicallyRelevant)
      .map((r) => ({
        ...r,
        view_tier: tierOf(r.views),
        tier_label: tierOf(r.views) === 1
          ? "Viral"
          : tierOf(r.views) === 2
          ? "High Views"
          : "Emerging",
      }))
      // Sort by relevance/priority first; views are a tiebreaker, NOT the primary axis.
      .sort((a, b) => {
        if (b.priority !== a.priority) return b.priority - a.priority;
        return b.views - a.views;
      });

    // Cap at top 7 (minimum 5 if available) to save credits and reduce noise
    const topResults = filtered.slice(0, 7);

    return new Response(JSON.stringify({ results: topResults }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    const msg = e?.message || "Unknown error";
    console.error("opportunity engine error:", msg);
    const status = msg === "RATE_LIMIT"
      ? 429
      : msg === "PAYMENT_REQUIRED"
      ? 402
      : 500;
    return new Response(JSON.stringify({ error: msg }), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

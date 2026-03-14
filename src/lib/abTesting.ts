import { supabase } from "@/integrations/supabase/client";

const VISITOR_KEY = "cl_visitor_id";

function getVisitorId(): string {
  let id = localStorage.getItem(VISITOR_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(VISITOR_KEY, id);
  }
  return id;
}

export interface ABTest {
  id: string;
  name: string;
  page_path: string;
  element: string;
  variant_a: string;
  variant_b: string;
  is_active: boolean;
  winner: string | null;
}

// Get variant assignment for a test (deterministic per visitor)
export function getVariant(testId: string): "a" | "b" {
  const visitorId = getVisitorId();
  // Simple hash-based assignment
  let hash = 0;
  const str = `${testId}-${visitorId}`;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return Math.abs(hash) % 2 === 0 ? "a" : "b";
}

export async function trackABEvent(testId: string, variant: string, eventType: "impression" | "conversion") {
  try {
    await supabase.from("ab_test_events" as any).insert({
      test_id: testId,
      variant,
      event_type: eventType,
      visitor_id: getVisitorId(),
    });
  } catch (e) {
    console.debug("AB tracking failed:", e);
  }
}

export async function getActiveTests(pagePath: string): Promise<ABTest[]> {
  const { data } = await supabase
    .from("ab_tests" as any)
    .select("*")
    .eq("page_path", pagePath)
    .eq("is_active", true);
  return (data || []) as unknown as ABTest[];
}

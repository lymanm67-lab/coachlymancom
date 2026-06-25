import { lazy, Suspense, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

const NewsletterIssuePage = lazy(() => import("@/pages/NewsletterIssuePage"));
const NewsletterIssue = lazy(() => import("@/pages/NewsletterIssue"));

/**
 * Routes /newsletter/:slug to the DB-backed page when the slug exists in
 * `newsletter_issues` (published), otherwise falls back to the legacy static
 * NewsletterIssue page.
 */
export default function NewsletterIssueRouter() {
  const { slug } = useParams<{ slug: string }>();
  const [source, setSource] = useState<"db" | "static" | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      if (!slug) {
        setSource("static");
        return;
      }
      const { data } = await supabase
        .from("newsletter_issues")
        .select("slug")
        .eq("slug", slug)
        .eq("published", true)
        .maybeSingle();
      if (!alive) return;
      setSource(data ? "db" : "static");
    })();
    return () => {
      alive = false;
    };
  }, [slug]);

  if (!source) {
    return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading…</div>;
  }
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading…</div>}>
      {source === "db" ? <NewsletterIssuePage /> : <NewsletterIssue />}
    </Suspense>
  );
}

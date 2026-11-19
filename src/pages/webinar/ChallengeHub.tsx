import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

interface Hub { title: string; description: string | null; days: { day: number | null; slug: string; title: string; subtitle: string | null }[] }

export default function ChallengeHub() {
  const { slug = "" } = useParams();
  const [hub, setHub] = useState<Hub | null | undefined>(undefined);
  useEffect(() => { supabase.rpc("get_public_challenge", { _slug: slug }).then(({ data }) => setHub((data as any) ?? null)); }, [slug]);
  if (hub === undefined) return <div className="min-h-screen bg-background" />;
  if (!hub) return <div className="min-h-screen grid place-items-center text-muted-foreground">This challenge is not available.</div>;
  return (
    <main className="min-h-screen bg-background text-foreground">
      <section className="mx-auto max-w-3xl px-6 py-16 space-y-8">
        <div>
          <p className="text-sm uppercase tracking-widest text-primary font-semibold">Free challenge</p>
          <h1 className="mt-3 text-4xl md:text-5xl font-bold leading-tight">{hub.title}</h1>
          {hub.description && <p className="mt-4 whitespace-pre-line text-lg text-muted-foreground">{hub.description}</p>}
        </div>
        <ol className="space-y-3">
          {hub.days.map((d, i) => (
            <li key={d.slug} className="rounded-xl border bg-card p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-primary">Day {d.day ?? i + 1}</p>
                <p className="text-lg font-semibold">{d.title}</p>
                {d.subtitle && <p className="text-sm text-muted-foreground">{d.subtitle}</p>}
              </div>
              <Button asChild><Link to={`/webinar/${d.slug}`}>Save my seat</Link></Button>
            </li>
          ))}
          {!hub.days.length && <p className="text-muted-foreground">Days will be added soon.</p>}
        </ol>
      </section>
    </main>
  );
}

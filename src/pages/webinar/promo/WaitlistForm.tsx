import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { parseWaitlist } from "@/lib/waitlistRules";

/** Shown on promo pages while the webinar is "Coming soon"; saves first name and email to the waitlist. */
export function WaitlistForm({ slug, id }: { slug: string; id: string }) {
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "done" | "already">("idle");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const p = parseWaitlist({ slug, firstName, email });
    if ("error" in p) return setError(p.error);
    setState("saving");
    const { data, error: err } = await supabase.functions.invoke("webinar-waitlist", { body: { ...p.value, website } });
    if (err || data?.error) { setState("idle"); return setError(data?.error ?? "Could not save. Please try again."); }
    setState(data?.already ? "already" : "done");
  };

  if (state === "done" || state === "already") {
    return (
      <div role="status" className="rounded-xl border border-white/15 bg-white/5 p-4 max-w-md">
        <p className="font-semibold text-white">{state === "done" ? "You're on the waitlist." : "You're already on the waitlist."}</p>
        <p className="text-sm text-white/65 mt-1">We'll email you as soon as seats open.</p>
      </div>
    );
  }
  return (
    <form onSubmit={submit} className="space-y-2 max-w-md" aria-label="Join the waitlist">
      <p className="text-sm text-white/70">Opening soon. Join the waitlist and we'll email you when seats open.</p>
      <div className="flex flex-col sm:flex-row gap-2">
        <Input id={`${id}-name`} aria-label="First name" placeholder="First name" value={firstName} maxLength={60}
          onChange={(e) => setFirstName(e.target.value)} className="bg-white/10 border-white/20 text-white placeholder:text-white/50" />
        <Input id={`${id}-email`} aria-label="Email" type="email" placeholder="Email" value={email} maxLength={255}
          onChange={(e) => setEmail(e.target.value)} className="bg-white/10 border-white/20 text-white placeholder:text-white/50" />
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)}
        className="hidden" aria-hidden="true" />
      <Button type="submit" size="lg" disabled={state === "saving"} className="text-base px-8">
        {state === "saving" ? "Saving..." : "Join the waitlist"}
      </Button>
      {error && <p className="text-sm text-destructive-foreground bg-destructive/80 rounded px-2 py-1">{error}</p>}
    </form>
  );
}

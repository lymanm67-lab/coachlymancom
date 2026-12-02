import { Suspense, useEffect, useState, type ReactNode, type FormEvent } from "react";
import { useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ExternalLink, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { canUsePrivateBulletin } from "@/lib/ebnMembersOnly";
import { EBN_LINKS } from "@/lib/ebnLinks";

/** Public closure. No member registration or automatic self-join requests. */
export default function EBNMembersOnly({ children }: { children: ReactNode }) {
  const loc = useLocation();
  const [allowed, setAllowed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showLogin, setShowLogin] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const check = async () => {
      if (active) { setAllowed(false); setLoading(true); }
      try {
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (!user || authError) return;
        const { data: level, error: levelError } = await supabase.rpc("ebn_my_level");
        if (active && !levelError) setAllowed(canUsePrivateBulletin(user.email, level));
      } finally {
        if (active) setLoading(false);
      }
    };
    void check();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => { setTimeout(() => void check(), 0); });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  const signIn = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError("");
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false); setPassword("");
    if (signInError) setError("Unable to sign in. Check your email and password.");
    else {
      const { data: { user } } = await supabase.auth.getUser();
      const { data: level } = await supabase.rpc("ebn_my_level");
      if (!canUsePrivateBulletin(user?.email, level)) setError("This site is currently available to its owner only.");
    }
  };

  if (allowed) return <Suspense fallback={<main className="min-h-screen bg-background p-12 text-foreground">Loading...</main>}>{children}</Suspense>;
  const title = "Alumni Bulletin | Public access paused";
  const description = "Alumni Bulletin is closed to public access. Please visit Ohio University or the official Ebony Bobcat Network website for information.";
  const url = `https://www.coachlyman.com${loc.pathname === "/" ? "/ebn" : loc.pathname}`;
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-16 text-foreground">
      <Helmet>
        <title>{title}</title><meta name="description" content={description} />
        <meta name="robots" content="noindex, nofollow" /><link rel="canonical" href={url} />
        <meta property="og:title" content={title} /><meta property="og:description" content={description} />
        <meta property="og:type" content="website" /><meta property="og:url" content={url} />
        <meta name="twitter:card" content="summary" />
      </Helmet>
      <section className="w-full max-w-xl text-center">
        <Lock className="mx-auto mb-6 h-9 w-9 text-muted-foreground" aria-hidden="true" />
        <h1 className="text-3xl font-bold">Alumni Bulletin</h1>
        <p className="mt-5 text-lg">This website is currently closed to public access.</p>
        <p className="mt-3 text-muted-foreground">Please visit Ohio University or the official Ebony Bobcat Network website for information and updates.</p>
        <nav aria-label="Official websites" className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild><a href="https://www.ohio.edu/">Ohio University <ExternalLink className="ml-2 h-4 w-4" /></a></Button>
          <Button asChild variant="outline"><a href={EBN_LINKS.nationalEbn}>Ebony Bobcat Network <ExternalLink className="ml-2 h-4 w-4" /></a></Button>
        </nav>
        {!loading && <Button variant="link" className="mt-10 text-muted-foreground" onClick={() => setShowLogin(!showLogin)}>Owner sign in</Button>}
        {showLogin && <form onSubmit={signIn} className="mx-auto mt-5 max-w-sm space-y-4 text-left">
          <div><Label htmlFor="owner-email">Email</Label><Input id="owner-email" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} /></div>
          <div><Label htmlFor="owner-password">Password</Label><Input id="owner-password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} /></div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button className="w-full" type="submit" disabled={busy}>{busy ? "Signing in..." : "Sign in"}</Button>
        </form>}
      </section>
    </main>
  );
}
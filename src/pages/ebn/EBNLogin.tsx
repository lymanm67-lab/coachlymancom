import EBNSeo from "@/components/ebn/EBNSeo";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import EBNShell from "@/components/ebn/EBNShell";
import { safeEbnNext } from "@/lib/ebnMembersOnly";

type Mode = "signin" | "signup" | "forgot";

export default function EBNLogin() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const afterLogin = safeEbnNext(params.get("next")) ?? (params.get("next") === "report" ? "/ebn/my-hub?submit=report" : "/ebn/my-hub");
  const [mode, setMode] = useState<Mode>(params.get("mode") === "signup" ? "signup" : "signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    if (mode === "forgot") {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/ebn/set-password` });
      setBusy(false);
      if (error) return toast.error(error.message);
      toast.success("Check your email for a link to set a new password.");
      return setMode("signin");
    }
    if (mode === "signup") {
      if (name.trim().length < 2) { setBusy(false); return toast.error("Please enter your name."); }
      if (password.length < 8) { setBusy(false); return toast.error("Use at least 8 characters for your password."); }
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { emailRedirectTo: `${window.location.origin}${afterLogin}`, data: { full_name: name.trim() } },
      });
      setBusy(false);
      if (error) return toast.error(error.message);
      if (data.session) return nav(afterLogin);
      return setSentTo(email.trim());
    }
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) return toast.error(/confirm/i.test(error.message) ? "Please confirm your email first. Check your inbox for the link." : "Email or password is not right.");
    nav(afterLogin);
  };

  const heading = mode === "forgot" ? "Reset your password" : mode === "signup" ? "Create your account" : "Member login";

  return (
    <EBNShell title={heading}>
      <EBNSeo page="login" />
      <div className="mx-auto max-w-md rounded-2xl border border-emerald-800 bg-emerald-950/60 p-8">
        {sentTo ? (
          <div>
            <h1 className="text-2xl font-extrabold">Check your email</h1>
            <p className="mt-3 text-emerald-200">We sent a confirmation link to <b>{sentTo}</b>. Tap it to finish signing up. Your membership then waits for approval, and we will email you once you are in.</p>
            <p className="mt-3 text-sm text-emerald-300">Don't see it? Check your spam or promotions folder.</p>
            <Button variant="outline" className="mt-6 w-full bg-white text-stone-900" onClick={() => { setSentTo(null); setMode("signin"); }}>Back to sign in</Button>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-extrabold">{heading}</h1>
            <p className="mt-1 text-sm text-emerald-300">
              {mode === "signup"
                ? "The Alumni Bulletin is members only. Create your account and confirm your email, then a chapter leader will approve your membership. You will get an email once you are in."
                : mode === "forgot" ? "Enter your email and we'll send you a reset link." : "Welcome back, Bobcat."}
            </p>
            <form onSubmit={submit} className="mt-6 space-y-4">
              {mode === "signup" && <div><Label htmlFor="nm">Your name</Label><Input id="nm" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className="mt-1 bg-white text-stone-900" /></div>}
              <div><Label htmlFor="em">Email</Label><Input id="em" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 bg-white text-stone-900" /></div>
              {mode !== "forgot" && <div><Label htmlFor="pw">Password</Label><Input id="pw" type="password" required minLength={mode === "signup" ? 8 : undefined} autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 bg-white text-stone-900" /></div>}
              <Button type="submit" disabled={busy} className="w-full">{busy ? "Please wait..." : mode === "forgot" ? "Send reset link" : mode === "signup" ? "Create account" : "Sign in"}</Button>
            </form>
            {mode === "signin" && (
              <div className="mt-6 rounded-xl border border-amber-400/40 bg-amber-400/10 p-4">
                <p className="text-sm font-semibold text-amber-200">First time here?</p>
                <p className="mt-1 text-sm text-emerald-200">Create a free account to upload reports, photos and more.</p>
                <Button type="button" variant="outline" className="mt-3 w-full bg-white text-stone-900" onClick={() => setMode("signup")}>Sign up</Button>
              </div>
            )}
            <div className="mt-4 flex flex-wrap gap-4 text-sm">
              {mode !== "signin" && <button type="button" className="underline text-emerald-300" onClick={() => setMode("signin")}>{mode === "signup" ? "Already have an account? Sign in" : "Back to sign in"}</button>}
              {mode === "signin" && <button type="button" className="underline text-emerald-300" onClick={() => setMode("forgot")}>Forgot password?</button>}
            </div>
          </>
        )}
      </div>
    </EBNShell>
  );
}

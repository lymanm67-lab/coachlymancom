import EBNSeo from "@/components/ebn/EBNSeo";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import EBNShell from "@/components/ebn/EBNShell";

export default function EBNLogin() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const afterLogin = params.get("next") === "report" ? "/ebn/my-hub?submit=report" : "/ebn/my-hub";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [forgot, setForgot] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    if (forgot) {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/ebn/set-password` });
      setBusy(false);
      if (error) return toast.error(error.message);
      toast.success("Check your email for a link to set a new password.");
      return setForgot(false);
    }
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) return toast.error("Email or password is not right.");
    nav(afterLogin);
  };

  return (
    <EBNShell title="Member login">
      <EBNSeo page="login" />
      <div className="mx-auto max-w-md rounded-2xl border border-emerald-800 bg-emerald-950/60 p-8">
        <h1 className="text-2xl font-extrabold">{forgot ? "Reset your password" : "Member login"}</h1>
        <p className="mt-1 text-sm text-emerald-300">Members join by invitation. Check your email for your invite link.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div><Label htmlFor="em">Email</Label><Input id="em" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 bg-white text-stone-900" /></div>
          {!forgot && <div><Label htmlFor="pw">Password</Label><Input id="pw" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 bg-white text-stone-900" /></div>}
          <Button type="submit" disabled={busy} className="w-full">{busy ? "Please wait..." : forgot ? "Send reset link" : "Sign in"}</Button>
        </form>
        <button className="mt-4 text-sm underline text-emerald-300" onClick={() => setForgot(!forgot)}>{forgot ? "Back to sign in" : "Forgot password?"}</button>
      </div>
    </EBNShell>
  );
}

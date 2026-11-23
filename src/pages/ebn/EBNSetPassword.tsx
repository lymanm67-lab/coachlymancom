import EBNSeo from "@/components/ebn/EBNSeo";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import EBNShell from "@/components/ebn/EBNShell";

// Landing page for invite and password-reset links.
export default function EBNSetPassword() {
  const nav = useNavigate();
  const [ready, setReady] = useState(false);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => { if (s) setReady(true); });
    supabase.auth.getSession().then(({ data }) => { if (data.session) setReady(true); });
    return () => sub.subscription.unsubscribe();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.length < 8) return toast.error("Use at least 8 characters.");
    if (pw !== pw2) return toast.error("The passwords don't match.");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Password saved. Welcome to the Akron-Canton Alumni Bulletin!");
    nav("/ebn/my-hub");
  };

  return (
    <EBNShell title="Set your password">
      <EBNSeo page="setPassword" />
      <div className="mx-auto max-w-md rounded-2xl border border-emerald-800 bg-emerald-950/60 p-8">
        <h1 className="text-2xl font-extrabold">Set your password</h1>
        {!ready ? (
          <p className="mt-3 text-emerald-300">Open this page from the link in your invite or reset email. If the link expired, use "Forgot password" on the <a className="underline" href="/ebn/login">login page</a>.</p>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <div><Label htmlFor="p1">New password</Label><Input id="p1" type="password" value={pw} onChange={(e) => setPw(e.target.value)} className="mt-1 bg-white text-stone-900" /></div>
            <div><Label htmlFor="p2">Confirm password</Label><Input id="p2" type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} className="mt-1 bg-white text-stone-900" /></div>
            <Button type="submit" disabled={busy} className="w-full">{busy ? "Saving..." : "Save password"}</Button>
          </form>
        )}
      </div>
    </EBNShell>
  );
}

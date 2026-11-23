import { Suspense, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import EBNShell from "@/components/ebn/EBNShell";
import { useEbnMember } from "@/hooks/useEbnMember";
import { isEbnOpenPath } from "@/lib/ebnMembersOnly";
import { EBN_THEME } from "@/lib/ebnLinks";

/** Shows Hub pages only to signed-in, approved members; open pages pass straight through. */
export default function EBNMembersOnly({ children }: { children: ReactNode }) {
  const loc = useLocation();
  // Pages load on demand; this boundary keeps that wait inside the page so the page fade-in
  // above is never hidden mid-animation (which left signed-in members on a blank screen).
  const page = <Suspense fallback={<Loading />}>{children}</Suspense>;
  if (isEbnOpenPath(loc.pathname)) return page;
  return <Gate>{page}</Gate>;
}

function Loading() {
  return <EBNShell title="Alumni Bulletin"><p className="py-16 text-center">Loading...</p></EBNShell>;
}

function Gate({ children }: { children: ReactNode }) {
  const loc = useLocation();
  const nav = useNavigate();
  const { user, rank, loading, joinStatus } = useEbnMember();
  if (loading) return <Loading />;
  if (user && rank >= 1) return <>{children}</>;

  const next = encodeURIComponent(loc.pathname + loc.search + loc.hash);
  const signOut = async () => { await supabase.auth.signOut(); nav("/ebn/login"); };
  return (
    <EBNShell title="Members only">
      <div className="mx-auto max-w-lg rounded-2xl border border-emerald-800 bg-emerald-950/60 p-8 text-center">
        <Lock className="mx-auto h-8 w-8" style={{ color: EBN_THEME.GOLD }} aria-hidden />
        {!user ? (
          <>
            <h1 className="mt-3 text-2xl font-extrabold">The Alumni Bulletin is for members</h1>
            <p className="mt-2 text-emerald-200">Please sign in to continue. New here? Create an account and we will let you in once your membership is approved.</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Button asChild><Link to={`/ebn/login?next=${next}`}>Sign in</Link></Button>
              <Button asChild variant="outline" className="bg-white text-stone-900"><Link to={`/ebn/login?mode=signup&next=${next}`}>Request access</Link></Button>
            </div>
          </>
        ) : !user.email_confirmed_at ? (
          <>
            <h1 className="mt-3 text-2xl font-extrabold">Please confirm your email</h1>
            <p className="mt-2 text-emerald-200">We sent a link to <b>{user.email}</b>. Tap it, then come back here.</p>
            <Button variant="outline" className="mt-6 bg-white text-stone-900" onClick={signOut}>Sign out</Button>
          </>
        ) : joinStatus === "declined" ? (
          <>
            <h1 className="mt-3 text-2xl font-extrabold">Membership not approved</h1>
            <p className="mt-2 text-emerald-200">Your request for {user.email} was not approved. Email ebnakroncanton@gmail.com if you think this is a mistake.</p>
            <Button variant="outline" className="mt-6 bg-white text-stone-900" onClick={signOut}>Sign out</Button>
          </>
        ) : (
          <>
            <h1 className="mt-3 text-2xl font-extrabold">Waiting for approval</h1>
            <p className="mt-2 text-emerald-200">Thanks for signing up. Your membership for <b>{user.email}</b> is waiting for approval. You will get an email as soon as you are approved.</p>
            <Button variant="outline" className="mt-6 bg-white text-stone-900" onClick={signOut}>Sign out</Button>
          </>
        )}
        <div className="mt-8 border-t border-emerald-800 pt-5 text-sm text-emerald-200">
          <p>Open to everyone:</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <Link to="/ebn/tbar/survey" className="rounded-full border border-emerald-600 px-4 py-1.5 font-bold hover:bg-emerald-900/40">T-BAR interest survey</Link>
            <Link to="/ebn/tbar-committee" className="rounded-full border border-emerald-600 px-4 py-1.5 font-bold hover:bg-emerald-900/40">Join a T-BAR committee</Link>
          </div>
        </div>
      </div>
    </EBNShell>
  );
}

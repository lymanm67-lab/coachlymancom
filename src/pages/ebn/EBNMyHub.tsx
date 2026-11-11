import EBNSeo from "@/components/ebn/EBNSeo";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import EBNShell from "@/components/ebn/EBNShell";
import { AlumniDirectory, MyDirectoryProfile } from "@/components/ebn/EBNDirectoryPanels";
import { useEbnMember } from "@/hooks/useEbnMember";
import TbarCommitteePlanner from "@/components/ebn/TbarCommitteePlanner";
import TbarSurveyResults from "@/components/ebn/TbarSurveyResults";
import { ApprovalQueue, InvitationsPanel, MembersAdmin, MySubmissions, SharedReports, SubmitForms } from "@/components/ebn/EBNMemberPanels";

export default function EBNMyHub() {
  const nav = useNavigate();
  const { user, level, rank, loading } = useEbnMember();
  const [refresh, setRefresh] = useState(0);
  const [params] = useSearchParams();
  const wantsVideo = params.get("submit") === "video";
  const wantsReport = params.get("submit") === "report" || wantsVideo;
  const canSubmit = !loading && !!level && rank >= 2;

  useEffect(() => {
    if (wantsReport && canSubmit) document.getElementById("submit")?.scrollIntoView({ behavior: "smooth" });
  }, [wantsReport, canSubmit]);

  useEffect(() => {
    if (canSubmit && window.location.hash === "#tbar-simulator") {
      setTimeout(() => document.getElementById("tbar-simulator")?.scrollIntoView({ behavior: "smooth" }), 300);
    }
  }, [canSubmit]);

  if (loading) return <EBNShell title="My Hub"><p>Loading...</p></EBNShell>;
  if (!user) return (
    <EBNShell title="My Hub">
      <EBNSeo page="myHub" />
      <div className="mx-auto max-w-md rounded-2xl border border-emerald-800 bg-emerald-950/60 p-8 text-center">
        <h1 className="text-2xl font-extrabold">Upload reports, photos and more</h1>
        <p className="mt-2 text-emerald-200">Sign in, or create a free account if this is your first time.</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Button asChild><Link to={wantsReport ? "/ebn/login?next=report&mode=signup" : "/ebn/login?mode=signup"}>Sign up</Link></Button>
          <Button asChild variant="outline" className="bg-white text-stone-900"><Link to={wantsReport ? "/ebn/login?next=report" : "/ebn/login"}>Sign in</Link></Button>
        </div>
      </div>
    </EBNShell>
  );
  if (!level) return (
    <EBNShell title="My Hub">
      <EBNSeo page="myHub" />
      <p>{user.email_confirmed_at
        ? `We couldn't open the member area for ${user.email} yet. Please refresh the page, or email ebnakroncanton@gmail.com for help.`
        : `Please confirm your email (${user.email}) using the link we sent, then come back here.`}</p>
    </EBNShell>
  );

  return (
    <EBNShell title="My Hub">
      <EBNSeo page="myHub" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold">My Hub</h1>
          <p className="text-sm text-emerald-300">{user.email} · <span className="capitalize">{level}</span></p>
        </div>
        <Button variant="outline" className="bg-white text-stone-900" onClick={async () => { await supabase.auth.signOut(); nav("/ebn/login"); }}>Sign out</Button>
      </div>
      <div className="mt-8 space-y-6">
        {rank >= 4 && <ApprovalQueue />}
        {rank >= 4 && <InvitationsPanel />}
        {rank >= 2 && <SubmitForms rank={rank} initialTab={wantsVideo ? "video" : wantsReport ? "report" : "photo"} onDone={() => setRefresh((n) => n + 1)} />}
        {rank >= 2 && <MySubmissions refresh={refresh} />}
        {rank >= 3 && <TbarCommitteePlanner />}
        {rank >= 3 && <TbarSurveyResults />}
        <MyDirectoryProfile userId={user.id} email={user.email ?? ""} />
        <AlumniDirectory />
        <SharedReports />
        {rank >= 5 && <MembersAdmin />}
      </div>
    </EBNShell>
  );
}

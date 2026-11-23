import EBNSeo from "@/components/ebn/EBNSeo";
import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import EBNShell from "@/components/ebn/EBNShell";
import { AlumniDirectory, MyDirectoryProfile } from "@/components/ebn/EBNDirectoryPanels";
import { useEbnMember } from "@/hooks/useEbnMember";
import TbarCommitteePlanner from "@/components/ebn/TbarCommitteePlanner";
import TbarSurveyResults from "@/components/ebn/TbarSurveyResults";
import { ChevronDown } from "lucide-react";
import { EBN_THEME } from "@/lib/ebnLinks";
import { useEbnPrintMode } from "@/lib/ebnPrint";
import { ApprovalQueue, GroupMePanel, JoinRequestsPanel, HeadshotsPanel, InvitationsPanel, MembersAdmin, MySubmissions, SharedReports, SubmitForms } from "@/components/ebn/EBNMemberPanels";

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
      {rank >= 3 && (
        <div className="mt-8 space-y-6">
          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>Start here</p>
          {rank >= 4 && <HubGroup title="Member requests" sub="Approve or decline people asking to join" defaultOpen><JoinRequestsPanel /></HubGroup>}
          {rank >= 4 && <HubGroup title="Approval queue" sub="Review member submissions" defaultOpen><ApprovalQueue /></HubGroup>}
          <HubGroup title="T-BAR survey results" sub="Totals, charts and comments"><TbarSurveyResults /></HubGroup>
          <HubGroup title="T-BAR cash plan and simulator" sub="Budget, tickets and sponsors"><TbarCommitteePlanner /></HubGroup>
        </div>
      )}
      <div className="mt-8 space-y-4">
        <HubGroup title="T-BAR" sub="Reunion page, survey and committee sign-up">
          <LinkRow links={[["T-BAR 2028 page", "/ebn/tbar"], ["Survey results on the T-BAR page", "/ebn/tbar#survey-results"], ["Take the survey", "/ebn/tbar/survey"], ["Join a T-BAR committee", "/ebn/tbar-committee"]]} />
          {rank >= 4 && <GroupMePanel group="tbar" />}
          {rank >= 4 && <HeadshotsPanel />}
        </HubGroup>
        <HubGroup title="Chapter" sub="Agendas, events, documents and shared reports">
          <LinkRow links={[["Agendas", "/ebn/agendas"], ["Events and calendar", "/ebn/events"], ["Documents", "/ebn/documents"], ["Photos", "/ebn/photos"], ["Videos", "/ebn/videos"]]} />
          {rank >= 5 && (
            <Link to="/admin/ebn/content?tab=events" className="inline-flex rounded-full px-4 py-1.5 text-sm font-bold text-stone-900" style={{ background: GOLD }}>Manage and add events</Link>
          )}
          {rank >= 4 && <GroupMePanel group="chapter" />}
          <SharedReports />
        </HubGroup>
        {rank >= 2 && (
          <HubGroup title="Content" sub="Upload photos, reports and videos, and track what you sent" defaultOpen={wantsReport}>
            <SubmitForms rank={rank} initialTab={wantsVideo ? "video" : wantsReport ? "report" : "photo"} onDone={() => setRefresh((n) => n + 1)} />
            <MySubmissions refresh={refresh} />
          </HubGroup>
        )}
        <HubGroup title="Members" sub={rank >= 4 ? "Your profile, alumni directory, invitations and member levels" : "Your profile and the alumni directory"}>
          <MyDirectoryProfile userId={user.id} email={user.email ?? ""} />
          <AlumniDirectory />
          {rank >= 4 && <InvitationsPanel />}
          {rank >= 5 && <MembersAdmin />}
        </HubGroup>
      </div>
    </EBNShell>
  );
}

const { GOLD } = EBN_THEME;

/** An open/close group of My Hub tools; printing opens it so paper copies are complete. */
function HubGroup({ title, sub, defaultOpen = false, children }: { title: string; sub: string; defaultOpen?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  const P = useEbnPrintMode();
  useEffect(() => { if (defaultOpen) setOpen(true); }, [defaultOpen]);
  return (
    <section className="rounded-2xl border border-emerald-800 bg-emerald-950/40">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 p-5 text-left">
        <div>
          <h2 className="text-xl font-extrabold">{title}</h2>
          <p className="text-sm text-emerald-300">{sub}</p>
        </div>
        <ChevronDown className={`h-5 w-5 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} style={{ color: GOLD }} />
      </button>
      {(open || P) && <div className="space-y-6 px-5 pb-5">{children}</div>}
    </section>
  );
}

function LinkRow({ links }: { links: [string, string][] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {links.map(([label, to]) => (
        <Link key={to} to={to} className="rounded-full border border-emerald-600 px-4 py-1.5 text-sm font-bold hover:bg-emerald-900/40">{label}</Link>
      ))}
    </div>
  );
}

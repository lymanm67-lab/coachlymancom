import EBNSeo from "@/components/ebn/EBNSeo";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import EBNShell from "@/components/ebn/EBNShell";
import { AlumniDirectory, MyDirectoryProfile } from "@/components/ebn/EBNDirectoryPanels";
import { useEbnMember } from "@/hooks/useEbnMember";
import { ApprovalQueue, MembersAdmin, MySubmissions, SharedReports, SubmitForms } from "@/components/ebn/EBNMemberPanels";

export default function EBNMyHub() {
  const nav = useNavigate();
  const { user, level, rank, loading } = useEbnMember();
  const [refresh, setRefresh] = useState(0);

  if (loading) return <EBNShell title="My Hub"><p>Loading...</p></EBNShell>;
  if (!user) return (
    <EBNShell title="My Hub">
      <EBNSeo page="myHub" />
      <p>Please <Link className="underline" to="/ebn/login">sign in</Link> to use the member area.</p>
    </EBNShell>
  );
  if (!level) return (
    <EBNShell title="My Hub">
      <EBNSeo page="myHub" />
      <p>Your account ({user.email}) doesn't have Bobcat Hub access yet. Ask Lyman or Kateri for an invite.</p>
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
        {rank >= 2 && <SubmitForms rank={rank} onDone={() => setRefresh((n) => n + 1)} />}
        {rank >= 2 && <MySubmissions refresh={refresh} />}
        <MyDirectoryProfile userId={user.id} email={user.email ?? ""} />
        <AlumniDirectory />
        <SharedReports />
        {rank >= 5 && <MembersAdmin />}
      </div>
    </EBNShell>
  );
}

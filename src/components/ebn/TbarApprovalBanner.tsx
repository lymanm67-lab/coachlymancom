import { useEffect, useState } from "react";
import { Bell, Check, EyeOff } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useEbnMember } from "@/hooks/useEbnMember";
import { EBN_THEME } from "@/lib/ebnLinks";

const { GOLD, DARK } = EBN_THEME;
type Pending = { id: string; name: string; email: string; committee: string | null; requested_role: string | null; created_at: string };

/** Gold notice for Hub approvers listing new T-BAR committee sign-ups awaiting approval. */
export default function TbarApprovalBanner({ onChange }: { onChange: () => void }) {
  const { user, rank } = useEbnMember();
  const [rows, setRows] = useState<Pending[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = async () => {
    const { data } = await supabase.from("ebn_volunteer_signups")
      .select("id,name,email,committee,requested_role,created_at")
      .eq("event_key", "tbar-committee").eq("review_status", "pending")
      .order("created_at", { ascending: true });
    setRows((data as Pending[]) ?? []);
  };
  useEffect(() => { if (rank >= 4) load(); }, [rank]);

  if (rank < 4 || (rows.length === 0 && !notice)) return null;

  const decide = async (id: string, status: "approved" | "hidden") => {
    setBusy(id); setError(null); setNotice(null);
    const { data, error: err } = await supabase.functions.invoke("ebn-hub", { body: { action: "tbar_review", id, status } });
    setBusy(null);
    if (err || data?.error) { setError(data?.error || "That didn't save. Please try again."); return; }
    setRows((r) => r.filter((x) => x.id !== id));
    if (status === "approved") {
      const seat = data?.role === "chair" ? " Their chair seat is now closed." : "";
      setNotice(data?.emailed ? `Approved and emailed.${seat}` : data?.emailsOff ? `Approved.${seat} Welcome emails are not turned on yet.` : `Approved.${seat} The emails didn't all go out.`);
      onChange();
    }
  };

  return (
    <section role="status" className="ebn-no-print mt-4 rounded-2xl border-2 p-4" style={{ borderColor: GOLD, backgroundColor: "rgba(240,193,75,0.12)" }}>
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-full" style={{ backgroundColor: GOLD, color: DARK }}><Bell className="h-4 w-4" /></span>
        <p className="font-extrabold" style={{ color: GOLD }}>
          {rows.length} new committee sign-up{rows.length === 1 ? "" : "s"} waiting for your approval
        </p>
      </div>
      <p className="mt-1 text-xs text-emerald-200">Only Hub approvers see this. Approve adds the person to the Members list on this page. Approving a chair request closes that chair seat. The person gets a welcome email, and their chair, Lyman, April and Danita get a note.</p>
      <ul className="mt-3 space-y-2">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-black/20 p-3">
            <span className="min-w-0">
              <span className="block font-bold">{r.name}{r.requested_role === "chair" && <span className="ml-2 rounded px-1.5 py-0.5 text-xs font-extrabold uppercase" style={{ backgroundColor: GOLD, color: DARK }}>Wants to chair</span>}</span>
              <span className="block text-xs text-emerald-200">
                {r.committee || "No committee chosen"} · {r.email} · {new Date(r.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
              </span>
            </span>
            <span className="flex gap-2">
              <button type="button" disabled={busy === r.id} onClick={() => decide(r.id, "approved")}
                className="flex items-center gap-1 rounded-md px-3 py-1.5 text-sm font-bold disabled:opacity-50" style={{ backgroundColor: GOLD, color: DARK }}>
                <Check className="h-4 w-4" /> Approve
              </button>
              <button type="button" disabled={busy === r.id} onClick={() => decide(r.id, "hidden")}
                className="flex items-center gap-1 rounded-md border border-emerald-600 px-3 py-1.5 text-sm font-bold text-emerald-100 disabled:opacity-50">
                <EyeOff className="h-4 w-4" /> Not now
              </button>
            </span>
          </li>
        ))}
      </ul>
      {notice && <p className="mt-2 text-sm font-bold text-emerald-200">{notice}</p>}
      {error && <p className="mt-2 text-sm font-bold text-red-300">{error}</p>}
    </section>
  );
}

import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ATTENDING, STEPS, type Attending } from "@/lib/meetingRsvpRules";
import { csvRow } from "@/lib/csvSafe";

type Row = { name: string | null; email: string; attending: Attending | null; questions: string | null; responded_at: string | null; sent_steps: string[] };

// December 1 replies and questions. The server shows the list only to Lyman and Kateri; everyone else sees nothing.
export default function TbarMeetingReplies() {
  const [rows, setRows] = useState<Row[] | null>(null);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) return;
      supabase.functions.invoke("ebn-meeting-rsvp", { body: { action: "list" } }).then(({ data: d }) => { if (d?.allowed) setRows(d.rows); });
    });
  }, []);
  if (!rows) return null;
  const n = (a: Attending | null) => rows.filter((r) => r.attending === a).length;
  const asked = rows.filter((r) => r.questions);
  const download = () => {
    const lines = [csvRow(["Name", "Email", "Attending", "Questions", "Replied"]), ...rows.map((r) => csvRow([r.name ?? "", r.email, r.attending ? ATTENDING[r.attending] : "No reply", r.questions ?? "", r.responded_at ?? ""]))];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
    a.download = "TBAR_Dec1_replies.csv"; a.click();
  };
  return (
    <div id="dec1-replies" className="mt-6 rounded-xl border border-emerald-700 p-4">
      <h4 className="font-bold">December 1 replies (only Lyman and Kateri see this)</h4>
      <p className="mt-1 text-sm text-emerald-200">
        {rows.length ? <>{n("yes")} yes, {n("maybe")} maybe, {n("no")} no, {n(null)} not yet. Reminders: {STEPS.map((s) => `${s.label.split(",")[1]?.trim() ?? s.label} ${rows.filter((r) => r.sent_steps.includes(s.key)).length}`).join(", ")}.</>
          : "No reminders have gone out yet. The first one sends Monday, November 23 at 9 AM Eastern."}
      </p>
      {asked.length > 0 && (
        <ul className="mt-3 space-y-2 text-sm">
          {asked.map((r) => <li key={r.email} className="rounded-md bg-black/20 p-2"><b>{r.name || r.email}</b>: <span className="whitespace-pre-wrap">{r.questions}</span></li>)}
        </ul>
      )}
      {rows.length > 0 && (
        <div className="mt-3 flex gap-2 print:hidden">
          <button type="button" onClick={download} className="rounded-md border border-emerald-500 px-3 py-1.5 text-sm font-semibold">Download replies (CSV)</button>
          <button type="button" onClick={() => window.print()} className="rounded-md border border-emerald-500 px-3 py-1.5 text-sm font-semibold">Print</button>
        </div>
      )}
    </div>
  );
}

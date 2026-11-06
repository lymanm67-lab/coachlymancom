import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

type Row = {
  id: string; first_name: string; last_name: string; email: string; cell_phone: string | null;
  sms_opt_in: boolean; city: string | null; grad_year: string | null; location_segment: string;
  t_bar_committee: boolean; notes: string | null; created_at: string;
};

export default function EBNMembers() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from("ebn_member_contacts").select("*").order("created_at", { ascending: false });
    setRows((data as Row[]) || []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const csv = () => {
    const head = ["First", "Last", "Email", "Cell", "Text OK", "City", "Grad year", "Area", "T-BAR", "Notes", "Submitted"];
    const lines = rows.map((r) => [r.first_name, r.last_name, r.email, r.cell_phone ?? "", r.sms_opt_in ? "yes" : "no", r.city ?? "", r.grad_year ?? "", r.location_segment, r.t_bar_committee ? "yes" : "no", r.notes ?? "", r.created_at]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","));
    const blob = new Blob([[head.join(","), ...lines].join("\n")], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "ebn-members.csv"; a.click();
  };

  const term = q.trim().toLowerCase();
  const shown = term ? rows.filter((r) => [r.first_name, r.last_name, `${r.first_name} ${r.last_name}`, r.email, r.cell_phone, r.city, r.grad_year, r.notes].some((v) => String(v ?? "").toLowerCase().includes(term))) : rows;
  const textCount = rows.filter((r) => r.sms_opt_in).length;

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">EBN Member Contacts</h1>
          <p className="text-muted-foreground">{rows.length} members, {textCount} want text reminders. Sign-up page: /ebn</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={load} disabled={loading}>Refresh</Button>
          <Button onClick={csv} disabled={!rows.length}>Download list</Button>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, email, phone, city, class year or status (Active / Expired)" className="max-w-xl" aria-label="Search members" />
        {term && <span className="text-sm text-muted-foreground">{shown.length} of {rows.length} shown</span>}
      </div>
      <div className="mt-4 overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left">
            <tr>{["Name", "Email", "Cell", "Texts", "Area", "T-BAR", "Notes", "Date"].map((h) => <th key={h} className="p-3">{h}</th>)}</tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="p-3 font-medium">{r.first_name} {r.last_name}</td>
                <td className="p-3">{r.email}</td>
                <td className="p-3">{r.cell_phone}</td>
                <td className="p-3">{r.sms_opt_in ? <Badge>Yes</Badge> : "No"}</td>
                <td className="p-3">{r.location_segment === "local" ? "Akron/Canton" : "Out of state"}</td>
                <td className="p-3">{r.t_bar_committee ? <Badge variant="secondary">Volunteer</Badge> : ""}</td>
                <td className="max-w-xs p-3 text-muted-foreground">{r.notes}</td>
                <td className="p-3 whitespace-nowrap">{new Date(r.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
            {!loading && rows.length > 0 && !shown.length && <tr><td colSpan={8} className="p-6 text-center text-muted-foreground">No members match your search.</td></tr>}
            {!loading && !rows.length && <tr><td colSpan={8} className="p-6 text-center text-muted-foreground">No sign-ups yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import EBNSeo from "@/components/ebn/EBNSeo";
import EBNShell from "@/components/ebn/EBNShell";
import { Link } from "react-router-dom";
import { EBN_THEME } from "@/lib/ebnLinks";
import bylaws from "@/assets/ebn-docs/ebn_bylaws_2026.pdf.asset.json";
import sept9 from "@/assets/ebn-docs/ebn_agenda_sept9_2026.pdf.asset.json";
import aug12 from "@/assets/ebn-docs/exec_committee_aug12.pdf.asset.json";
import dec1 from "@/assets/ebn-docs/tbar_dec1_agenda.pdf.asset.json";

const { GOLD, CARD } = EBN_THEME;

const NOTES = [
  { date: "December 1, 2026", title: "T-BAR Committee Meeting: Agenda and Chair Duties", recap: "Forming the T-BAR planning committee, nominating nine chairs and setting first priorities for the August 25 to 27, 2028 reunion.", url: dec1.url },
  { date: "September 9, 2026", title: "General Meeting Agenda", recap: "Launched the affiliate year: dues, joining the OU Bobcat Network, the National Conference and the annual calendar.", url: sept9.url },
  { date: "August 12, 2026", title: "Executive Committee Meeting", recap: "Planned the General Meeting: membership and dues, Bobcat Network, conference registration, bus interest to Washington, DC, and the yearly calendar.", url: aug12.url },
];

export default function EBNDocuments() {
  return (
    <EBNShell title="Bylaws & Meeting Notes">
      <EBNSeo page="documents" />
      <h1 className="text-3xl font-extrabold">Bylaws & Meeting Notes</h1>
      <p className="mt-2 text-emerald-100">Official documents of the Akron Canton EBN Affiliate.</p>
      <Link to="/ebn/my-hub?submit=report" className="mt-4 inline-block rounded-md px-4 py-2 font-bold" style={{ backgroundColor: GOLD, color: EBN_THEME.DARK }}>Submit a Report or Document</Link>
      <p className="mt-1 text-xs text-emerald-200">Members only. You'll be asked to sign in first.</p>

      <section className="mt-8 rounded-2xl border border-emerald-800 p-6" style={{ backgroundColor: CARD }}>
        <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>Governing document</p>
        <h2 className="mt-1 text-xl font-bold">EBN Bylaws 2026</h2>
        <p className="mt-1 text-sm text-emerald-100">Final version, April 2026 (19 pages).</p>
        <a href={bylaws.url} target="_blank" rel="noreferrer" className="mt-4 inline-block rounded-md px-4 py-2 font-bold" style={{ backgroundColor: GOLD, color: EBN_THEME.DARK }}>Read the bylaws (PDF)</a>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-bold">Meeting notes and agendas</h2>
        <div className="mt-3 space-y-3">
          {NOTES.map((n) => (
            <article key={n.title} className="rounded-xl border border-emerald-800 p-4" style={{ backgroundColor: CARD }}>
              <p className="text-xs font-bold" style={{ color: GOLD }}>{n.date}</p>
              <h3 className="font-bold">{n.title}</h3>
              <p className="mt-1 text-sm text-emerald-100">{n.recap}</p>
              <a href={n.url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-semibold underline">Open document (PDF)</a>
            </article>
          ))}
        </div>
      </section>
    </EBNShell>
  );
}

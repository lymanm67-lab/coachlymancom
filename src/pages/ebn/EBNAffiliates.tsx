import { useState } from "react";
import { Link } from "react-router-dom";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { ExternalLink, Facebook, Mail, CalendarDays } from "lucide-react";
import EBNShell from "@/components/ebn/EBNShell";
import EBNSeo from "@/components/ebn/EBNSeo";
import { EBN_LINKS, EBN_THEME } from "@/lib/ebnLinks";

const { GOLD } = EBN_THEME;
const NATIONAL = "https://www.ebonybobcatnetwork.org";

type Affiliate = {
  name: string;
  since: string;
  about: string;
  meets?: string;
  page?: string;
  facebook?: string;
  email?: string;
  note?: string;
};

// Facts and links come from the national EBN website (ebonybobcatnetwork.org).
const AFFILIATES: Affiliate[] = [
  { name: "Cleveland", since: "Since 2010", about: "The charter affiliate. Known for philanthropy and theater arts partnerships with the OU School of Theater and Cleveland stages.", meets: "First Wednesday, 6:30 PM Eastern, in person and virtual", page: `${NATIONAL}/ebncleveland`, facebook: "https://www.facebook.com/Ebony-Bobcat-Network-Cleveland-109671278046278" },
  { name: "Columbus", since: "Since 2014", about: "Hosts a college and career fair, Building Wealth in the Black Community, game nights and campus bus trips for high school students.", meets: "Third Tuesday of each month", page: `${NATIONAL}/ebncolumbus`, facebook: "https://www.facebook.com/groups/ebncolumbus" },
  { name: "Cincinnati/Dayton", since: "Since 2015", about: "Started EBN Connects to link students, prospective students and parents with Ebony Bobcat alumni.", meets: "First Thursday, 8 PM Eastern, virtual (all are welcome)", page: `${NATIONAL}/ebncincinnatidayton`, facebook: "https://www.facebook.com/ebncincinnatidayton", email: "EBNCincyDayton@gmail.com" },
  { name: "Washington, D.C.", since: "Since 2018", about: "Serves alumni and friends across D.C., Maryland and Virginia, with virtual programs like a Black Inventors panel.", meets: "Third Wednesday, 6 PM, virtual", page: `${NATIONAL}/ebnwashingtondc`, email: "EBNWashingtonDC@gmail.com" },
  { name: "Florida", since: "Statewide", about: "Holiday dinner outreach in Jacksonville and the Tampa Bay area, plus statewide member meetups.", note: "The national EBN site has no Florida page yet. Write the national board to be put in touch with Florida Bobcats." },
];

function LinkChip({ href, icon: Icon, label }: { href: string; icon: typeof ExternalLink; label: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-700 px-3 py-1 text-xs font-semibold text-emerald-100 hover:border-emerald-400">
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />{label}
    </a>
  );
}

export default function EBNAffiliates() {
  const [open, setOpen] = useState<Affiliate | null>(null);
  return (
    <EBNShell title="EBN Affiliates">
      <EBNSeo page="affiliates" />
      <h1 className="text-3xl font-extrabold">EBN Affiliates</h1>
      <p className="mt-2 max-w-2xl text-emerald-100">
        The Ebony Bobcat Network has affiliates in cities across the country. Connect with Bobcats wherever you live or travel. Tap "Affiliate page" to read about each one right here.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {AFFILIATES.map((a) => (
          <article key={a.name} className="flex flex-col rounded-2xl border border-emerald-800 bg-emerald-950/60 p-5">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-lg font-bold">EBN {a.name}</h2>
              <span className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold">{a.since}</span>
            </div>
            <p className="mt-2 flex-1 text-sm text-emerald-100">{a.about}</p>
            {a.meets && (
              <p className="mt-3 flex items-start gap-2 text-sm text-emerald-200">
                <CalendarDays className="mt-0.5 h-4 w-4 shrink-0" style={{ color: GOLD }} aria-hidden="true" />
                <span>{a.meets}</span>
              </p>
            )}
            {a.note && (
              <p className="mt-3 text-xs italic text-emerald-300">{a.note}</p>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              {a.page && (
                <button type="button" onClick={() => setOpen(a)}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold"
                  style={{ background: GOLD, color: "#0b2a1d" }}>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />Affiliate page
                </button>
              )}
              {a.facebook && <LinkChip href={a.facebook} icon={Facebook} label="Facebook" />}
              {a.email && <LinkChip href={`mailto:${a.email}`} icon={Mail} label="Email" />}
            </div>
          </article>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-emerald-800 bg-emerald-950/40 p-5 text-sm text-emerald-100">
        <p>
          Affiliate events show on our <Link to="/ebn/events" className="font-semibold underline">Events calendar</Link> when
          they're added, with a filter button for each city.
        </p>
        <p className="mt-2">
          National EBN board: <a href="mailto:ebnnationalbd@gmail.com" className="font-semibold underline">ebnnationalbd@gmail.com</a>{" · "}
          <a href={EBN_LINKS.nationalEbn} target="_blank" rel="noopener noreferrer" className="font-semibold underline">National EBN website</a>
        </p>
      </div>
      <Dialog open={!!open} onOpenChange={(v) => !v && setOpen(null)}>
        <DialogContent className="flex h-[90vh] max-w-5xl flex-col gap-0 p-0">
          <div className="flex items-center justify-between gap-3 border-b px-4 py-3 pr-12">
            <DialogTitle className="text-base font-bold">EBN {open?.name}</DialogTitle>
            {open?.page && (
              <a href={open.page} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold underline">Open in new tab</a>
            )}
          </div>
          {open?.page && (
            <iframe src={open.page} title={`EBN ${open.name} affiliate page`} className="w-full flex-1 rounded-b-lg bg-background" />
          )}
        </DialogContent>
      </Dialog>
    </EBNShell>
  );
}

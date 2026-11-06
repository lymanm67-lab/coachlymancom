import { Link } from "react-router-dom";
import { CreditCard, Users, CheckCircle2 } from "lucide-react";
import EBNSeo from "@/components/ebn/EBNSeo";
import EBNShell from "@/components/ebn/EBNShell";
import { EBN_LINKS, EBN_THEME } from "@/lib/ebnLinks";

const { GOLD, DARK, CARD } = EBN_THEME;

const btn = "inline-flex w-full items-center justify-center rounded-full px-6 py-3 font-bold transition hover:-translate-y-0.5";

export default function EBNJoinSplash() {
  return (
    <EBNShell title="Join">
      <EBNSeo page="join" />
      <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GOLD }}>Akron-Canton Bobcat Hub</p>
        <h1 className="mt-3 text-4xl font-extrabold md:text-5xl">Two ways to get involved</h1>
        <p className="mx-auto mt-3 max-w-2xl text-emerald-100">Pick the path that fits you. You can do both.</p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section className="flex flex-col rounded-3xl border-2 p-8" style={{ borderColor: GOLD, backgroundColor: CARD }}>
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl" style={{ backgroundColor: GOLD }}>
            <CreditCard className="h-7 w-7" style={{ color: DARK }} />
          </span>
          <p className="mt-6 text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>Option 1</p>
          <h2 className="mt-1 text-2xl font-extrabold">Join the Chapter</h2>
          <p className="mt-2 text-emerald-100">Pay your dues on Joinit to get access to everything.</p>
          <ul className="mt-5 flex-1 space-y-2 text-sm">
            {["Akron-Canton Directory", "Member benefits", "Voting rights", "Supports scholarships"].map((t) => (
              <li key={t} className="flex gap-2"><CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: GOLD }} />{t}</li>
            ))}
          </ul>
          <div className="mt-8 space-y-3">
            <a href={EBN_LINKS.dues} target="_blank" rel="noopener noreferrer" className={btn} style={{ backgroundColor: GOLD, color: DARK }}>Pay dues on Joinit</a>
            <Link to="/ebn#join-chapter" className={`${btn} border border-emerald-500`}>Join on our site</Link>
          </div>
        </section>

        <section className="flex flex-col rounded-3xl border-2 border-emerald-600 p-8" style={{ backgroundColor: CARD }}>
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-700">
            <Users className="h-7 w-7" style={{ color: GOLD }} />
          </span>
          <p className="mt-6 text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>Option 2</p>
          <h2 className="mt-1 text-2xl font-extrabold">T-BAR 2028 Reunion</h2>
          <p className="mt-2 text-emerald-100">Help plan the Templeton-Blackburn Alumni Reunion for every decade of Bobcats.</p>
          <ul className="mt-5 flex-1 space-y-2 text-sm">
            {["Serve on the planning committee", "Shape the 2028 tailgate", "Free to join"].map((t) => (
              <li key={t} className="flex gap-2"><CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: GOLD }} />{t}</li>
            ))}
          </ul>
          <div className="mt-8 space-y-3">
            <Link to="/ebn/tbar-committee" className={btn} style={{ backgroundColor: GOLD, color: DARK }}>Join the T-BAR Committee</Link>
            <Link to="/ebn/tbar" className={`${btn} border border-emerald-500`}>See the T-BAR plan</Link>
          </div>
        </section>
      </div>
    </EBNShell>
  );
}

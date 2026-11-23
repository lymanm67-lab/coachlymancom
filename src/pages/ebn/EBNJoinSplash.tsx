import { useEffect, useState } from "react";
import { markEbnVisited } from "@/lib/ebnFrontDoor";
import { Link } from "react-router-dom";
import { CalendarDays, Users, CheckCircle2, Sparkles } from "lucide-react";
import EBNSeo from "@/components/ebn/EBNSeo";
import EBNShell from "@/components/ebn/EBNShell";
import { EBN_LINKS, EBN_THEME } from "@/lib/ebnLinks";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import explainerVideo from "@/assets/videos/ebn_join_presenter_woman.mp4.asset.json";
import explainerPoster from "@/assets/ebn/ebn-join-poster-woman.jpg";

const { GOLD, DARK, CARD } = EBN_THEME;

const btn = "inline-flex w-full items-center justify-center rounded-full px-6 py-3 font-bold transition hover:-translate-y-0.5";

const FREE = ["Monthly virtual meetings (Zoom)", "Email and text reminders", "Event photos and recordings", "T-BAR 2028 committee"];

export default function EBNJoinSplash() {
  const [benefitsOpen, setBenefitsOpen] = useState(false);
  const [tbarOpen, setTbarOpen] = useState(false);
  useEffect(() => { markEbnVisited(); }, []);

  return (
    <EBNShell title="Join">
      <EBNSeo page="join" />
      <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GOLD }}>Akron-Canton Alumni Bulletin</p>
        <h1 className="mt-3 text-4xl font-extrabold md:text-5xl">Two ways to get involved</h1>
        <p className="mx-auto mt-3 max-w-2xl text-emerald-100">Pick the path that fits you. You can do both.</p>
      </div>

      <div className="mx-auto mt-8 max-w-4xl overflow-hidden rounded-3xl border-2 shadow-2xl" style={{ borderColor: GOLD }}>
        <video
          src={(explainerVideo as { url: string }).url}
          poster={explainerPoster}
          controls
          playsInline
          preload="metadata"
          className="aspect-video w-full bg-black"
        />
      </div>

      <div className="mx-auto mt-8 flex max-w-3xl items-start gap-3 rounded-2xl border p-5" style={{ borderColor: GOLD, backgroundColor: CARD }}>
        <Sparkles className="mt-0.5 h-6 w-6 shrink-0" style={{ color: GOLD }} />
        <p className="text-emerald-50"><strong>Free and open to every Bobcat.</strong> Come to a meeting, meet fellow alumni and friends, and get involved at your own pace.</p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section className="flex flex-col rounded-3xl border-2 p-8" style={{ borderColor: GOLD, backgroundColor: CARD }}>
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl" style={{ backgroundColor: GOLD }}>
            <CalendarDays className="h-7 w-7" style={{ color: DARK }} />
          </span>
          <p className="mt-6 text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>Option 1</p>
          <h2 className="mt-1 text-2xl font-extrabold">Come to a meeting</h2>
          <p className="mt-2 text-emerald-100">Second Wednesday of every month, 7 PM Eastern on Zoom.</p>
          <ul className="mt-5 flex-1 space-y-2 text-sm">
            {FREE.map((t) => (
              <li key={t} className="flex gap-2"><CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: GOLD }} />{t}</li>
            ))}
          </ul>
          <div className="mt-8 space-y-3">
            <a href={EBN_LINKS.zoom} target="_blank" rel="noopener noreferrer" className={btn} style={{ backgroundColor: GOLD, color: DARK }}>Join on Zoom</a>
            <button type="button" onClick={() => setBenefitsOpen(true)} className={`${btn} border border-emerald-500`}>What you get</button>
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
            <button type="button" onClick={() => setTbarOpen(true)} className={`${btn} border border-emerald-500`}>See the T-BAR plan</button>
          </div>
        </section>
      </div>


      <Dialog open={tbarOpen} onOpenChange={setTbarOpen}>
        <DialogContent className="max-w-2xl border-2 text-emerald-50" style={{ borderColor: GOLD, backgroundColor: CARD }}>
          <DialogTitle className="text-2xl font-extrabold">The T-BAR plan at a glance</DialogTitle>
          <p className="mt-2 text-sm text-emerald-100">
            T-BAR is the Templeton-Blackburn Alumni Reunion: a 2028 homecoming and tailgate partnership bringing every decade of Black Ohio University alumni back to Athens.
          </p>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: GOLD }} /><span><strong>Community roundtables:</strong> Columbus (Dec 4, 2025), Cleveland (Apr 28, 2026) and Cincinnati (May 12, 2026) to gather alumni input.</span></li>
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: GOLD }} /><span><strong>White paper and Board support:</strong> a formal proposal shared with alumni leaders ahead of university strategic plans.</span></li>
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: GOLD }} /><span><strong>The goal:</strong> an official 2028 tailgate partnership with Ohio University, planned milestone by milestone.</span></li>
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: GOLD }} /><span><strong>Free to join:</strong> serve on a planning committee and help shape the reunion.</span></li>
          </ul>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            <Link to="/ebn/tbar" className={btn} style={{ backgroundColor: GOLD, color: DARK }}>View the full T-BAR page</Link>
            <Link to="/ebn/tbar-committee" className={`${btn} border border-emerald-500`}>Join the committee</Link>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={benefitsOpen} onOpenChange={setBenefitsOpen}>
        <DialogContent className="max-w-2xl border-2 text-emerald-50" style={{ borderColor: GOLD, backgroundColor: CARD }}>
          <DialogTitle className="text-2xl font-extrabold">Everything here is free</DialogTitle>
          <div className="mt-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-300">Free access</p>
              <ul className="mt-3 space-y-2 text-sm">{FREE.map((t) => <li key={t} className="flex gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />{t}</li>)}</ul>
            </div>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <Link to="/ebn" className={`${btn} border border-emerald-500`}>Explore free</Link>
            <Link to="/ebn/text-reminders" className={btn} style={{ backgroundColor: GOLD, color: DARK }}>Get meeting reminders</Link>
          </div>
        </DialogContent>
      </Dialog>
    </EBNShell>
  );
}

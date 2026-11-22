import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import EBNShell from "@/components/ebn/EBNShell";
import { Button } from "@/components/ui/button";
import { EBN_THEME } from "@/lib/ebnLinks";
import { ATTENDING, MEETING, QUESTIONS_DEADLINE_LABEL, type Attending } from "@/lib/meetingRsvpRules";

const { GOLD, DARK, CARD } = EBN_THEME;

// Personal reply page linked from the December 1 meeting reminders (/ebn/rsvp/<personal link key>).
export default function EBNMeetingRsvp() {
  const { token = "" } = useParams();
  const [info, setInfo] = useState<{ first: string | null; questionsOpen: boolean; meetingOver: boolean } | null>(null);
  const [attending, setAttending] = useState<Attending | null>(null);
  const [questions, setQuestions] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    supabase.functions.invoke("ebn-meeting-rsvp", { body: { action: "get", token } }).then(({ data }) => {
      if (!data || data.error) return setError("This reply link isn't valid. Please use the link from your email.");
      setInfo(data); setAttending(data.attending); setQuestions(data.questions ?? "");
    });
  }, [token]);

  const submit = async () => {
    if (!attending) return setError("Please choose whether you can attend.");
    setBusy(true); setError(null);
    const { data, error: err } = await supabase.functions.invoke("ebn-meeting-rsvp", { body: { action: "reply", token, attending, questions } });
    setBusy(false);
    if (err || data?.error) {
      let msg = data?.error as string | undefined;
      try { msg ??= (await (err as any)?.context?.json?.())?.error; } catch { /* ignore */ }
      return setError(msg || "We couldn't save your reply. Please try again.");
    }
    setSaved(true);
  };

  return (
    <EBNShell title="December 1 meeting reply">
      <section className="mx-auto max-w-xl rounded-2xl border border-emerald-700 p-6" style={{ backgroundColor: CARD }}>
        <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>Templeton-Blackburn Alumni Reunion 2028</p>
        <h1 className="mt-2 text-2xl font-extrabold">{MEETING.title}</h1>
        <p className="mt-1 text-emerald-100">{MEETING.whenLabel}, on Zoom</p>
        {!info && !error && <p className="mt-6 text-emerald-200">Loading your reply...</p>}
        {error && !info && <p className="mt-6 text-red-300">{error}</p>}
        {info && saved && (
          <div className="mt-6 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12" style={{ color: GOLD }} />
            <p className="mt-3 text-lg font-bold">Thank you{info.first ? `, ${info.first}` : ""}! Your reply is saved.</p>
            <p className="mt-1 text-emerald-200">{attending === "no" ? "We'll miss you. We will share the recap after the meeting." : "See you Tuesday at 7 PM Eastern."}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {attending !== "no" && <a href={MEETING.zoom} target="_blank" rel="noreferrer" className="rounded-full px-5 py-2 font-bold" style={{ backgroundColor: GOLD, color: DARK }}>Zoom link</a>}
              <a href={MEETING.agendaPdf} target="_blank" rel="noreferrer" className="rounded-full border border-emerald-500 px-5 py-2 font-bold">Agenda (PDF)</a>
              <button type="button" onClick={() => setSaved(false)} className="rounded-full border border-emerald-500 px-5 py-2 font-bold">Change my reply</button>
            </div>
          </div>
        )}
        {info && !saved && (
          info.meetingOver ? <p className="mt-6 text-emerald-200">This meeting has ended. Thank you for your interest in T-BAR 2028.</p> : (
          <div className="mt-6 space-y-5">
            <p>{info.first ? `Hi ${info.first}, w` : "W"}ill you join us?</p>
            <div className="grid gap-2 sm:grid-cols-3">
              {(Object.keys(ATTENDING) as Attending[]).map((k) => (
                <button key={k} type="button" aria-pressed={attending === k} onClick={() => setAttending(k)}
                  className={`rounded-xl border-2 px-3 py-3 font-bold ${attending === k ? "" : "border-emerald-700 hover:border-emerald-400"}`}
                  style={attending === k ? { backgroundColor: GOLD, color: DARK, borderColor: GOLD } : undefined}>{ATTENDING[k]}</button>
              ))}
            </div>
            <div>
              <label htmlFor="rsvp-questions" className="font-bold">Your questions for the committee (optional)</label>
              {info.questionsOpen ? (
                <>
                  <p className="text-sm text-emerald-300">Send them by {QUESTIONS_DEADLINE_LABEL}, one hour before the meeting.</p>
                  <textarea id="rsvp-questions" rows={5} maxLength={2000} value={questions} onChange={(e) => setQuestions(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-emerald-700 bg-black/30 px-4 py-3 text-emerald-50 outline-none placeholder:text-emerald-400 focus:border-emerald-400"
                    placeholder="For example: How will hotel room blocks work?" />
                </>
              ) : <p className="text-sm text-emerald-300">Questions closed at {QUESTIONS_DEADLINE_LABEL}. Please bring yours to the meeting.{questions ? ` You sent: "${questions}"` : ""}</p>}
            </div>
            {error && <p className="text-red-300">{error}</p>}
            <Button onClick={submit} disabled={busy} className="w-full">{busy ? "Saving..." : "Send my reply"}</Button>
            <p className="text-center text-sm"><a href={MEETING.agendaPdf} target="_blank" rel="noreferrer" className="underline" style={{ color: GOLD }}>Read the agenda (PDF)</a></p>
          </div>)
        )}
      </section>
    </EBNShell>
  );
}

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { roomState } from "@/lib/webinarSchedule";
import { RoomSidebar, type ChatMsg, type Moment } from "./RoomSidebar";

interface Room {
  first_name: string; session_start: string; server_now: string; title: string; presenter?: string;
  duration_minutes: number; replay_hours: number; video_url: string | null; attendees: number;
  reminders_stopped: boolean; has_ai: boolean; moments: Moment[];
  offer: { title?: string; url: string; at_minute: number } | null;
}
const call = (body: Record<string, unknown>) => supabase.functions.invoke("webinar-room", { body });

export default function WebinarRoom() {
  const { token = "" } = useParams();
  const [params] = useSearchParams();
  const [room, setRoom] = useState<Room | null>(null);
  const [error, setError] = useState("");
  const [skew, setSkew] = useState(0);
  const [tick, setTick] = useState(Date.now());
  const [started, setStarted] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [moments, setMoments] = useState<Moment[]>([]);
  const [chat, setChat] = useState<ChatMsg[]>([]);
  const [totals, setTotals] = useState<Record<string, number[]>>({});
  const [mine, setMine] = useState<Record<string, number>>({});
  const [watching, setWatching] = useState(0);
  const vid = useRef<HTMLVideoElement>(null);
  const since = useRef(new Date(0).toISOString());

  const load = useCallback(async () => {
    const { data, error } = await call({ token });
    if (error || !data || data.error) return setError("This room link is not valid.");
    setSkew(new Date(data.server_now).getTime() - Date.now());
    setRoom((prev) => (prev?.video_url ? { ...data, video_url: prev.video_url } : data));
    setMoments(data.moments ?? []);
  }, [token]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { const t = setInterval(() => setTick(Date.now()), 1000); return () => clearInterval(t); }, []);

  // "Stop these reminders" link from emails
  useEffect(() => {
    if (params.get("stop") === "1" && token) void call({ token, action: "stop" }).then(() => setStopped(true));
  }, [params, token]);

  const now = new Date(tick + skew);
  const state = room ? roomState(new Date(room.session_start), room, now) : null;
  const inRoom = state?.kind === "live" || state?.kind === "replay";
  const position = state?.kind === "live" ? state.positionSec : Math.floor(vid.current?.currentTime ?? 0);

  // fetch the video link once the session opens
  useEffect(() => { if (room && !room.video_url && state && state.kind !== "waiting" && state.kind !== "expired") void load(); }, [state?.kind]); // eslint-disable-line

  // chat, poll totals and unlocked moments every 5 seconds
  useEffect(() => {
    if (!room || state?.kind === "expired") return;
    let alive = true;
    const sync = async () => {
      const { data } = await call({ token, action: "sync", since: since.current });
      if (!alive || !data || data.error) return;
      if (data.chat?.length) { since.current = data.chat[data.chat.length - 1].created_at; setChat((c) => [...c, ...data.chat].slice(-200)); }
      setTotals(data.totals ?? {}); setMine(data.mine ?? {}); setWatching(data.watching ?? 0);
      if (data.moments) setMoments(data.moments);
    };
    void sync();
    const t = setInterval(sync, 5000);
    return () => { alive = false; clearInterval(t); };
  }, [room?.session_start, state?.kind === "expired"]); // eslint-disable-line

  // watch time every 30 seconds while the video is playing
  useEffect(() => {
    if (!inRoom || !started && state?.kind === "live") return;
    const t = setInterval(() => {
      const v = vid.current;
      if (v && !v.paused) void call({ token, action: "beat", position: Math.floor(v.currentTime) });
    }, 30_000);
    return () => clearInterval(t);
  }, [inRoom, started]); // eslint-disable-line

  // keep live viewers in sync: no skipping ahead, correct drift
  useEffect(() => {
    const v = vid.current;
    if (!v || !state || state.kind !== "live" || !started) return;
    if (Math.abs(v.currentTime - state.positionSec) > 3) v.currentTime = state.positionSec;
    if (v.paused) void v.play().catch(() => {});
  }, [tick, started]); // eslint-disable-line

  if (error) return <div className="min-h-screen grid place-items-center text-muted-foreground">{error}</div>;
  if (!room || !state) return <div className="min-h-screen bg-background" />;

  const minuteIn = state.kind === "live" ? state.positionSec / 60 : -1;
  const hasOfferMoment = moments.some((m) => m.kind === "offer");
  const showLegacyOffer = !hasOfferMoment && room.offer && (state.kind === "replay" || minuteIn >= room.offer.at_minute);
  const playedSec = state.kind === "live" ? state.positionSec : state.kind === "waiting" ? -1 : room.duration_minutes * 60;
  const clickOffer = () => void call({ token, action: "click" });

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-6 space-y-4">
        {stopped && <p className="rounded-lg border bg-card px-4 py-3 text-sm">Done. You won't get more reminders for this webinar.</p>}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl md:text-3xl font-bold">{room.title}</h1>
          {state.kind === "live" && (
            <div className="flex items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-2 rounded-full bg-destructive px-3 py-1 font-semibold text-destructive-foreground">
                <span className="h-2 w-2 rounded-full bg-destructive-foreground animate-pulse" /> LIVE
              </span>
              <span className="text-muted-foreground">{Math.max(1, watching, room.attendees)} watching</span>
            </div>
          )}
          {state.kind === "replay" && <span className="rounded-full bg-secondary px-3 py-1 text-sm">Replay</span>}
        </div>

        <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            <div className="relative aspect-video overflow-hidden rounded-xl border bg-card">
              {state.kind === "waiting" && (
                <div className="absolute inset-0 grid place-items-center text-center p-6">
                  <div>
                    <p className="text-muted-foreground">Welcome, {room.first_name}. Your session starts in</p>
                    <p className="mt-2 text-5xl font-bold tabular-nums">
                      {new Date(state.startsInMs).toISOString().substring(state.startsInMs >= 3.6e6 ? 11 : 14, 19)}
                    </p>
                    <p className="mt-4 text-sm text-muted-foreground">Keep this page open. It starts on its own.</p>
                  </div>
                </div>
              )}
              {state.kind === "expired" && <div className="absolute inset-0 grid place-items-center text-muted-foreground">This replay has ended.</div>}
              {inRoom && room.video_url && (
                <>
                  <video ref={vid} src={room.video_url} className="h-full w-full" playsInline
                    controls={state.kind === "replay"} controlsList="nodownload"
                    onSeeking={(e) => { if (state.kind === "live" && Math.abs(e.currentTarget.currentTime - state.positionSec) > 3) e.currentTarget.currentTime = state.positionSec; }} />
                  {state.kind === "live" && !started && (
                    <button onClick={() => setStarted(true)} className="absolute inset-0 grid place-items-center bg-background/70 text-xl font-semibold">
                      Click to join the live session
                    </button>
                  )}
                </>
              )}
              {inRoom && !room.video_url && <div className="absolute inset-0 grid place-items-center text-muted-foreground">Loading video...</div>}
            </div>

            {showLegacyOffer && room.offer && (
              <div className="rounded-xl border border-primary bg-primary/10 p-5 flex flex-wrap items-center justify-between gap-4">
                <p className="text-lg font-semibold">{room.offer.title || "Special offer"}</p>
                <Button asChild size="lg" onClick={clickOffer}><a href={room.offer.url} target="_blank" rel="noreferrer">Claim it now</a></Button>
              </div>
            )}
            {room.presenter && <p className="text-sm text-muted-foreground">Presented by {room.presenter}</p>}
          </div>

          {state.kind !== "expired" && (
            <RoomSidebar token={token} moments={moments} playedSec={playedSec} position={position} chat={chat} totals={totals} mine={mine}
              sessionStart={room.session_start} hasAi={room.has_ai} onClickOffer={clickOffer} now={now}
              onVoted={(id, c) => setMine((m) => ({ ...m, [id]: c }))} />
          )}
        </div>
      </div>
    </main>
  );
}

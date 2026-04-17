import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { RealtimeChannel } from "@supabase/supabase-js";

/**
 * Remote control over Supabase Realtime broadcast.
 *
 * Host: opens channel with a 6-char code, listens for control commands.
 * Remote: joins same code, sends play/pause/speed/scroll commands.
 *
 * No server logic needed — Supabase Realtime handles it.
 */

const CHANNEL_PREFIX = "teleprompter-remote-";

const makeCode = () => {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
};

export type RemoteCommand =
  | { type: "play" }
  | { type: "pause" }
  | { type: "reset" }
  | { type: "scroll"; direction: "up" | "down" }
  | { type: "speed"; value: number }
  | { type: "fontSize"; value: number };

interface UseRemoteOpts {
  onCommand?: (cmd: RemoteCommand) => void;
}

export function useTeleprompterRemote({ onCommand }: UseRemoteOpts = {}) {
  const [pairCode, setPairCode] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [role, setRole] = useState<"host" | "remote" | null>(null);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const commandHandlerRef = useRef(onCommand);

  useEffect(() => { commandHandlerRef.current = onCommand; }, [onCommand]);

  const teardown = useCallback(() => {
    const ch = channelRef.current;
    if (ch) supabase.removeChannel(ch);
    channelRef.current = null;
    setConnected(false);
  }, []);

  const startHost = useCallback(() => {
    teardown();
    const code = makeCode();
    const ch = supabase.channel(CHANNEL_PREFIX + code, { config: { broadcast: { self: false } } });
    ch.on("broadcast", { event: "command" }, ({ payload }) => {
      commandHandlerRef.current?.(payload as RemoteCommand);
    });
    ch.on("presence", { event: "sync" }, () => {
      const state = ch.presenceState();
      setConnected(Object.keys(state).length > 1); // host + at least one remote
    });
    ch.subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        await ch.track({ role: "host", at: Date.now() });
      }
    });
    channelRef.current = ch;
    setPairCode(code);
    setRole("host");
  }, [teardown]);

  const joinAsRemote = useCallback(async (code: string) => {
    teardown();
    const clean = code.trim().toUpperCase();
    if (clean.length < 4) throw new Error("Invalid code");
    const ch = supabase.channel(CHANNEL_PREFIX + clean, { config: { broadcast: { self: false } } });
    ch.on("presence", { event: "sync" }, () => {
      const state = ch.presenceState();
      setConnected(Object.keys(state).length > 0);
    });
    return new Promise<void>((resolve, reject) => {
      ch.subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await ch.track({ role: "remote", at: Date.now() });
          channelRef.current = ch;
          setPairCode(clean);
          setRole("remote");
          resolve();
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          reject(new Error("Could not join channel"));
        }
      });
    });
  }, [teardown]);

  const send = useCallback((cmd: RemoteCommand) => {
    const ch = channelRef.current;
    if (!ch) return;
    ch.send({ type: "broadcast", event: "command", payload: cmd });
  }, []);

  const stop = useCallback(() => {
    teardown();
    setPairCode(null);
    setRole(null);
  }, [teardown]);

  useEffect(() => () => { teardown(); }, [teardown]);

  return { pairCode, connected, role, startHost, joinAsRemote, send, stop };
}

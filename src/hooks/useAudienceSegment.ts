import { useCallback, useSyncExternalStore } from "react";

export type AudienceSegment = "agency" | "coaching" | "greek";

const KEY = "audience_segment";

const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
function getSnapshot(): AudienceSegment | null {
  return (sessionStorage.getItem(KEY) as AudienceSegment) || null;
}

export function useAudienceSegment() {
  const segment = useSyncExternalStore(subscribe, getSnapshot, () => null);

  const setSegment = useCallback((s: AudienceSegment) => {
    sessionStorage.setItem(KEY, s);
    listeners.forEach((cb) => cb());
  }, []);

  const reset = useCallback(() => {
    sessionStorage.removeItem(KEY);
    listeners.forEach((cb) => cb());
  }, []);

  return { segment, setSegment, reset };
}

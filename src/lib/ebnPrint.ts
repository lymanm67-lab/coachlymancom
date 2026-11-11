import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

/**
 * Print mode for Bobcat Hub pages. While true, pages open every collapsed
 * section so the printed copy is complete. Turned on by the Print button and
 * by the browser's own print command (Ctrl+P / Cmd+P).
 */
let printing = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function setPrinting(v: boolean) {
  if (printing === v) return;
  printing = v;
  emit();
}

const openedDetails: HTMLDetailsElement[] = [];

function prepareDom() {
  document.querySelectorAll<HTMLDetailsElement>(".ebn-shell details:not([open])").forEach((d) => {
    d.open = true;
    openedDetails.push(d);
  });
  document.querySelectorAll<HTMLImageElement>(".ebn-shell img[loading='lazy']").forEach((img) => { img.loading = "eager"; });
}

function restoreDom() {
  openedDetails.splice(0).forEach((d) => { d.open = false; });
}

let wired = false;
function wire() {
  if (wired || typeof window === "undefined") return;
  wired = true;
  window.addEventListener("beforeprint", () => {
    // The T-BAR scenario report prints on its own; leave the page alone for it.
    if (document.body.classList.contains("tbar-printing")) return;
    flushSync(() => setPrinting(true));
    prepareDom();
  });
  window.addEventListener("afterprint", () => {
    restoreDom();
    setPrinting(false);
  });
}

export function useEbnPrintMode() {
  wire();
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => listeners.delete(cb); },
    () => printing,
    () => false,
  );
}

/** Open everything, wait briefly for photos to load, then show the print dialog. */
export async function printEbnPage() {
  wire();
  flushSync(() => setPrinting(true));
  prepareDom();
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const pending = Array.from(document.querySelectorAll<HTMLImageElement>(".ebn-shell main img")).filter((i) => !i.complete);
  await Promise.race([
    Promise.all(pending.map((i) => new Promise((r) => { i.onload = i.onerror = r; }))),
    new Promise((r) => setTimeout(r, 2500)),
  ]);
  window.print();
}

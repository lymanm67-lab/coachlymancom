import { createRoot } from "react-dom/client";
import { ThemeProvider } from "next-themes";
import App from "./App.tsx";
import "./index.css";

// Service worker policy:
// - Only register on production custom domains (coachlyman.com).
// - Never register inside Lovable preview/iframe — unregister any existing SW + caches there.
if (typeof window !== "undefined" && "serviceWorker" in navigator) {
  const isInIframe = (() => {
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  })();

  const host = window.location.hostname;
  const isProductionHost =
    host === "coachlyman.com" || host === "www.coachlyman.com";
  const isPreviewHost =
    host.includes("id-preview--") ||
    host.includes("lovableproject.com") ||
    host.includes("lovable.app");

  if (isProductionHost && !isInIframe && !isPreviewHost) {
    window.addEventListener("load", () => {
      void (async () => {
        try {
          const { Workbox } = await import("workbox-window");
          const wb = new Workbox("/sw.js");
          wb.addEventListener("waiting", () => {
            wb.messageSkipWaiting();
          });
          wb.addEventListener("controlling", () => {
            window.location.reload();
          });
          await wb.register();
        } catch (err) {
          console.warn("[SW] registration failed", err);
        }
      })();
    });
  } else {
    // Preview / iframe: kill any leftover SW + caches so stale builds never appear.
    window.addEventListener("load", () => {
      void (async () => {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(registrations.map((r) => r.unregister()));
        if ("caches" in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map((k) => caches.delete(k)));
        }
      })();
    });
  }
}

createRoot(document.getElementById("root")!).render(
  <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
    <App />
  </ThemeProvider>
);

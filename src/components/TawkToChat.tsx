import { useEffect } from "react";

const TAWK_PROPERTY_ID = "699294653a5ba51c3b88d119";
const TAWK_WIDGET_ID = "1jhi97bfs";
const TAWK_SCRIPT_ID = "tawkto-widget-script";

const TawkToChat = () => {
  useEffect(() => {
    if (!TAWK_PROPERTY_ID || typeof window === "undefined") return;

    let timeoutId: number | undefined;

    const injectScript = () => {
      // Prevent duplicate injects across route transitions
      if (document.getElementById(TAWK_SCRIPT_ID)) return;

      const tawkScript = document.createElement("script");
      tawkScript.id = TAWK_SCRIPT_ID;
      tawkScript.async = true;
      tawkScript.src = `https://embed.tawk.to/${TAWK_PROPERTY_ID}/${TAWK_WIDGET_ID}`;
      tawkScript.charset = "UTF-8";
      tawkScript.crossOrigin = "anonymous";
      tawkScript.onerror = () => {
        console.warn("[TawkToChat] Widget failed to load");
      };

      document.head.appendChild(tawkScript);
    };

    const startDelayedLoad = () => {
      // Defer longer on mobile for performance
      const delay = window.innerWidth < 768 ? 8000 : 3000;
      timeoutId = window.setTimeout(injectScript, delay);
    };

    if (document.readyState === "complete") {
      startDelayedLoad();
    } else {
      window.addEventListener("load", startDelayedLoad, { once: true });
    }

    return () => {
      if (timeoutId) window.clearTimeout(timeoutId);
      window.removeEventListener("load", startDelayedLoad);
    };
  }, []);

  return null;
};

export default TawkToChat;

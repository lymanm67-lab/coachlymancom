import { useEffect } from "react";

const TAWK_PROPERTY_ID = "699294653a5ba51c3b88d119";
const TAWK_WIDGET_ID = "1jhi97bfs";

const TawkToChat = () => {
  useEffect(() => {
    if (!TAWK_PROPERTY_ID) return;

    // Defer Tawk.to load until after page is interactive
    let tawkScript: HTMLScriptElement | null = null;
    const loadTawk = () => {
      tawkScript = document.createElement("script");
      tawkScript.async = true;
      tawkScript.src = `https://embed.tawk.to/${TAWK_PROPERTY_ID}/${TAWK_WIDGET_ID}`;
      tawkScript.charset = "UTF-8";
      tawkScript.setAttribute("crossorigin", "*");
      document.head.appendChild(tawkScript);
    };

    // Defer Tawk.to longer on mobile to improve performance scores
    const delay = window.innerWidth < 768 ? 8000 : 3000;
    const timerId = document.readyState === 'complete'
      ? setTimeout(loadTawk, delay)
      : (() => { window.addEventListener('load', () => setTimeout(loadTawk, delay), { once: true }); return undefined; })();

    // Tawk.to hijacks document.title to flash "1 new message".
    let lastGoodTitle = document.title;
    const titleDescriptor = Object.getOwnPropertyDescriptor(Document.prototype, "title")!;

    Object.defineProperty(document, "title", {
      configurable: true,
      get() {
        return titleDescriptor.get!.call(this);
      },
      set(value: string) {
        if (typeof value === "string" && /new message/i.test(value)) {
          titleDescriptor.set!.call(this, lastGoodTitle);
          return;
        }
        lastGoodTitle = value;
        titleDescriptor.set!.call(this, value);
      },
    });

    return () => {
      delete (document as any).title;
      if (timerId) clearTimeout(timerId);
      if (tawkScript && tawkScript.parentNode) {
        tawkScript.parentNode.removeChild(tawkScript);
      }
    };
  }, []);

  return null;
};

export default TawkToChat;

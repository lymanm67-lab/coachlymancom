import { useEffect } from "react";

const TAWK_PROPERTY_ID = "699294653a5ba51c3b88d119";
const TAWK_WIDGET_ID = "1jhi97bfs";

const TawkToChat = () => {
  useEffect(() => {
    // Don't load if property ID hasn't been configured
    if (!TAWK_PROPERTY_ID) return;

    // Store original title to prevent Tawk.to from flickering it
    const originalTitle = document.title;

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://embed.tawk.to/${TAWK_PROPERTY_ID}/${TAWK_WIDGET_ID}`;
    script.charset = "UTF-8";
    script.setAttribute("crossorigin", "*");
    document.head.appendChild(script);

    // Prevent Tawk.to from modifying the page title
    const titleObserver = new MutationObserver(() => {
      if (document.title !== originalTitle && document.title.includes("new message")) {
        document.title = originalTitle;
      }
    });
    const titleEl = document.querySelector("title");
    if (titleEl) {
      titleObserver.observe(titleEl, { childList: true, characterData: true, subtree: true });
    }

    return () => {
      titleObserver.disconnect();
      document.head.removeChild(script);
    };
  }, []);

  return null;
};

export default TawkToChat;

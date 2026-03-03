import { useEffect } from "react";

const TAWK_PROPERTY_ID = "699294653a5ba51c3b88d119";
const TAWK_WIDGET_ID = "1jhi97bfs";

const TawkToChat = () => {
  useEffect(() => {
    if (!TAWK_PROPERTY_ID) return;

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://embed.tawk.to/${TAWK_PROPERTY_ID}/${TAWK_WIDGET_ID}`;
    script.charset = "UTF-8";
    script.setAttribute("crossorigin", "*");
    document.head.appendChild(script);

    // Tawk.to hijacks document.title to flash "1 new message".
    // Override the title setter to silently block any write containing "new message".
    let lastGoodTitle = document.title;
    const titleDescriptor = Object.getOwnPropertyDescriptor(Document.prototype, "title")!;

    Object.defineProperty(document, "title", {
      configurable: true,
      get() {
        return titleDescriptor.get!.call(this);
      },
      set(value: string) {
        // Allow normal title changes (e.g. from react-helmet), block Tawk flicker
        if (typeof value === "string" && /new message/i.test(value)) {
          // Restore the last good title instead
          titleDescriptor.set!.call(this, lastGoodTitle);
          return;
        }
        lastGoodTitle = value;
        titleDescriptor.set!.call(this, value);
      },
    });

    return () => {
      // Restore native title behavior
      delete (document as any).title;
      document.head.removeChild(script);
    };
  }, []);

  return null;
};

export default TawkToChat;

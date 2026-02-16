import { useEffect } from "react";

const TAWK_PROPERTY_ID = "YOUR_PROPERTY_ID";
const TAWK_WIDGET_ID = "default";

const TawkToChat = () => {
  useEffect(() => {
    // Don't load if property ID hasn't been configured
    if (TAWK_PROPERTY_ID === "YOUR_PROPERTY_ID") return;

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://embed.tawk.to/${TAWK_PROPERTY_ID}/${TAWK_WIDGET_ID}`;
    script.charset = "UTF-8";
    script.setAttribute("crossorigin", "*");
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(script);
    };
  }, []);

  return null;
};

export default TawkToChat;

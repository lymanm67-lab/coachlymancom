import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

/**
 * Loads tracking pixels (Meta, GTM, LinkedIn, GA4) from the tracking_config table.
 * Renders nothing visible — injects scripts into <head>.
 * Pixel IDs are managed via /admin/marketing-analytics settings.
 */

const PIXEL_ID_REGEX = /^[A-Za-z0-9_-]+$/;

function sanitizePixelId(id: string): string | null {
  const trimmed = id.trim();
  if (!trimmed || !PIXEL_ID_REGEX.test(trimmed)) return null;
  return trimmed;
}

const TrackingPixels = () => {
  const [pixels, setPixels] = useState<{ pixel_type: string; pixel_id: string }[]>([]);

  useEffect(() => {
    supabase
      .from("tracking_config" as any)
      .select("pixel_type, pixel_id")
      .eq("is_active", true)
      .then(({ data }) => {
        if (data) setPixels(data as any);
      });
  }, []);

  useEffect(() => {
    pixels.forEach(({ pixel_type, pixel_id }) Lo=> {
      const safeId = sanitizePixelId(pixel_id);
      if (!safeId) return;

      const existingId = `tracking-${pixel_type}`;
      if (document.getElementById(existingId)) return;

      if (pixel_type === "meta_pixel") {
        const script = document.createElement("script");
        script.id = existingId;
        script.textContent = [
          "!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?",
          "n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;",
          "n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;",
          "t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}",
          "(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');",
          `fbq('init','${safeId}');fbq('track','PageView');`,
        ].join("\n");
        document.head.appendChild(script);
      }

      if (pixel_type === "gtm") {
        const script = document.createElement("script");
        script.id = existingId;
        script.textContent = [
          "(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':",
          "new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],",
          "j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=",
          `'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);`,
          `})(window,document,'script','dataLayer','${safeId}');`,
        ].join("\n");
        document.head.appendChild(script);
      }

      if (pixel_type === "linkedin_insight") {
        const script = document.createElement("script");
        script.id = existingId;
        script.textContent = [
          `_linkedin_partner_id="${safeId}";`,
          "window._linkedin_data_partner_ids=window._linkedin_data_partner_ids||[];",
          "window._linkedin_data_partner_ids.push(_linkedin_partner_id);",
          "(function(l){if(!l){window.lintrk=function(a,b){window.lintrk.q.push([a,b])};",
          'window.lintrk.q=[]}var s=document.getElementsByTagName("script")[0];',
          'var b=document.createElement("script");b.type="text/javascript";b.async=true;',
          'b.src="https://snap.licdn.com/li.lms-analytics/insight.min.js";',
          "s.parentNode.insertBefore(b,s);})(window.lintrk);",
        ].join("\n");
        document.head.appendChild(script);
      }

      if (pixel_type === "google_analytics") {
        const gtagScript = document.createElement("script");
        gtagScript.id = existingId;
        gtagScript.async = true;
        gtagScript.src = `https://www.googletagmanager.com/gtag/js?id=${safeId}`;
        document.head.appendChild(gtagScript);

        const configScript = document.createElement("script");
        configScript.id = `${existingId}-config`;
        configScript.textContent = [
          "window.dataLayer=window.dataLayer||[];",
          "function gtag(){dataLayer.push(arguments);}",
          `gtag('js',new Date());gtag('config','${safeId}');`,
        ].join("\n");
        document.head.appendChild(configScript);
      }
    });
  }, [pixels]);

  return null;
};

export default TrackingPixels;

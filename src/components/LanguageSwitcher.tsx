import { useEffect, useState } from "react";
import { Globe } from "lucide-react";
import { Button } from "@/components/ui/button";

const translations: Record<string, Record<string, string>> = {
  en: { cta: "Find Your Path", tagline: "Clarity. Compliance. Calling." },
  es: { cta: "Encuentra Tu Camino", tagline: "Claridad. Cumplimiento. Llamado." },
};

const LanguageSwitcher = () => {
  const [lang, setLang] = useState(() => localStorage.getItem("cl_lang") || "en");

  useEffect(() => {
    localStorage.setItem("cl_lang", lang);
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <button
      onClick={() => setLang(lang === "en" ? "es" : "en")}
      className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
      aria-label="Switch language"
    >
      <Globe className="w-3.5 h-3.5" />
      <span className="font-body font-semibold uppercase">{lang === "en" ? "ES" : "EN"}</span>
    </button>
  );
};

export const useTranslation = () => {
  const [lang] = useState(() => localStorage.getItem("cl_lang") || "en");
  const t = (key: string) => translations[lang]?.[key] || translations.en[key] || key;
  return { t, lang };
};

export default LanguageSwitcher;

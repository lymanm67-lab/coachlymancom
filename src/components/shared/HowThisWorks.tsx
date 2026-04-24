import { useEffect, useState, ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp, BookOpen } from "lucide-react";

interface Props {
  title?: string;
  storageKey: string;
  defaultOpen?: boolean;
  steps?: string[];
  tips?: string[];
  children?: ReactNode;
}

export function HowThisWorks({
  title = "How this works",
  storageKey,
  defaultOpen = false,
  steps,
  tips,
  children,
}: Props) {
  const key = `how-works:${storageKey}`;
  const [open, setOpen] = useState<boolean>(() => {
    try {
      const v = localStorage.getItem(key);
      return v === null ? defaultOpen : v === "true";
    } catch { return defaultOpen; }
  });

  useEffect(() => {
    try { localStorage.setItem(key, String(open)); } catch {}
  }, [open, key]);

  return (
    <Card className="border-primary/20 bg-primary/5">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-4 hover:bg-primary/5 transition-colors rounded-t-lg"
      >
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium">{title}</span>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
      </button>

      {open && (
        <div className="px-4 pb-4 space-y-3 text-xs text-muted-foreground">
          {steps && steps.length > 0 && (
            <ol className="space-y-1.5 list-decimal list-inside">
              {steps.map((s, i) => <li key={i} className="leading-relaxed">{s}</li>)}
            </ol>
          )}
          {tips && tips.length > 0 && (
            <div className="pt-2 border-t border-border/50">
              <div className="text-[11px] font-medium text-foreground mb-1.5">💡 Tips</div>
              <ul className="space-y-1">
                {tips.map((t, i) => <li key={i} className="leading-relaxed">• {t}</li>)}
              </ul>
            </div>
          )}
          {children}
        </div>
      )}
    </Card>
  );
}

export default HowThisWorks;

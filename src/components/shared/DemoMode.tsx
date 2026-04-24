import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FlaskConical, RotateCcw, Lightbulb } from "lucide-react";

export interface DemoScenario<T = unknown> {
  id: string;
  label: string;
  description?: string;
  hints?: string[];
  data: T;
}

interface DemoModeCtx<T = unknown> {
  enabled: boolean;
  setEnabled: (v: boolean) => void;
  scenarioId: string;
  setScenarioId: (id: string) => void;
  scenario: DemoScenario<T> | null;
  scenarios: DemoScenario<T>[];
  reset: () => void;
}

const Ctx = createContext<DemoModeCtx | null>(null);

interface ProviderProps<T> {
  storageKey: string;
  scenarios: DemoScenario<T>[];
  defaultEnabled?: boolean;
  children: ReactNode;
}

export function DemoModeProvider<T>({ storageKey, scenarios, defaultEnabled = false, children }: ProviderProps<T>) {
  const enabledKey = `${storageKey}:enabled`;
  const scenarioKey = `${storageKey}:scenario`;

  const [enabled, setEnabledState] = useState<boolean>(() => {
    try {
      const v = localStorage.getItem(enabledKey);
      return v === null ? defaultEnabled : v === "true";
    } catch { return defaultEnabled; }
  });
  const [scenarioId, setScenarioIdState] = useState<string>(() => {
    try {
      const v = localStorage.getItem(scenarioKey);
      return v && scenarios.find(s => s.id === v) ? v : scenarios[0]?.id ?? "";
    } catch { return scenarios[0]?.id ?? ""; }
  });

  useEffect(() => {
    try { localStorage.setItem(enabledKey, String(enabled)); } catch {}
  }, [enabled, enabledKey]);
  useEffect(() => {
    try { localStorage.setItem(scenarioKey, scenarioId); } catch {}
  }, [scenarioId, scenarioKey]);

  const setEnabled = (v: boolean) => setEnabledState(v);
  const setScenarioId = (id: string) => setScenarioIdState(id);
  const reset = () => {
    const first = scenarios[0]?.id ?? "";
    setScenarioIdState(first);
  };

  const scenario = useMemo(
    () => scenarios.find(s => s.id === scenarioId) ?? null,
    [scenarios, scenarioId]
  );

  const value: DemoModeCtx<T> = { enabled, setEnabled, scenarioId, setScenarioId, scenario, scenarios, reset };
  return <Ctx.Provider value={value as DemoModeCtx}>{children}</Ctx.Provider>;
}

export function useDemoMode<T = unknown>() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useDemoMode must be used within DemoModeProvider");
  return ctx as DemoModeCtx<T>;
}

export function DemoModeBar({ className = "" }: { className?: string }) {
  const { enabled, setEnabled, scenarioId, setScenarioId, scenario, scenarios, reset } = useDemoMode();

  return (
    <Card className={`p-3 border-dashed border-amber-500/40 bg-amber-500/5 ${className}`}>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <FlaskConical className="w-4 h-4 text-amber-400" />
          <span className="text-sm font-medium">Demo Mode</span>
          <Switch checked={enabled} onCheckedChange={setEnabled} />
          {enabled && <Badge variant="outline" className="border-amber-500/40 text-amber-400 text-[10px]">live</Badge>}
        </div>

        {enabled && scenarios.length > 1 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Scenario:</span>
            <Select value={scenarioId} onValueChange={setScenarioId}>
              <SelectTrigger className="h-8 w-[200px] text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {scenarios.map((s) => (
                  <SelectItem key={s.id} value={s.id} className="text-xs">
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="ghost" size="sm" onClick={reset} className="h-8 text-xs">
              <RotateCcw className="w-3 h-3 mr-1" /> Reset
            </Button>
          </div>
        )}
      </div>

      {enabled && scenario && (
        <div className="mt-3 space-y-2">
          {scenario.description && (
            <p className="text-xs text-muted-foreground">{scenario.description}</p>
          )}
          {scenario.hints && scenario.hints.length > 0 && (
            <div className="flex items-start gap-2 p-2 rounded-md bg-amber-500/10 border border-amber-500/20">
              <Lightbulb className="w-3.5 h-3.5 text-amber-400 mt-0.5 shrink-0" />
              <ul className="text-[11px] text-amber-100/80 space-y-0.5">
                {scenario.hints.map((h, i) => <li key={i}>• {h}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

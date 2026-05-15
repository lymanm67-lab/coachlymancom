import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { AI_PROVIDERS, AIProvider, useAIRouter } from "@/hooks/useAIRouter";
import { Sparkles, Globe, Bot, Brain, Loader2, Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const ICONS: Record<AIProvider, typeof Bot> = {
  lovable: Bot,
  openai: Sparkles,
  perplexity: Globe,
  manus: Brain,
};

interface Props {
  provider: AIProvider;
  model: string;
  onChange: (provider: AIProvider, model: string) => void;
  compact?: boolean;
}

export const ProviderPicker = ({ provider, model, onChange, compact }: Props) => {
  const current = AI_PROVIDERS.find(p => p.id === provider) ?? AI_PROVIDERS[0];
  const Icon = ICONS[provider];

  return (
    <div className={`flex gap-2 ${compact ? "items-center" : "flex-wrap"}`}>
      <Select
        value={provider}
        onValueChange={(v) => {
          const next = AI_PROVIDERS.find(p => p.id === v)!;
          onChange(next.id, next.defaultModel);
        }}
      >
        <SelectTrigger className="h-8 text-xs w-auto min-w-[150px] gap-1">
          <Icon className="w-3 h-3" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {AI_PROVIDERS.map((p) => (
            <SelectItem key={p.id} value={p.id}>
              <div className="flex flex-col">
                <span className="text-xs font-medium">{p.label}</span>
                <span className="text-[10px] text-muted-foreground">{p.description}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={model} onValueChange={(v) => onChange(provider, v)}>
        <SelectTrigger className="h-8 text-xs w-auto min-w-[140px]"><SelectValue /></SelectTrigger>
        <SelectContent>
          {current.models.map((m) => (
            <SelectItem key={m.id} value={m.id}>{m.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

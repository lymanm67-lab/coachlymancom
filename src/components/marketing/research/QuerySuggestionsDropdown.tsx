import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sparkles, Loader2, TrendingUp, Bookmark, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface QuerySuggestionsDropdownProps {
  /** The hub context — used to tailor suggestion style */
  context: "opportunity_engine" | "ai_research" | "market_research";
  /** Profile (sacred_greeks / dodd / custom) when applicable */
  profile?: string;
  /** Free-form topic when no profile applies */
  topic?: string;
  /** Called when user picks a suggestion */
  onPick: (query: string) => void;
  /** Optional button label */
  label?: string;
  /** Compact button (icon only) */
  compact?: boolean;
}

/**
 * Reusable dropdown that fetches 8 AI-generated query suggestions in either
 * "Profile presets" (evergreen) or "Trending now" (timely) mode and lets the
 * user click one to autofill a query input.
 */
export function QuerySuggestionsDropdown({
  context,
  profile,
  topic,
  onPick,
  label = "AI suggestions",
  compact = false,
}: QuerySuggestionsDropdownProps) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"preset" | "trending">("preset");
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const fetchSuggestions = async (m: "preset" | "trending") => {
    setMode(m);
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("research-query-suggester", {
        body: { context, profile, topic, mode: m },
      });
      if (error) throw error;
      if (data?.error === "RATE_LIMIT") { toast.error("AI rate limit. Try again shortly."); return; }
      if (data?.error === "PAYMENT_REQUIRED") { toast.error("Add AI credits in Workspace Settings."); return; }
      setSuggestions(data?.suggestions || []);
    } catch (e: any) {
      toast.error(e?.message || "Failed to load suggestions");
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = (next: boolean) => {
    setOpen(next);
    if (next && suggestions.length === 0) fetchSuggestions("preset");
  };

  return (
    <DropdownMenu open={open} onOpenChange={handleOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="gap-1.5 border-fuchsia-500/40 text-fuchsia-300 hover:bg-fuchsia-500/10"
        >
          <Sparkles className="w-3.5 h-3.5" />
          {!compact && <span>{label}</span>}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span className="text-xs">AI-generated query ideas</span>
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); fetchSuggestions(mode); }}
            className="text-muted-foreground hover:text-foreground"
            title="Regenerate"
          >
            <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
          </button>
        </DropdownMenuLabel>

        <div className="flex gap-1 px-2 pb-2">
          <Button
            size="sm"
            variant={mode === "preset" ? "default" : "outline"}
            className="h-7 text-xs gap-1 flex-1"
            onClick={(e) => { e.preventDefault(); fetchSuggestions("preset"); }}
          >
            <Bookmark className="w-3 h-3" /> Presets
          </Button>
          <Button
            size="sm"
            variant={mode === "trending" ? "default" : "outline"}
            className="h-7 text-xs gap-1 flex-1"
            onClick={(e) => { e.preventDefault(); fetchSuggestions("trending"); }}
          >
            <TrendingUp className="w-3 h-3" /> Trending
          </Button>
        </div>

        <DropdownMenuSeparator />

        {loading ? (
          <div className="py-6 flex items-center justify-center text-xs text-muted-foreground gap-2">
            <Loader2 className="w-4 h-4 animate-spin" /> Generating ideas...
          </div>
        ) : suggestions.length === 0 ? (
          <div className="py-6 text-center text-xs text-muted-foreground">
            No suggestions yet.
          </div>
        ) : (
          <div className="max-h-72 overflow-y-auto">
            {suggestions.map((s, i) => (
              <DropdownMenuItem
                key={`${s}-${i}`}
                onClick={() => { onPick(s); setOpen(false); }}
                className="text-sm cursor-pointer"
              >
                <Sparkles className="w-3 h-3 mr-2 shrink-0 text-fuchsia-400" />
                <span className="line-clamp-2">{s}</span>
              </DropdownMenuItem>
            ))}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

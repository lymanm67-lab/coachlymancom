import { useState } from "react";
import { Church, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";

export type GreekLifeSegment =
  | "greek_member"
  | "greek_parent"
  | "greek_counselor"
  | "non_greek";

interface SacredSegmentProps {
  subscriberId: string | null;
  onComplete: (segment: GreekLifeSegment) => void;
}

const QUESTIONS = [
  {
    id: "greek_member",
    label: "I am a member of a Greek-letter organization",
    description: "Active or alumni member of a fraternity or sorority",
  },
  {
    id: "greek_parent",
    label: "I am a parent of a Greek Life member",
    description: "Your son or daughter is part of a Greek-letter organization",
  },
  {
    id: "greek_counselor",
    label: "I am a pastor or youth leader who counsels Greek Life members",
    description: "You serve in ministry or leadership to members of Greek organizations",
  },
  {
    id: "non_greek",
    label: "None of the above — I'm here for faith & purpose resources",
    description: "Explore Sacred Living resources without a Greek Life connection",
  },
];

export default function SacredLivingSegment({ subscriberId, onComplete }: SacredSegmentProps) {
  const [selected, setSelected] = useState<GreekLifeSegment | null>(null);

  const handleSelect = async (segment: GreekLifeSegment) => {
    setSelected(segment);

    // Tag subscriber
    if (subscriberId) {
      const tag = `sacred_${segment}`;
      const { data } = await supabase
        .from("gift_shop_subscribers")
        .select("tags")
        .eq("id", subscriberId)
        .single();
      if (data) {
        const tags = Array.from(new Set([...(data.tags || []), tag, "interest_sacred"]));
        await supabase
          .from("gift_shop_subscribers")
          .update({ tags })
          .eq("id", subscriberId);
      }
    }

    // Short delay for visual feedback
    setTimeout(() => onComplete(segment), 400);
  };

  return (
    <div className="p-6 md:p-8">
      <div className="text-center mb-8">
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
          style={{ backgroundColor: "hsl(270, 45%, 45%, 0.12)", color: "hsl(270, 45%, 45%)" }}
        >
          <Church className="w-7 h-7" />
        </div>
        <h2 className="font-display text-xl md:text-2xl font-bold text-foreground mb-2">
          Personalize Your Sacred Living Experience
        </h2>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          Help us tailor your resources. Select the option that best describes your connection to Greek Life.
        </p>
      </div>

      <div className="space-y-3">
        {QUESTIONS.map((q) => {
          const isSelected = selected === q.id;
          return (
            <button
              key={q.id}
              onClick={() => handleSelect(q.id as GreekLifeSegment)}
              className={`w-full text-left p-4 rounded-xl border-2 transition-all group ${
                isSelected
                  ? "border-[hsl(270,45%,45%)] bg-[hsl(270,45%,45%,0.05)]"
                  : "border-border/50 hover:border-[hsl(270,45%,45%,0.3)]"
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-semibold ${isSelected ? "text-foreground" : "text-foreground"}`}>
                    {q.label}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">{q.description}</p>
                </div>
                <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform ${isSelected ? "translate-x-1" : "group-hover:translate-x-0.5"}`} />
              </div>
              {isSelected && (
                <Badge className="mt-2 text-[10px]" style={{ backgroundColor: "hsl(270, 45%, 45%)", color: "#fff" }}>
                  ✓ Selected
                </Badge>
              )}
            </button>
          );
        })}
      </div>

      <p className="text-xs text-center text-muted-foreground mt-6">
        Your answer helps us personalize your Sacred Living resources.
      </p>
    </div>
  );
}

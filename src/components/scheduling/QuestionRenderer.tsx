import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Star } from "lucide-react";

export interface IntakeQuestion {
  key: string;
  label: string;
  type: "short_text" | "long_text" | "radio" | "scale" | "stars";
  required?: boolean;
  options?: string[];
}

interface Props {
  question: IntakeQuestion;
  value: any;
  onChange: (value: any) => void;
}

export const QuestionRenderer = ({ question, value, onChange }: Props) => {
  const labelEl = (
    <Label className="text-base font-medium">
      {question.label}
      {question.required && <span className="text-destructive ml-1">*</span>}
    </Label>
  );

  switch (question.type) {
    case "short_text":
      return (
        <div className="space-y-2">
          {labelEl}
          <Input value={value || ""} onChange={(e) => onChange(e.target.value)} maxLength={300} />
        </div>
      );
    case "long_text":
      return (
        <div className="space-y-2">
          {labelEl}
          <Textarea
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            rows={3}
            maxLength={2000}
          />
        </div>
      );
    case "radio":
      return (
        <div className="space-y-2">
          {labelEl}
          <RadioGroup value={value || ""} onValueChange={onChange}>
            {(question.options || []).map((opt) => (
              <div key={opt} className="flex items-center gap-2">
                <RadioGroupItem value={opt} id={`${question.key}-${opt}`} />
                <Label htmlFor={`${question.key}-${opt}`} className="font-normal cursor-pointer">
                  {opt}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>
      );
    case "scale":
      return (
        <div className="space-y-2">
          {labelEl}
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => onChange(n)}
                className={`w-10 h-10 rounded-md border text-sm font-semibold transition ${
                  value === n
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-border hover:border-primary"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      );
    case "stars":
      return (
        <div className="space-y-2">
          {labelEl}
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => onChange(n)}
                aria-label={`${n} star${n > 1 ? "s" : ""}`}
                className="p-1 transition-transform hover:scale-110"
              >
                <Star
                  className={`w-8 h-8 ${
                    value >= n ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      );
    default:
      return null;
  }
};

export const isAnswered = (q: IntakeQuestion, value: any): boolean => {
  if (!q.required) return true;
  if (q.type === "stars" || q.type === "scale") return typeof value === "number" && value > 0;
  return typeof value === "string" && value.trim().length > 0;
};

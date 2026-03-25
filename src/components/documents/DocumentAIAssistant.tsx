import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, Send, Loader2, RotateCcw, Bot, User, Copy } from "lucide-react";
import { useAIInsight } from "@/hooks/useAIInsight";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";

type DocumentType = "proposal" | "agreement" | "promissory-note";

interface DocumentAIAssistantProps {
  documentType: DocumentType;
  context?: Record<string, unknown>;
  onInsertText?: (text: string) => void;
}

const PLACEHOLDERS: Record<DocumentType, string> = {
  proposal: "e.g. 'Draft a scope of work for a 6-month executive coaching engagement' or 'Suggest pricing for compliance audit services'",
  agreement: "e.g. 'Draft confidentiality terms for a consulting agreement' or 'Write payment terms for quarterly billing'",
  "promissory-note": "e.g. 'What interest rate is typical for a 12-month personal loan?' or 'Draft additional terms for a business loan'",
};

const QUICK_PROMPTS: Record<DocumentType, { label: string; prompt: string }[]> = {
  proposal: [
    { label: "Draft scope", prompt: "Draft a professional scope of work section for this proposal" },
    { label: "Pricing strategy", prompt: "Suggest a competitive pricing strategy with justification" },
    { label: "Timeline", prompt: "Create a realistic project timeline with milestones" },
    { label: "Terms", prompt: "Write professional terms and conditions" },
  ],
  agreement: [
    { label: "Confidentiality", prompt: "Draft a confidentiality and non-disclosure clause" },
    { label: "Payment terms", prompt: "Write clear payment terms and billing schedule" },
    { label: "Termination", prompt: "Draft a fair termination clause with notice period" },
    { label: "Scope of work", prompt: "Write a detailed scope of work section" },
  ],
  "promissory-note": [
    { label: "Default terms", prompt: "Suggest appropriate default and acceleration terms" },
    { label: "Late fee policy", prompt: "Recommend a fair late fee and grace period policy" },
    { label: "Prepayment", prompt: "Draft a prepayment clause allowing early payoff without penalty" },
    { label: "Collateral", prompt: "Write a collateral/security clause for the note" },
  ],
};

export default function DocumentAIAssistant({ documentType, context, onInsertText }: DocumentAIAssistantProps) {
  const [prompt, setPrompt] = useState("");
  const { response, loading, error, generate, reset } = useAIInsight();
  const responseRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (responseRef.current && response) {
      responseRef.current.scrollTop = responseRef.current.scrollHeight;
    }
  }, [response]);

  const handleSend = (text?: string) => {
    const msg = text || prompt.trim();
    if (!msg) return;

    const docLabel = documentType === "promissory-note" ? "promissory note" : documentType;
    generate("marketing-agent", msg, {
      ...context,
      agentName: "Document Assistant AI",
      agentRole: "Professional Document Drafting Specialist",
      agentTitle: `${docLabel.charAt(0).toUpperCase() + docLabel.slice(1)} Assistant`,
      prompt: `You are a professional document drafting assistant for Dr. Lyman Montgomery's business. You help create ${docLabel}s. ${context ? `Current document context: ${JSON.stringify(context)}` : ""}\n\nUser request: ${msg}\n\nProvide helpful, professional content. Use markdown formatting. Do NOT use em dashes. Be concise and actionable.`,
    });

    if (!text) setPrompt("");
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(response);
    toast.success("Copied to clipboard");
  };

  const handleInsert = () => {
    if (onInsertText && response) {
      onInsertText(response);
      toast.success("Content inserted");
    }
  };

  return (
    <Card className="border-accent/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-accent" />
          AI Assistant
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Quick prompts */}
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS[documentType].map((qp) => (
            <Button
              key={qp.label}
              variant="outline"
              size="sm"
              className="h-7 text-xs"
              disabled={loading}
              onClick={() => handleSend(qp.prompt)}
            >
              {qp.label}
            </Button>
          ))}
        </div>

        {/* Input */}
        <div className="flex gap-2">
          <Textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={PLACEHOLDERS[documentType]}
            rows={2}
            className="text-sm resize-none flex-1"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
          />
          <div className="flex flex-col gap-1">
            <Button
              size="icon"
              className="h-8 w-8"
              disabled={loading || !prompt.trim()}
              onClick={() => handleSend()}
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            </Button>
            {response && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => { reset(); setPrompt(""); }}
                title="Clear"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        </div>

        {/* Error */}
        {error && (
          <p className="text-xs text-destructive">{error}</p>
        )}

        {/* Response */}
        {(response || loading) && (
          <div className="border border-border rounded-lg overflow-hidden">
            <div className="flex items-center gap-2 px-3 py-2 bg-muted/50 border-b border-border">
              <Bot className="w-3.5 h-3.5 text-accent" />
              <span className="text-xs font-medium text-muted-foreground">AI Response</span>
              {response && !loading && (
                <div className="ml-auto flex gap-1">
                  <Button variant="ghost" size="sm" className="h-6 text-xs gap-1" onClick={handleCopy}>
                    <Copy className="w-3 h-3" /> Copy
                  </Button>
                  {onInsertText && (
                    <Button variant="ghost" size="sm" className="h-6 text-xs gap-1 text-accent" onClick={handleInsert}>
                      <Sparkles className="w-3 h-3" /> Insert
                    </Button>
                  )}
                </div>
              )}
            </div>
            <div ref={responseRef} className="p-3 max-h-64 overflow-y-auto">
              <div className="prose prose-sm dark:prose-invert max-w-none text-sm">
                <ReactMarkdown>{response || "Thinking..."}</ReactMarkdown>
              </div>
              {loading && (
                <span className="inline-block w-2 h-4 bg-accent/60 animate-pulse ml-0.5" />
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

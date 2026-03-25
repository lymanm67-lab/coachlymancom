import { useState, useRef, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, Send, Loader2, RotateCcw, Bot, Copy } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";

type DocumentType = "proposal" | "agreement" | "promissory-note";

interface DocumentAIAssistantProps {
  documentType: DocumentType;
  context?: Record<string, unknown>;
  onInsertText?: (text: string) => void;
}

const PLACEHOLDERS: Record<DocumentType, string> = {
  proposal: "e.g. 'Draft a scope of work for a 6-month coaching engagement'",
  agreement: "e.g. 'Draft confidentiality terms for a consulting agreement'",
  "promissory-note": "e.g. 'Suggest default terms for a 12-month business loan'",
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
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const responseRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (responseRef.current && response) {
      responseRef.current.scrollTop = responseRef.current.scrollHeight;
    }
  }, [response]);

  const handleSend = async (text?: string) => {
    const msg = text || prompt.trim();
    if (!msg || loading) return;

    setResponse("");
    setError(null);
    setLoading(true);
    if (!text) setPrompt("");

    const docLabel = documentType === "promissory-note" ? "promissory note" : documentType;
    const contextStr = context ? `\nCurrent document context: ${JSON.stringify(context)}` : "";

    try {
      const resp = await supabase.functions.invoke("engagement-ai", {
        body: {
          type: "marketing-agent",
          agentName: "Document Assistant AI",
          agentRole: "Professional Document Drafting Specialist",
          agentTitle: `${docLabel.charAt(0).toUpperCase() + docLabel.slice(1)} Assistant`,
          prompt: `You are a professional document drafting assistant for Dr. Lyman Montgomery's business. You help create ${docLabel}s.${contextStr}\n\nUser request: ${msg}\n\nProvide helpful, professional content. Use markdown formatting. Do NOT use em dashes. Be concise and actionable.`,
        },
      });

      if (resp.error) throw resp.error;

      let stream: ReadableStream | null = null;
      if (resp.data instanceof ReadableStream) {
        stream = resp.data;
      } else if (resp.data instanceof Blob) {
        stream = resp.data.stream();
      }

      if (stream) {
        const reader = stream.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let fullText = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let idx: number;
          while ((idx = buffer.indexOf("\n")) !== -1) {
            let line = buffer.slice(0, idx);
            buffer = buffer.slice(idx + 1);
            if (line.endsWith("\r")) line = line.slice(0, -1);
            if (!line.startsWith("data: ")) continue;
            const json = line.slice(6).trim();
            if (json === "[DONE]") break;
            try {
              const p = JSON.parse(json);
              const c = p.choices?.[0]?.delta?.content;
              if (c) { fullText += c; setResponse(fullText); }
            } catch { /* partial */ }
          }
        }
        if (!fullText && buffer.trim()) {
          setResponse(buffer.trim());
        }
      } else if (typeof resp.data === "string") {
        setResponse(resp.data);
      } else if (resp.data && typeof resp.data === "object") {
        const text = resp.data.choices?.[0]?.message?.content || JSON.stringify(resp.data);
        setResponse(text);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "AI unavailable");
    } finally {
      setLoading(false);
    }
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

  const handleReset = () => {
    setResponse("");
    setError(null);
    setPrompt("");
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
              disabled={loading || (!prompt.trim() && !loading)}
              onClick={() => handleSend()}
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            </Button>
            {response && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={handleReset}
                title="Clear"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        </div>

        {error && <p className="text-xs text-destructive">{error}</p>}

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
              {loading && <span className="inline-block w-2 h-4 bg-accent/60 animate-pulse ml-0.5" />}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

import { useState, useRef, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, Send, Loader2, RotateCcw, Bot, Copy, ChevronDown, ChevronUp } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";

type DocumentType = "proposal" | "agreement" | "promissory-note";

interface DocumentAIAssistantProps {
  documentType: DocumentType;
  context?: Record<string, unknown>;
  onInsertText?: (text: string) => void;
}

const PLACEHOLDERS: Record<DocumentType, string> = {
  proposal: "Describe what you need: client type, services, budget, timeline...",
  agreement: "Describe the agreement: parties, services, duration, special terms...",
  "promissory-note": "Describe the loan: amount, term, interest rate, parties...",
};

interface PromptCategory {
  category: string;
  items: { label: string; prompt: string }[];
}

const QUICK_PROMPTS: Record<DocumentType, PromptCategory[]> = {
  proposal: [
    {
      category: "🚀 Full Proposal Generators",
      items: [
        { label: "Coaching proposal", prompt: "Create a complete coaching proposal for a new client. Include scope of work, deliverables, timeline (12 months), pricing at $500/month, and terms. The coaching covers leadership development, business strategy, and accountability sessions." },
        { label: "Compliance proposal", prompt: "Create a complete compliance consulting proposal. Include DODD audit preparation, policy review, staff training, 90-day readiness plan, and ongoing monitoring. Suggest pricing tiers." },
        { label: "Speaking engagement", prompt: "Create a complete speaking engagement proposal. Include speaker bio, topic options, AV requirements, travel logistics, and fee structure for keynote, half-day workshop, and full-day training." },
        { label: "Software onboarding", prompt: "Create a complete Focus OS software onboarding proposal. Include platform features, implementation timeline, training sessions, monthly support, and pricing at $166.16/month for 12 months." },
      ],
    },
    {
      category: "📝 Section Builders",
      items: [
        { label: "Scope of work", prompt: "Draft a detailed scope of work section. List specific deliverables, activities, and outcomes the client can expect." },
        { label: "Client background", prompt: "Write a client background section based on the discovery meeting. Describe their challenges, goals, and current situation." },
        { label: "About us", prompt: "Write an 'About Focused Driven Compliance' section highlighting Dr. Lyman Montgomery's 30+ years of experience, expertise in HR compliance, DODD audits, and track record helping agencies." },
        { label: "Timeline & milestones", prompt: "Create a realistic project timeline with monthly milestones, key checkpoints, and expected outcomes at each phase." },
        { label: "Next steps", prompt: "Write a clear 'Next Steps' section listing action items for both the client and our team after proposal acceptance." },
      ],
    },
    {
      category: "💰 Pricing & Terms",
      items: [
        { label: "Pricing table", prompt: "Suggest a professional pricing structure with multiple tiers (basic, standard, premium). Include what's included in each tier and monthly/annual pricing." },
        { label: "Payment terms", prompt: "Write clear payment terms including invoicing schedule, due dates, accepted methods, late fees, and early payment incentives." },
        { label: "Terms & conditions", prompt: "Write professional terms and conditions covering cancellation policy, confidentiality, liability, and intellectual property." },
        { label: "ROI justification", prompt: "Write a value proposition section that justifies the investment. Include potential ROI, cost of inaction, and comparable market rates." },
      ],
    },
    {
      category: "✨ Polish & Refine",
      items: [
        { label: "Executive summary", prompt: "Write a compelling executive summary that captures the client's pain points, our solution, expected outcomes, and investment overview in 3-4 sentences." },
        { label: "Make it persuasive", prompt: "Review and rewrite the proposal content to be more persuasive. Add social proof, urgency, and clear benefit statements. Focus on outcomes over features." },
        { label: "Add testimonial", prompt: "Draft a testimonial-style section showcasing past client success stories in compliance consulting, coaching, or agency growth." },
        { label: "Closing statement", prompt: "Write a warm, professional closing statement that encourages the client to move forward and expresses confidence in the partnership." },
      ],
    },
  ],
  agreement: [
    {
      category: "📄 Full Agreement Templates",
      items: [
        { label: "Coaching agreement", prompt: "Draft a complete coaching services agreement including scope, duration, fees, cancellation policy, confidentiality, and signature blocks." },
        { label: "Consulting agreement", prompt: "Draft a complete consulting services agreement for compliance work including deliverables, timeline, payment schedule, and liability terms." },
      ],
    },
    {
      category: "📝 Key Clauses",
      items: [
        { label: "Confidentiality", prompt: "Draft a confidentiality and non-disclosure clause protecting both parties' proprietary information." },
        { label: "Payment terms", prompt: "Write clear payment terms and billing schedule with late fee provisions." },
        { label: "Termination", prompt: "Draft a fair termination clause with notice period and refund provisions." },
        { label: "Scope of work", prompt: "Write a detailed scope of work section with specific deliverables and exclusions." },
        { label: "Indemnification", prompt: "Draft an indemnification clause appropriate for a consulting engagement." },
      ],
    },
  ],
  "promissory-note": [
    {
      category: "📄 Full Note Templates",
      items: [
        { label: "Business loan note", prompt: "Draft a complete promissory note for a business loan including principal, interest rate, payment schedule, default terms, and signatures." },
        { label: "Service payment plan", prompt: "Draft a promissory note for a client paying consulting fees in installments over 6-12 months." },
      ],
    },
    {
      category: "📝 Key Terms",
      items: [
        { label: "Default terms", prompt: "Suggest appropriate default and acceleration terms for a business promissory note." },
        { label: "Late fee policy", prompt: "Recommend a fair late fee and grace period policy." },
        { label: "Prepayment", prompt: "Draft a prepayment clause allowing early payoff without penalty." },
        { label: "Collateral", prompt: "Write a collateral/security clause for the note." },
      ],
    },
  ],
};

export default function DocumentAIAssistant({ documentType, context, onInsertText }: DocumentAIAssistantProps) {
  const [promptsExpanded, setPromptsExpanded] = useState(false);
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
          prompt: `You are a professional document drafting assistant for Dr. Lyman Montgomery's Focused Driven Compliance business. You specialize in creating ${docLabel}s for coaching, compliance consulting, and speaking engagements.${contextStr}

Key business context:
- Dr. Montgomery has 30+ years of experience in HR compliance, DODD audits, and leadership coaching
- Services include: Full agency consulting ($5,000/mo), Focus OS software ($166.16/mo), Coaching ($500-$1,000/mo)
- Target clients: Home health care agencies, human service providers, particularly African American-owned businesses
- Focus OS software includes: Command Center, Growth Playbook, billing tools, compliance tracking, training resources

When generating content:
- Write ready-to-use, professional content that can be directly inserted into the document
- Use clear section headers with markdown formatting
- Include specific details, numbers, and timelines when possible
- Focus on outcomes and value, not just features
- Do NOT use em dashes
- Be concise but thorough

User request: ${msg}`,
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
        <div className="space-y-2">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-between text-xs text-muted-foreground h-7"
            onClick={() => setPromptsExpanded(!promptsExpanded)}
          >
            <span>💡 Quick prompts & generators</span>
            {promptsExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </Button>
          {promptsExpanded && (
            <div className="space-y-3 max-h-64 overflow-y-auto border border-border rounded-lg p-3 bg-muted/30">
              {QUICK_PROMPTS[documentType].map((cat) => (
                <div key={cat.category}>
                  <p className="text-xs font-semibold text-muted-foreground mb-1.5">{cat.category}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {cat.items.map((qp) => (
                      <Button
                        key={qp.label}
                        variant="outline"
                        size="sm"
                        className="h-7 text-xs"
                        disabled={loading}
                        onClick={() => { handleSend(qp.prompt); setPromptsExpanded(false); }}
                      >
                        {qp.label}
                      </Button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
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

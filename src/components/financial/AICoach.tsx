import { useState, useRef, useEffect } from "react";
import { Brain, Send, User, Bot, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const suggestedQuestions = [
  "What does my credit utilization ratio mean?",
  "How do I dispute an incorrect date of first delinquency?",
  "What vendor tradelines report to business credit bureaus?",
  "How should I prepare financially before applying for an SBA loan?",
  "What's the difference between personal and business credit?",
  "How do Medicaid reimbursement cycles affect my cash flow?",
];

interface AICoachProps {
  mode: "financial" | "compliance";
}

const AICoach = ({ mode }: AICoachProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const systemContext = mode === "financial"
    ? "You are the FocusOS Capital AI Financial Readiness Coach. You help entrepreneurs and DODD agency owners with credit education, business credit strategy, agency financial management, and healthcare provider funding strategies. You can explain credit reports, interpret Metro2 issues, recommend dispute strategies, suggest financial readiness improvements, and provide capital planning guidance. Always emphasize that you provide financial education, not credit repair services."
    : "You are the FocusOS Capital AI Compliance Officer. You help DODD agency owners predict and prepare for compliance audits. You analyze operational readiness across staffing ratios, documentation completeness, incident reporting timeliness, training compliance, and billing accuracy. You provide actionable recommendations to reduce audit risk. Always emphasize that you provide compliance education and readiness analysis, not legal advice.";

  const title = mode === "financial" ? "AI Financial Readiness Coach" : "AI Compliance Officer";
  const subtitle = mode === "financial"
    ? "Ask about credit education, business credit strategy, or capital planning"
    : "Ask about DODD audit readiness, compliance gaps, or documentation requirements";

  const questions = mode === "financial" ? suggestedQuestions : [
    "What are the most common DODD audit findings?",
    "How do I prepare staff files for an audit?",
    "What documentation do I need for incident reporting compliance?",
    "How often should I do internal compliance reviews?",
    "What staffing ratios does DODD require?",
    "How can I improve my billing accuracy rate?",
  ];

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const send = async (text: string) => {
    if (!text.trim() || isLoading) return;
    const userMsg: Message = { role: "user", content: text.trim() };
    const allMessages = [...messages, userMsg];
    setMessages(allMessages);
    setInput("");
    setIsLoading(true);

    try {
      const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/coach-chat`;
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: [
            { role: "system", content: systemContext },
            ...allMessages,
          ],
        }),
      });

      if (!resp.ok || !resp.body) {
        throw new Error("Failed to get response");
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let assistantText = "";
      let textBuffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        textBuffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") break;
          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              assistantText += content;
              setMessages(prev => {
                const last = prev[prev.length - 1];
                if (last?.role === "assistant") {
                  return prev.map((m, i) => i === prev.length - 1 ? { ...m, content: assistantText } : m);
                }
                return [...prev, { role: "assistant", content: assistantText }];
              });
            }
          } catch { /* partial chunk */ }
        }
      }
    } catch (e) {
      setMessages(prev => [...prev, { role: "assistant", content: "I'm having trouble connecting right now. Please try again in a moment." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Chat Area */}
      <div
        ref={scrollRef}
        className="h-[400px] overflow-y-auto rounded-lg border bg-muted/30 p-4 space-y-4"
      >
        {messages.length === 0 && (
          <div className="text-center py-8">
            <Brain className="h-10 w-10 text-primary/30 mx-auto mb-3" />
            <p className="font-medium text-sm">{title}</p>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">{subtitle}</p>
            <div className="mt-4 flex flex-wrap gap-2 justify-center max-w-lg mx-auto">
              {questions.slice(0, 4).map((q, i) => (
                <button
                  key={i}
                  onClick={() => send(q)}
                  className="text-xs px-3 py-1.5 rounded-full border bg-card hover:bg-muted transition-colors text-left"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            {msg.role === "assistant" && (
              <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Bot className="h-4 w-4 text-primary" />
              </div>
            )}
            <div className={`max-w-[80%] rounded-xl px-4 py-2.5 text-sm ${
              msg.role === "user"
                ? "bg-primary text-primary-foreground"
                : "bg-card border"
            }`}>
              <p className="whitespace-pre-wrap">{msg.content}</p>
            </div>
            {msg.role === "user" && (
              <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center shrink-0">
                <User className="h-4 w-4 text-muted-foreground" />
              </div>
            )}
          </div>
        ))}

        {isLoading && messages[messages.length - 1]?.role !== "assistant" && (
          <div className="flex gap-2">
            <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Bot className="h-4 w-4 text-primary" />
            </div>
            <div className="bg-card border rounded-xl px-4 py-2.5">
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={e => { e.preventDefault(); send(input); }}
        className="flex gap-2"
      >
        <Input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder={mode === "financial" ? "Ask about credit, funding, or financial readiness..." : "Ask about DODD compliance, audit prep, or documentation..."}
          disabled={isLoading}
          className="flex-1"
        />
        <Button type="submit" disabled={isLoading || !input.trim()} size="icon">
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
};

export default AICoach;

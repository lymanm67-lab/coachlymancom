import { supabase } from "@/integrations/supabase/client";
import { useState, useRef, useEffect, useCallback } from "react";
import {
  X, Send, Bot, Sparkles, Loader2, MessageSquare, ListTodo,
  PenLine, BarChart3, Copy, Check, Trash2, RotateCcw
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";

import { ProviderPicker } from "@/components/ai/ProviderPicker";
import { AIProvider, AI_PROVIDERS } from "@/hooks/useAIRouter";

const ASSISTANT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-assistant-center`;
const ROUTER_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-router`;

type Msg = { role: "user" | "assistant"; content: string };
type Mode = "chat" | "tasks" | "content" | "insights";

const MODES: { key: Mode; label: string; icon: typeof MessageSquare; desc: string }[] = [
  { key: "chat", label: "Chat", icon: MessageSquare, desc: "Ask anything about your business" },
  { key: "tasks", label: "Tasks", icon: ListTodo, desc: "Smart task suggestions & follow-ups" },
  { key: "content", label: "Content", icon: PenLine, desc: "Generate emails, posts & copy" },
  { key: "insights", label: "Insights", icon: BarChart3, desc: "Revenue, clients & analytics" },
];

const QUICK_PROMPTS: Record<Mode, string[]> = {
  chat: [
    "What should I focus on today?",
    "Summarize my recent client activity",
    "Who needs follow-up this week?",
  ],
  tasks: [
    "What are my highest priority tasks?",
    "Suggest follow-ups for recent leads",
    "What marketing tasks should I do this week?",
  ],
  content: [
    "Draft a follow-up email for a new lead",
    "Write a LinkedIn post about leadership",
    "Create a blog outline on employee engagement",
  ],
  insights: [
    "How much revenue did I generate this month?",
    "Who are my top 5 affiliates?",
    "How many leads converted this month?",
  ],
};

const WELCOME_MSG: Record<Mode, string> = {
  chat: "I'm your Business OS assistant. Ask me about your pipeline, priorities, clients, or anything operational.",
  tasks: "I'll analyze your business activity and suggest prioritized tasks. What area should I focus on?",
  content: "I can generate emails, social posts, blog outlines, and proposals. What would you like to create?",
  insights: "Ask me about your revenue, clients, affiliates, leads, or any business metrics. I'll pull real data.",
};

const AIAssistantPanel = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const [mode, setMode] = useState<Mode>("chat");
  const [provider, setProvider] = useState<AIProvider>("lovable");
  const [model, setModel] = useState<string>(AI_PROVIDERS[0].defaultModel);
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", content: WELCOME_MSG.chat },
  ]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const switchMode = (newMode: Mode) => {
    setMode(newMode);
    setMessages([{ role: "assistant", content: WELCOME_MSG[newMode] }]);
    setInput("");
  };

  const clearChat = () => {
    setMessages([{ role: "assistant", content: WELCOME_MSG[mode] }]);
  };

  const copyMessage = (content: string, idx: number) => {
    navigator.clipboard.writeText(content);
    setCopiedIdx(idx);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const sendMessage = useCallback(async (overrideInput?: string) => {
    const text = (overrideInput || input).trim();
    if (!text || streaming) return;
    const userMsg: Msg = { role: "user", content: text };
    const allMsgs = [...messages, userMsg];
    setMessages(allMsgs);
    setInput("");
    setStreaming(true);

    let accumulated = "";

    try {
      // Lovable provider with chat/tasks/content/insights uses the data-aware assistant.
      // Other providers (OpenAI/Perplexity) go through the universal router.
      const useAssistant = provider === "lovable";
      const url = useAssistant ? ASSISTANT_URL : ROUTER_URL;
      const body = useAssistant
        ? { messages: allMsgs.map((m) => ({ role: m.role, content: m.content })), mode }
        : {
            provider,
            model,
            stream: true,
            system: WELCOME_MSG[mode],
            messages: allMsgs.map((m) => ({ role: m.role, content: m.content })),
          };

      const resp = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${(await supabase.auth.getSession()).data.session?.access_token ?? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        },
        body: JSON.stringify(body),
      });

      if (!resp.ok) {
        const errData = await resp.json().catch(() => ({}));
        throw new Error(errData.error || `Request failed (${resp.status})`);
      }

      if (!resp.body) throw new Error("No response body");

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });

        let idx: number;
        while ((idx = buf.indexOf("\n")) !== -1) {
          let line = buf.slice(0, idx);
          buf = buf.slice(idx + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const json = line.slice(6).trim();
          if (json === "[DONE]") break;
          try {
            const parsed = JSON.parse(json);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              accumulated += content;
              setMessages((prev) => {
                const last = prev[prev.length - 1];
                if (last?.role === "assistant" && prev.length > allMsgs.length) {
                  return prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: accumulated } : m));
                }
                return [...prev, { role: "assistant", content: accumulated }];
              });
            }
          } catch {
            buf = line + "\n" + buf;
            break;
          }
        }
      }
    } catch (err: any) {
      toast.error(err.message || "AI request failed");
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `Sorry, I encountered an error: ${err.message || "Unknown error"}. Please try again.` },
      ]);
    } finally {
      setStreaming(false);
    }
  }, [input, messages, mode, streaming, provider, model]);

  const activeMode = MODES.find((m) => m.key === mode)!;

  return (
    <div
      className={cn(
        "fixed right-0 top-0 h-full w-[420px] bg-card border-l border-border/50 shadow-2xl z-50 flex flex-col transition-transform duration-300",
        open ? "translate-x-0" : "translate-x-full"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border/30 bg-card/95 backdrop-blur">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <Bot className="w-4 h-4 text-primary" />
          </div>
          <div>
            <span className="text-sm font-semibold text-foreground block leading-tight">AI Assistant</span>
            <span className="text-[10px] text-muted-foreground">{activeMode.desc}</span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={clearChat} className="h-7 w-7 p-0" title="Clear chat">
            <RotateCcw className="w-3.5 h-3.5" />
          </Button>
          <Button variant="ghost" size="sm" onClick={onClose} className="h-7 w-7 p-0">
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Provider picker */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-border/20 bg-muted/20">
        <span className="text-[10px] text-muted-foreground font-medium">Model:</span>
        <ProviderPicker
          provider={provider}
          model={model}
          onChange={(p, m) => { setProvider(p); setModel(m); }}
          compact
        />
      </div>

      {/* Mode tabs */}
      <div className="flex gap-1 px-3 py-2 border-b border-border/20">
        {MODES.map((m) => (
          <button
            key={m.key}
            onClick={() => switchMode(m.key)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium transition-all",
              mode === m.key
                ? "bg-primary/15 text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            )}
          >
            <m.icon className="w-3.5 h-3.5" />
            {m.label}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={cn("flex group", msg.role === "user" ? "justify-end" : "justify-start")}>
            <div className="relative">
              <div
                className={cn(
                  "max-w-[90%] rounded-xl px-3 py-2.5 text-xs leading-relaxed",
                  msg.role === "user"
                    ? "bg-primary text-primary-foreground ml-auto"
                    : "bg-muted/50 text-foreground"
                )}
              >
                {msg.role === "assistant" ? (
                  <div className="prose prose-xs prose-invert max-w-none [&_p]:mb-2 [&_ul]:mb-2 [&_ol]:mb-2 [&_h1]:text-sm [&_h2]:text-xs [&_h3]:text-xs [&_li]:text-xs">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                ) : (
                  msg.content
                )}
              </div>
              {msg.role === "assistant" && i > 0 && (
                <button
                  onClick={() => copyMessage(msg.content, i)}
                  className="absolute -bottom-4 right-1 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-foreground"
                  title="Copy response"
                >
                  {copiedIdx === i ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                </button>
              )}
            </div>
          </div>
        ))}
        {streaming && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="w-3 h-3 animate-spin text-primary" />
            <span className="text-[10px]">Analyzing your data...</span>
          </div>
        )}
      </div>

      {/* Quick prompts */}
      {messages.length <= 1 && (
        <div className="px-3 pb-2 space-y-1.5">
          <span className="text-[10px] text-muted-foreground font-medium px-1">Quick Actions</span>
          {QUICK_PROMPTS[mode].map((prompt, i) => (
            <button
              key={i}
              onClick={() => sendMessage(prompt)}
              className="w-full text-left px-3 py-2 rounded-lg bg-muted/30 hover:bg-muted/60 text-xs text-foreground transition-colors border border-border/20"
            >
              <Sparkles className="w-3 h-3 inline mr-2 text-primary" />
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="border-t border-border/30 p-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="flex gap-2"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask about ${activeMode.label.toLowerCase()}...`}
            className="text-xs h-9"
            disabled={streaming}
          />
          <Button type="submit" size="sm" className="h-9 w-9 p-0" disabled={streaming || !input.trim()}>
            <Send className="w-3.5 h-3.5" />
          </Button>
        </form>
      </div>
    </div>
  );
};

export default AIAssistantPanel;

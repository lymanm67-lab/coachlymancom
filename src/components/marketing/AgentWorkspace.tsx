import { useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AI_AGENTS } from "./constants";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Copy, Send, Loader2, ArrowRight, Sparkles, RotateCcw } from "lucide-react";
import ReactMarkdown from "react-markdown";

const PRESETS: Record<string, string[]> = {
  atlas: [
    "Analyze this offer and recommend positioning strategy",
    "Identify the biggest bottleneck in my current campaign",
    "Create a strategic framework for this product launch",
  ],
  nova: [
    "Build a 30-day launch timeline for this product",
    "Create a webinar launch sequence with milestones",
    "Map the launch assets needed for this campaign",
  ],
  zara: [
    "Write a high-converting landing page headline and subhead",
    "Create 5 social media hooks for this offer",
    "Write an email subject line sequence for a nurture campaign",
  ],
  eli: [
    "Create a 5-email welcome sequence",
    "Write a cart abandonment email series",
    "Design a webinar reminder email flow",
  ],
  kai: [
    "Generate an image prompt for a social media ad",
    "Create a thumbnail design brief for YouTube",
    "Design direction for a lead magnet PDF cover",
  ],
  miles: [
    "Write a press release for a new product launch",
    "Create a media pitch for a speaking engagement",
    "Draft a founder story angle for PR distribution",
  ],
  sage: [
    "Analyze these customer comments for objection patterns",
    "Review this sales page for messaging gaps",
    "Identify improvement opportunities from survey responses",
  ],
  luca: [
    "Translate this landing page copy to Spanish",
    "Localize this email for a UK audience",
    "Adapt this social post for a Latin American market",
  ],
};

const AgentWorkspace = () => {
  const { agentId } = useParams<{ agentId: string }>();
  const navigate = useNavigate();
  const agent = AI_AGENTS.find((a) => a.id === agentId);
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const outputRef = useRef<HTMLDivElement>(null);

  if (!agent) {
    return (
      <div className="p-8 text-center">
        <p className="text-muted-foreground">Agent not found.</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate("/admin/marketing/team")}>
          Back to Team
        </Button>
      </div>
    );
  }

  const handleRun = async () => {
    if (!input.trim()) return;
    setIsLoading(true);
    setOutput("");

    try {
      const resp = await supabase.functions.invoke("engagement-ai", {
        body: {
          type: "marketing-agent",
          agentId: agent.id,
          agentName: agent.name,
          agentRole: agent.role,
          agentTitle: agent.title,
          prompt: input,
        },
      });

      if (resp.error) throw resp.error;

      // Handle SSE streaming
      const reader = resp.data instanceof ReadableStream
        ? resp.data.getReader()
        : null;

      if (reader) {
        const decoder = new TextDecoder();
        let buffer = "";
        let fullText = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          let newlineIdx: number;
          while ((newlineIdx = buffer.indexOf("\n")) !== -1) {
            let line = buffer.slice(0, newlineIdx);
            buffer = buffer.slice(newlineIdx + 1);
            if (line.endsWith("\r")) line = line.slice(0, -1);
            if (!line.startsWith("data: ")) continue;
            const jsonStr = line.slice(6).trim();
            if (jsonStr === "[DONE]") break;
            try {
              const parsed = JSON.parse(jsonStr);
              const content = parsed.choices?.[0]?.delta?.content;
              if (content) {
                fullText += content;
                setOutput(fullText);
              }
            } catch {}
          }
        }
      } else if (typeof resp.data === "string") {
        setOutput(resp.data);
      } else if (resp.data?.text) {
        setOutput(resp.data.text);
      } else {
        setOutput(JSON.stringify(resp.data, null, 2));
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to run agent");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    toast.success("Copied to clipboard");
  };

  const handleSendTo = (targetId: string) => {
    navigate(`/admin/marketing/agent/${targetId}`, {
      state: { prefill: output },
    });
  };

  const presets = PRESETS[agent.id] || [];
  const otherAgents = AI_AGENTS.filter((a) => a.id !== agent.id);

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Agent header */}
      <div className="flex items-center gap-4">
        <span className="text-4xl">{agent.icon}</span>
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">{agent.name}</h1>
          <p className="text-sm text-muted-foreground">{agent.role} &middot; {agent.title}</p>
        </div>
        {agent.optional && (
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground bg-muted px-2 py-1 rounded ml-auto">
            Optional
          </span>
        )}
      </div>

      {/* Presets */}
      {presets.length > 0 && (
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-2">Quick Prompts</p>
          <div className="flex flex-wrap gap-2">
            {presets.map((p, i) => (
              <button
                key={i}
                onClick={() => setInput(p)}
                className="text-xs px-3 py-1.5 rounded-full border border-border bg-card hover:border-accent/40 hover:bg-accent/5 text-foreground transition-all"
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="space-y-3">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Describe your task for ${agent.name}...`}
          rows={5}
          className="resize-none"
        />
        <div className="flex gap-2">
          <Button
            onClick={handleRun}
            disabled={isLoading || !input.trim()}
            className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-2"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            Run {agent.name.split(" ").pop()}
          </Button>
          {output && (
            <Button variant="outline" size="sm" onClick={() => { setOutput(""); setInput(""); }}>
              <RotateCcw className="w-3.5 h-3.5 mr-1" /> Reset
            </Button>
          )}
        </div>
      </div>

      {/* Output */}
      {output && (
        <div className="rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <p className="text-sm font-bold text-foreground">Output</p>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={handleCopy}>
                <Copy className="w-3.5 h-3.5 mr-1" /> Copy
              </Button>
            </div>
          </div>
          <div ref={outputRef} className="p-5 prose prose-sm dark:prose-invert max-w-none">
            <ReactMarkdown>{output}</ReactMarkdown>
          </div>

          {/* Send to another agent */}
          <div className="p-4 border-t border-border">
            <p className="text-xs font-medium text-muted-foreground mb-2">Send output to:</p>
            <div className="flex flex-wrap gap-2">
              {otherAgents.map((a) => (
                <button
                  key={a.id}
                  onClick={() => handleSendTo(a.id)}
                  className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border border-border bg-background hover:border-accent/40 text-foreground transition-all"
                >
                  <span>{a.icon}</span> {a.name.split(" ").pop()}
                  <ArrowRight className="w-3 h-3" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentWorkspace;

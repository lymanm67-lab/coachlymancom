import { Helmet } from "react-helmet-async";
import { useState, useRef, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import RRALayout from "@/components/rejection-advantage/RRALayout";
import { useRRAUser } from "@/hooks/useRejectionAdvantage";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Shield, Send, LogIn, Loader2, User, Bot, Plus, MessageSquare, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";

type Msg = { role: "user" | "assistant"; content: string };
type Session = { id: string; title: string; messages: Msg[]; created_at: string };

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/shield-coach`;

export default function ShieldCoach() {
  const { userId } = useRRAUser();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [showSessions, setShowSessions] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Load sessions
  useEffect(() => {
    if (!userId) return;
    supabase.from("shield_coach_sessions").select("*").eq("user_id", userId).order("updated_at", { ascending: false }).then(({ data }) => {
      if (data) setSessions(data.map(s => ({ ...s, messages: (s.messages as any) || [] })));
    });
  }, [userId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const saveSession = useCallback(async (msgs: Msg[], sessionId: string | null) => {
    if (!userId || msgs.length === 0) return;
    const title = msgs[0]?.content?.slice(0, 60) || "New Session";
    if (sessionId) {
      await supabase.from("shield_coach_sessions").update({ messages: msgs as any, title, updated_at: new Date().toISOString() }).eq("id", sessionId);
    } else {
      const { data } = await supabase.from("shield_coach_sessions").insert({ user_id: userId, messages: msgs as any, title }).select("id").single();
      if (data) {
        setActiveSessionId(data.id);
        setSessions(prev => [{ id: data.id, title, messages: msgs, created_at: new Date().toISOString() }, ...prev]);
        return data.id;
      }
    }
    return sessionId;
  }, [userId]);

  const loadSession = (session: Session) => {
    setMessages(session.messages);
    setActiveSessionId(session.id);
    setShowSessions(false);
  };

  const startNewSession = () => {
    setMessages([]);
    setActiveSessionId(null);
    setShowSessions(false);
  };

  const deleteSession = async (id: string) => {
    await supabase.from("shield_coach_sessions").delete().eq("id", id);
    setSessions(prev => prev.filter(s => s.id !== id));
    if (activeSessionId === id) startNewSession();
    toast.success("Session deleted");
  };

  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text || isLoading) return;

    const userMsg: Msg = { role: "user", content: text };
    const allMessages = [...messages, userMsg];
    setMessages(allMessages);
    setInput("");
    setIsLoading(true);

    let assistantSoFar = "";
    let currentSessionId = activeSessionId;

    try {
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ messages: allMessages }),
      });

      if (!resp.ok || !resp.body) {
        const errorData = await resp.json().catch(() => ({}));
        throw new Error(errorData.error || `Request failed: ${resp.status}`);
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = "";
      let streamDone = false;

      while (!streamDone) {
        const { done, value } = await reader.read();
        if (done) break;
        textBuffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);

          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") { streamDone = true; break; }

          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (content) {
              assistantSoFar += content;
              setMessages(prev => {
                const last = prev[prev.length - 1];
                if (last?.role === "assistant") {
                  return prev.map((m, i) => i === prev.length - 1 ? { ...m, content: assistantSoFar } : m);
                }
                return [...prev, { role: "assistant", content: assistantSoFar }];
              });
            }
          } catch {
            textBuffer = line + "\n" + textBuffer;
            break;
          }
        }
      }

      // Final flush
      if (textBuffer.trim()) {
        for (let raw of textBuffer.split("\n")) {
          if (!raw) continue;
          if (raw.endsWith("\r")) raw = raw.slice(0, -1);
          if (raw.startsWith(":") || raw.trim() === "") continue;
          if (!raw.startsWith("data: ")) continue;
          const jsonStr = raw.slice(6).trim();
          if (jsonStr === "[DONE]") continue;
          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (content) {
              assistantSoFar += content;
              setMessages(prev => {
                const last = prev[prev.length - 1];
                if (last?.role === "assistant") {
                  return prev.map((m, i) => i === prev.length - 1 ? { ...m, content: assistantSoFar } : m);
                }
                return [...prev, { role: "assistant", content: assistantSoFar }];
              });
            }
          } catch { /* ignore */ }
        }
      }

      // Save session after response
      const finalMessages = [...allMessages, { role: "assistant" as const, content: assistantSoFar }];
      currentSessionId = await saveSession(finalMessages, currentSessionId) ?? currentSessionId;
    } catch (e: any) {
      console.error(e);
      setMessages(prev => [...prev, { role: "assistant", content: `⚠️ ${e.message || "Something went wrong. Please try again."}` }]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  }, [input, messages, isLoading, activeSessionId, saveSession]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (!userId) {
    return (
      <RRALayout>
        <Helmet><title>Shield Coach — The Rejection Advantage™</title></Helmet>
        <div className="text-center py-24">
          <Shield className="w-16 h-16 text-amber-400/30 mx-auto mb-6" />
          <h1 className="text-3xl font-bold mb-4">Meet Shield</h1>
          <p className="text-white/40 mb-2 max-w-md mx-auto">Your AI Rejection Resilience Coach. Shield runs structured desensitization sessions, debriefs rejection experiences, and helps you convert CAN'T into WILL.</p>
          <p className="text-white/30 text-sm mb-8">Sign in to start a coaching session.</p>
          <Link to="/login">
            <button className="px-8 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold">
              <LogIn className="w-4 h-4 inline mr-1" /> Sign In
            </button>
          </Link>
        </div>
      </RRALayout>
    );
  }

  return (
    <RRALayout>
      <Helmet><title>Shield Coach — The Rejection Advantage™</title></Helmet>

      <div className="max-w-2xl mx-auto flex flex-col" style={{ height: "calc(100vh - 8rem)" }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg">Shield — Rejection Coach</h1>
              <p className="text-xs text-white/30">Desensitization · Reframing · Accountability</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={() => setShowSessions(!showSessions)} variant="ghost" size="sm" className="text-white/40 hover:text-white/70">
              <MessageSquare className="w-4 h-4" />
              {sessions.length > 0 && <span className="ml-1 text-xs">{sessions.length}</span>}
            </Button>
            <Button onClick={startNewSession} variant="ghost" size="sm" className="text-white/40 hover:text-white/70">
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Sessions Panel */}
        {showSessions && sessions.length > 0 && (
          <div className="mb-4 p-3 rounded-xl border border-white/10 bg-white/[0.02] max-h-48 overflow-y-auto space-y-1">
            {sessions.map(s => (
              <div key={s.id} className={`flex items-center gap-2 p-2 rounded-lg text-xs cursor-pointer transition-all ${activeSessionId === s.id ? "bg-amber-500/10 text-amber-400" : "text-white/40 hover:bg-white/5"}`}>
                <button onClick={() => loadSession(s)} className="flex-1 text-left truncate">{s.title}</button>
                <button onClick={() => deleteSession(s.id)} className="text-white/20 hover:text-red-400 shrink-0"><Trash2 className="w-3 h-3" /></button>
              </div>
            ))}
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4 scrollbar-hide">
          {messages.length === 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-6 rounded-2xl border border-amber-500/15 bg-amber-500/5 text-center">
              <Shield className="w-8 h-8 text-amber-400 mx-auto mb-3" />
              <p className="text-white/60 text-sm leading-relaxed">
                I'm <strong className="text-amber-400">Shield</strong>, your Rejection Resilience Coach. I run desensitization drills, debrief rejection experiences, and help you convert fear into fuel.
              </p>
              <div className="flex flex-wrap gap-2 justify-center mt-4">
                {["Debrief a recent rejection", "Run a desensitization drill", "Help me remove a mask", "Convert a CAN'T belief"].map(prompt => (
                  <button
                    key={prompt}
                    onClick={() => { setInput(prompt); }}
                    className="px-3 py-1.5 rounded-lg border border-white/10 bg-white/[0.03] text-xs text-white/50 hover:text-white/80 hover:border-amber-500/20 transition-all"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
            >
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-1 ${
                msg.role === "user" ? "bg-white/10" : "bg-gradient-to-br from-amber-500 to-orange-600"
              }`}>
                {msg.role === "user" ? <User className="w-3.5 h-3.5 text-white/60" /> : <Shield className="w-3.5 h-3.5 text-white" />}
              </div>
              <div className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-white/10 text-white/80 rounded-tr-sm"
                  : "bg-white/[0.03] border border-white/5 text-white/70 rounded-tl-sm"
              }`}>
                {msg.role === "assistant" ? (
                  <div className="prose prose-sm prose-invert max-w-none [&_p]:mb-2 [&_ul]:mb-2 [&_ol]:mb-2 [&_li]:text-white/70 [&_strong]:text-amber-400">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                ) : msg.content}
              </div>
            </motion.div>
          ))}

          {isLoading && messages[messages.length - 1]?.role !== "assistant" && (
            <div className="flex gap-3">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shrink-0">
                <Shield className="w-3.5 h-3.5 text-white" />
              </div>
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 rounded-tl-sm">
                <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="shrink-0 flex gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Share a rejection, ask for a drill, or debrief an experience..."
            rows={1}
            className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20 focus:outline-none focus:border-amber-500/30 text-sm resize-none"
          />
          <Button
            onClick={sendMessage}
            disabled={!input.trim() || isLoading}
            className="bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0 px-4"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </RRALayout>
  );
}

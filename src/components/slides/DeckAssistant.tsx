import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Presentation, Send, Square, X } from "lucide-react";
import { assistDeck, type AssistMessage } from "@/lib/slides/api";
import type { Slide } from "@/lib/slides/schema";

const SUGGESTIONS = [
  "Make this slide punchier",
  "Add a slide with 3 discussion questions at the end",
  "Turn slide 2 into a timeline",
  "Add a closing call to action slide",
];

interface Props {
  title: string;
  slides: Slide[];
  selected: number;
  onApply: (title: string, slides: Slide[]) => void;
  onClose: () => void;
}

export function DeckAssistant({ title, slides, selected, onApply, onClose }: Props) {
  const [msgs, setMsgs] = useState<AssistMessage[]>([
    { role: "assistant", content: "Hi! Tell me what to change and I'll edit the deck for you. Each message uses 1 AI request, and you can undo any change." },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const abort = useRef<AbortController | null>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { taRef.current?.focus(); }, [busy]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, busy]);

  const send = async (text: string) => {
    const t = text.trim();
    if (!t || busy) return;
    const next = [...msgs, { role: "user" as const, content: t }];
    setMsgs(next); setInput(""); setBusy(true);
    const ctrl = new AbortController(); abort.current = ctrl;
    try {
      const r = await assistDeck({ title, slides, selected, messages: next.slice(1) }, ctrl.signal);
      if (r.changed) onApply(r.title || title, r.slides);
      setMsgs((m) => [...m, { role: "assistant", content: r.reply + (r.changed ? "\n\n_Applied. Press Undo to revert._" : "") }]);
    } catch (e) {
      if ((e as Error).name !== "AbortError") setMsgs((m) => [...m, { role: "assistant", content: `**Couldn't complete that:** ${(e as Error).message}` }]);
      else setMsgs((m) => [...m, { role: "assistant", content: "_Stopped._" }]);
    } finally { setBusy(false); abort.current = null; }
  };

  return (
    <aside aria-label="Deck assistant" className="md:w-80 border-t md:border-t-0 md:border-l flex flex-col min-h-0 bg-card">
      <div className="flex items-center gap-2 px-3 py-2 border-b">
        <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground grid place-items-center"><Presentation className="w-4 h-4" /></span>
        <div className="flex-1"><p className="text-sm font-semibold">Deck Assistant</p><p className="text-xs text-muted-foreground">Editing slide {selected + 1}</p></div>
        <Button size="icon" variant="ghost" aria-label="Close assistant" onClick={onClose}><X className="w-4 h-4" /></Button>
      </div>
      <div className="flex-1 overflow-auto p-3 space-y-3">
        {msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
            <div className={m.role === "user" ? "max-w-[85%] rounded-2xl px-3 py-2 bg-primary text-primary-foreground text-sm" : "prose prose-sm dark:prose-invert max-w-none text-foreground"}>
              {m.role === "user" ? m.content : <ReactMarkdown>{m.content}</ReactMarkdown>}
            </div>
          </div>
        ))}
        {busy && <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="w-4 h-4 animate-spin" />Working on your deck...</div>}
        {msgs.length === 1 && !busy && (
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => <Button key={s} size="sm" variant="outline" className="h-auto whitespace-normal text-left" onClick={() => send(s)}>{s}</Button>)}
          </div>
        )}
        <div ref={endRef} />
      </div>
      <form className="p-2 border-t" onSubmit={(e) => { e.preventDefault(); send(input); }}>
        <Textarea ref={taRef} value={input} onChange={(e) => setInput(e.target.value)} rows={3} placeholder="Ask for a change..." aria-label="Message the deck assistant"
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }} disabled={busy} />
        <div className="flex justify-end mt-2">
          {busy ? <Button type="button" size="sm" variant="outline" onClick={() => abort.current?.abort()}><Square className="w-3 h-3 mr-1" />Stop</Button>
            : <Button type="submit" size="sm" disabled={!input.trim()}><Send className="w-3 h-3 mr-1" />Send</Button>}
        </div>
      </form>
    </aside>
  );
}

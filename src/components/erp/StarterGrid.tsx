import { Calendar, FileText, Receipt, Megaphone, Bot, Users, Sparkles } from "lucide-react";
import type { ERPModule } from "@/components/erp/ERPSidebar";

interface Props {
  onPick: (mod: ERPModule) => void;
  onShowAll: () => void;
  onPromote: () => void;
}

const STARTERS: { mod: ERPModule; title: string; desc: string; icon: any; accent: string }[] = [
  { mod: "calendar", title: "Sessions", desc: "Book and run your coaching sessions.", icon: Calendar, accent: "from-amber-500/20 to-amber-500/5" },
  { mod: "documents", title: "Documents", desc: "Proposals, agreements, and contracts.", icon: FileText, accent: "from-teal-500/20 to-teal-500/5" },
  { mod: "sales", title: "Invoices & Payments", desc: "Get paid. Track money in and out.", icon: Receipt, accent: "from-yellow-500/20 to-yellow-500/5" },
  { mod: "marketing", title: "Funnels & Marketing", desc: "Launch funnels and campaigns.", icon: Megaphone, accent: "from-pink-500/20 to-pink-500/5" },
  { mod: "ai", title: "AI Workers", desc: "Content, coaching, and automations.", icon: Bot, accent: "from-purple-500/20 to-purple-500/5" },
  { mod: "crm", title: "Clients & Leads", desc: "Your CRM, simplified.", icon: Users, accent: "from-blue-500/20 to-blue-500/5" },
];

export default function StarterGrid({ onPick, onShowAll, onPromote }: Props) {
  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <header className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
          <Sparkles className="h-3.5 w-3.5" />
          Starter view
        </div>
        <h2 className="text-3xl font-bold text-foreground">Six tools to start. Add the rest when you need them.</h2>
        <p className="text-muted-foreground">Most coaches only need these to run the business. The full 100+ are one click away.</p>
      </header>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {STARTERS.map((s) => {
          const Icon = s.icon;
          return (
            <button
              key={s.mod}
              onClick={() => onPick(s.mod)}
              className={`group text-left p-5 rounded-xl border border-border/40 bg-gradient-to-br ${s.accent} hover:border-primary/50 hover:shadow-lg transition-all`}
            >
              <Icon className="h-7 w-7 text-foreground mb-3" />
              <div className="font-semibold text-foreground">{s.title}</div>
              <div className="text-sm text-muted-foreground mt-1">{s.desc}</div>
              <div className="text-xs text-primary mt-3 opacity-0 group-hover:opacity-100 transition">Open →</div>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
        <button
          onClick={onShowAll}
          className="px-5 py-2.5 rounded-lg border border-border bg-card hover:bg-accent text-sm font-medium text-foreground transition"
        >
          Show all 100+ apps
        </button>
        <button
          onClick={onPromote}
          className="px-5 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground transition"
        >
          I'm a pro, show me everything by default
        </button>
      </div>
    </div>
  );
}

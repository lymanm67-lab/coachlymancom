import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Users, DollarSign, FolderKanban, FileText,
  Bot, Megaphone, BarChart3, Settings, Grid3X3, ChevronLeft,
  ChevronRight, Layers, UserCircle, UsersRound, Briefcase,
  Package, LineChart, Calendar, BookOpen, Radar, Podcast, Mic,
  ListChecks, ClipboardList, CalendarClock, Star, PenSquare, Share2,
  MailOpen, Mail, Link2, ThumbsUp, Shuffle, Headphones, Search, Upload, SearchCheck,
  Scissors, ExternalLink,
} from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

export type ERPModule =
  | "dashboard"
  | "crm"
  | "sales"
  | "finance"
  | "projects"
  | "documents"
  | "ai"
  | "marketing"
  | "reports"
  | "settings"
  | "portal"
  | "team"
  | "workflows"
  | "hr"
  | "inventory"
  | "analytics"
  | "calendar"
  | "wiki"
  | "apps";

interface ERPSidebarProps {
  active: ERPModule;
  onModuleChange: (mod: ERPModule) => void;
}

const modules: { id: ERPModule; label: string; icon: React.ElementType; shortLabel: string }[] = [
  { id: "dashboard", label: "Command Center", icon: LayoutDashboard, shortLabel: "HQ" },
  { id: "crm", label: "CRM", icon: Users, shortLabel: "CRM" },
  { id: "sales", label: "Sales & Invoicing", icon: DollarSign, shortLabel: "Sales" },
  { id: "finance", label: "Finance", icon: DollarSign, shortLabel: "Finance" },
  { id: "projects", label: "Projects", icon: FolderKanban, shortLabel: "Projects" },
  { id: "documents", label: "Documents", icon: FileText, shortLabel: "Docs" },
  { id: "ai", label: "AI Command Center", icon: Bot, shortLabel: "AI" },
  { id: "marketing", label: "Marketing", icon: Megaphone, shortLabel: "Mktg" },
  { id: "reports", label: "Reports & Analytics", icon: BarChart3, shortLabel: "Reports" },
  { id: "portal", label: "Client Portal", icon: UserCircle, shortLabel: "Portal" },
  { id: "team", label: "Team", icon: UsersRound, shortLabel: "Team" },
  { id: "workflows", label: "Workflows", icon: Layers, shortLabel: "Flows" },
  { id: "hr", label: "HR & Payroll", icon: Briefcase, shortLabel: "HR" },
  { id: "inventory", label: "Digital Products", icon: Package, shortLabel: "Products" },
  { id: "calendar", label: "Calendar", icon: Calendar, shortLabel: "Calendar" },
  { id: "wiki", label: "Knowledge Base", icon: BookOpen, shortLabel: "Wiki" },
  { id: "settings", label: "Settings", icon: Settings, shortLabel: "Settings" },
  { id: "apps", label: "All Apps", icon: Grid3X3, shortLabel: "Apps" },
];

const linkGroups: { title: string; links: { to: string; label: string; icon: React.ElementType; external?: boolean }[] }[] = [
  { title: "Clients", links: [
    { to: "/admin/eiteljorg-results", label: "Eiteljorg Results", icon: ClipboardList },
    { to: "/admin/scheduling", label: "Scheduling", icon: CalendarClock },
    { to: "/admin/reputation", label: "Reputation", icon: Star },
  ]},
  { title: "Marketing", links: [
    { to: "/admin/content-editor", label: "Content Editor", icon: PenSquare },
    { to: "/admin/social-composer", label: "Social Composer", icon: Share2 },
    { to: "/ebn", label: "Alumni Bulletin", icon: ExternalLink, external: true },
    { to: "/admin/ebn/agenda-opens", label: "EBN Agenda Opens", icon: MailOpen },
    { to: "/admin/ebn/members", label: "EBN Member Contacts", icon: MailOpen },
    { to: "/admin/ebn/content", label: "Alumni Bulletin Content", icon: MailOpen },
    { to: "/admin/email-templates", label: "Email Templates", icon: Mail },
    { to: "/admin/utm-builder", label: "UTM Builder", icon: Link2 },
    { to: "/admin/social-proof", label: "Social Proof", icon: ThumbsUp },
    { to: "/admin/remix", label: "Remix", icon: Shuffle },
    { to: "/admin/audio-library", label: "Audio Library", icon: Headphones },
  ]},
  { title: "SEO", links: [
    { to: "/admin/seo-command-center", label: "SEO Command Center", icon: Search },
  ]},
  { title: "Tools", links: [
    { to: "/admin/icf-importer", label: "ICF Importer", icon: Upload },
  ]},
];

const ERPSidebar = ({ active, onModuleChange }: ERPSidebarProps) => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      aria-label="ERP module navigation"
      className={cn(
        "h-full flex flex-col border-r border-border/40 bg-card/60 backdrop-blur-sm transition-all duration-200",
        collapsed ? "w-16" : "w-56"
      )}
    >
      {/* Brand */}
      <div className="flex items-center gap-2 px-3 py-4 border-b border-border/30">
        <Layers className="w-6 h-6 text-primary shrink-0" />
        {!collapsed && (
          <span className="text-sm font-heading font-bold text-foreground truncate">
            Business OS
          </span>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          className="ml-auto text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Modules */}
      <nav className="flex-1 py-2 overflow-y-auto space-y-0.5 px-2">
        {modules.map((mod) => {
          const isActive = active === mod.id;
          return (
            <button
              key={mod.id}
              onClick={() => onModuleChange(mod.id)}
              aria-current={isActive ? "page" : undefined}
              aria-label={mod.label}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isActive
                  ? "bg-primary/15 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              )}
              title={collapsed ? mod.label : undefined}
            >
              <mod.icon className={cn("w-4.5 h-4.5 shrink-0", isActive && "text-primary")} />
              {!collapsed && <span className="truncate">{mod.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Linked tools */}
      <div className="px-2 pb-2 border-t border-border/30 pt-2 space-y-0.5 max-h-[40vh] overflow-y-auto">
        {linkGroups.map((g) => (
          <div key={g.title} className="mb-1">
            {!collapsed && <p className="text-[10px] uppercase text-muted-foreground/60 px-3 mb-1 mt-1">{g.title}</p>}
            {g.links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                {...(l.external ? { target: "_blank", rel: "noreferrer" } : {})}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all"
                title={collapsed ? l.label : undefined}
              >
                <l.icon className="w-4.5 h-4.5 shrink-0" />
                {!collapsed && <span className="truncate">{l.label}</span>}
              </Link>
            ))}
          </div>
        ))}
        {!collapsed && <p className="text-[10px] uppercase text-muted-foreground/60 px-3 mb-1">Growth</p>}
        <Link
          to="/admin/pass"
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all",
          )}
          title={collapsed ? "PASS" : undefined}
        >
          <Radar className="w-4.5 h-4.5 shrink-0" />
          {!collapsed && <span className="truncate">PASS</span>}
        </Link>
        <Link
          to="/admin/pass/opportunities?find=1"
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all",
          )}
          title={collapsed ? "Find Speaking Gigs" : undefined}
        >
          <SearchCheck className="w-4.5 h-4.5 shrink-0" />
          {!collapsed && <span className="truncate">Find Speaking Gigs</span>}
        </Link>
        <Link
          to="/clip-studio"
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all",
          )}
          title={collapsed ? "Clip Studio" : undefined}
        >
          <Scissors className="w-4.5 h-4.5 shrink-0" />
          {!collapsed && <span className="truncate">Clip Studio</span>}
        </Link>
        <Link
          to="/podcastos/guests"
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all",
          )}
          title={collapsed ? "Podcast Guests" : undefined}
        >
          <Podcast className="w-4.5 h-4.5 shrink-0" />
          {!collapsed && <span className="truncate">Podcast Guests</span>}
        </Link>
        <Link
          to="/podcastos"
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all",
          )}
          title={collapsed ? "PodcastOS Studio" : undefined}
        >
          <Mic className="w-4.5 h-4.5 shrink-0" />
          {!collapsed && <span className="truncate">PodcastOS Studio</span>}
        </Link>
      </div>

      {/* Footer */}
      <div className="px-3 py-3 border-t border-border/30">
        {!collapsed && (
          <p className="text-[10px] text-muted-foreground/60 text-center">
            v1.0 · Solo Founder OS
          </p>
        )}
      </div>
    </aside>
  );
};

export default ERPSidebar;

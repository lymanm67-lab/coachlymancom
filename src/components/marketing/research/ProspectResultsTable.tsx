import { Fragment, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CheckCircle2, HelpCircle, Linkedin, Mail, Search, Plus, ShieldCheck, ShieldAlert, ShieldX, Radar, Loader2, Sparkles, Copy, ChevronDown, ChevronUp } from "lucide-react";
import { EmailConfidenceRing } from "./EmailConfidenceRing";
import { IntentSignalBadge } from "./IntentSignalBadge";
import { LookalikesButton } from "./LookalikesButton";
import { useToast } from "@/hooks/use-toast";

export interface ProspectResult {
  id?: string;
  full_name?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  title?: string | null;
  company?: string | null;
  company_domain?: string | null;
  email?: string | null;
  email_status?: string | null;
  email_confidence?: number | null;
  linkedin_url?: string | null;
  location?: string | null;
  source?: string | null;
  intent_score?: number | null;
  intent_signals?: { summary?: string; signals?: string[]; tech_categories?: string[] } | null;
  tech_stack?: string[] | null;
  linkedin_headline?: string | null;
  linkedin_recent_posts?: { snippet: string; topic?: string }[] | null;
  personalization_snippet?: string | null;
  linkedin_enriched_at?: string | null;
}

interface Props {
  results: ProspectResult[];
  onFindEmail: (r: ProspectResult) => void;
  onAddToList: (r: ProspectResult) => void;
  onEnrichIntent?: (r: ProspectResult) => void;
  onEnrichLinkedIn?: (r: ProspectResult) => void;
  loadingEmailFor?: string | null;
  loadingIntentFor?: string | null;
  loadingLinkedInFor?: string | null;
}

function emailBadge(status?: string | null) {
  if (status === "verified_deliverable" || status === "verified")
    return <Badge className="gap-1 bg-emerald-500/15 text-emerald-400 border-emerald-500/30"><ShieldCheck className="w-3 h-3" /> deliverable</Badge>;
  if (status === "catchall")
    return <Badge className="gap-1 bg-cyan-500/15 text-cyan-400 border-cyan-500/30"><ShieldAlert className="w-3 h-3" /> catch-all</Badge>;
  if (status === "disposable" || status === "invalid")
    return <Badge className="gap-1 bg-red-500/15 text-red-400 border-red-500/30"><ShieldX className="w-3 h-3" /> {status}</Badge>;
  if (status === "not_found")
    return <Badge variant="outline" className="gap-1 text-muted-foreground">not found</Badge>;
  if (status === "guessed" || status === "unverified")
    return <Badge variant="outline" className="gap-1 text-yellow-400 border-yellow-500/30"><HelpCircle className="w-3 h-3" /> {status}</Badge>;
  return <Badge variant="outline" className="text-muted-foreground">unknown</Badge>;
}

function sourceBadge(source?: string | null) {
  if (!source) return null;
  if (source.includes("neverbounce"))
    return <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/30">Verified Cascade</Badge>;
  if (source.includes("hunter")) return <Badge className="bg-orange-500/15 text-orange-400 border-orange-500/30">Apollo + Hunter</Badge>;
  return <Badge className="bg-cyan-500/15 text-cyan-400 border-cyan-500/30">Apollo</Badge>;
}

export function ProspectResultsTable({ results, onFindEmail, onAddToList, onEnrichIntent, onEnrichLinkedIn, loadingEmailFor, loadingIntentFor, loadingLinkedInFor }: Props) {
  const { toast } = useToast();
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const toggleExpand = (k: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(k)) next.delete(k); else next.add(k);
      return next;
    });
  };

  const copySnippet = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({ title: "Copied", description: "Personalization snippet copied to clipboard." });
    } catch {
      toast({ title: "Copy failed", variant: "destructive" });
    }
  };

  if (!results.length) {
    return (
      <div className="text-center py-12 text-muted-foreground text-sm">
        No prospects yet. Run a search to populate the list.
      </div>
    );
  }

  return (
    <div className="rounded-md border border-border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-8"></TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Title</TableHead>
            <TableHead>Company</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Intent</TableHead>
            <TableHead>LinkedIn</TableHead>
            <TableHead>Source</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {results.map((r, i) => {
            const name = r.full_name || [r.first_name, r.last_name].filter(Boolean).join(" ") || "—";
            const key = r.id || `${i}-${name}`;
            const isExpanded = expanded.has(key);
            const hasLinkedInData = !!(r.linkedin_headline || r.personalization_snippet || (r.linkedin_recent_posts?.length ?? 0));
            return (
              <Fragment key={key}>
                <TableRow>
                  <TableCell className="p-1">
                    {hasLinkedInData && (
                      <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => toggleExpand(key)}>
                        {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </Button>
                    )}
                  </TableCell>
                  <TableCell className="font-medium">
                    {name}
                    {r.location && <div className="text-xs text-muted-foreground">{r.location}</div>}
                  </TableCell>
                  <TableCell className="text-sm">{r.title || "—"}</TableCell>
                  <TableCell className="text-sm">
                    {r.company || "—"}
                    {r.company_domain && <div className="text-xs text-muted-foreground">{r.company_domain}</div>}
                  </TableCell>
                  <TableCell>
                    {r.email ? (
                      <div className="flex items-center gap-2">
                        <EmailConfidenceRing confidence={r.email_confidence} />
                        <div className="flex flex-col">
                          <a href={`mailto:${r.email}`} className="text-xs text-primary hover:underline">{r.email}</a>
                          {emailBadge(r.email_status)}
                        </div>
                      </div>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs gap-1"
                        disabled={loadingEmailFor === r.id}
                        onClick={() => onFindEmail(r)}
                      >
                        <Search className="w-3 h-3" />
                        {loadingEmailFor === r.id ? "Verifying…" : "Find + Verify"}
                      </Button>
                    )}
                  </TableCell>
                  <TableCell>
                    {r.intent_score != null ? (
                      <IntentSignalBadge score={r.intent_score} signals={r.intent_signals} techStack={r.tech_stack} />
                    ) : onEnrichIntent ? (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs gap-1"
                        disabled={loadingIntentFor === r.id || !r.company}
                        onClick={() => onEnrichIntent(r)}
                      >
                        {loadingIntentFor === r.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Radar className="w-3 h-3" />}
                        {loadingIntentFor === r.id ? "Scanning…" : "Scan"}
                      </Button>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {r.personalization_snippet ? (
                      <Badge className="bg-sky-500/15 text-sky-300 border-sky-500/30 gap-1">
                        <Sparkles className="w-3 h-3" /> Personalized
                      </Badge>
                    ) : onEnrichLinkedIn ? (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs gap-1"
                        disabled={loadingLinkedInFor === r.id || !r.company}
                        onClick={() => onEnrichLinkedIn(r)}
                      >
                        {loadingLinkedInFor === r.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Linkedin className="w-3 h-3" />}
                        {loadingLinkedInFor === r.id ? "Fetching…" : "Enrich"}
                      </Button>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>{sourceBadge(r.source)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      {r.linkedin_url && (
                        <Button asChild size="icon" variant="ghost" className="h-7 w-7">
                          <a href={r.linkedin_url} target="_blank" rel="noreferrer"><Linkedin className="w-3.5 h-3.5" /></a>
                        </Button>
                      )}
                      {r.email && (
                        <Button asChild size="icon" variant="ghost" className="h-7 w-7">
                          <a href={`mailto:${r.email}`}><Mail className="w-3.5 h-3.5" /></a>
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" className="h-7 text-xs gap-1" onClick={() => onAddToList(r)}>
                        <Plus className="w-3 h-3" /> List
                      </Button>
                      <LookalikesButton seedResultId={r.id} seedName={name} />
                    </div>
                  </TableCell>
                </TableRow>
                {isExpanded && hasLinkedInData && (
                  <TableRow key={`${key}-exp`} className="bg-muted/20">
                    <TableCell colSpan={9} className="py-3">
                      <div className="space-y-2 px-2">
                        {r.linkedin_headline && (
                          <div className="text-xs">
                            <span className="text-muted-foreground">Headline: </span>
                            <span className="text-foreground">{r.linkedin_headline}</span>
                          </div>
                        )}
                        {r.personalization_snippet && (
                          <div className="rounded-md border border-sky-500/30 bg-sky-500/5 p-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1">
                                <div className="text-[10px] uppercase tracking-wide text-sky-300 font-semibold mb-1 flex items-center gap-1">
                                  <Sparkles className="w-3 h-3" /> Personalization opener
                                </div>
                                <p className="text-sm text-foreground leading-snug">{r.personalization_snippet}</p>
                              </div>
                              <Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" onClick={() => copySnippet(r.personalization_snippet!)}>
                                <Copy className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </div>
                        )}
                        {(r.linkedin_recent_posts?.length ?? 0) > 0 && (
                          <div>
                            <div className="text-[10px] uppercase tracking-wide text-muted-foreground font-semibold mb-1">Recent activity</div>
                            <ul className="space-y-1">
                              {r.linkedin_recent_posts!.map((p, idx) => (
                                <li key={idx} className="text-xs text-foreground/80">
                                  {p.topic && <Badge variant="outline" className="mr-1.5 text-[10px]">{p.topic}</Badge>}
                                  {p.snippet}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </Fragment>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

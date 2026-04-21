import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Pencil, ExternalLink, Mail, Phone, MapPin, CalendarPlus, CalendarCheck, MessageSquare } from "lucide-react";
import { buildMailtoUrl, buildSmsUrl, buildSubject, openInNewTab, splitSubjectAndBody } from "@/components/bopa/sendActions";
import { logActivity } from "@/components/bopa/activityLog";
import { BOPAScoreEditor } from "@/components/bopa/BOPAScoreEditor";
import { BOPAAIAssistant } from "@/components/bopa/BOPAAIAssistant";
import { BOPAOpportunityForm } from "@/components/bopa/BOPAOpportunityForm";
import { BOPACRMSync } from "@/components/bopa/BOPACRMSync";
import { BOPAActivityTimeline } from "@/components/bopa/BOPAActivityTimeline";
import { BackToERPButton } from "@/components/bopa/BackToERPButton";
import { BOPABookingStatus } from "@/components/bopa/BOPABookingStatus";
import { BOPAFollowUp } from "@/components/bopa/BOPAFollowUp";
import { BOPAInvitePreview } from "@/components/bopa/BOPAInvitePreview";
import { buildGoogleCalendarUrl } from "@/components/bopa/calendar";
import { STAGE_LABELS, type Opportunity, type Score, type BrandLane } from "@/components/bopa/types";

const BOPAOpportunityDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { checking, isAdmin } = useRequireAdmin();
  const [opp, setOpp] = useState<Opportunity | null>(null);
  const [score, setScore] = useState<Score | null>(null);
  const [lanes, setLanes] = useState<BrandLane[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [drafts, setDrafts] = useState<any[]>([]);
  const [latestRsvp, setLatestRsvp] = useState<{ status: string; at: string } | null>(null);

  const load = async () => {
    if (!id) return;
    const { data: { session } } = await supabase.auth.getSession();
    setUserId(session?.user.id ?? null);
    const [{ data: o }, { data: s }, { data: l }, { data: d }, { data: r }] = await Promise.all([
      supabase.from("bopa_opportunities").select("*").eq("id", id).maybeSingle(),
      supabase.from("bopa_scores").select("*").eq("opportunity_id", id).maybeSingle(),
      supabase.from("bopa_brand_lanes").select("*").order("name"),
      supabase.from("bopa_outreach_drafts").select("*").eq("opportunity_id", id).order("created_at", { ascending: false }),
      supabase.from("bopa_activity_log").select("metadata, created_at").eq("opportunity_id", id).eq("activity_type", "booking_reminder").order("created_at", { ascending: false }).limit(1),
    ]);
    setOpp(o as any); setScore(s as any); setLanes((l ?? []) as any); setDrafts(d ?? []);
    const last = r?.[0];
    const status = (last?.metadata as any)?.status as string | undefined;
    setLatestRsvp(last && status ? { status, at: last.created_at } : null);
  };

  useEffect(() => { void load(); }, [id]);

  if (checking || !isAdmin) return null;
  if (!opp) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading...</div>;

  return (
    <>
      <Helmet><title>{opp.name} | PASS</title></Helmet>
      <div className="min-h-screen bg-dark-section text-foreground p-6 md:p-10">
        <div className="max-w-6xl mx-auto space-y-5">
          <Link to="/admin/pass/opportunities" className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1"><ArrowLeft className="w-3 h-3" /> All opportunities</Link>

          <header className="flex flex-col md:flex-row md:items-start justify-between gap-3">
            <div>
              <div className="text-xs text-primary uppercase font-semibold">{opp.platform_type.replace(/_/g, " ")}</div>
              <h1 className="text-3xl font-heading font-bold mt-1">{opp.name}</h1>
              <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-muted-foreground">
                <span className="px-2 py-0.5 rounded bg-muted/40 text-xs">{STAGE_LABELS[opp.stage]}</span>
                {opp.is_warm && <span className="text-amber-400 text-xs">Warm lead</span>}
                {opp.audience_size && <span>{opp.audience_size.toLocaleString()} audience</span>}
                {opp.location && <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" /> {opp.location}</span>}
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}><Pencil className="w-3.5 h-3.5 mr-1.5" /> Edit</Button>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 space-y-5">
              <section className="bg-card/30 border border-border/40 rounded-lg p-5">
                <h3 className="font-heading text-lg mb-2">About this audience</h3>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{opp.audience_description ?? "No description yet."}</p>
                {opp.niche && <p className="text-xs text-muted-foreground mt-3"><strong>Niche:</strong> {opp.niche}</p>}
                {opp.notes && <div className="mt-3 pt-3 border-t border-border/30"><p className="text-xs text-muted-foreground whitespace-pre-wrap">{opp.notes}</p></div>}
              </section>

              {userId && <BOPAAIAssistant opportunity={opp} lanes={lanes} userId={userId} />}

              {drafts.length > 0 && (
                <section className="bg-card/30 border border-border/40 rounded-lg p-5">
                  <h3 className="font-heading text-lg mb-3">Saved Drafts</h3>
                  <ul className="space-y-3">
                    {drafts.map((d) => (
                      <li key={d.id} className="border border-border/30 rounded p-3 bg-background/40">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs uppercase text-primary font-semibold">{d.draft_type}</span>
                          <span className="text-[10px] text-muted-foreground">{new Date(d.created_at).toLocaleDateString()}</span>
                        </div>
                        <pre className="text-xs whitespace-pre-wrap text-muted-foreground font-sans">{d.content}</pre>
                        <div className="flex flex-wrap gap-2 mt-2">
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={!opp.contact_email}
                            title={opp.contact_email ? `Email ${opp.contact_email}` : "No contact email on file"}
                            onClick={async () => {
                              const fb = buildSubject(d.draft_type, opp.name);
                              const { subject, body } = splitSubjectAndBody(d.content, fb);
                              openInNewTab(buildMailtoUrl(opp.contact_email, subject, body));
                              if (userId) await logActivity({ opportunityId: opp.id, userId, type: "pitch_sent", summary: `Sent ${d.draft_type} via email`, metadata: { draft_type: d.draft_type, channel: "email", from_saved_draft: true } });
                            }}
                          >
                            <Mail className="w-3.5 h-3.5 mr-1" /> Email
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={!opp.contact_phone}
                            title={opp.contact_phone ? `SMS ${opp.contact_phone}` : "No contact phone on file"}
                            onClick={async () => {
                              const { body } = splitSubjectAndBody(d.content, "");
                              openInNewTab(buildSmsUrl(opp.contact_phone, body));
                              if (userId) await logActivity({ opportunityId: opp.id, userId, type: "pitch_sent", summary: `Sent ${d.draft_type} via SMS`, metadata: { draft_type: d.draft_type, channel: "sms", from_saved_draft: true } });
                            }}
                          >
                            <MessageSquare className="w-3.5 h-3.5 mr-1" /> SMS
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => { navigator.clipboard.writeText(d.content); }}
                          >
                            Copy
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <BOPAActivityTimeline opportunityId={opp.id} refreshKey={new Date(opp.updated_at).getTime()} />
            </div>

            <div className="space-y-5">
              {userId && <div className="bg-card/30 border border-border/40 rounded-lg p-5">
                <BOPAScoreEditor opportunityId={opp.id} userId={userId} initial={score} onChange={() => void load()} />
              </div>}

              <BOPACRMSync opportunity={opp} lanes={lanes} onChange={load} />

              <section className="bg-card/30 border border-border/40 rounded-lg p-5 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <CalendarCheck className="w-4 h-4 text-primary" />
                    <h3 className="font-heading text-lg">Booking</h3>
                  </div>
                  {(() => {
                    const raw = latestRsvp?.status;
                    const map: Record<string, { label: string; cls: string }> = {
                      accepted: { label: "Accepted", cls: "text-emerald-400 border-emerald-400/40" },
                      declined: { label: "Declined", cls: "text-destructive border-destructive/40" },
                      sent: { label: "Pending RSVP", cls: "text-sky-400 border-sky-400/40" },
                      no_response: { label: "No response", cls: "text-amber-400 border-amber-400/40" },
                    };
                    const info = raw ? map[raw] : null;
                    if (!info) return (
                      <span className="text-[10px] uppercase tracking-wide text-muted-foreground px-2 py-0.5 rounded-full border border-border/40">
                        No invite sent
                      </span>
                    );
                    return (
                      <span
                        className={`text-[10px] uppercase tracking-wide font-bold px-2 py-0.5 rounded-full border bg-background/40 ${info.cls}`}
                        title={`Latest RSVP ${new Date(latestRsvp!.at).toLocaleString()}`}
                      >
                        {info.label}
                      </span>
                    );
                  })()}
                </div>
                {opp.booked_date ? (
                  <p className="text-xs text-muted-foreground">
                    Booked <strong className="text-foreground">{new Date(opp.booked_date).toLocaleString()}</strong>
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">Not yet booked. Move to <strong>Booked</strong> on the pipeline to log automatically.</p>
                )}
                <div className="flex flex-col gap-1.5">
                  <a
                    href={buildGoogleCalendarUrl(opp)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" /> Open Google Calendar draft
                  </a>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={!opp.contact_email}
                    title={opp.contact_email ? `Email invite to ${opp.contact_email}` : "No contact email on file"}
                    onClick={async () => {
                      const calUrl = buildGoogleCalendarUrl(opp);
                      const subject = `Invite: ${opp.name}${opp.booked_date ? ` — ${new Date(opp.booked_date).toLocaleString()}` : ""}`;
                      const lines = [
                        `Hi${opp.contact_name ? ` ${opp.contact_name.split(" ")[0]}` : ""},`,
                        ``,
                        `Confirming our session${opp.booked_date ? ` on ${new Date(opp.booked_date).toLocaleString()}` : ""}.`,
                        ``,
                        `Add it to your calendar with one click:`,
                        calUrl,
                        ``,
                        `Looking forward to it.`,
                        ``,
                        `— Coach Lyman`,
                      ];
                      openInNewTab(buildMailtoUrl(opp.contact_email, subject, lines.join("\n")));
                      if (userId) {
                        await logActivity({
                          opportunityId: opp.id, userId,
                          type: "booking_reminder",
                          summary: `Sent calendar invite to ${opp.contact_email}`,
                          metadata: { status: "sent", channel: "email", calendar_url: calUrl },
                        });
                      }
                    }}
                  >
                    <Mail className="w-3.5 h-3.5 mr-1.5" /> Email invite to contact
                  </Button>
                  {!opp.contact_email && (
                    <p className="text-[11px] text-muted-foreground">Add a contact email to send the invite.</p>
                  )}
                </div>
              </section>

              {userId && (
                <BOPABookingStatus
                  opportunityId={opp.id}
                  opportunityName={opp.name}
                  userId={userId}
                  isBooked={!!opp.booked_date}
                />
              )}

              {userId && (
                <BOPAFollowUp
                  opportunityId={opp.id}
                  opportunityName={opp.name}
                  userId={userId}
                />
              )}

              <section className="bg-card/30 border border-border/40 rounded-lg p-5 space-y-2 text-sm">
                <h3 className="font-heading text-lg mb-1">Contact</h3>
                {opp.contact_name && <p>{opp.contact_name}</p>}
                {opp.contact_email && <a href={`mailto:${opp.contact_email}`} className="text-primary inline-flex items-center gap-1 hover:underline"><Mail className="w-3.5 h-3.5" /> {opp.contact_email}</a>}
                {opp.contact_phone && <p className="inline-flex items-center gap-1 text-muted-foreground"><Phone className="w-3.5 h-3.5" /> {opp.contact_phone}</p>}
                {opp.website && <a href={opp.website} target="_blank" rel="noreferrer" className="text-primary inline-flex items-center gap-1 hover:underline block"><ExternalLink className="w-3.5 h-3.5" /> Website</a>}
                {!opp.contact_email && !opp.contact_phone && !opp.contact_name && !opp.website && <p className="text-muted-foreground text-xs">No contact info yet.</p>}
              </section>
            </div>
          </div>
        </div>
      </div>

      {userId && <BOPAOpportunityForm open={editOpen} onClose={() => setEditOpen(false)} onSaved={load} userId={userId} lanes={lanes} editing={opp} />}
      <BackToERPButton />
    </>
  );
};

export default BOPAOpportunityDetail;

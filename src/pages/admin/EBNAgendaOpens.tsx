import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";

type OpenRow = {
  id: string;
  stage: string;
  email: string;
  open_count: number;
  first_opened_at: string | null;
  last_opened_at: string | null;
};

type SendRow = {
  id: string;
  stage: string;
  subject: string;
  recipients: number;
  sent: number;
  created_at: string;
};

const STAGE_LABEL: Record<string, string> = {
  initial: "Initial agenda",
  friday: "Friday reminder",
  monday: "Monday reminder",
  tuesday: "Tuesday reminder",
};

function fmt(d: string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleString("en-US", { timeZone: "America/New_York" });
}

export default function EBNAgendaOpens() {
  const { checking: authLoading } = useRequireAdmin();
  const [opens, setOpens] = useState<OpenRow[]>([]);
  const [sends, setSends] = useState<SendRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const [o, s] = await Promise.all([
      supabase
        .from("ebn_agenda_opens")
        .select("id, stage, email, open_count, first_opened_at, last_opened_at")
        .order("last_opened_at", { ascending: false }),
      supabase
        .from("ebn_agenda_sends")
        .select("id, stage, subject, recipients, sent, created_at")
        .order("created_at", { ascending: false }),
    ]);
    setOpens((o.data as OpenRow[]) || []);
    setSends((s.data as SendRow[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    if (!authLoading) load();
  }, [authLoading]);

  const uniqueOpeners = new Set(opens.map((o) => o.email)).size;
  const totalOpens = opens.reduce((sum, o) => sum + (o.open_count || 0), 0);

  return (
    <div className="min-h-screen bg-background py-10">
      <div className="container max-w-5xl space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">EBN Agenda Email Opens</h1>
            <p className="text-muted-foreground mt-1">
              Open tracking for the September 9 Akron/Canton meeting agenda emails.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={load} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">Members who opened</CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-bold">{uniqueOpeners}</CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">Total opens</CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-bold">{totalOpens}</CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">Emails sent</CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-bold">
              {sends.reduce((sum, s) => sum + (s.sent || 0), 0)}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Open rate by send</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {sends.length === 0 && (
              <p className="text-sm text-muted-foreground">No agenda emails logged yet.</p>
            )}
            {sends.map((s) => {
              const openers = new Set(
                opens.filter((o) => o.stage === s.stage).map((o) => o.email),
              ).size;
              const rate = s.sent ? Math.round((openers / s.sent) * 100) : 0;
              return (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4"
                >
                  <div>
                    <div className="font-semibold">{STAGE_LABEL[s.stage] || s.stage}</div>
                    <div className="text-sm text-muted-foreground">{s.subject}</div>
                    <div className="text-xs text-muted-foreground mt-1">Sent {fmt(s.created_at)}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold">{rate}%</div>
                    <div className="text-xs text-muted-foreground">
                      {openers} of {s.sent} opened
                    </div>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Who opened</CardTitle>
          </CardHeader>
          <CardContent>
            {opens.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No opens recorded yet. Opens appear here once members view the email with images
                enabled.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-muted-foreground border-b">
                      <th className="py-2 pr-4">Email</th>
                      <th className="py-2 pr-4">Send</th>
                      <th className="py-2 pr-4">Opens</th>
                      <th className="py-2 pr-4">First opened</th>
                      <th className="py-2">Last opened</th>
                    </tr>
                  </thead>
                  <tbody>
                    {opens.map((o) => (
                      <tr key={o.id} className="border-b last:border-0">
                        <td className="py-2 pr-4">{o.email}</td>
                        <td className="py-2 pr-4">
                          <Badge variant="secondary">{STAGE_LABEL[o.stage] || o.stage}</Badge>
                        </td>
                        <td className="py-2 pr-4">{o.open_count}</td>
                        <td className="py-2 pr-4">{fmt(o.first_opened_at)}</td>
                        <td className="py-2">{fmt(o.last_opened_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <p className="text-xs text-muted-foreground">
          Note: open tracking relies on the email client loading images. Some members block images,
          so real opens may be higher than shown.
        </p>
      </div>
    </div>
  );
}

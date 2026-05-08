import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDown, Star, Download, Loader2 } from "lucide-react";

interface Booking {
  id: string;
  guest_name: string;
  guest_email: string;
  start_at: string;
  end_at: string;
  event_type_id: string | null;
  event_types?: { title: string } | null;
}

interface IntakeRow {
  booking_id: string;
  answers: Record<string, any>;
  submitted_at: string;
  event_type_id: string | null;
}

interface SurveyRow {
  booking_id: string;
  rating: number | null;
  answers: Record<string, any>;
  sent_at: string;
  completed_at: string | null;
  expires_at: string;
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

const downloadCSV = (filename: string, rows: any[]) => {
  if (rows.length === 0) return;
  const keys = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
  const escape = (v: any) => {
    if (v === null || v === undefined) return "";
    const s = typeof v === "object" ? JSON.stringify(v) : String(v);
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = [keys.join(","), ...rows.map((r) => keys.map((k) => escape(r[k])).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

export const ResponsesTab = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [intake, setIntake] = useState<IntakeRow[]>([]);
  const [surveys, setSurveys] = useState<SurveyRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [{ data: b }, { data: i }, { data: s }] = await Promise.all([
        supabase
          .from("bookings")
          .select("id,guest_name,guest_email,start_at,end_at,event_type_id,event_types(title)")
          .order("start_at", { ascending: false })
          .limit(200),
        supabase.from("meeting_intake_responses").select("*").order("submitted_at", { ascending: false }),
        supabase.from("meeting_surveys").select("*").order("sent_at", { ascending: false }),
      ]);
      setBookings((b || []) as any);
      setIntake((i || []) as any);
      setSurveys((s || []) as any);
      setLoading(false);
    })();
  }, []);

  const intakeByBooking = useMemo(() => {
    const m: Record<string, IntakeRow> = {};
    intake.forEach((r) => (m[r.booking_id] = r));
    return m;
  }, [intake]);
  const surveyByBooking = useMemo(() => {
    const m: Record<string, SurveyRow> = {};
    surveys.forEach((r) => (m[r.booking_id] = r));
    return m;
  }, [surveys]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-10">
        <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const intakeRows = bookings
    .filter((b) => intakeByBooking[b.id])
    .map((b) => ({
      booking: b,
      response: intakeByBooking[b.id],
    }));

  const surveyRows = bookings.map((b) => ({
    booking: b,
    survey: surveyByBooking[b.id] || null,
  }));

  const exportIntake = () =>
    downloadCSV(
      `intake-${new Date().toISOString().slice(0, 10)}.csv`,
      intakeRows.map((r) => ({
        guest_name: r.booking.guest_name,
        guest_email: r.booking.guest_email,
        meeting: r.booking.event_types?.title || "",
        start_at: r.booking.start_at,
        ...r.response.answers,
      }))
    );
  const exportSurveys = () =>
    downloadCSV(
      `surveys-${new Date().toISOString().slice(0, 10)}.csv`,
      surveyRows
        .filter((r) => r.survey?.completed_at)
        .map((r) => ({
          guest_name: r.booking.guest_name,
          guest_email: r.booking.guest_email,
          meeting: r.booking.event_types?.title || "",
          start_at: r.booking.start_at,
          rating: r.survey?.rating,
          completed_at: r.survey?.completed_at,
          ...(r.survey?.answers || {}),
        }))
    );

  return (
    <Tabs defaultValue="intake" className="space-y-4">
      <TabsList>
        <TabsTrigger value="intake">Intake answers ({intakeRows.length})</TabsTrigger>
        <TabsTrigger value="surveys">
          Post-meeting surveys ({surveyRows.filter((r) => r.survey?.completed_at).length})
        </TabsTrigger>
      </TabsList>

      <TabsContent value="intake" className="space-y-3">
        <div className="flex justify-end">
          <Button variant="outline" size="sm" onClick={exportIntake} disabled={intakeRows.length === 0}>
            <Download className="w-4 h-4 mr-1" /> Export CSV
          </Button>
        </div>
        {intakeRows.length === 0 ? (
          <Card className="p-8 text-center text-muted-foreground">No intake responses yet.</Card>
        ) : (
          intakeRows.map(({ booking, response }) => (
            <Collapsible key={booking.id}>
              <Card className="p-4">
                <CollapsibleTrigger className="w-full flex items-center justify-between text-left">
                  <div>
                    <div className="font-semibold">{booking.guest_name}</div>
                    <div className="text-sm text-muted-foreground">
                      {booking.event_types?.title || "Meeting"} · {formatDate(booking.start_at)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">Intake submitted</Badge>
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-4 pt-4 border-t space-y-3">
                  {Object.entries(response.answers).map(([k, v]) => (
                    <div key={k}>
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">{k}</div>
                      <div className="text-sm whitespace-pre-wrap">{String(v)}</div>
                    </div>
                  ))}
                </CollapsibleContent>
              </Card>
            </Collapsible>
          ))
        )}
      </TabsContent>

      <TabsContent value="surveys" className="space-y-3">
        <div className="flex justify-end">
          <Button variant="outline" size="sm" onClick={exportSurveys}>
            <Download className="w-4 h-4 mr-1" /> Export CSV
          </Button>
        </div>
        {surveyRows.length === 0 ? (
          <Card className="p-8 text-center text-muted-foreground">No bookings yet.</Card>
        ) : (
          surveyRows.map(({ booking, survey }) => (
            <Collapsible key={booking.id}>
              <Card className="p-4">
                <CollapsibleTrigger className="w-full flex items-center justify-between text-left">
                  <div>
                    <div className="font-semibold">{booking.guest_name}</div>
                    <div className="text-sm text-muted-foreground">
                      {booking.event_types?.title || "Meeting"} · {formatDate(booking.start_at)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {survey?.completed_at ? (
                      <>
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star
                              key={n}
                              className={`w-4 h-4 ${
                                (survey.rating || 0) >= n
                                  ? "fill-yellow-400 text-yellow-400"
                                  : "text-muted-foreground"
                              }`}
                            />
                          ))}
                        </div>
                        <Badge variant="default">Completed</Badge>
                      </>
                    ) : survey ? (
                      <Badge variant="outline">Sent, awaiting reply</Badge>
                    ) : (
                      <Badge variant="outline">Not yet sent</Badge>
                    )}
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-4 pt-4 border-t space-y-3">
                  {survey?.completed_at ? (
                    Object.entries(survey.answers).map(([k, v]) => (
                      <div key={k}>
                        <div className="text-xs uppercase tracking-wide text-muted-foreground">{k}</div>
                        <div className="text-sm whitespace-pre-wrap">{String(v)}</div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      The survey email goes out 1 hour after the meeting ends. Once the guest
                      replies, their answers will appear here.
                    </p>
                  )}
                </CollapsibleContent>
              </Card>
            </Collapsible>
          ))
        )}
      </TabsContent>
    </Tabs>
  );
};

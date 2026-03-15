import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MessageSquare, Send, Users, Loader2, Phone, Plus, TestTube } from "lucide-react";

type SmsTemplate = {
  id: string;
  name: string;
  body: string;
};

const BUILT_IN_TEMPLATES: SmsTemplate[] = [
  { id: "webinar_confirm", name: "Webinar Confirmation", body: "Hi {{name}}! 🎯 You're registered for Dr. Lyman's DODD Compliance Training. Save the date — details coming to your email!" },
  { id: "webinar_reminder", name: "Webinar Reminder (24h)", body: "Hey {{name}}, reminder: Dr. Lyman's DODD training is TOMORROW. Don't miss the framework that's helped agencies go from citations to $1M+." },
  { id: "webinar_live", name: "Going Live Now", body: "{{name}}, we're going LIVE in 1 hour! 🔴 Check your email for the join link." },
  { id: "follow_up", name: "Follow-Up", body: "Hi {{name}}, did you catch the replay? Reply BOOK to schedule a free strategy call with Coach Lyman." },
  { id: "event_reminder", name: "Event Reminder", body: "Hi {{name}}, just a reminder about your upcoming event. Check your email for details or visit coachlyman.com/events" },
];

export default function SmsBroadcastPanel() {
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [testNumber, setTestNumber] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [customBody, setCustomBody] = useState("");
  const [tagFilter, setTagFilter] = useState("");
  const [sendResults, setSendResults] = useState<{ sent: number; failed: number } | null>(null);

  const fetchContacts = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("broadcast_contacts")
      .select("id, email, name, tags, status, metadata_json")
      .eq("status", "active")
      .order("created_at", { ascending: false });
    setContacts(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchContacts(); }, [fetchContacts]);

  const getSmsBody = () => {
    if (customBody) return customBody;
    return BUILT_IN_TEMPLATES.find((t) => t.id === selectedTemplate)?.body || "";
  };

  const filteredContacts = contacts.filter((c) => {
    if (!tagFilter) return true;
    const tags = c.tags || [];
    return tagFilter.split(",").some((t: string) => tags.includes(t.trim()));
  });

  // Contacts with phone numbers from metadata
  const smsContacts = filteredContacts.filter((c) => {
    const meta = c.metadata_json as any;
    return meta?.phone;
  });

  const handleTestSms = async () => {
    if (!testNumber || !getSmsBody()) {
      toast.error("Enter a phone number and select/write a message");
      return;
    }
    setSending(true);
    try {
      const { data, error } = await supabase.functions.invoke("send-sms", {
        body: { phone: testNumber, message: getSmsBody(), name: "Test User", test: true },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      toast.success(`Test SMS sent! SID: ${data.sid}`);
    } catch (err: any) {
      toast.error(err.message || "Failed to send test SMS");
    } finally {
      setSending(false);
    }
  };

  const handleBulkSend = async () => {
    if (smsContacts.length === 0) {
      toast.error("No contacts with phone numbers found");
      return;
    }
    const body = getSmsBody();
    if (!body) {
      toast.error("Select a template or write a custom message");
      return;
    }
    if (!confirm(`Send SMS to ${smsContacts.length} contacts? This will use your Twilio credits.`)) return;

    setSending(true);
    let sent = 0;
    let failed = 0;

    for (const contact of smsContacts) {
      try {
        const meta = contact.metadata_json as any;
        const personalized = body
          .replace(/\{\{name\}\}/g, contact.name || "there")
          .replace(/\{\{email\}\}/g, contact.email || "");

        const { error } = await supabase.functions.invoke("send-sms", {
          body: { phone: meta.phone, message: personalized, name: contact.name },
        });
        if (error) throw error;
        sent++;
      } catch {
        failed++;
      }
    }

    setSendResults({ sent, failed });
    toast.success(`SMS broadcast complete: ${sent} sent, ${failed} failed`);
    setSending(false);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" /> SMS Broadcast
          </CardTitle>
          <CardDescription>
            Send bulk SMS messages via Twilio. Contacts need a phone number in their metadata.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Template selection */}
          <div>
            <Label>Message Template</Label>
            <Select value={selectedTemplate} onValueChange={(v) => { setSelectedTemplate(v); setCustomBody(""); }}>
              <SelectTrigger><SelectValue placeholder="Select a template..." /></SelectTrigger>
              <SelectContent>
                {BUILT_IN_TEMPLATES.map((t) => (
                  <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                ))}
                <SelectItem value="custom">Custom Message</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Template preview or custom input */}
          {selectedTemplate === "custom" ? (
            <div>
              <Label>Custom Message (use {"{{name}}"}, {"{{email}}"} for personalization)</Label>
              <Textarea
                value={customBody}
                onChange={(e) => setCustomBody(e.target.value)}
                rows={4}
                placeholder="Hi {{name}}, your compliance training starts soon..."
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground mt-1">{customBody.length}/1600 characters</p>
            </div>
          ) : selectedTemplate ? (
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-sm">{BUILT_IN_TEMPLATES.find((t) => t.id === selectedTemplate)?.body}</p>
            </div>
          ) : null}

          {/* Tag filter */}
          <div>
            <Label>Filter by Tags (optional, comma-separated)</Label>
            <Input value={tagFilter} onChange={(e) => setTagFilter(e.target.value)} placeholder="dodd-provider, webinar-lead" />
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            <Card>
              <CardContent className="pt-4 text-center">
                <Users className="h-5 w-5 mx-auto text-muted-foreground mb-1" />
                <p className="text-2xl font-bold">{filteredContacts.length}</p>
                <p className="text-xs text-muted-foreground">Matching Contacts</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 text-center">
                <Phone className="h-5 w-5 mx-auto text-muted-foreground mb-1" />
                <p className="text-2xl font-bold">{smsContacts.length}</p>
                <p className="text-xs text-muted-foreground">With Phone #</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 text-center">
                <MessageSquare className="h-5 w-5 mx-auto text-muted-foreground mb-1" />
                <p className="text-2xl font-bold">{getSmsBody().length}</p>
                <p className="text-xs text-muted-foreground">Char Length</p>
              </CardContent>
            </Card>
          </div>

          {sendResults && (
            <div className="flex gap-2">
              <Badge variant="default">{sendResults.sent} Sent</Badge>
              {sendResults.failed > 0 && <Badge variant="destructive">{sendResults.failed} Failed</Badge>}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 flex-wrap">
            <div className="flex gap-2 items-end flex-1 min-w-[280px]">
              <div className="flex-1">
                <Label>Test Number</Label>
                <Input value={testNumber} onChange={(e) => setTestNumber(e.target.value)} placeholder="+1234567890" />
              </div>
              <Button variant="outline" onClick={handleTestSms} disabled={sending}>
                <TestTube className="h-4 w-4 mr-1" /> Test
              </Button>
            </div>
            <Button onClick={handleBulkSend} disabled={sending || smsContacts.length === 0 || !getSmsBody()} className="self-end">
              {sending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Send className="h-4 w-4 mr-1" />}
              Send to {smsContacts.length} Contacts
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

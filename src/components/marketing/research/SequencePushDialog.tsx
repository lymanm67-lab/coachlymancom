import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Send, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import type { ProspectResult } from "./ProspectResultsTable";

interface Props {
  prospects: ProspectResult[];
  disabled?: boolean;
}

type Provider = "instantly" | "smartlead" | "lemlist";

const STORAGE_KEY = "prospect_sequence_creds_v1";

export function SequencePushDialog({ prospects, disabled }: Props) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [provider, setProvider] = useState<Provider>("instantly");
  const [apiKey, setApiKey] = useState("");
  const [campaignId, setCampaignId] = useState("");
  const [loading, setLoading] = useState(false);

  const loadSaved = (p: Provider) => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved[p]) {
        setApiKey(saved[p].apiKey || "");
        setCampaignId(saved[p].campaignId || "");
      } else {
        setApiKey(""); setCampaignId("");
      }
    } catch { /* ignore */ }
  };

  const saveCreds = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const saved = raw ? JSON.parse(raw) : {};
      saved[provider] = { apiKey, campaignId };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch { /* ignore */ }
  };

  const handleProviderChange = (p: Provider) => {
    setProvider(p);
    loadSaved(p);
  };

  const push = async () => {
    if (!apiKey || !campaignId) {
      toast({ title: "Missing info", description: "API key and campaign/sequence ID are required.", variant: "destructive" });
      return;
    }
    const eligible = prospects.filter((p) => !!p.email);
    if (!eligible.length) {
      toast({ title: "No emails", description: "Verified emails required before pushing to a sequence.", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      saveCreds();
      const { data, error } = await supabase.functions.invoke("prospect-push-to-sequence", {
        body: {
          provider, api_key: apiKey, campaign_id: campaignId,
          prospects: eligible.map((p) => ({
            result_id: p.id, email: p.email!, first_name: p.first_name, last_name: p.last_name,
            full_name: p.full_name, title: p.title, company: p.company, company_domain: p.company_domain,
            linkedin_url: p.linkedin_url, personalization_snippet: p.personalization_snippet,
          })),
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      toast({
        title: `Pushed ${data.pushed}/${data.total} to ${provider}`,
        description: data.pushed < data.total ? "Some failed. Check logs." : "All prospects sent to your sequence.",
      });
      setOpen(false);
    } catch (e) {
      toast({ title: "Push failed", description: (e as Error).message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button variant="outline" disabled={disabled || !prospects.length} onClick={() => { setOpen(true); loadSaved(provider); }}>
        <Send className="w-4 h-4 mr-2" /> Push to Sequence
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Push to outbound sequence</DialogTitle>
            <DialogDescription>
              Send {prospects.filter((p) => !!p.email).length} verified prospects to your cold outreach tool. Suppression list is auto-applied server side.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">Provider</Label>
              <Select value={provider} onValueChange={(v) => handleProviderChange(v as Provider)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="instantly">Instantly</SelectItem>
                  <SelectItem value="smartlead">Smartlead</SelectItem>
                  <SelectItem value="lemlist">Lemlist</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">API Key</Label>
              <Input type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="Paste your provider API key" />
              <p className="text-[10px] text-muted-foreground mt-1">Stored locally in your browser only.</p>
            </div>
            <div>
              <Label className="text-xs">Campaign / Sequence ID</Label>
              <Input value={campaignId} onChange={(e) => setCampaignId(e.target.value)} placeholder="e.g. 6f3a2b91-..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={push} disabled={loading} className="bg-amber-500 hover:bg-amber-600 text-black">
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
              Push {prospects.filter((p) => !!p.email).length} prospects
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

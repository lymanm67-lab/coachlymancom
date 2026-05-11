import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { BackToERPButton } from "@/components/bopa/BackToERPButton";
import { Gavel, Loader2, Sparkles, Mail, Share2 } from "lucide-react";

interface Email { send_at_label: string; subject: string; preview: string; body: string; }
interface SocialPost { platform: string; hook: string; body: string; cta: string; }
interface CampaignData { landing_hook: string; emails: Email[]; social_posts: SocialPost[]; }
interface CampaignRow { id: string; name: string; offer: string | null; notes: string | null; generated_assets: CampaignData | null; created_at: string; }

const AuctionPlaybook = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const { toast } = useToast();
  const [offerName, setOfferName] = useState("");
  const [audience, setAudience] = useState("");
  const [transformation, setTransformation] = useState("");
  const [price, setPrice] = useState("");
  const [urgency, setUrgency] = useState("");
  const [busy, setBusy] = useState(false);
  const [campaigns, setCampaigns] = useState<CampaignRow[]>([]);
  const [active, setActive] = useState<CampaignRow | null>(null);

  const load = async () => {
    const { data } = await supabase.from("auction_campaigns").select("*").order("created_at", { ascending: false }).limit(25);
    setCampaigns((data || []) as unknown as CampaignRow[]);
  };

  useEffect(() => { if (isAdmin) load(); }, [isAdmin]);

  const generate = async () => {
    if (!offerName || !audience || !transformation) {
      toast({ title: "Fill required fields", description: "Offer, audience, and transformation are required.", variant: "destructive" });
      return;
    }
    if (!confirm("Generate campaign? This uses 1 AI call (counts toward daily quota of 100).")) return;
    setBusy(true);
    try {
      const { data, error } = await supabase.functions.invoke("auction-campaign-generate", {
        body: { offer_name: offerName, audience, transformation, price, urgency_reason: urgency },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const { data: row, error: insErr } = await supabase.from("auction_campaigns").insert({
        user_id: user.id,
        name: offerName,
        offer: transformation,
        notes: JSON.stringify({ audience, price, urgency }),
        generated_assets: data as any,
      }).select().single();
      if (insErr) throw insErr;

      toast({ title: "Campaign generated", description: "7 emails + 5 social posts ready." });
      setActive(row as unknown as CampaignRow);
      await load();
    } catch (e: any) {
      toast({ title: "Generation failed", description: e.message, variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  if (checking) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin" /></div>;
  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-background">
      <Helmet><title>Auction Campaign Playbook | Coach Lyman</title></Helmet>
      <BackToERPButton />
      <div className="container mx-auto px-4 py-10 max-w-6xl">
        <header className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Gavel className="w-7 h-7 text-amber-400" />
            <h1 className="text-3xl font-bold">Auction Campaign Playbook</h1>
          </div>
          <p className="text-muted-foreground">96-hour scarcity launch generator. Outputs 7 emails + 5 social posts based on the COD playbook.</p>
        </header>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle className="text-lg">New Campaign</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div><Label>Offer Name *</Label><Input value={offerName} onChange={e => setOfferName(e.target.value)} placeholder="e.g. 12-Week Coaching Intensive" /></div>
              <div><Label>Audience *</Label><Input value={audience} onChange={e => setAudience(e.target.value)} placeholder="e.g. Coaches doing $5-15k/mo" /></div>
              <div><Label>Transformation *</Label><Textarea value={transformation} onChange={e => setTransformation(e.target.value)} rows={3} placeholder="What changes for them?" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Price</Label><Input value={price} onChange={e => setPrice(e.target.value)} placeholder="$5,000" /></div>
                <div><Label>Urgency Reason</Label><Input value={urgency} onChange={e => setUrgency(e.target.value)} placeholder="20 seats" /></div>
              </div>
              <Button onClick={generate} disabled={busy} className="w-full bg-amber-500 hover:bg-amber-600 text-black">
                {busy ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating...</> : <><Sparkles className="w-4 h-4 mr-2" /> Generate Campaign</>}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-lg">Recent Campaigns</CardTitle></CardHeader>
            <CardContent className="space-y-2 max-h-[500px] overflow-y-auto">
              {campaigns.length === 0 && <p className="text-sm text-muted-foreground">None yet.</p>}
              {campaigns.map(c => (
                <button key={c.id} onClick={() => setActive(c)} className={`w-full text-left p-3 rounded-lg border transition ${active?.id === c.id ? "border-amber-400 bg-amber-500/5" : "border-border hover:bg-muted"}`}>
                  <p className="font-medium text-sm">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{new Date(c.created_at).toLocaleString()}</p>
                </button>
              ))}
            </CardContent>
          </Card>
        </div>

        {active?.generated_assets && (
          <div className="mt-8 space-y-6">
            <Card>
              <CardHeader><CardTitle className="text-lg">Landing Page Hook</CardTitle></CardHeader>
              <CardContent><p className="text-xl font-medium">{active.generated_assets.landing_hook}</p></CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Mail className="w-5 h-5" /> Email Sequence (7)</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {active.generated_assets.emails.map((em, i) => (
                  <div key={i} className="border rounded-lg p-4 bg-card/50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold uppercase text-amber-400">{em.send_at_label}</span>
                    </div>
                    <p className="font-bold">{em.subject}</p>
                    <p className="text-sm text-muted-foreground italic">{em.preview}</p>
                    <pre className="mt-3 whitespace-pre-wrap text-sm">{em.body}</pre>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Share2 className="w-5 h-5" /> Social Posts (5)</CardTitle></CardHeader>
              <CardContent className="grid md:grid-cols-2 gap-4">
                {active.generated_assets.social_posts.map((p, i) => (
                  <div key={i} className="border rounded-lg p-4 bg-card/50">
                    <span className="text-xs font-semibold uppercase text-amber-400">{p.platform}</span>
                    <p className="font-bold mt-1">{p.hook}</p>
                    <p className="text-sm mt-2 whitespace-pre-wrap">{p.body}</p>
                    <p className="text-sm font-medium mt-2 text-primary">{p.cta}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuctionPlaybook;

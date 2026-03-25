import { useState, useRef, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, FileText } from "lucide-react";
import PaymentModeSelector from "@/components/documents/PaymentModeSelector";
import { toast } from "sonner";
import { Helmet } from "react-helmet-async";
import { format } from "date-fns";
import { DocumentHeader, DocumentFooter, DocumentSection } from "@/components/documents/DocumentChrome";
import { getBrand, detectBrand } from "@/components/documents/brandConfig";
import TTSDemoSection from "@/components/documents/TTSDemoSection";

const ProposalView = () => {
  const { token } = useParams<{ token: string }>();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [signerName, setSignerName] = useState("");
  const [declineReason, setDeclineReason] = useState("");
  const [showDecline, setShowDecline] = useState(false);
  

  const { data: proposal, isLoading, refetch } = useQuery({
    queryKey: ["proposal-public", token],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("proposals")
        .select("*, clients(name, company, email, state)")
        .eq("share_token", token!)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!token,
  });

  const clientState = (proposal?.clients as any)?.state as string | null;

  const { data: taxRate } = useQuery({
    queryKey: ["tax-rate", clientState],
    queryFn: async () => {
      const { data } = await supabase
        .from("sales_tax_rates")
        .select("*")
        .eq("state_code", clientState!)
        .single();
      return data;
    },
    enabled: !!clientState,
  });

  const { data: sections } = useQuery({
    queryKey: ["proposal-sections-public", proposal?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("proposal_sections")
        .select("*")
        .eq("proposal_id", proposal!.id)
        .order("sort_order");
      return data || [];
    },
    enabled: !!proposal?.id,
  });

  const { data: lineItems } = useQuery({
    queryKey: ["proposal-items-public", proposal?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("proposal_line_items")
        .select("*")
        .eq("proposal_id", proposal!.id)
        .order("sort_order");
      return data || [];
    },
    enabled: !!proposal?.id,
  });

  // Prepopulate signer name from client
  useEffect(() => {
    if (proposal) {
      const client = proposal.clients as any;
      const name = client?.name || "";
      if (name && !signerName) setSignerName(name);
    }
  }, [proposal?.id]);

  // Mark as viewed
  useEffect(() => {
    if (proposal && proposal.status === "sent") {
      supabase.from("proposals").update({
        status: "viewed",
        viewed_at: new Date().toISOString(),
      }).eq("id", proposal.id).then(() => refetch());
    }
  }, [proposal?.id]);

  // Signature canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = canvas.offsetWidth * 2;
    canvas.height = canvas.offsetHeight * 2;
    ctx.scale(2, 2);
    ctx.strokeStyle = "hsl(var(--foreground))";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
  }, [proposal]);

  const getPos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    const ctx = canvasRef.current?.getContext("2d");
    if (ctx) { const { x, y } = getPos(e); ctx.beginPath(); ctx.moveTo(x, y); }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (ctx) { const { x, y } = getPos(e); ctx.lineTo(x, y); ctx.stroke(); }
  };

  const endDraw = () => setIsDrawing(false);

  const clearSig = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const acceptMutation = useMutation({
    mutationFn: async () => {
      if (!signerName.trim()) throw new Error("Please enter your name");
      const sigData = canvasRef.current?.toDataURL("image/png");
      const { error } = await supabase.from("proposals").update({
        status: "accepted",
        accepted_at: new Date().toISOString(),
        signature_data_url: sigData,
        signer_name: signerName.trim(),
        signed_at: new Date().toISOString(),
      }).eq("id", proposal!.id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Proposal accepted!"); refetch(); },
    onError: (err: any) => toast.error(err.message),
  });

  const declineMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("proposals").update({
        status: "declined",
        declined_at: new Date().toISOString(),
        decline_reason: declineReason || null,
      }).eq("id", proposal!.id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Proposal declined"); refetch(); },
  });

  const subtotal = (lineItems || []).reduce((sum: number, item: any) => {
    return sum + item.quantity * item.unit_price_cents * (1 - item.discount_pct / 100);
  }, 0);

  // Calculate tax per item based on item_type and client state tax rules
  const taxableCents = (lineItems || []).reduce((sum: number, item: any) => {
    const itemTotal = item.quantity * item.unit_price_cents * (1 - item.discount_pct / 100);
    if (!taxRate) return sum;
    const type = item.item_type || "service";
    if (type === "software" && taxRate.software_taxable) return sum + itemTotal;
    if ((type === "coaching" || type === "service") && taxRate.coaching_taxable) return sum + itemTotal;
    return sum;
  }, 0);

  const taxRateValue = taxRate
    ? (taxRate.software_taxable ? Number(taxRate.software_rate || taxRate.general_rate) : Number(taxRate.general_rate))
    : 0;
  const taxCents = Math.round(taxableCents * taxRateValue);
  const total = subtotal + taxCents;

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!proposal) return (
    <div className="min-h-screen flex items-center justify-center text-center px-4">
      <div>
        <FileText className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
        <h1 className="text-xl font-bold mb-2">Proposal Not Found</h1>
        <p className="text-muted-foreground">This link may have expired or is invalid.</p>
      </div>
    </div>
  );

  const isAccepted = proposal.status === "accepted";
  const isDeclined = proposal.status === "declined";
  const canAct = !isAccepted && !isDeclined;
  const clientName = (proposal.clients as any)?.company || (proposal.clients as any)?.name;
  const brandId = detectBrand(undefined, proposal.title);
  const brand = getBrand(brandId);

  return (
    <>
      <Helmet>
        <title>{proposal.title} | Proposal</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="min-h-screen bg-background">
        <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
          <DocumentHeader
            brand={brand}
            title={proposal.title}
            subtitle={proposal.summary}
            clientName={clientName}
            date={proposal.valid_until ? format(new Date(proposal.created_at), "MMMM d, yyyy") : undefined}
          />

          {/* Status */}
          <div className="flex items-center gap-3">
            <Badge variant="secondary" className={
              isAccepted ? "bg-emerald-500/20 text-emerald-400" :
              isDeclined ? "bg-destructive/20 text-destructive" :
              "bg-blue-500/20 text-blue-400"
            }>
              {proposal.status}
            </Badge>
            {proposal.valid_until && (
              <span className="text-sm text-muted-foreground">Valid until {format(new Date(proposal.valid_until), "MMMM d, yyyy")}</span>
            )}
          </div>

          {/* Sections */}
          {sections?.map((sec: any, idx: number) => (
            <DocumentSection key={sec.id || idx} title={sec.title || ""} brand={brand} variant="highlight">
              <div className="whitespace-pre-wrap">{sec.content}</div>
            </DocumentSection>
          ))}

          {/* TTS Overview & Demo */}
          <TTSDemoSection
            brand={brand}
            ttsOverview={proposal.tts_overview}
            demoAudioUrl={proposal.demo_audio_url}
            demoDate={proposal.demo_date}
          />

          {/* Pricing */}
          {lineItems && lineItems.length > 0 && (
            <DocumentSection title="Your Investment" brand={brand} variant="highlight">
              <Card>
                <CardContent className="pt-6">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border text-muted-foreground">
                        <th className="pb-2 text-left font-medium">Description</th>
                        <th className="pb-2 text-left font-medium">Type</th>
                        <th className="pb-2 text-right font-medium">Qty</th>
                        <th className="pb-2 text-right font-medium">Price</th>
                        <th className="pb-2 text-right font-medium">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lineItems.map((item: any, idx: number) => {
                        const sub = item.quantity * item.unit_price_cents * (1 - item.discount_pct / 100);
                        const typeLabel = item.item_type === "software" ? "Software" : item.item_type === "coaching" ? "Coaching" : "Service";
                        return (
                          <tr key={idx} className="border-b border-border/50">
                            <td className="py-3">{item.description}</td>
                            <td className="py-3">
                              <Badge variant="secondary" className="text-xs">{typeLabel}</Badge>
                            </td>
                            <td className="py-3 text-right">{item.quantity}</td>
                            <td className="py-3 text-right">${(item.unit_price_cents / 100).toFixed(2)}</td>
                            <td className="py-3 text-right font-medium">${(sub / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan={4} className="pt-3 text-right text-muted-foreground">Subtotal</td>
                        <td className="pt-3 text-right font-medium">
                          ${(subtotal / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                      {taxRate && (
                        <tr>
                          <td colSpan={4} className="pt-1 text-right text-muted-foreground">
                            Sales Tax ({taxRate.state_name} — {(taxRateValue * 100).toFixed(2)}%)
                            {taxableCents === 0 && <span className="ml-1 text-xs">(no taxable items)</span>}
                          </td>
                          <td className="pt-1 text-right font-medium">
                            ${(taxCents / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                          </td>
                        </tr>
                      )}
                      {!taxRate && clientState && (
                        <tr>
                          <td colSpan={5} className="pt-1 text-right text-xs text-muted-foreground">
                            Tax rate not found for {clientState}
                          </td>
                        </tr>
                      )}
                      <tr>
                        <td colSpan={4} className="pt-3 text-right font-semibold">Total Investment</td>
                        <td className="pt-3 text-right font-bold text-lg" style={{ color: `hsl(${brand.accentColor})` }}>
                          ${(total / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </CardContent>
              </Card>
            </DocumentSection>
          )}

          {/* Accepted state */}
          {isAccepted && (
            <>
              <Card className="border-emerald-500/30 bg-emerald-500/5">
                <CardContent className="pt-6 text-center">
                  <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
                  <h3 className="font-display font-bold text-lg mb-1">Proposal Accepted</h3>
                  <p className="text-sm text-muted-foreground">
                    Signed by {proposal.signer_name} on {proposal.signed_at ? format(new Date(proposal.signed_at), "MMMM d, yyyy 'at' h:mm a") : ""}
                  </p>
                  {proposal.signature_data_url && (
                    <img src={proposal.signature_data_url} alt="Signature" className="h-16 mx-auto mt-4 opacity-80" />
                  )}
                </CardContent>
              </Card>

              {/* Payment after acceptance */}
              {total > 0 && (
                <PaymentModeSelector
                  title="Make a Payment"
                  totalCents={Math.round(total)}
                  clientEmail={(proposal.clients as any)?.email || ""}
                  description={`Proposal: ${proposal.title}`}
                  cancelUrl={window.location.href}
                  brandPrimaryColor={brand.primaryColor}
                  brandAccentColor={brand.accentColor}
                />
              )}
            </>
          )}

          {isDeclined && (
            <Card className="border-destructive/30 bg-destructive/5">
              <CardContent className="pt-6 text-center">
                <XCircle className="w-12 h-12 text-destructive mx-auto mb-3" />
                <h3 className="font-display font-bold text-lg mb-1">Proposal Declined</h3>
                {proposal.decline_reason && <p className="text-sm text-muted-foreground">{proposal.decline_reason}</p>}
              </CardContent>
            </Card>
          )}

          {/* Signature & Actions */}
          {canAct && (
            <Card style={{ borderColor: `hsl(${brand.accentColor} / 0.3)` }}>
              <CardContent className="pt-6 space-y-4">
                <h2 className="text-lg font-display font-semibold">Accept This Proposal</h2>
                <div>
                  <Label>Your Full Name</Label>
                  <Input value={signerName} onChange={e => setSignerName(e.target.value)} placeholder="Jane Smith" />
                </div>
                <div>
                  <Label>Signature</Label>
                  <div className="border border-border rounded-lg relative bg-card">
                    <canvas
                      ref={canvasRef}
                      className="w-full h-32 cursor-crosshair touch-none"
                      onMouseDown={startDraw}
                      onMouseMove={draw}
                      onMouseUp={endDraw}
                      onMouseLeave={endDraw}
                      onTouchStart={startDraw}
                      onTouchMove={draw}
                      onTouchEnd={endDraw}
                    />
                    <button onClick={clearSig} className="absolute top-1 right-1 text-[10px] text-muted-foreground hover:text-foreground px-2 py-0.5 rounded">
                      Clear
                    </button>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button
                    onClick={() => acceptMutation.mutate()}
                    disabled={acceptMutation.isPending}
                    className="flex-1 gap-2 text-white"
                    style={{ backgroundColor: `hsl(${brand.primaryColor})` }}
                  >
                    <CheckCircle className="w-4 h-4" />
                    {acceptMutation.isPending ? "Processing..." : "Accept & Sign"}
                  </Button>
                  <Button variant="outline" onClick={() => setShowDecline(!showDecline)} className="gap-2">
                    <XCircle className="w-4 h-4" />
                    Decline
                  </Button>
                </div>
                {showDecline && (
                  <div className="space-y-3 p-4 border border-destructive/20 rounded-lg">
                    <Label>Reason (optional)</Label>
                    <Textarea value={declineReason} onChange={e => setDeclineReason(e.target.value)} placeholder="Let us know why..." rows={2} />
                    <Button variant="destructive" onClick={() => declineMutation.mutate()} disabled={declineMutation.isPending} className="w-full">
                      Confirm Decline
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          <DocumentFooter brand={brand} />
        </div>
      </div>
    </>
  );
};

export default ProposalView;

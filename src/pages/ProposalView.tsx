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
import { toast } from "sonner";
import { Helmet } from "react-helmet-async";
import { format } from "date-fns";
import logo from "@/assets/coachlyman-logo-new.png";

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
        .select("*, clients(name, company)")
        .eq("share_token", token!)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!token,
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

  const total = (lineItems || []).reduce((sum: number, item: any) => {
    return sum + item.quantity * item.unit_price_cents * (1 - item.discount_pct / 100);
  }, 0);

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

  return (
    <>
      <Helmet>
        <title>{proposal.title} | Proposal</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="border-b border-border/50 py-4 px-4">
          <div className="max-w-3xl mx-auto flex items-center justify-between">
            <img src={logo} alt="CoachLyman.com" className="h-8 w-auto" />
            <Badge variant="secondary" className={
              isAccepted ? "bg-emerald-500/20 text-emerald-400" :
              isDeclined ? "bg-destructive/20 text-destructive" :
              "bg-blue-500/20 text-blue-400"
            }>
              {proposal.status}
            </Badge>
          </div>
        </header>

        <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
          {/* Title */}
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold mb-2">{proposal.title}</h1>
            {proposal.summary && <p className="text-muted-foreground">{proposal.summary}</p>}
            <div className="flex gap-4 mt-3 text-sm text-muted-foreground">
              {(proposal.clients as any)?.name && <span>Prepared for: <strong className="text-foreground">{(proposal.clients as any).company || (proposal.clients as any).name}</strong></span>}
              {proposal.valid_until && <span>Valid until: <strong className="text-foreground">{format(new Date(proposal.valid_until), "MMMM d, yyyy")}</strong></span>}
            </div>
          </div>

          {/* Sections */}
          {sections?.map((sec: any, idx: number) => (
            <section key={sec.id || idx}>
              {sec.title && <h2 className="text-lg font-display font-semibold mb-3">{sec.title}</h2>}
              <div className="text-muted-foreground whitespace-pre-wrap leading-relaxed">{sec.content}</div>
            </section>
          ))}

          {/* Pricing */}
          {lineItems && lineItems.length > 0 && (
            <Card>
              <CardContent className="pt-6">
                <h2 className="text-lg font-display font-semibold mb-4">Investment</h2>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="pb-2 text-left font-medium">Description</th>
                      <th className="pb-2 text-right font-medium">Qty</th>
                      <th className="pb-2 text-right font-medium">Price</th>
                      <th className="pb-2 text-right font-medium">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lineItems.map((item: any, idx: number) => {
                      const sub = item.quantity * item.unit_price_cents * (1 - item.discount_pct / 100);
                      return (
                        <tr key={idx} className="border-b border-border/50">
                          <td className="py-3">{item.description}</td>
                          <td className="py-3 text-right">{item.quantity}</td>
                          <td className="py-3 text-right">${(item.unit_price_cents / 100).toFixed(2)}</td>
                          <td className="py-3 text-right font-medium">${(sub / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan={3} className="pt-4 text-right font-semibold">Total Investment</td>
                      <td className="pt-4 text-right font-bold text-accent text-lg">
                        ${(total / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </CardContent>
            </Card>
          )}

          {/* Accepted state */}
          {isAccepted && (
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
            <Card>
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
                  <Button onClick={() => acceptMutation.mutate()} disabled={acceptMutation.isPending} className="flex-1 btn-premium gap-2">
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

          <footer className="text-center text-xs text-muted-foreground py-8">
            Powered by CoachLyman.com · © {new Date().getFullYear()}
          </footer>
        </div>
      </div>
    </>
  );
};

export default ProposalView;

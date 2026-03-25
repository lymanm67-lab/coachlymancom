import { useState, useRef, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, FileSignature, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { Helmet } from "react-helmet-async";
import ReactMarkdown from "react-markdown";
import { Label } from "@/components/ui/label";
import { DocumentHeader, DocumentFooter, DocumentSection } from "@/components/documents/DocumentChrome";
import { getBrand, detectBrand } from "@/components/documents/brandConfig";

const AgreementView = () => {
  const { token } = useParams<{ token: string }>();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [signerName, setSignerName] = useState("");
  const [payLoading, setPayLoading] = useState(false);

  const { data: agreement, isLoading, refetch } = useQuery({
    queryKey: ["agreement-public", token],
    enabled: !!token,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("agreements")
        .select("*, clients(name, company, email)")
        .eq("share_token", token!)
        .single();
      if (error) throw error;

      if (data.status === "sent") {
        await supabase.from("agreements").update({ status: "viewed", viewed_at: new Date().toISOString() }).eq("id", data.id);
      }
      return data;
    },
  });

  // Signature canvas setup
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
  }, [agreement]);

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

  const signMutation = useMutation({
    mutationFn: async () => {
      if (!agreement || !signerName.trim()) throw new Error("Please enter your name");
      const sigData = canvasRef.current?.toDataURL("image/png");
      const { error } = await supabase
        .from("agreements")
        .update({
          status: "signed",
          signed_at: new Date().toISOString(),
          signer_name: signerName.trim(),
          signature_data_url: sigData,
        })
        .eq("id", agreement.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Agreement signed successfully!");
      refetch();
    },
    onError: (err: any) => toast.error(err.message),
  });

  const handlePay = async () => {
    if (!agreement) return;
    setPayLoading(true);
    try {
      const clientEmail = (agreement.clients as any)?.email || "";
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: {
          amount_cents: 0, // Will be overridden — use description-based pricing
          description: `Agreement: ${agreement.title}`,
          customer_email: clientEmail,
          success_url: `${window.location.origin}/payment-success`,
          cancel_url: window.location.href,
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      if (data?.url) window.location.href = data.url;
    } catch (err: any) {
      toast.error(err.message || "Payment failed");
    } finally {
      setPayLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-background">
        <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!agreement) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
        <FileSignature className="w-16 h-16 text-muted-foreground/40 mb-4" />
        <h1 className="text-xl font-bold text-foreground">Agreement Not Found</h1>
        <p className="text-muted-foreground mt-2">This link may have expired or is invalid.</p>
      </div>
    );
  }

  const isSigned = agreement.status === "signed";
  const isExpired = agreement.valid_until && new Date(agreement.valid_until) < new Date();
  const clientName = (agreement.clients as any)?.company || (agreement.clients as any)?.name;
  const brandId = detectBrand(undefined, agreement.title);
  const brand = getBrand(brandId);

  return (
    <>
      <Helmet><title>{agreement.title} | Agreement</title></Helmet>
      <div className="min-h-screen bg-background">
        <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
          <DocumentHeader
            brand={brand}
            title={agreement.title}
            subtitle="Service Agreement"
            clientName={clientName}
            date={format(new Date(agreement.created_at), "MMMM d, yyyy")}
          />

          {/* Status badges */}
          <div className="flex items-center gap-3">
            {isSigned && (
              <Badge className="bg-emerald-500/20 text-emerald-400">
                <CheckCircle className="w-3 h-3 mr-1" /> Signed by {agreement.signer_name} on {format(new Date(agreement.signed_at!), "MMM d, yyyy")}
              </Badge>
            )}
            {isExpired && !isSigned && (
              <Badge className="bg-destructive/20 text-destructive">Expired</Badge>
            )}
            {agreement.valid_until && !isExpired && (
              <Badge variant="secondary">Valid until {format(new Date(agreement.valid_until), "MMMM d, yyyy")}</Badge>
            )}
          </div>

          {/* Agreement Content */}
          <Card>
            <CardContent className="pt-6 prose prose-sm dark:prose-invert max-w-none">
              <ReactMarkdown>{agreement.content}</ReactMarkdown>
            </CardContent>
          </Card>

          {/* Signed state */}
          {isSigned && (
            <Card className="border-emerald-500/30 bg-emerald-500/5">
              <CardContent className="pt-6 text-center">
                <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
                <h3 className="font-display font-bold text-lg mb-1">Agreement Signed</h3>
                <p className="text-sm text-muted-foreground">
                  Signed by {agreement.signer_name} on {format(new Date(agreement.signed_at!), "MMMM d, yyyy 'at' h:mm a")}
                </p>
                {agreement.signature_data_url && (
                  <img src={agreement.signature_data_url} alt="Signature" className="h-16 mx-auto mt-4 opacity-80" />
                )}
              </CardContent>
            </Card>
          )}

          {/* Signature Section */}
          {!isSigned && !isExpired && (
            <Card style={{ borderColor: `hsl(${brand.accentColor} / 0.3)` }}>
              <CardContent className="pt-6 space-y-4">
                <h3 className="font-bold text-foreground flex items-center gap-2">
                  <FileSignature className="w-5 h-5" style={{ color: `hsl(${brand.accentColor})` }} />
                  Sign This Agreement
                </h3>
                <p className="text-sm text-muted-foreground">
                  By typing your full name below and drawing your signature, you acknowledge that you have read, understand, and agree to the terms outlined above.
                </p>
                <div>
                  <Label>Full Legal Name</Label>
                  <Input
                    value={signerName}
                    onChange={(e) => setSignerName(e.target.value)}
                    placeholder="Type your full legal name"
                    className="max-w-sm"
                  />
                </div>
                <div>
                  <Label>Signature</Label>
                  <div className="border border-border rounded-lg relative bg-card">
                    <canvas
                      ref={canvasRef}
                      className="w-full h-32 cursor-crosshair touch-none"
                      onMouseDown={startDraw} onMouseMove={draw} onMouseUp={endDraw} onMouseLeave={endDraw}
                      onTouchStart={startDraw} onTouchMove={draw} onTouchEnd={endDraw}
                    />
                    <button onClick={clearSig} className="absolute top-1 right-1 text-[10px] text-muted-foreground hover:text-foreground px-2 py-0.5 rounded">Clear</button>
                  </div>
                </div>
                <Button
                  onClick={() => signMutation.mutate()}
                  disabled={!signerName.trim() || signMutation.isPending}
                  className="gap-2 text-white"
                  style={{ backgroundColor: `hsl(${brand.primaryColor})` }}
                >
                  <FileSignature className="w-4 h-4" />
                  {signMutation.isPending ? "Processing..." : "Sign Agreement"}
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Payment Section — shown after signing */}
          {isSigned && (
            <Card style={{ borderColor: `hsl(${brand.accentColor} / 0.3)` }}>
              <CardContent className="pt-6 space-y-4">
                <h3 className="font-bold text-foreground flex items-center gap-2">
                  <CreditCard className="w-5 h-5" style={{ color: `hsl(${brand.accentColor})` }} />
                  Make a Payment
                </h3>
                <p className="text-sm text-muted-foreground">
                  Click below to securely pay for this agreement via Stripe.
                </p>
                <Button
                  onClick={handlePay}
                  disabled={payLoading}
                  className="gap-2 text-white"
                  style={{ backgroundColor: `hsl(${brand.primaryColor})` }}
                >
                  <CreditCard className="w-4 h-4" />
                  {payLoading ? "Redirecting..." : "Pay Now via Stripe"}
                </Button>
              </CardContent>
            </Card>
          )}

          <DocumentFooter brand={brand} />
        </div>
      </div>
    </>
  );
};

export default AgreementView;

import { useState, useRef, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Landmark, DollarSign, CreditCard, Printer, FileDown, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Helmet } from "react-helmet-async";
import { format } from "date-fns";
import { DocumentHeader, DocumentFooter, DocumentSection } from "@/components/documents/DocumentChrome";
import { getBrand } from "@/components/documents/brandConfig";
import TTSDemoSection from "@/components/documents/TTSDemoSection";

const PromissoryNoteView = () => {
  const { token } = useParams<{ token: string }>();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [signerName, setSignerName] = useState("");
  const [payingId, setPayingId] = useState<string | null>(null);

  const { data: note, isLoading, refetch } = useQuery({
    queryKey: ["promissory-note-public", token],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("promissory_notes")
        .select("*, clients(name, company)")
        .eq("share_token", token!)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!token,
  });

  const { data: payments } = useQuery({
    queryKey: ["promissory-payments-public", note?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("promissory_payments")
        .select("*")
        .eq("note_id", note!.id)
        .order("payment_number");
      return data || [];
    },
    enabled: !!note?.id,
  });

  // Mark as viewed
  useEffect(() => {
    if (note && note.status === "sent") {
      supabase.from("promissory_notes").update({ status: "viewed", viewed_at: new Date().toISOString() }).eq("id", note.id).then(() => refetch());
    }
  }, [note?.id]);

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
  }, [note]);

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

  // Generate SHA-256 hash for tamper-evident signature
  const generateSignatureHash = async (sigData: string, name: string, timestamp: string) => {
    const payload = `${sigData}|${name}|${timestamp}|${note!.id}`;
    const encoder = new TextEncoder();
    const data = encoder.encode(payload);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
  };

  const ESIGN_CONSENT = "By signing below, I consent to use an electronic signature to execute this Promissory Note. I acknowledge that my electronic signature carries the same legal weight as a handwritten signature under the E-SIGN Act (15 U.S.C. §7001) and Ohio Rev. Code §1306.06.";

  const signMutation = useMutation({
    mutationFn: async () => {
      if (!signerName.trim()) throw new Error("Please enter your name");
      const sigData = canvasRef.current?.toDataURL("image/png");
      if (!sigData || sigData === "data:,") throw new Error("Please provide your signature");
      const timestamp = new Date().toISOString();
      const signatureHash = await generateSignatureHash(sigData, signerName.trim(), timestamp);

      const { error } = await supabase.from("promissory_notes").update({
        status: "signed",
        signed_at: timestamp,
        signer_name: signerName.trim(),
        signature_data_url: sigData,
        signature_hash: signatureHash,
        signer_user_agent: navigator.userAgent,
        esign_consent_text: ESIGN_CONSENT,
        esign_consent_accepted_at: timestamp,
      }).eq("id", note!.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Promissory note signed!");
      refetch();
      // Notify admin of signing
      supabase.functions.invoke("notify-note-signed", { body: { noteId: note!.id } }).catch(console.error);
    },
    onError: (err: any) => toast.error(err.message),
  });

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!note) return (
    <div className="min-h-screen flex items-center justify-center text-center px-4">
      <div>
        <Landmark className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
        <h1 className="text-xl font-bold mb-2">Note Not Found</h1>
        <p className="text-muted-foreground">This link may have expired or is invalid.</p>
      </div>
    </div>
  );

  const isSigned = note.status === "signed" || note.status === "active";
  const canSign = !isSigned;
  const clientName = (note.clients as any)?.company || (note.clients as any)?.name;
  const brand = getBrand("compliance");
  const totalRepayment = (payments || []).reduce((s: number, p: any) => s + p.total_cents, 0);
  const totalInterest = (payments || []).reduce((s: number, p: any) => s + p.interest_cents, 0);

  return (
    <>
      <Helmet>
        <title>{note.title} | Promissory Note</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="min-h-screen bg-background">
        {/* Print/PDF toolbar - hidden when printing */}
        <div className="print:hidden sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border">
          <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Promissory Note</h2>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="gap-1.5" onClick={() => window.print()}>
                <Printer className="w-4 h-4" /> Print
              </Button>
              <Button variant="outline" size="sm" className="gap-1.5" onClick={() => window.print()}>
                <FileDown className="w-4 h-4" /> Save PDF
              </Button>
            </div>
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
          <DocumentHeader
            brand={brand}
            title={note.title}
            subtitle="Promissory Note"
            clientName={clientName}
            date={format(new Date(note.created_at), "MMMM d, yyyy")}
          />

          {/* Centered colored title */}
          <div className="text-center py-4">
            <h1
              className="text-2xl sm:text-3xl font-display font-bold"
              style={{ color: `hsl(${brand.primaryColor})` }}
            >
              {note.title}
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Principal: <span className="font-semibold" style={{ color: `hsl(${brand.accentColor})` }}>${(note.principal_cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
            </p>
          </div>

          {/* Status */}
          <div className="flex items-center justify-center gap-3 print:hidden">
            <Badge variant="secondary" className={isSigned ? "bg-emerald-500/20 text-emerald-400" : "bg-blue-500/20 text-blue-400"}>
              {note.status}
            </Badge>
          </div>

          {/* Loan Terms */}
          <DocumentSection title="Loan Terms" brand={brand} variant="highlight">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="p-3 rounded-lg bg-muted/30">
                <p className="text-xs text-muted-foreground">Principal</p>
                <p className="text-lg font-bold">${(note.principal_cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/30">
                <p className="text-xs text-muted-foreground">Interest Rate</p>
                <p className="text-lg font-bold">{note.interest_rate}% {note.interest_type}</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/30">
                <p className="text-xs text-muted-foreground">Term</p>
                <p className="text-lg font-bold">{note.term_months} months</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/30">
                <p className="text-xs text-muted-foreground">Total Interest</p>
                <p className="text-lg font-bold">${(totalInterest / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/30">
                <p className="text-xs text-muted-foreground">Total Repayment</p>
                <p className="text-lg font-bold text-accent">${(totalRepayment / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/30">
                <p className="text-xs text-muted-foreground">Payment Frequency</p>
                <p className="text-lg font-bold capitalize">{note.payment_frequency}</p>
              </div>
            </div>
          </DocumentSection>

          {/* Late Fees */}
          {(note.late_fee_cents > 0 || note.default_interest_rate > 0) && (
            <DocumentSection title="Late Payment & Default Provisions" brand={brand} variant="highlight">
              <ul className="space-y-2 text-sm">
                {note.late_fee_cents > 0 && (
                  <li>A late fee of <strong>${(note.late_fee_cents / 100).toFixed(2)}</strong> ({note.late_fee_type}) will be assessed for payments received after the <strong>{note.grace_period_days}-day</strong> grace period.</li>
                )}
                {note.default_after_days > 0 && (
                  <li>Failure to make payment for <strong>{note.default_after_days} consecutive days</strong> shall constitute default.</li>
                )}
                {note.default_interest_rate > 0 && (
                  <li>Upon default, the interest rate shall increase to <strong>{note.default_interest_rate}%</strong> on the remaining balance.</li>
                )}
              </ul>
            </DocumentSection>
          )}

          {/* Additional Terms */}
          {note.additional_terms && (
            <DocumentSection title="Additional Terms" brand={brand} variant="highlight">
              <div className="whitespace-pre-wrap">{note.additional_terms}</div>
            </DocumentSection>
          )}

          {/* TTS Overview & Demo */}
          <TTSDemoSection
            brand={brand}
            ttsOverview={note.tts_overview}
            demoAudioUrl={note.demo_audio_url}
            demoDate={note.demo_date}
          />

          {/* Payment Schedule */}
          {payments && payments.length > 0 && (
            <DocumentSection title="Payment Schedule" brand={brand} variant="highlight">
              <Card>
                <CardContent className="pt-4">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border text-muted-foreground">
                          <th className="pb-2 text-left font-medium">#</th>
                          <th className="pb-2 text-left font-medium">Due Date</th>
                          <th className="pb-2 text-right font-medium">Principal</th>
                          <th className="pb-2 text-right font-medium">Interest</th>
                          <th className="pb-2 text-right font-medium">Payment</th>
                          <th className="pb-2 text-center font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {payments.map((p: any) => {
                          const handlePayment = async () => {
                            setPayingId(p.id);
                            try {
                              const clientEmail = (note.clients as any)?.email || "";
                              const { data, error } = await supabase.functions.invoke("create-checkout", {
                                body: {
                                  amount_cents: p.total_cents,
                                  description: `${note.title} — Payment #${p.payment_number}`,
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
                              setPayingId(null);
                            }
                          };

                          return (
                            <tr key={p.id} className="border-b border-border/50">
                              <td className="py-2">{p.payment_number}</td>
                              <td className="py-2">{format(new Date(p.due_date), "MMM d, yyyy")}</td>
                              <td className="py-2 text-right">${(p.principal_cents / 100).toFixed(2)}</td>
                              <td className="py-2 text-right">${(p.interest_cents / 100).toFixed(2)}</td>
                              <td className="py-2 text-right font-medium">${(p.total_cents / 100).toFixed(2)}</td>
                              <td className="py-2 text-center">
                                {p.status === "pending" && isSigned ? (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="gap-1 h-7 text-xs"
                                    onClick={handlePayment}
                                    disabled={payingId === p.id}
                                  >
                                    <CreditCard className="w-3 h-3" />
                                    {payingId === p.id ? "..." : "Pay"}
                                  </Button>
                                ) : (
                                  <Badge variant="secondary" className={
                                    p.status === "paid" ? "bg-emerald-500/20 text-emerald-400" :
                                    p.status === "overdue" ? "bg-destructive/20 text-destructive" :
                                    "bg-muted text-muted-foreground"
                                  }>
                                    {p.status}
                                  </Badge>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </DocumentSection>
          )}

          {/* Auto-Pay Setup */}
          {isSigned && payments && payments.some((p: any) => p.status !== "paid") && (
            <Card className="border-accent/20 print:hidden">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display font-semibold flex items-center gap-2">
                      <RefreshCw className="w-4 h-4 text-accent" /> Enable Auto-Pay
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Save a payment method to automatically charge upcoming installments on their due dates.
                    </p>
                  </div>
                  <Button
                    className="gap-2"
                    style={{ backgroundColor: `hsl(${brand.primaryColor})` }}
                    onClick={async () => {
                      try {
                        const clientEmail = (note.clients as any)?.email || "";
                        const { data, error } = await supabase.functions.invoke("setup-autopay", {
                          body: {
                            note_id: note.id,
                            customer_email: clientEmail,
                            customer_name: clientName,
                            return_url: window.location.href,
                          },
                        });
                        if (error) throw error;
                        if (data?.error) throw new Error(data.error);
                        if (data?.url) window.location.href = data.url;
                      } catch (err: any) {
                        toast.error(err.message || "Failed to set up auto-pay");
                      }
                    }}
                  >
                    <CreditCard className="w-4 h-4" /> Set Up Auto-Pay
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <DocumentSection title="Legal Provisions" brand={brand} variant="highlight">
            <div className="space-y-4 text-sm leading-relaxed">
              <div>
                <h4 className="font-semibold mb-1">1. Promise to Pay</h4>
                <p className="text-muted-foreground">
                  For value received, the Borrower ({clientName || "undersigned"}) unconditionally promises to pay to the order of {brand.companyLine} ("Lender") the principal sum of ${(note.principal_cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}, together with interest thereon as specified above, in lawful money of the United States.
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-1">2. Governing Law</h4>
                <p className="text-muted-foreground">
                  This Note shall be governed by and construed in accordance with the laws of the State of Ohio, without regard to its conflict of law provisions. Any disputes arising under this Note shall be resolved in the courts of Summit County, Ohio.
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-1">3. Acceleration Clause</h4>
                <p className="text-muted-foreground">
                  Upon the occurrence of any Event of Default, the Lender may, at its option, declare the entire unpaid principal balance and all accrued interest immediately due and payable without further notice or demand.
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-1">4. Prepayment</h4>
                <p className="text-muted-foreground">
                  The Borrower may prepay this Note in whole or in part at any time without penalty. Any prepayment shall be applied first to accrued interest and then to the outstanding principal balance.
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-1">5. Waiver</h4>
                <p className="text-muted-foreground">
                  The Borrower waives presentment for payment, demand, protest, notice of protest, and notice of dishonor. No waiver by the Lender of any default shall operate as a waiver of any other default or of the same default on a future occasion.
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-1">6. Severability</h4>
                <p className="text-muted-foreground">
                  If any provision of this Note is held to be invalid or unenforceable, the remaining provisions shall continue in full force and effect. This Note constitutes the entire agreement between the parties with respect to the subject matter hereof.
                </p>
              </div>
            </div>
          </DocumentSection>

          {/* Signed state with audit trail */}
          {isSigned && (
            <Card className="border-emerald-500/30 bg-emerald-500/5">
              <CardContent className="pt-6 text-center">
                <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
                <h3 className="font-display font-bold text-lg mb-1">Note Signed</h3>
                <p className="text-sm text-muted-foreground">
                  Signed by {note.signer_name} on {note.signed_at ? format(new Date(note.signed_at), "MMMM d, yyyy 'at' h:mm a") : ""}
                </p>
                {note.signature_data_url && (
                  <img src={note.signature_data_url} alt="Signature" className="h-16 mx-auto mt-4 opacity-80" />
                )}
                {/* E-Sign Audit Trail */}
                <div className="mt-4 pt-4 border-t border-emerald-500/20 text-xs text-muted-foreground space-y-1">
                  <p className="font-semibold text-foreground/70">E-Sign Audit Trail</p>
                  {note.signature_hash && <p>Hash: <code className="text-[10px] bg-muted px-1 py-0.5 rounded">{note.signature_hash.substring(0, 16)}…</code></p>}
                  {note.esign_consent_accepted_at && <p>Consent accepted: {format(new Date(note.esign_consent_accepted_at), "MMM d, yyyy h:mm a")}</p>}
                  {note.signer_user_agent && <p>Device: {note.signer_user_agent.substring(0, 60)}…</p>}
                  <p className="italic mt-1">{note.esign_consent_text || "E-SIGN Act consent recorded"}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Sign section */}
          {canSign && (
            <Card style={{ borderColor: `hsl(${brand.accentColor} / 0.3)` }}>
              <CardContent className="pt-6 space-y-4">
                <h2 className="text-lg font-display font-semibold">Sign This Promissory Note</h2>
                {/* E-Sign Consent */}
                <div className="p-3 rounded-lg bg-muted/30 border border-border text-xs text-muted-foreground leading-relaxed">
                  <p className="font-semibold text-foreground/80 mb-1">Electronic Signature Consent</p>
                  <p>{ESIGN_CONSENT}</p>
                </div>
                <p className="text-sm text-muted-foreground">
                  By signing below, the Borrower promises to pay the Lender the principal sum plus interest as detailed above, according to the payment schedule and terms specified herein.
                </p>
                <div>
                  <Label>Borrower's Full Legal Name</Label>
                  <Input value={signerName} onChange={e => setSignerName(e.target.value)} placeholder="Full legal name" />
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
                  disabled={signMutation.isPending}
                  className="w-full gap-2 text-white"
                  style={{ backgroundColor: `hsl(${brand.primaryColor})` }}
                >
                  <CheckCircle className="w-4 h-4" />
                  {signMutation.isPending ? "Processing..." : "Sign Promissory Note"}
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

export default PromissoryNoteView;

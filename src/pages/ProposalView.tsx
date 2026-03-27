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
import { Separator } from "@/components/ui/separator";
import { CheckCircle, XCircle, FileText, Shield, Calendar, DollarSign, Users, Clock, Mail, Phone, Globe } from "lucide-react";
import PaymentModeSelector from "@/components/documents/PaymentModeSelector";
import { toast } from "sonner";
import { Helmet } from "react-helmet-async";
import { format } from "date-fns";
import { getBrand, detectBrand } from "@/components/documents/brandConfig";
import TTSDemoSection from "@/components/documents/TTSDemoSection";
import ProposalRoadmap from "@/components/proposals/ProposalRoadmap";
import ProposalTTSPlayer from "@/components/proposals/ProposalTTSPlayer";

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
    ctx.strokeStyle = "#1a1a2e";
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
    onSuccess: () => {
      toast.success("Proposal accepted!");
      refetch();
      // Send admin notification email
      supabase.functions.invoke("notify-proposal-accepted", {
        body: {
          proposalTitle: proposal?.title,
          clientName: (proposal?.clients as any)?.name,
          clientCompany: (proposal?.clients as any)?.company,
          signerName: signerName.trim(),
          acceptedAt: new Date().toISOString(),
        },
      }).catch((err) => console.error("Notification email failed:", err));
    },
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
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="w-8 h-8 border-4 border-slate-300 border-t-slate-700 rounded-full animate-spin" />
    </div>
  );

  if (!proposal) return (
    <div className="min-h-screen flex items-center justify-center text-center px-4 bg-white">
      <div>
        <FileText className="w-16 h-16 mx-auto text-slate-300 mb-4" />
        <h1 className="text-xl font-bold mb-2 text-slate-900">Proposal Not Found</h1>
        <p className="text-slate-500">This link may have expired or is invalid.</p>
      </div>
    </div>
  );

  const isAccepted = proposal.status === "accepted";
  const isDeclined = proposal.status === "declined";
  const canAct = !isAccepted && !isDeclined;
  const clientName = (proposal.clients as any)?.company || (proposal.clients as any)?.name;
  const brandId = detectBrand(undefined, proposal.title);
  const brand = getBrand(brandId);

  const proposalDate = format(new Date(proposal.created_at), "MMMM d, yyyy");
  const validDate = proposal.valid_until ? format(new Date(proposal.valid_until), "MMMM d, yyyy") : null;
  const proposalRef = `PROP-${proposal.share_token?.slice(-8)?.toUpperCase() || "000000"}`;

  return (
    <>
      <Helmet>
        <title>{proposal.title} | Proposal</title>
        <meta name="robots" content="noindex, nofollow" />
        <style>{`
          @media print {
            @page {
              margin: 0.75in 0.6in 1in 0.6in;
              size: letter;
              @bottom-center {
                content: counter(page) " of " counter(pages);
                font-size: 9px;
                color: #94a3b8;
                font-family: system-ui, sans-serif;
              }
            }
            body {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
              counter-reset: page;
            }
            .proposal-print-footer {
              display: block !important;
              position: fixed;
              bottom: 0;
              left: 0;
              right: 0;
              text-align: center;
              font-size: 9px;
              color: #94a3b8;
              padding: 8px 0;
              font-family: system-ui, sans-serif;
            }
            .proposal-print-footer::after {
              counter-increment: page;
              content: "Page " counter(page);
            }
          }
        `}</style>
      </Helmet>

      {/* Professional light-mode proposal */}
      <div className="min-h-screen" style={{ backgroundColor: "#f8f9fa" }}>
        <div className="max-w-4xl mx-auto">

          {/* ─── COVER / HERO ─── */}
          <div
            className="relative overflow-hidden"
            style={{ backgroundColor: `hsl(${brand.primaryColor})` }}
          >
            {/* Geometric pattern overlay */}
            <div className="absolute inset-0 opacity-[0.06]" style={{
              backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
              backgroundSize: "24px 24px",
            }} />
            {/* Decorative corner graphics */}
            <div className="absolute top-0 right-0 w-64 h-64 opacity-[0.08]">
              <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="160" cy="40" r="120" stroke="white" strokeWidth="1.5" />
                <circle cx="160" cy="40" r="80" stroke="white" strokeWidth="1" />
                <circle cx="160" cy="40" r="40" stroke="white" strokeWidth="0.5" />
              </svg>
            </div>
            <div className="absolute bottom-0 left-0 w-48 h-48 opacity-[0.06]">
              <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="10" y="60" width="80" height="80" stroke="white" strokeWidth="1.5" transform="rotate(15 50 100)" />
                <rect x="30" y="80" width="80" height="80" stroke="white" strokeWidth="1" transform="rotate(30 70 120)" />
              </svg>
            </div>

            <div className="relative px-10 py-16 sm:py-24">
              {/* Top bar: logo + ref */}
              <div className="flex items-start justify-between mb-12">
                <img src={brand.logo} alt={brand.name} className="h-12 w-auto drop-shadow-lg" style={{ filter: "brightness(0) invert(1)" }} />
                <div className="text-right">
                  <div className="text-white/50 text-xs tracking-[0.2em] uppercase mb-1">Proposal</div>
                  <div className="text-white/80 text-sm font-mono">{proposalRef}</div>
                </div>
              </div>

              {/* Centered title block */}
              <div className="text-center max-w-2xl mx-auto">
                {/* Decorative line */}
                <div className="flex items-center justify-center gap-3 mb-6">
                  <div className="h-px w-12 bg-white/30" />
                  <div className="w-2 h-2 rounded-full border border-white/40" />
                  <div className="h-px w-12 bg-white/30" />
                </div>
                <h1 className="text-3xl sm:text-5xl font-bold text-white tracking-tight leading-tight">
                  {proposal.title}
                </h1>
                <p className="text-white/60 mt-4 text-sm tracking-[0.2em] uppercase">{brand.tagline}</p>
                {/* Decorative line */}
                <div className="flex items-center justify-center gap-3 mt-6">
                  <div className="h-px w-16 bg-white/20" />
                  <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: `hsl(${brand.accentColor})` }} />
                  <div className="h-px w-16 bg-white/20" />
                </div>
              </div>
            </div>

            {/* Bottom accent stripe */}
            <div className="h-1" style={{ background: `linear-gradient(90deg, transparent 0%, hsl(${brand.accentColor}) 50%, transparent 100%)` }} />
          </div>

          {/* ─── META BAR ─── */}
          <div className="bg-white border-b border-slate-200 px-10 py-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4 text-slate-400" />
                <div>
                  <div className="text-slate-400 text-xs uppercase tracking-wide">Prepared For</div>
                  <div className="font-semibold text-slate-800">{clientName || "Client"}</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-slate-400" />
                <div>
                  <div className="text-slate-400 text-xs uppercase tracking-wide">Date</div>
                  <div className="font-semibold text-slate-800">{proposalDate}</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-slate-400" />
                <div>
                  <div className="text-slate-400 text-xs uppercase tracking-wide">Valid Until</div>
                  <div className="font-semibold text-slate-800">{validDate || "N/A"}</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <DollarSign className="w-4 h-4 text-slate-400" />
                <div>
                  <div className="text-slate-400 text-xs uppercase tracking-wide">Total Investment</div>
                  <div className="font-semibold text-slate-800">${(total / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}</div>
                </div>
              </div>
            </div>
          </div>

          {/* ─── STATUS BADGE ─── */}
          <div className="px-10 pt-8">
            <Badge variant="secondary" className={`text-xs px-3 py-1 ${
              isAccepted ? "bg-emerald-100 text-emerald-700 border border-emerald-200" :
              isDeclined ? "bg-red-100 text-red-700 border border-red-200" :
              "bg-blue-100 text-blue-700 border border-blue-200"
            }`}>
              {proposal.status.charAt(0).toUpperCase() + proposal.status.slice(1)}
            </Badge>
          </div>

          {/* ─── EXECUTIVE SUMMARY ─── */}
          {proposal.summary && (
            <div className="px-10 pt-8">
              <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-1.5 h-6 rounded-full" style={{ backgroundColor: `hsl(${brand.accentColor})` }} />
                  <h2 className="text-lg font-bold text-slate-800 tracking-tight">Executive Summary</h2>
                </div>
                <p className="text-slate-600 leading-relaxed">{proposal.summary}</p>
              </div>
            </div>
          )}

          {/* ─── CONTENT SECTIONS ─── */}
          {sections && sections.length > 0 && (
            <div className="px-10 pt-6 space-y-5">
              {sections.map((sec: any, idx: number) => {
                const isRoadmap = sec.title?.toLowerCase().includes("roadmap");
                if (isRoadmap) {
                  return (
                    <div key={sec.id || idx}>
                      <ProposalRoadmap brandPrimary={brand.primaryColor} brandAccent={brand.accentColor} />
                      {/* Full text content below the visual */}
                      <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm relative overflow-hidden mt-5">
                        <div className="flex items-center gap-2 mb-4 relative">
                          <div className="w-1.5 h-6 rounded-full" style={{ backgroundColor: `hsl(${brand.accentColor})` }} />
                          <h2 className="text-lg font-bold text-slate-800 tracking-tight">Detailed Roadmap</h2>
                        </div>
                        <div className="text-slate-600 leading-relaxed whitespace-pre-wrap relative">{sec.content}</div>
                      </div>
                    </div>
                  );
                }
                return (
                  <div key={sec.id || idx} className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 opacity-[0.04]">
                      <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <polygon points="50,5 95,27.5 95,72.5 50,95 5,72.5 5,27.5" stroke="currentColor" strokeWidth="2" style={{ color: `hsl(${brand.primaryColor})` }} />
                        <polygon points="50,20 80,35 80,65 50,80 20,65 20,35" stroke="currentColor" strokeWidth="1.5" style={{ color: `hsl(${brand.primaryColor})` }} />
                      </svg>
                    </div>
                    <div className="flex items-center gap-2 mb-4 relative">
                      <div className="w-1.5 h-6 rounded-full" style={{ backgroundColor: `hsl(${brand.accentColor})` }} />
                      <h2 className="text-lg font-bold text-slate-800 tracking-tight">{sec.title}</h2>
                    </div>
                    <div className="text-slate-600 leading-relaxed whitespace-pre-wrap relative">{sec.content}</div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ─── TTS OVERVIEW & DEMO ─── */}
          {(proposal.tts_overview || proposal.demo_audio_url) && (
            <div className="px-10 pt-6">
              <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm">
                <TTSDemoSection
                  brand={brand}
                  ttsOverview={proposal.tts_overview}
                  demoAudioUrl={proposal.demo_audio_url}
                  demoDate={proposal.demo_date}
                />
              </div>
            </div>
          )}

          {/* ─── INVESTMENT / PRICING TABLE ─── */}
          {lineItems && lineItems.length > 0 && (
            <div className="px-10 pt-6">
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-8 py-5 border-b border-slate-100" style={{ backgroundColor: `hsl(${brand.primaryColor} / 0.04)` }}>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5" style={{ color: `hsl(${brand.accentColor})` }} />
                    <h2 className="text-lg font-bold text-slate-800 tracking-tight">Your Investment</h2>
                  </div>
                </div>
                <div className="p-8">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b-2 border-slate-200 text-slate-500">
                        <th className="pb-3 text-left font-semibold text-xs uppercase tracking-wider">Service</th>
                        <th className="pb-3 text-left font-semibold text-xs uppercase tracking-wider">Type</th>
                        <th className="pb-3 text-right font-semibold text-xs uppercase tracking-wider">Qty</th>
                        <th className="pb-3 text-right font-semibold text-xs uppercase tracking-wider">Unit Price</th>
                        <th className="pb-3 text-right font-semibold text-xs uppercase tracking-wider">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lineItems.map((item: any, idx: number) => {
                        const sub = item.quantity * item.unit_price_cents * (1 - item.discount_pct / 100);
                        const typeLabel = item.item_type === "software" ? "Software" : item.item_type === "coaching" ? "Coaching" : "Service";
                        return (
                          <tr key={idx} className="border-b border-slate-100">
                            <td className="py-4 text-slate-800 font-medium">{item.description}</td>
                            <td className="py-4">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                                {typeLabel}
                              </span>
                            </td>
                            <td className="py-4 text-right text-slate-600">{item.quantity}</td>
                            <td className="py-4 text-right text-slate-600">${(item.unit_price_cents / 100).toFixed(2)}</td>
                            <td className="py-4 text-right font-semibold text-slate-800">${(sub / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  <div className="mt-4 pt-4 border-t-2 border-slate-200 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Subtotal</span>
                      <span className="font-medium text-slate-700">${(subtotal / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
                    </div>
                    {taxRate && (
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500">
                          Sales Tax ({taxRate.state_name} {(taxRateValue * 100).toFixed(2)}%)
                          {taxableCents === 0 && <span className="ml-1 text-xs">(no taxable items)</span>}
                        </span>
                        <span className="font-medium text-slate-700">${(taxCents / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
                      </div>
                    )}
                    {!taxRate && clientState && (
                      <div className="text-right text-xs text-slate-400">Tax rate not found for {clientState}</div>
                    )}
                    <Separator className="my-2" />
                    <div className="flex justify-between items-baseline">
                      <span className="text-base font-bold text-slate-800">Total Investment</span>
                      <span className="text-2xl font-bold" style={{ color: `hsl(${brand.accentColor})` }}>
                        ${(total / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ─── LEGAL AGREEMENT SECTION ─── */}
          <div className="px-10 pt-6">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-8 py-5 border-b border-slate-100" style={{ backgroundColor: `hsl(${brand.primaryColor} / 0.04)` }}>
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5" style={{ color: `hsl(${brand.accentColor})` }} />
                  <h2 className="text-lg font-bold text-slate-800 tracking-tight">Agreement &amp; Terms</h2>
                </div>
              </div>
              <div className="p-8 text-sm text-slate-600 leading-relaxed space-y-4">
                <p>
                  By signing below, you (the "Client") agree to engage {brand.companyLine} (the "Provider") 
                  for the services described in this proposal. This agreement is effective as of the date of signature 
                  and shall remain in force for the duration specified herein.
                </p>

                <div>
                  <h3 className="font-semibold text-slate-800 mb-1">1. Scope of Services</h3>
                  <p>
                    The Provider agrees to deliver the services outlined in this proposal, including all line items 
                    and deliverables described in the sections above. Any additional services requested beyond this 
                    scope will require a separate written agreement.
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-slate-800 mb-1">2. Payment Terms</h3>
                  <p>
                    The Client agrees to pay the total investment of{" "}
                    <strong>${(total / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}</strong> according 
                    to the payment schedule selected. Invoices are due within 14 days of issuance. Late payments may 
                    incur a fee of 1.5% per month on the outstanding balance.
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-slate-800 mb-1">3. Cancellation &amp; Rescheduling</h3>
                  <p>
                    Sessions or deliverables may be rescheduled with at least 48 hours written notice. 
                    Early termination of this agreement requires 30 days written notice. Fees for services 
                    already rendered are non-refundable.
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-slate-800 mb-1">4. Confidentiality</h3>
                  <p>
                    Both parties agree to maintain the confidentiality of all proprietary information, 
                    business records, client data, and strategic plans shared during the course of this engagement. 
                    This obligation survives the termination of the agreement.
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-slate-800 mb-1">5. Limitation of Liability</h3>
                  <p>
                    The Provider's total liability under this agreement shall not exceed the total fees paid 
                    by the Client. The Provider is not liable for indirect, incidental, or consequential damages 
                    arising from the services provided.
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-slate-800 mb-1">6. Governing Law</h3>
                  <p>
                    This agreement shall be governed by and construed in accordance with the laws of the 
                    State of Ohio. Any disputes arising under this agreement shall be resolved through 
                    mediation before pursuing litigation.
                  </p>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-200">
                  <p className="text-xs text-slate-400 italic">
                    This proposal, when signed, constitutes a binding agreement between the parties. 
                    Electronic signatures are legally binding and enforceable under applicable state and federal law, 
                    including the Uniform Electronic Transactions Act (UETA) and the Electronic Signatures in 
                    Global and National Commerce Act (E-SIGN Act).
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ─── ACCEPTED STATE ─── */}
          {isAccepted && (
            <div className="px-10 pt-6 space-y-6">
              <div className="bg-emerald-50 rounded-xl border border-emerald-200 p-8 text-center">
                <CheckCircle className="w-14 h-14 text-emerald-500 mx-auto mb-4" />
                <h3 className="font-bold text-xl text-emerald-800 mb-2">Proposal Accepted</h3>
                <p className="text-sm text-emerald-600">
                  Signed by {proposal.signer_name} on{" "}
                  {proposal.signed_at ? format(new Date(proposal.signed_at), "MMMM d, yyyy 'at' h:mm a") : ""}
                </p>
                {proposal.signature_data_url && (
                  <img src={proposal.signature_data_url} alt="Signature" className="h-20 mx-auto mt-6 opacity-80" />
                )}
              </div>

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
            </div>
          )}

          {/* ─── DECLINED STATE ─── */}
          {isDeclined && (
            <div className="px-10 pt-6">
              <div className="bg-red-50 rounded-xl border border-red-200 p-8 text-center">
                <XCircle className="w-14 h-14 text-red-400 mx-auto mb-4" />
                <h3 className="font-bold text-xl text-red-800 mb-2">Proposal Declined</h3>
                {proposal.decline_reason && (
                  <p className="text-sm text-red-600">{proposal.decline_reason}</p>
                )}
              </div>
            </div>
          )}

          {/* ─── SIGNATURE & ACCEPTANCE ─── */}
          {canAct && (
            <div className="px-10 pt-6">
              <div className="bg-white rounded-xl border-2 shadow-sm overflow-hidden" style={{ borderColor: `hsl(${brand.accentColor} / 0.3)` }}>
                <div className="px-8 py-5 border-b border-slate-100" style={{ backgroundColor: `hsl(${brand.primaryColor} / 0.04)` }}>
                  <h2 className="text-lg font-bold text-slate-800 tracking-tight">Accept &amp; Sign This Proposal</h2>
                  <p className="text-sm text-slate-500 mt-1">
                    By signing below, you confirm that you have read, understood, and agree to the terms above.
                  </p>
                </div>
                <div className="p-8 space-y-6">
                  {/* Signer info */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-slate-700 font-medium">Full Legal Name</Label>
                      <Input
                        value={signerName}
                        onChange={e => setSignerName(e.target.value)}
                        placeholder="Enter your full name"
                        className="mt-1.5 border-slate-300 text-slate-800 bg-white"
                      />
                    </div>
                    <div>
                      <Label className="text-slate-700 font-medium">Date</Label>
                      <Input
                        value={format(new Date(), "MMMM d, yyyy")}
                        readOnly
                        className="mt-1.5 border-slate-300 text-slate-500 bg-slate-50"
                      />
                    </div>
                  </div>

                  {/* Signature pad */}
                  <div>
                    <Label className="text-slate-700 font-medium">Signature</Label>
                    <div className="mt-1.5 border-2 border-dashed border-slate-300 rounded-lg relative bg-white hover:border-slate-400 transition-colors">
                      <canvas
                        ref={canvasRef}
                        className="w-full h-36 cursor-crosshair touch-none"
                        onMouseDown={startDraw}
                        onMouseMove={draw}
                        onMouseUp={endDraw}
                        onMouseLeave={endDraw}
                        onTouchStart={startDraw}
                        onTouchMove={draw}
                        onTouchEnd={endDraw}
                      />
                      <div className="absolute bottom-2 left-4 right-4 border-b border-slate-300" />
                      <span className="absolute bottom-3 left-4 text-[10px] text-slate-300 uppercase tracking-wider">Sign here</span>
                      <button
                        onClick={clearSig}
                        className="absolute top-2 right-2 text-xs text-slate-400 hover:text-slate-600 px-2 py-1 rounded transition-colors"
                      >
                        Clear
                      </button>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex gap-3 pt-2">
                    <Button
                      onClick={() => acceptMutation.mutate()}
                      disabled={acceptMutation.isPending}
                      className="flex-1 gap-2 text-white h-12 text-base font-semibold shadow-lg"
                      style={{ backgroundColor: `hsl(${brand.primaryColor})` }}
                    >
                      <CheckCircle className="w-5 h-5" />
                      {acceptMutation.isPending ? "Processing..." : "I Accept This Proposal"}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setShowDecline(!showDecline)}
                      className="gap-2 h-12 border-slate-300 text-slate-600"
                    >
                      <XCircle className="w-4 h-4" />
                      Decline
                    </Button>
                  </div>

                  {showDecline && (
                    <div className="space-y-3 p-5 bg-red-50 border border-red-200 rounded-lg">
                      <Label className="text-red-700 font-medium">Reason for declining (optional)</Label>
                      <Textarea
                        value={declineReason}
                        onChange={e => setDeclineReason(e.target.value)}
                        placeholder="Please let us know why you're declining..."
                        rows={3}
                        className="border-red-200 bg-white"
                      />
                      <Button
                        variant="destructive"
                        onClick={() => declineMutation.mutate()}
                        disabled={declineMutation.isPending}
                        className="w-full h-10"
                      >
                        Confirm Decline
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ─── FOOTER ─── */}
          <footer className="mt-10">
            <div
              className="px-10 py-6 flex flex-wrap items-center justify-between gap-4"
              style={{ backgroundColor: `hsl(${brand.primaryColor})` }}
            >
              <div>
                <img src={brand.logo} alt={brand.name} className="h-8 w-auto mb-2" style={{ filter: "brightness(0) invert(1)" }} />
                <div className="text-white/60 text-xs">{brand.companyLine}</div>
              </div>
              <div className="flex flex-col items-end gap-1 text-xs text-white/60">
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3 h-3" />
                  <span>{brand.phone}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Mail className="w-3 h-3" />
                  <span>{brand.email}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Globe className="w-3 h-3" />
                  <span>{brand.website}</span>
                </div>
              </div>
            </div>
            <div className="text-center py-4 text-[10px] text-slate-400" style={{ backgroundColor: "#f8f9fa" }}>
              &copy; {new Date().getFullYear()} {brand.name}. All rights reserved. This document is confidential and intended solely for the named recipient.
            </div>
          </footer>
        </div>
      </div>

      {/* Hidden print-only page number footer */}
      <div className="proposal-print-footer hidden" aria-hidden="true" />

      {/* Floating TTS Player */}
      {sections && sections.length > 0 && (
        <ProposalTTSPlayer
          sections={sections.map((s: any) => ({ title: s.title, content: s.content }))}
          summary={proposal.summary}
          brandAccent={brand.accentColor}
          brandPrimary={brand.primaryColor}
        />
      )}
    </>
  );
};

export default ProposalView;

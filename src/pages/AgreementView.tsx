import { useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, FileSignature, Download } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { Helmet } from "react-helmet-async";
import ReactMarkdown from "react-markdown";
import { DocumentHeader, DocumentFooter, DocumentSection } from "@/components/documents/DocumentChrome";
import { getBrand, detectBrand } from "@/components/documents/brandConfig";

const AgreementView = () => {
  const { token } = useParams<{ token: string }>();
  const [signerName, setSignerName] = useState("");

  const { data: agreement, isLoading, refetch } = useQuery({
    queryKey: ["agreement-public", token],
    enabled: !!token,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("agreements")
        .select("*, clients(name, company)")
        .eq("share_token", token!)
        .single();
      if (error) throw error;

      // Mark as viewed if not already
      if (data.status === "sent") {
        await supabase.from("agreements").update({ status: "viewed", viewed_at: new Date().toISOString() }).eq("id", data.id);
      }
      return data;
    },
  });

  const signMutation = useMutation({
    mutationFn: async () => {
      if (!agreement || !signerName.trim()) return;
      const { error } = await supabase
        .from("agreements")
        .update({
          status: "signed",
          signed_at: new Date().toISOString(),
          signer_name: signerName.trim(),
        })
        .eq("id", agreement.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Agreement signed successfully!");
      refetch();
    },
    onError: (err) => toast.error(err.message),
  });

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
        <div className="max-w-3xl mx-auto px-4 py-8">
          <DocumentHeader
            brand={brand}
            title={agreement.title}
            subtitle="Service Agreement"
            clientName={clientName}
            date={format(new Date(agreement.created_at), "MMMM d, yyyy")}
          />

          {/* Status badges */}
          <div className="flex items-center gap-3 mb-6">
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
          <Card className="mb-8">
            <CardContent className="pt-6 prose prose-sm dark:prose-invert max-w-none">
              <ReactMarkdown>{agreement.content}</ReactMarkdown>
            </CardContent>
          </Card>

          {/* Signature Section */}
          {!isSigned && !isExpired && (
            <Card className="mb-8" style={{ borderColor: `hsl(${brand.accentColor} / 0.3)` }}>
              <CardContent className="pt-6 space-y-4">
                <h3 className="font-bold text-foreground flex items-center gap-2">
                  <FileSignature className="w-5 h-5" style={{ color: `hsl(${brand.accentColor})` }} />
                  Sign This Agreement
                </h3>
                <p className="text-sm text-muted-foreground">
                  By typing your full name below and clicking "Sign Agreement," you acknowledge that you have read, understand, and agree to the terms outlined above.
                </p>
                <Input
                  value={signerName}
                  onChange={(e) => setSignerName(e.target.value)}
                  placeholder="Type your full legal name"
                  className="max-w-sm"
                />
                <Button
                  onClick={() => signMutation.mutate()}
                  disabled={!signerName.trim() || signMutation.isPending}
                  className="gap-2"
                  style={{ backgroundColor: `hsl(${brand.primaryColor})` }}
                >
                  <FileSignature className="w-4 h-4" /> Sign Agreement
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

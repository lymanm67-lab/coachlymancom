import { useState } from "react";
import { Link2, Loader2, CreditCard, CheckCircle, AlertTriangle, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface PlaidAccount {
  name: string;
  type: string;
  subtype: string;
  balances: { current: number | null; limit: number | null };
}

const PlaidCreditConnect = () => {
  const [connecting, setConnecting] = useState(false);
  const [accounts, setAccounts] = useState<PlaidAccount[]>([]);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConnect = async () => {
    setConnecting(true);
    setError(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Not authenticated");

      // 1. Create link token
      const linkResp = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/plaid-link`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ action: "create_link_token" }),
        }
      );

      const linkData = await linkResp.json();
      if (!linkResp.ok) throw new Error(linkData.error || "Failed to initialize Plaid");

      // 2. Open Plaid Link
      const PlaidLink = (window as any).Plaid;
      if (!PlaidLink) {
        // Load Plaid Link script if not loaded
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://cdn.plaid.com/link/v2/stable/link-initialize.js";
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("Failed to load Plaid Link"));
          document.head.appendChild(script);
        });
      }

      const handler = (window as any).Plaid.create({
        token: linkData.link_token,
        onSuccess: async (publicToken: string) => {
          try {
            // 3. Exchange token
            const exchangeResp = await fetch(
              `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/plaid-link`,
              {
                method: "POST",
                headers: {
                  Authorization: `Bearer ${session.access_token}`,
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({ action: "exchange_token", public_token: publicToken }),
              }
            );
            const exchangeData = await exchangeResp.json();
            if (!exchangeResp.ok) throw new Error(exchangeData.error);

            // 4. Get liabilities
            const liabResp = await fetch(
              `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/plaid-link`,
              {
                method: "POST",
                headers: {
                  Authorization: `Bearer ${session.access_token}`,
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({ action: "get_liabilities", access_token: exchangeData.access_token }),
              }
            );
            const liabData = await liabResp.json();
            if (!liabResp.ok) throw new Error(liabData.error);

            setAccounts(liabData.accounts || []);
            setConnected(true);
            toast({ title: "Credit accounts connected!", description: `${liabData.accounts?.length || 0} accounts imported.` });
          } catch (err: any) {
            setError(err.message);
            toast({ title: "Import failed", description: err.message, variant: "destructive" });
          }
        },
        onExit: () => setConnecting(false),
      });

      handler.open();
    } catch (err: any) {
      setError(err.message);
      toast({ title: "Connection failed", description: err.message, variant: "destructive" });
    } finally {
      setConnecting(false);
    }
  };

  return (
    <div className="space-y-4">
      {!connected ? (
        <Card className="border-dashed border-2 border-primary/20 bg-primary/5">
          <CardContent className="p-6 text-center space-y-4">
            <Link2 className="h-10 w-10 mx-auto text-primary" />
            <div>
              <h3 className="font-semibold text-lg">Connect Your Credit Accounts</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Securely link your bank and credit accounts via Plaid to automatically import balances, payment history, and liability data.
              </p>
            </div>
            <Button onClick={handleConnect} disabled={connecting} className="gap-2">
              {connecting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />}
              {connecting ? "Connecting..." : "Connect with Plaid"}
            </Button>
            <div className="flex items-center justify-center gap-4 text-[10px] text-muted-foreground">
              <span>🔒 Bank-level encryption</span>
              <span>•</span>
              <span>Read-only access</span>
              <span>•</span>
              <span>Powered by Plaid</span>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          <Alert className="border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30">
            <CheckCircle className="h-4 w-4 text-emerald-600" />
            <AlertDescription className="text-sm">
              <strong>{accounts.length} credit account{accounts.length !== 1 ? "s" : ""}</strong> connected successfully via Plaid.
            </AlertDescription>
          </Alert>

          <div className="grid gap-3 sm:grid-cols-2">
            {accounts.map((acc, i) => {
              const utilization = acc.balances.current && acc.balances.limit
                ? Math.round((acc.balances.current / acc.balances.limit) * 100)
                : null;
              return (
                <Card key={i}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <CreditCard className="h-4 w-4 text-muted-foreground" />
                        <p className="font-medium text-sm">{acc.name}</p>
                      </div>
                      <Badge variant="outline" className="text-xs capitalize">{acc.subtype || acc.type}</Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div>
                        <p className="text-lg font-bold">${(acc.balances.current || 0).toLocaleString()}</p>
                        <p className="text-[10px] text-muted-foreground">Balance</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold">{acc.balances.limit ? `$${acc.balances.limit.toLocaleString()}` : "—"}</p>
                        <p className="text-[10px] text-muted-foreground">Limit</p>
                      </div>
                      <div>
                        <p className={`text-lg font-bold ${utilization !== null ? (utilization > 30 ? "text-amber-500" : "text-emerald-500") : ""}`}>
                          {utilization !== null ? `${utilization}%` : "—"}
                        </p>
                        <p className="text-[10px] text-muted-foreground">Utilization</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Button variant="outline" size="sm" onClick={handleConnect} className="gap-1.5">
            <Link2 className="h-3.5 w-3.5" /> Reconnect / Add More Accounts
          </Button>
        </>
      )}

      {error && (
        <Alert className="border-destructive/50">
          <AlertTriangle className="h-4 w-4 text-destructive" />
          <AlertDescription className="text-xs text-destructive">{error}</AlertDescription>
        </Alert>
      )}
    </div>
  );
};

export default PlaidCreditConnect;

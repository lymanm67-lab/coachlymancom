import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { FileText, FileSignature, Receipt, Banknote, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { fetchPortalDocuments, PortalUser } from "@/hooks/usePortalData";

export default function PortalDocuments() {
  const { user } = useOutletContext<{ user: PortalUser }>();
  const [data, setData] = useState<any>({ proposals: [], agreements: [], notes: [], invoices: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPortalDocuments(user.email).then((d) => { setData(d); setLoading(false); });
  }, [user]);

  const Section = ({ icon: Icon, title, items, hrefBuilder, statusKey = "status" }: any) => (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base"><Icon className="w-4 h-4" /> {title} ({items.length})</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-16 animate-pulse bg-muted/40 rounded" />
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground">No {title.toLowerCase()} yet.</p>
        ) : (
          <ul className="divide-y divide-border">
            {items.map((item: any) => (
              <li key={item.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-medium truncate">{item.title || item.description || "Untitled"}</div>
                  <div className="text-xs text-muted-foreground flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">{item[statusKey]}</Badge>
                    {new Date(item.created_at).toLocaleDateString()}
                    {item.amount_cents != null && <span>${(item.amount_cents / 100).toFixed(2)}</span>}
                    {item.principal_cents != null && <span>${(item.principal_cents / 100).toFixed(2)}</span>}
                  </div>
                </div>
                <Button size="sm" variant="outline" asChild>
                  <a href={hrefBuilder(item)} target="_blank" rel="noopener noreferrer"><ExternalLink className="w-3 h-3 mr-1" /> Open</a>
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold mb-1 flex items-center gap-2"><FileText className="w-6 h-6" /> Documents</h1>
        <p className="text-sm text-muted-foreground">Proposals, agreements, promissory notes, and invoices.</p>
      </div>

      <Section icon={FileText} title="Proposals" items={data.proposals} hrefBuilder={(i: any) => `/proposal/${i.share_token}`} />
      <Section icon={FileSignature} title="Agreements" items={data.agreements} hrefBuilder={(i: any) => `/agreement/${i.share_token}`} />
      <Section icon={Banknote} title="Promissory notes" items={data.notes} hrefBuilder={(i: any) => `/note/${i.share_token}`} />
      <Section icon={Receipt} title="Invoices" items={data.invoices} hrefBuilder={(i: any) => i.invoice_url || "#"} />
    </div>
  );
}

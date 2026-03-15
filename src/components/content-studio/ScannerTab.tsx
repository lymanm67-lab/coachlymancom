import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, FileText, ExternalLink, Copy } from "lucide-react";
import { toast } from "sonner";

export function ScannerTab({ scanResult }: { scanResult: any }) {
  if (!scanResult) {
    return (
      <Card className="border-dashed">
        <CardContent className="py-12 text-center text-muted-foreground">
          <Search className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p>No scan results yet. Click "Scan & Respond" to find and respond to relevant content.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {scanResult.sources?.length > 0 && (
        <Card className="border-2">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2"><Search className="w-5 h-5 text-accent" />Sources Found ({scanResult.sources.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {scanResult.sources.map((source: any, i: number) => (
              <div key={i} className="p-3 bg-muted/50 rounded-lg">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <p className="font-medium text-sm">{source.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">{source.description?.substring(0, 150)}...</p>
                  </div>
                  {source.url && <a href={source.url} target="_blank" rel="noopener noreferrer"><ExternalLink className="w-4 h-4 text-accent" /></a>}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
      {scanResult.outputs?.blog && !scanResult.outputs.blog.error && (
        <Card className="border-2 border-accent/30">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2"><FileText className="w-5 h-5 text-accent" />Generated Blog Post</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <h3 className="font-semibold">{scanResult.outputs.blog.title}</h3>
            <pre className="text-sm whitespace-pre-wrap font-sans max-h-72 overflow-y-auto p-3 bg-muted/30 rounded-lg">{scanResult.outputs.blog.content?.substring(0, 2000)}</pre>
            <Button size="sm" variant="outline" onClick={() => { navigator.clipboard.writeText(scanResult.outputs.blog.content || ""); toast.success("Blog content copied!"); }}>
              <Copy className="w-4 h-4 mr-1" /> Copy
            </Button>
          </CardContent>
        </Card>
      )}
      {scanResult.outputs?.social && !scanResult.outputs.social.error && (
        <Card className="border-2">
          <CardHeader>
            <CardTitle className="text-base">Social Post</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="text-sm whitespace-pre-wrap font-sans p-3 bg-muted/30 rounded-lg">{scanResult.outputs.social.content}</pre>
            <Button size="sm" variant="outline" className="mt-2" onClick={() => { navigator.clipboard.writeText(scanResult.outputs.social.content || ""); toast.success("Social post copied!"); }}>
              <Copy className="w-4 h-4 mr-1" /> Copy
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

import { useState } from "react";
import { Lock, Upload, FileText, Shield, Folder, Download, Trash2, Eye } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface StoredDoc {
  id: string;
  name: string;
  category: string;
  uploadedAt: string;
  size: string;
}

const sampleDocs: StoredDoc[] = [
  { id: "1", name: "Equifax_Credit_Report_Feb2026.pdf", category: "Credit Reports", uploadedAt: "2026-02-20", size: "2.4 MB" },
  { id: "2", name: "Dispute_CapitalOne_DOFD.pdf", category: "Dispute Documents", uploadedAt: "2026-02-15", size: "156 KB" },
  { id: "3", name: "Agency_P&L_Q4_2025.pdf", category: "Financial Statements", uploadedAt: "2026-01-10", size: "890 KB" },
  { id: "4", name: "SBA_Loan_Application_Draft.pdf", category: "Funding Applications", uploadedAt: "2026-03-01", size: "1.1 MB" },
  { id: "5", name: "LLC_Articles_of_Organization.pdf", category: "Agency Formation", uploadedAt: "2025-06-15", size: "340 KB" },
];

const categories = ["All", "Credit Reports", "Dispute Documents", "Financial Statements", "Funding Applications", "Agency Formation"];

const categoryIcon: Record<string, string> = {
  "Credit Reports": "text-cyan-500",
  "Dispute Documents": "text-violet-500",
  "Financial Statements": "text-emerald-500",
  "Funding Applications": "text-amber-500",
  "Agency Formation": "text-rose-500",
};

const DocumentVault = () => {
  const [filter, setFilter] = useState("All");
  const [docs] = useState(sampleDocs);

  const filtered = filter === "All" ? docs : docs.filter(d => d.category === filter);

  const countByCategory = categories.slice(1).map(cat => ({
    name: cat,
    count: docs.filter(d => d.category === cat).length,
  }));

  return (
    <div className="space-y-6">
      <Alert className="border-emerald-200 bg-emerald-50/50">
        <Shield className="h-4 w-4 text-emerald-600" />
        <AlertDescription className="text-xs">
          <strong>Secure Vault:</strong> All documents are encrypted at rest and in transit. Access is restricted to your account with role-based controls.
        </AlertDescription>
      </Alert>

      {/* Category Cards */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-5">
        {countByCategory.map(cat => (
          <button
            key={cat.name}
            onClick={() => setFilter(f => f === cat.name ? "All" : cat.name)}
            className={`rounded-lg border p-3 text-center transition-all hover:shadow-sm ${filter === cat.name ? "ring-2 ring-primary" : ""}`}
          >
            <Folder className={`h-5 w-5 mx-auto mb-1 ${categoryIcon[cat.name] || "text-muted-foreground"}`} />
            <p className="text-xs font-medium truncate">{cat.name}</p>
            <p className="text-lg font-bold">{cat.count}</p>
          </button>
        ))}
      </div>

      {/* Upload */}
      <div className="rounded-xl border-2 border-dashed border-muted-foreground/20 p-8 text-center">
        <Upload className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
        <p className="text-sm font-medium mb-1">Upload Document</p>
        <p className="text-xs text-muted-foreground mb-3">PDF, DOC, XLSX, CSV — Max 20MB</p>
        <Button size="sm"><Upload className="h-3 w-3 mr-1" /> Choose File</Button>
      </div>

      {/* Documents List */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">
              {filter === "All" ? "All Documents" : filter}
              <Badge variant="outline" className="ml-2 text-xs">{filtered.length}</Badge>
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {filtered.map(doc => (
              <div key={doc.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className={`h-5 w-5 shrink-0 ${categoryIcon[doc.category] || "text-muted-foreground"}`} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{doc.name}</p>
                    <p className="text-xs text-muted-foreground">{doc.category} · {doc.uploadedAt} · {doc.size}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button variant="ghost" size="icon" className="h-8 w-8"><Eye className="h-3.5 w-3.5" /></Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8"><Download className="h-3.5 w-3.5" /></Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive"><Trash2 className="h-3.5 w-3.5" /></Button>
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-6">No documents in this category</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DocumentVault;

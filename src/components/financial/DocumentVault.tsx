import { useState, useEffect, useRef, useCallback } from "react";
import { Lock, Upload, FileText, Shield, Folder, Download, Trash2, Eye, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface FinancialDoc {
  id: string;
  file_name: string;
  file_url: string;
  category: string;
  created_at: string;
  file_size_bytes: number | null;
  mime_type: string | null;
}

const categories = [
  "All",
  "Credit Reports",
  "Dispute Documents",
  "Financial Statements",
  "Funding Applications",
  "Agency Formation",
];

const categoryIcon: Record<string, string> = {
  "Credit Reports": "text-cyan-500",
  "Dispute Documents": "text-violet-500",
  "Financial Statements": "text-emerald-500",
  "Funding Applications": "text-amber-500",
  "Agency Formation": "text-rose-500",
};

const BUCKET = "financial-docs";

const DocumentVault = () => {
  const [filter, setFilter] = useState("All");
  const [docs, setDocs] = useState<FinancialDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadCategory, setUploadCategory] = useState("Financial Statements");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchDocs = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }

    const { data, error } = await supabase
      .from("financial_documents")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching documents:", error);
    } else {
      setDocs(data ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchDocs(); }, [fetchDocs]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 20 * 1024 * 1024) {
      toast({ title: "File too large", description: "Maximum file size is 20 MB.", variant: "destructive" });
      return;
    }

    setUploading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const filePath = `${user.id}/${Date.now()}_${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(filePath, file, { upsert: false });

      if (uploadError) throw uploadError;

      const { error: insertError } = await supabase
        .from("financial_documents")
        .insert({
          user_id: user.id,
          file_name: file.name,
          file_url: filePath,
          category: uploadCategory,
          file_size_bytes: file.size,
          mime_type: file.type || null,
        });

      if (insertError) throw insertError;

      toast({ title: "Uploaded", description: `${file.name} saved to vault.` });
      fetchDocs();
    } catch (err: any) {
      console.error("Upload error:", err);
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDownload = async (doc: FinancialDoc) => {
    const { data, error } = await supabase.storage
      .from(BUCKET)
      .download(doc.file_url);

    if (error || !data) {
      toast({ title: "Download failed", description: error?.message ?? "Unknown error", variant: "destructive" });
      return;
    }

    const url = URL.createObjectURL(data);
    const a = document.createElement("a");
    a.href = url;
    a.download = doc.file_name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDelete = async (doc: FinancialDoc) => {
    if (!confirm(`Delete "${doc.file_name}"? This cannot be undone.`)) return;

    const { error: storageErr } = await supabase.storage
      .from(BUCKET)
      .remove([doc.file_url]);

    if (storageErr) {
      toast({ title: "Delete failed", description: storageErr.message, variant: "destructive" });
      return;
    }

    const { error: dbErr } = await supabase
      .from("financial_documents")
      .delete()
      .eq("id", doc.id);

    if (dbErr) {
      toast({ title: "Record cleanup failed", description: dbErr.message, variant: "destructive" });
      return;
    }

    toast({ title: "Deleted", description: `${doc.file_name} removed.` });
    setDocs(prev => prev.filter(d => d.id !== doc.id));
  };

  const handlePreview = async (doc: FinancialDoc) => {
    const { data, error } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(doc.file_url, 300);

    if (error || !data?.signedUrl) {
      toast({ title: "Preview failed", description: error?.message ?? "Could not generate URL", variant: "destructive" });
      return;
    }
    window.open(data.signedUrl, "_blank");
  };

  const filtered = filter === "All" ? docs : docs.filter(d => d.category === filter);

  const countByCategory = categories.slice(1).map(cat => ({
    name: cat,
    count: docs.filter(d => d.category === cat).length,
  }));

  const formatSize = (bytes: number | null) => {
    if (!bytes) return "—";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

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
        <div className="flex items-center justify-center gap-2 flex-wrap">
          <select
            value={uploadCategory}
            onChange={e => setUploadCategory(e.target.value)}
            className="text-xs border rounded-md px-2 py-1.5 bg-background"
          >
            {categories.slice(1).map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <Button size="sm" disabled={uploading} onClick={() => fileInputRef.current?.click()}>
            {uploading ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Upload className="h-3 w-3 mr-1" />}
            {uploading ? "Uploading…" : "Choose File"}
          </Button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf,.doc,.docx,.xlsx,.xls,.csv"
          onChange={handleUpload}
        />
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
          {loading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="space-y-2">
              {filtered.map(doc => (
                <div key={doc.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className={`h-5 w-5 shrink-0 ${categoryIcon[doc.category] || "text-muted-foreground"}`} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{doc.file_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {doc.category} · {new Date(doc.created_at).toLocaleDateString()} · {formatSize(doc.file_size_bytes)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handlePreview(doc)} title="Preview">
                      <Eye className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDownload(doc)} title="Download">
                      <Download className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(doc)} title="Delete">
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
              {filtered.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-6">
                  {docs.length === 0 ? "No documents yet — upload your first file above" : "No documents in this category"}
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default DocumentVault;

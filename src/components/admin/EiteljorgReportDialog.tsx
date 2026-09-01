import { useCallback, useState } from "react";
import ReactMarkdown from "react-markdown";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { FileText, Loader2, Copy, Download, RefreshCw, Printer, FileDown } from "lucide-react";
import { generateEiteljorgReportPdf } from "@/lib/eiteljorgReportPdf";

export type ReportSummary = {
  organization?: string;
  forms: {
    name: string;
    completed: number;
    partial: number;
    latestSubmissionAt?: string | null;
    questions: {
      title: string;
      kind: string;
      responses: number;
      average: number | null;
      distribution?: { label: string; count: number }[];
      answers?: string[];
    }[];
  }[];
};

export default function EiteljorgReportDialog({
  summary,
  disabled,
  mode = "standard",
  label,
}: {
  summary: ReportSummary;
  disabled?: boolean;
  mode?: "standard" | "alignment";
  label?: string;
}) {
  const isAlignment = mode === "alignment";
  const title = isAlignment
    ? "Staff and leadership alignment report"
    : "Engagement assessment report";
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [markdown, setMarkdown] = useState<string | null>(null);

  const generate = useCallback(async () => {
    setBusy(true);
    const { data, error } = await supabase.functions.invoke("eiteljorg-report", {
      body: { summary, mode },
    });
    if (error) {
      console.error("eiteljorg-report failed:", error);
      toast.error("Could not generate the report");
    } else if (data?.error) {
      toast.error(data.error);
    } else if (data?.markdown) {
      setMarkdown(data.markdown);
      toast.success("Report ready");
    }
    setBusy(false);
  }, [summary, mode]);

  const openAndGenerate = useCallback(() => {
    setOpen(true);
    if (!markdown) void generate();
  }, [markdown, generate]);

  const download = useCallback(() => {
    if (!markdown) return;
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = isAlignment
      ? "eiteljorg-alignment-report.md"
      : "eiteljorg-engagement-report.md";
    link.click();
    URL.revokeObjectURL(link.href);
  }, [markdown, isAlignment]);

  const print = useCallback(() => {
    const node = document.getElementById("eiteljorg-report-body");
    if (!node) return;
    const win = window.open("", "_blank", "width=900,height=1200");
    if (!win) return;
    win.document.write(
      `<html><head><title>${title}</title>` +
        `<style>body{font-family:Georgia,serif;max-width:46rem;margin:2rem auto;line-height:1.6;padding:0 1rem}` +
        `h1{font-size:1.8rem}h2{margin-top:2rem;border-bottom:1px solid #ddd;padding-bottom:.25rem}` +
        `table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:.4rem}</style>` +
        `</head><body>${node.innerHTML}</body></html>`,
    );
    win.document.close();
    win.focus();
    win.print();
  }, [title]);

  return (
    <>
      <Button variant="outline" onClick={openAndGenerate} disabled={disabled}>
        <FileText className="h-4 w-4 mr-2" /> {label ?? "Generate report"}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
          </DialogHeader>

          {busy && !markdown ? (
            <div className="py-16 flex items-center justify-center gap-3 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
              Reading the responses and writing your report...
            </div>
          ) : markdown ? (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    void navigator.clipboard.writeText(markdown);
                    toast.success("Report copied");
                  }}
                >
                  <Copy className="h-4 w-4 mr-2" /> Copy
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    try {
                      generateEiteljorgReportPdf(
                        markdown,
                        isAlignment
                          ? "eiteljorg-alignment-report.pdf"
                          : "eiteljorg-engagement-report.pdf",
                        title,
                      );
                      toast.success("PDF downloaded");
                    } catch (e) {
                      console.error("PDF export failed:", e);
                      toast.error("Could not build the PDF");
                    }
                  }}
                >
                  <FileDown className="h-4 w-4 mr-2" /> Download PDF
                </Button>
                <Button size="sm" variant="outline" onClick={download}>
                  <Download className="h-4 w-4 mr-2" /> Markdown
                </Button>
                <Button size="sm" variant="outline" onClick={print}>
                  <Printer className="h-4 w-4 mr-2" /> Print or PDF
                </Button>
                <Button size="sm" variant="ghost" onClick={() => void generate()} disabled={busy}>
                  {busy ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4 mr-2" />
                  )}
                  Regenerate
                </Button>
              </div>
              <ScrollArea className="h-[65vh] pr-4">
                <div
                  id="eiteljorg-report-body"
                  className="prose prose-sm dark:prose-invert max-w-none prose-headings:font-semibold"
                >
                  <ReactMarkdown>{markdown}</ReactMarkdown>
                </div>
              </ScrollArea>
            </div>
          ) : (
            <div className="py-12 text-center space-y-4">
              <p className="text-muted-foreground">
                No report yet. Generate one from the current responses.
              </p>
              <Button onClick={() => void generate()}>
                <FileText className="h-4 w-4 mr-2" /> Generate report
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

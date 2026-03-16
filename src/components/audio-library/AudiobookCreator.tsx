import { useState } from "react";
import {
  Plus, Trash2, BookOpen, Wand2, RefreshCw, GripVertical,
  ChevronDown, ChevronUp, FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Collapsible, CollapsibleContent, CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Chapter {
  id: string;
  title: string;
  text: string;
  isOpen: boolean;
}

interface AudiobookCreatorProps {
  categories: { id: string; name: string }[];
  onComplete: () => void;
}

const AudiobookCreator = ({ categories, onComplete }: AudiobookCreatorProps) => {
  const [bookTitle, setBookTitle] = useState("");
  const [bookDescription, setBookDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [accessTier, setAccessTier] = useState("premium");
  const [chapters, setChapters] = useState<Chapter[]>([
    { id: crypto.randomUUID(), title: "Chapter 1", text: "", isOpen: true },
  ]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState("");

  const addChapter = () => {
    setChapters([
      ...chapters,
      {
        id: crypto.randomUUID(),
        title: `Chapter ${chapters.length + 1}`,
        text: "",
        isOpen: true,
      },
    ]);
  };

  const removeChapter = (id: string) => {
    if (chapters.length <= 1) return;
    setChapters(chapters.filter((c) => c.id !== id));
  };

  const updateChapter = (id: string, field: "title" | "text", value: string) => {
    setChapters(chapters.map((c) => (c.id === id ? { ...c, [field]: value } : c)));
  };

  const toggleChapter = (id: string) => {
    setChapters(chapters.map((c) => (c.id === id ? { ...c, isOpen: !c.isOpen } : c)));
  };

  const totalChars = chapters.reduce((sum, c) => sum + c.text.length, 0);
  const estimatedMinutes = Math.round(totalChars / 5 / 150);
  const nonEmptyChapters = chapters.filter((c) => c.text.trim().length > 0);

  const handleBulkPaste = () => {
    const text = prompt("Paste your full book text. Chapters will be split by 'Chapter' headings or '---' dividers.");
    if (!text) return;

    // Try to split by chapter headings or dividers
    const parts = text.split(/(?:^|\n)(?:Chapter\s+\d+[.:]*\s*|---+\s*)/i).filter((p) => p.trim());

    if (parts.length <= 1) {
      // No chapter markers found, split into ~4000 char chunks at paragraph boundaries
      const paragraphs = text.split(/\n\n+/);
      const autoChapters: Chapter[] = [];
      let current = "";
      let chapterNum = 1;

      for (const p of paragraphs) {
        if (current.length + p.length > 4000 && current.length > 0) {
          autoChapters.push({
            id: crypto.randomUUID(),
            title: `Chapter ${chapterNum}`,
            text: current.trim(),
            isOpen: false,
          });
          chapterNum++;
          current = p;
        } else {
          current += (current ? "\n\n" : "") + p;
        }
      }
      if (current.trim()) {
        autoChapters.push({
          id: crypto.randomUUID(),
          title: `Chapter ${chapterNum}`,
          text: current.trim(),
          isOpen: false,
        });
      }
      setChapters(autoChapters);
      toast.success(`Auto-split into ${autoChapters.length} chapters`);
    } else {
      const newChapters = parts.map((part, i) => ({
        id: crypto.randomUUID(),
        title: `Chapter ${i + 1}`,
        text: part.trim(),
        isOpen: false,
      }));
      setChapters(newChapters);
      toast.success(`Found ${newChapters.length} chapters`);
    }
  };

  const handleGenerate = async () => {
    if (!bookTitle) {
      toast.error("Book title is required");
      return;
    }
    if (nonEmptyChapters.length === 0) {
      toast.error("At least one chapter with text is required");
      return;
    }

    setIsGenerating(true);
    setProgress(5);
    setProgressMessage("Preparing audiobook generation...");

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Not authenticated");

      setProgress(10);
      setProgressMessage(`Generating ${nonEmptyChapters.length} chapters with Dr. Lyman's voice...`);

      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-audiobook`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            book_title: bookTitle,
            book_description: bookDescription,
            access_tier: accessTier,
            category_id: categoryId || null,
            chapters: nonEmptyChapters.map((c) => ({
              title: c.title,
              text: c.text,
            })),
          }),
        }
      );

      const result = await res.json();
      if (!res.ok) throw new Error(result.error);

      setProgress(100);
      setProgressMessage("Audiobook created successfully!");

      toast.success(
        `Audiobook "${bookTitle}" created with ${result.chapters.length} chapters (${Math.round(result.total_duration_seconds / 60)} min)`
      );

      onComplete();
    } catch (err: any) {
      toast.error(err.message || "Failed to generate audiobook");
    } finally {
      setIsGenerating(false);
      setProgress(0);
      setProgressMessage("");
    }
  };

  return (
    <div className="space-y-6">
      {/* Book metadata */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <BookOpen className="w-5 h-5 text-accent" />
            Audiobook Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Book Title</Label>
            <Input
              value={bookTitle}
              onChange={(e) => setBookTitle(e.target.value)}
              placeholder="e.g., Sacred Not Sinful"
            />
          </div>
          <div>
            <Label>Description</Label>
            <Textarea
              value={bookDescription}
              onChange={(e) => setBookDescription(e.target.value)}
              placeholder="Brief description of the audiobook..."
              rows={2}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Category</Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Access Tier</Label>
              <Select value={accessTier} onValueChange={setAccessTier}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="free">Free</SelectItem>
                  <SelectItem value="standard">Standard</SelectItem>
                  <SelectItem value="premium">Premium</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Chapters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileText className="w-5 h-5 text-accent" />
              Chapters ({chapters.length})
            </CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleBulkPaste}>
                <FileText className="w-3.5 h-3.5 mr-1.5" />
                Bulk Paste
              </Button>
              <Button variant="outline" size="sm" onClick={addChapter}>
                <Plus className="w-3.5 h-3.5 mr-1.5" />
                Add Chapter
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {chapters.map((chapter, index) => (
            <Collapsible
              key={chapter.id}
              open={chapter.isOpen}
              onOpenChange={() => toggleChapter(chapter.id)}
            >
              <div className="border border-border rounded-lg overflow-hidden">
                <CollapsibleTrigger asChild>
                  <div className="flex items-center gap-3 p-3 bg-muted/30 cursor-pointer hover:bg-muted/50 transition-colors">
                    <GripVertical className="w-4 h-4 text-muted-foreground" />
                    <span className="text-xs font-medium text-muted-foreground w-6">{index + 1}</span>
                    <span className="font-medium text-sm flex-1">{chapter.title}</span>
                    <Badge variant="outline" className="text-[10px]">
                      {chapter.text.length.toLocaleString()} chars
                    </Badge>
                    {chapter.isOpen ? (
                      <ChevronUp className="w-4 h-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-muted-foreground" />
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeChapter(chapter.id);
                      }}
                      disabled={chapters.length <= 1}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <div className="p-3 space-y-3 border-t border-border">
                    <div>
                      <Label className="text-xs">Chapter Title</Label>
                      <Input
                        value={chapter.title}
                        onChange={(e) => updateChapter(chapter.id, "title", e.target.value)}
                        placeholder="Chapter title"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Chapter Text</Label>
                      <Textarea
                        value={chapter.text}
                        onChange={(e) => updateChapter(chapter.id, "text", e.target.value)}
                        placeholder="Paste or type the full chapter text here..."
                        rows={10}
                        className="font-mono text-sm"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        {chapter.text.length.toLocaleString()} characters
                        {chapter.text.length > 4500 && (
                          <span className="text-accent ml-2">
                            → Will be auto-split into {Math.ceil(chapter.text.length / 4500)} segments with request stitching
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                </CollapsibleContent>
              </div>
            </Collapsible>
          ))}
        </CardContent>
      </Card>

      {/* Summary & Generate */}
      <Card className="bg-gradient-to-r from-accent/5 to-primary/5 border-accent/20">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display font-bold text-lg">Generation Summary</h3>
              <p className="text-sm text-muted-foreground">
                {nonEmptyChapters.length} chapter{nonEmptyChapters.length !== 1 ? "s" : ""} ·{" "}
                {totalChars.toLocaleString()} total characters ·{" "}
                ~{estimatedMinutes} min estimated audio
              </p>
            </div>
            <Badge variant="outline" className="text-accent border-accent/30">
              Dr. Lyman's Voice
            </Badge>
          </div>

          {isGenerating && (
            <div className="mb-4 space-y-2">
              <Progress value={progress} className="h-2" />
              <p className="text-sm text-muted-foreground animate-pulse">{progressMessage}</p>
            </div>
          )}

          <Button
            onClick={handleGenerate}
            disabled={isGenerating || nonEmptyChapters.length === 0 || !bookTitle}
            className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
            size="lg"
          >
            {isGenerating ? (
              <><RefreshCw className="w-4 h-4 mr-2 animate-spin" />Generating Audiobook...</>
            ) : (
              <><Wand2 className="w-4 h-4 mr-2" />Generate Full Audiobook ({nonEmptyChapters.length} chapters)</>
            )}
          </Button>

          {totalChars > 50000 && (
            <p className="text-xs text-amber-400 mt-2 text-center">
              ⚠ Large audiobook — generation may take several minutes and consume significant ElevenLabs credits.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AudiobookCreator;

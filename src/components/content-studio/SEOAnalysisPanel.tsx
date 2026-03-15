import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Loader2, Sparkles, Link2, BookOpen, BarChart3, AlertTriangle, CheckCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface SEOAnalysisPanelProps {
  post: any;
  allPosts: any[];
}

interface SEOResult {
  keywordDifficulty: number;
  readabilityScore: number;
  readabilityGrade: string;
  serpPosition: string;
  internalLinkSuggestions: { title: string; slug: string; relevance: number }[];
  missingElements: string[];
  strengths: string[];
  overallScore: number;
}

export function SEOAnalysisPanel({ post, allPosts }: SEOAnalysisPanelProps) {
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<SEOResult | null>(null);

  const analyze = async () => {
    setAnalyzing(true);
    try {
      const otherPosts = allPosts
        .filter(p => p.id !== post.id && p.status === "published")
        .slice(0, 20)
        .map(p => ({ title: p.title, slug: p.slug, category: p.category }));

      const prompt = `Analyze this blog post for SEO. Return JSON with these fields:
- keywordDifficulty (1-100 estimate for target keyword)
- readabilityScore (1-100, based on Flesch-Kincaid)
- readabilityGrade (e.g., "Grade 8", "College")
- serpPosition (estimate: "Top 10", "Top 20", "Top 50", "50+")
- internalLinkSuggestions (array of {title, slug, relevance (1-10)} from existing posts that should be linked)
- missingElements (array of strings: missing SEO elements)
- strengths (array of strings: what's done well)
- overallScore (1-100)

POST TITLE: ${post.title}
TARGET KEYWORD: ${post.target_keyword || "not set"}
WORD COUNT: ${post.word_count || 0}
CATEGORY: ${post.category}
SEO TITLE: ${post.seo_title || "not set"}
SEO DESCRIPTION: ${post.seo_description || "not set"}
CONTENT PREVIEW: ${post.content?.substring(0, 1500)}

EXISTING POSTS FOR INTERNAL LINKING:
${JSON.stringify(otherPosts)}

Return ONLY the JSON object.`;

      const { data, error } = await supabase.functions.invoke("lovable-ai", {
        body: { prompt, model: "google/gemini-2.5-flash" },
      });
      if (error) throw error;

      const text = data?.text || data?.content || "{}";
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        setResult(JSON.parse(jsonMatch[0]));
        toast.success("SEO analysis complete");
      }
    } catch (err) {
      toast.error("Analysis failed: " + (err as Error).message);
    } finally {
      setAnalyzing(false);
    }
  };

  const scoreColor = (score: number) =>
    score >= 80 ? "text-green-600" : score >= 60 ? "text-amber-600" : "text-destructive";

  const scoreBg = (score: number) =>
    score >= 80 ? "bg-green-500" : score >= 60 ? "bg-amber-500" : "bg-destructive";

  if (!result) {
    return (
      <Button variant="outline" size="sm" className="text-xs gap-1" onClick={analyze} disabled={analyzing}>
        {analyzing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Search className="w-3 h-3" />}
        SEO Analysis
      </Button>
    );
  }

  return (
    <Card className="border-primary/20 mt-2">
      <CardContent className="pt-4 space-y-3">
        {/* Score bar */}
        <div className="flex items-center gap-3">
          <div className={`text-2xl font-bold ${scoreColor(result.overallScore)}`}>
            {result.overallScore}
          </div>
          <div className="flex-1">
            <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
              <div className={`h-full rounded-full ${scoreBg(result.overallScore)}`} style={{ width: `${result.overallScore}%` }} />
            </div>
          </div>
          <span className="text-[10px] text-muted-foreground">/ 100</span>
        </div>

        {/* Metrics grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          <div className="text-center p-2 rounded border bg-muted/20">
            <p className={`text-lg font-bold ${scoreColor(100 - result.keywordDifficulty)}`}>{result.keywordDifficulty}</p>
            <p className="text-[9px] text-muted-foreground">Keyword Difficulty</p>
          </div>
          <div className="text-center p-2 rounded border bg-muted/20">
            <p className={`text-lg font-bold ${scoreColor(result.readabilityScore)}`}>{result.readabilityScore}</p>
            <p className="text-[9px] text-muted-foreground">Readability ({result.readabilityGrade})</p>
          </div>
          <div className="text-center p-2 rounded border bg-muted/20">
            <p className="text-lg font-bold">{result.serpPosition}</p>
            <p className="text-[9px] text-muted-foreground">Est. SERP Position</p>
          </div>
          <div className="text-center p-2 rounded border bg-muted/20">
            <p className="text-lg font-bold">{result.internalLinkSuggestions?.length || 0}</p>
            <p className="text-[9px] text-muted-foreground">Link Suggestions</p>
          </div>
        </div>

        {/* Internal link suggestions */}
        {result.internalLinkSuggestions?.length > 0 && (
          <div className="space-y-1">
            <p className="text-[10px] font-semibold text-muted-foreground flex items-center gap-1">
              <Link2 className="w-3 h-3" /> Internal Link Suggestions
            </p>
            {result.internalLinkSuggestions.slice(0, 5).map((link, i) => (
              <div key={i} className="flex items-center justify-between text-xs p-1.5 rounded bg-muted/30">
                <a href={`/blog/${link.slug}`} target="_blank" rel="noopener" className="text-primary hover:underline truncate">
                  {link.title}
                </a>
                <Badge variant="outline" className="text-[8px] shrink-0">{link.relevance}/10</Badge>
              </div>
            ))}
          </div>
        )}

        {/* Strengths & Issues */}
        <div className="grid grid-cols-2 gap-2">
          {result.strengths?.length > 0 && (
            <div className="space-y-1">
              <p className="text-[10px] font-semibold text-green-600 flex items-center gap-1">
                <CheckCircle className="w-3 h-3" /> Strengths
              </p>
              {result.strengths.map((s, i) => (
                <p key={i} className="text-[10px] text-muted-foreground">✓ {s}</p>
              ))}
            </div>
          )}
          {result.missingElements?.length > 0 && (
            <div className="space-y-1">
              <p className="text-[10px] font-semibold text-amber-600 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> Missing
              </p>
              {result.missingElements.map((m, i) => (
                <p key={i} className="text-[10px] text-muted-foreground">⚠ {m}</p>
              ))}
            </div>
          )}
        </div>

        <Button variant="ghost" size="sm" className="text-[10px] h-6" onClick={analyze} disabled={analyzing}>
          {analyzing ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <Sparkles className="w-3 h-3 mr-1" />}
          Re-analyze
        </Button>
      </CardContent>
    </Card>
  );
}

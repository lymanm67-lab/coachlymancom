import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Award, Sparkles, Loader2, CheckCircle, AlertTriangle, XCircle, Search, BookOpen, TrendingUp, Shield } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface GradeResult {
  overallGrade: string;
  overallScore: number;
  categories: {
    name: string;
    score: number;
    grade: string;
    findings: string[];
    improvements: string[];
  }[];
  publishReady: boolean;
  summary: string;
}

interface ContentGraderProps {
  post: any;
}

const GRADE_COLORS: Record<string, string> = {
  A: "text-green-600 bg-green-500/15 border-green-500/30",
  B: "text-blue-600 bg-blue-500/15 border-blue-500/30",
  C: "text-amber-600 bg-amber-500/15 border-amber-500/30",
  D: "text-orange-600 bg-orange-500/15 border-orange-500/30",
  F: "text-destructive bg-destructive/15 border-destructive/30",
};

const CATEGORY_ICONS: Record<string, typeof Search> = {
  SEO: Search,
  Readability: BookOpen,
  "Engagement Potential": TrendingUp,
  "E-E-A-T": Shield,
};

export function ContentGrader({ post }: ContentGraderProps) {
  const [grading, setGrading] = useState(false);
  const [result, setResult] = useState<GradeResult | null>(null);

  const gradeContent = async () => {
    setGrading(true);
    try {
      const prompt = `Grade this blog post on 4 categories. Return a JSON object.

TITLE: ${post.title}
TARGET KEYWORD: ${post.target_keyword || "not set"}
WORD COUNT: ${post.word_count || 0}
CATEGORY: ${post.category}
SEO TITLE: ${post.seo_title || "not set"}
SEO DESCRIPTION: ${post.seo_description || "not set"}
HAS IMAGE: ${!!post.image_url}
CONTENT: ${post.content?.substring(0, 3000)}

Grade each category 1-100 and give a letter grade (A/B/C/D/F):

1. SEO - keyword usage, meta tags, heading structure, internal links, slug optimization
2. Readability - sentence length, paragraph length, active voice, jargon level, Flesch score
3. Engagement Potential - hook strength, storytelling, CTAs, shareability, emotional triggers
4. E-E-A-T - Experience, Expertise, Authoritativeness, Trustworthiness signals

Return JSON:
{
  "overallGrade": "A/B/C/D/F",
  "overallScore": 1-100,
  "categories": [
    { "name": "SEO", "score": 1-100, "grade": "A-F", "findings": ["..."], "improvements": ["..."] }
  ],
  "publishReady": true/false,
  "summary": "1-2 sentence summary"
}

Return ONLY the JSON.`;

      const { data, error } = await supabase.functions.invoke("lovable-ai", {
        body: { prompt, model: "google/gemini-2.5-flash" },
      });
      if (error) throw error;

      const text = data?.text || data?.content || "{}";
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        setResult(JSON.parse(jsonMatch[0]));
        toast.success("Content graded!");
      }
    } catch (err) {
      toast.error("Grading failed: " + (err as Error).message);
    } finally {
      setGrading(false);
    }
  };

  if (!result) {
    return (
      <Button variant="outline" size="sm" className="text-xs gap-1" onClick={gradeContent} disabled={grading}>
        {grading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Award className="w-3 h-3" />}
        Grade Content
      </Button>
    );
  }

  const gradeClass = GRADE_COLORS[result.overallGrade?.[0]] || GRADE_COLORS.C;

  return (
    <Card className="border-primary/20 mt-2">
      <CardContent className="pt-4 space-y-3">
        {/* Overall grade */}
        <div className="flex items-center gap-3">
          <div className={`w-14 h-14 rounded-lg border-2 flex items-center justify-center ${gradeClass}`}>
            <span className="text-2xl font-black">{result.overallGrade}</span>
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold">Overall: {result.overallScore}/100</span>
              {result.publishReady ? (
                <Badge className="bg-green-600 text-[9px] h-4 gap-1">
                  <CheckCircle className="w-3 h-3" /> Publish Ready
                </Badge>
              ) : (
                <Badge variant="destructive" className="text-[9px] h-4 gap-1">
                  <AlertTriangle className="w-3 h-3" /> Needs Work
                </Badge>
              )}
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">{result.summary}</p>
          </div>
        </div>

        {/* Category scores */}
        <div className="grid grid-cols-2 gap-2">
          {result.categories?.map((cat, i) => {
            const Icon = CATEGORY_ICONS[cat.name] || Search;
            const catGrade = GRADE_COLORS[cat.grade?.[0]] || GRADE_COLORS.C;
            return (
              <div key={i} className={`p-2.5 rounded-lg border ${catGrade}`}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5">
                    <Icon className="w-3.5 h-3.5" />
                    <span className="text-xs font-semibold">{cat.name}</span>
                  </div>
                  <span className="text-sm font-bold">{cat.grade}</span>
                </div>
                <div className="w-full h-1.5 bg-background/50 rounded-full overflow-hidden mb-1.5">
                  <div
                    className="h-full rounded-full bg-current opacity-50"
                    style={{ width: `${cat.score}%` }}
                  />
                </div>
                {cat.findings?.slice(0, 2).map((f, j) => (
                  <p key={j} className="text-[9px] opacity-80">✓ {f}</p>
                ))}
                {cat.improvements?.slice(0, 2).map((imp, j) => (
                  <p key={j} className="text-[9px] opacity-70">⚠ {imp}</p>
                ))}
              </div>
            );
          })}
        </div>

        <Button variant="ghost" size="sm" className="text-[10px] h-6" onClick={gradeContent} disabled={grading}>
          {grading ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <Sparkles className="w-3 h-3 mr-1" />}
          Re-grade
        </Button>
      </CardContent>
    </Card>
  );
}

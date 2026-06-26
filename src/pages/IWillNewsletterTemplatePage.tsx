import { useState } from "react";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { IWillNewsletterTemplate, SAMPLE_NEWSLETTER, type IWillNewsletterData } from "@/components/newsletter/IWillNewsletterTemplate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, ExternalLink } from "lucide-react";

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/['"]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}

export default function IWillNewsletterTemplatePage() {
  const { checking } = useRequireAdmin();
  const [data, setData] = useState<IWillNewsletterData>(SAMPLE_NEWSLETTER);
  const [editing, setEditing] = useState(true);
  const [published, setPublished] = useState(false);
  const [saving, setSaving] = useState(false);
  if (checking) return null;

  const upd = <K extends keyof IWillNewsletterData>(k: K, v: IWillNewsletterData[K]) =>
    setData((d) => ({ ...d, [k]: v }));

  const effectiveSlug = data.slug?.trim() || slugify(`${data.featuredTitleLine1} ${data.featuredTitleLine2}`);

  const [segments, setSegments] = useState<string[]>(["all"]);
  const SEGMENT_OPTIONS = [
    { value: "all", label: "All subscribers" },
    { value: "coaching", label: "Coaching & growth" },
    { value: "leadership", label: "Leadership & business" },
    { value: "compliance", label: "Compliance & consulting" },
    { value: "sacred-greeks", label: "Sacred Greeks & faith" },
  ];
  const toggleSegment = (v: string) =>
    setSegments((s) => (s.includes(v) ? s.filter((x) => x !== v) : [...s, v]));

  const saveIssue = async () => {
    if (!effectiveSlug) {
      toast.error("Need a slug or title to save");
      return;
    }
    setSaving(true);
    const payload = {
      slug: effectiveSlug,
      issue_number: data.issueNumber,
      issue_date: data.issueDate,
      author: data.author,
      title_line1: data.featuredTitleLine1,
      title_line2: data.featuredTitleLine2,
      featured_image: data.featuredImage,
      featured_image_alt: data.featuredImageAlt ?? null,
      excerpt: data.featuredExcerpt,
      body_markdown: data.bodyMarkdown ?? "",
      theme: data.theme ?? null,
      think_md: data.thinkText ?? null,
      act_md: data.actText ?? null,
      lead_md: data.leadText ?? null,
      challenge_action: data.challengeAction ?? null,
      challenge_question: data.challengeQuestion ?? null,
      featured_resource_label: data.featuredResourceLabel ?? null,
      featured_resource_description: data.featuredResourceDescription ?? null,
      featured_resource_url: data.featuredResourceUrl ?? null,
      cta_label: data.ctaLabel ?? null,
      cta_url: data.ctaUrl ?? null,
      audience_segments: segments.length ? segments : ["all"],
      data_json: data,
      published,
      published_at: published ? new Date().toISOString() : null,
    };
    const { error } = await supabase
      .from("newsletter_issues")
      .upsert([payload] as any, { onConflict: "slug" });
    setSaving(false);
    if (error) {
      toast.error(`Save failed: ${error.message}`);
      return;
    }
    toast.success(published ? `Published at /newsletter/${effectiveSlug}` : "Draft saved");
    if (!data.slug) upd("slug", effectiveSlug);
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet><title>I WILL Newsletter Template</title></Helmet>
      <div className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold">I WILL Newsletter Template</h1>
            <p className="text-sm text-muted-foreground">Reusable weekly issue template. Edit fields, save as an article, then publish.</p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 text-sm">
              <Switch checked={published} onCheckedChange={setPublished} id="pub" />
              <Label htmlFor="pub" className="cursor-pointer">Publish</Label>
            </div>
            <Button variant="outline" onClick={() => setEditing((e) => !e)}>
              {editing ? "Hide editor" : "Show editor"}
            </Button>
            <Button onClick={saveIssue} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Save Issue
            </Button>
            {data.slug && (
              <Button variant="outline" asChild>
                <a href={`/newsletter/${data.slug}`} target="_blank" rel="noopener">
                  View <ExternalLink className="h-4 w-4 ml-1" />
                </a>
              </Button>
            )}
            <Button variant="outline" onClick={() => navigator.clipboard.writeText(JSON.stringify(data, null, 2)).then(() => toast.success("JSON copied"))}>
              Copy JSON
            </Button>
          </div>
        </div>
      </div>

      <div className={editing ? "grid lg:grid-cols-[380px_1fr] gap-0" : ""}>
        {editing && (
          <aside className="border-r bg-card/40 p-4 space-y-3 max-h-[calc(100vh-72px)] overflow-y-auto">
            <Section title="Article Page (Read More target)">
              <Field label="Slug (URL)">
                <Input
                  value={data.slug || ""}
                  placeholder={effectiveSlug}
                  onChange={(e) => upd("slug", e.target.value)}
                />
              </Field>
              <p className="text-xs text-muted-foreground">
                Read More will link to <code>/newsletter/{effectiveSlug}</code>
              </p>
              <Field label="Full article body (Markdown)">
                <Textarea
                  rows={10}
                  value={data.bodyMarkdown || ""}
                  placeholder={"## Section heading\n\nWrite the full article here. Supports **bold**, *italic*, [links](https://...), and # headings."}
                  onChange={(e) => upd("bodyMarkdown", e.target.value)}
                />
              </Field>
            </Section>

            <Section title="Header / Issue">
              <Field label="Issue number"><Input value={data.issueNumber} onChange={(e) => upd("issueNumber", e.target.value)} /></Field>
              <Field label="Issue date"><Input value={data.issueDate} onChange={(e) => upd("issueDate", e.target.value)} /></Field>
              <Field label="Author"><Input value={data.author} onChange={(e) => upd("author", e.target.value)} /></Field>
              <Field label="Header subtitle"><Textarea rows={2} value={data.headerSubtitle} onChange={(e) => upd("headerSubtitle", e.target.value)} /></Field>
            </Section>

            <Section title="Featured Article">
              <Field label="Title line 1 (navy)"><Input value={data.featuredTitleLine1} onChange={(e) => upd("featuredTitleLine1", e.target.value)} /></Field>
              <Field label="Title line 2 (gold)"><Input value={data.featuredTitleLine2} onChange={(e) => upd("featuredTitleLine2", e.target.value)} /></Field>
              <Field label="Image URL"><Input value={data.featuredImage} onChange={(e) => upd("featuredImage", e.target.value)} /></Field>
              <Field label="Image alt"><Input value={data.featuredImageAlt || ""} onChange={(e) => upd("featuredImageAlt", e.target.value)} /></Field>
              <Field label="Excerpt (newsletter teaser)"><Textarea rows={5} value={data.featuredExcerpt} onChange={(e) => upd("featuredExcerpt", e.target.value)} /></Field>
              <Field label="Fallback Read More link (used if no slug)">
                <Input value={data.readMoreHref} onChange={(e) => upd("readMoreHref", e.target.value)} />
              </Field>
            </Section>

            <Section title="Weekly I WILL Theme & Pillars">
              <Field label="This Week's Theme"><Input value={data.theme || ""} placeholder="From Hesitation to Decision" onChange={(e) => upd("theme", e.target.value)} /></Field>
              <Field label="I WILL Think (mindset shift)"><Textarea rows={4} value={data.thinkText || ""} onChange={(e) => upd("thinkText", e.target.value)} /></Field>
              <Field label="I WILL Act (practical step)"><Textarea rows={4} value={data.actText || ""} onChange={(e) => upd("actText", e.target.value)} /></Field>
              <Field label="I WILL Lead (purpose/faith)"><Textarea rows={4} value={data.leadText || ""} onChange={(e) => upd("leadText", e.target.value)} /></Field>
            </Section>

            <Section title="The I WILL Challenge">
              <Field label="One action step"><Textarea rows={2} value={data.challengeAction || ""} onChange={(e) => upd("challengeAction", e.target.value)} /></Field>
              <Field label="One reflection question"><Textarea rows={2} value={data.challengeQuestion || ""} onChange={(e) => upd("challengeQuestion", e.target.value)} /></Field>
            </Section>

            <Section title="Featured Resource & CTA">
              <Field label="Resource label"><Input value={data.featuredResourceLabel || ""} onChange={(e) => upd("featuredResourceLabel", e.target.value)} /></Field>
              <Field label="Resource description"><Textarea rows={2} value={data.featuredResourceDescription || ""} onChange={(e) => upd("featuredResourceDescription", e.target.value)} /></Field>
              <Field label="Resource URL"><Input value={data.featuredResourceUrl || ""} onChange={(e) => upd("featuredResourceUrl", e.target.value)} /></Field>
              <Field label="Primary CTA label"><Input value={data.ctaLabel || ""} placeholder="Book a Strategy Call" onChange={(e) => upd("ctaLabel", e.target.value)} /></Field>
              <Field label="Primary CTA URL"><Input value={data.ctaUrl || ""} onChange={(e) => upd("ctaUrl", e.target.value)} /></Field>
            </Section>

            <Section title="Audience Segments">
              <p className="text-xs text-muted-foreground">Tag which subscriber interests this issue targets. Leave "All" for the main weekly send.</p>
              <div className="flex flex-wrap gap-2">
                {SEGMENT_OPTIONS.map((o) => (
                  <button
                    key={o.value}
                    type="button"
                    onClick={() => toggleSegment(o.value)}
                    className={`px-3 py-1 rounded-full text-xs border transition ${segments.includes(o.value) ? "bg-primary text-primary-foreground border-primary" : "bg-background border-input"}`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </Section>

            <Section title="Insight & Focus">
              <Field label="Weekly insight quote"><Textarea rows={3} value={data.insightQuote} onChange={(e) => upd("insightQuote", e.target.value)} /></Field>
              <Field label="Attribution"><Input value={data.insightAttribution} onChange={(e) => upd("insightAttribution", e.target.value)} /></Field>
              <Field label="Focus for the week"><Textarea rows={3} value={data.focusText} onChange={(e) => upd("focusText", e.target.value)} /></Field>
            </Section>

            <Section title="Sidebar">
              <Field label="Coaching Clarity Tip"><Textarea rows={4} value={data.clarityTip} onChange={(e) => upd("clarityTip", e.target.value)} /></Field>
              <Field label="Take Action body"><Textarea rows={2} value={data.actionBody} onChange={(e) => upd("actionBody", e.target.value)} /></Field>
              <Field label="Take Action highlight"><Textarea rows={2} value={data.actionHighlight} onChange={(e) => upd("actionHighlight", e.target.value)} /></Field>
            </Section>

            <Section title="Footer">
              <Field label="Footer quote"><Textarea rows={2} value={data.footerQuote} onChange={(e) => upd("footerQuote", e.target.value)} /></Field>
              <Field label="Accent word (teal)"><Input value={data.footerQuoteAccentWord || ""} onChange={(e) => upd("footerQuoteAccentWord", e.target.value)} /></Field>
              {data.socials.map((s, i) => (
                <Field key={i} label={s.kind}>
                  <Input
                    value={s.href}
                    onChange={(e) => {
                      const next = [...data.socials];
                      next[i] = { ...s, href: e.target.value };
                      upd("socials", next);
                    }}
                  />
                </Field>
              ))}
            </Section>
          </aside>
        )}

        <div>
          <IWillNewsletterTemplate data={data} />
        </div>
      </div>
    </div>
  );
}

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <Card className="p-3 space-y-2">
    <div className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{title}</div>
    {children}
  </Card>
);

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="space-y-1">
    <Label className="text-xs">{label}</Label>
    {children}
  </div>
);

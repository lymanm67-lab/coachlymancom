import { useState } from "react";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { IWillNewsletterTemplate, SAMPLE_NEWSLETTER, type IWillNewsletterData } from "@/components/newsletter/IWillNewsletterTemplate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Helmet } from "react-helmet-async";

export default function IWillNewsletterTemplatePage() {
  const { checking } = useRequireAdmin();
  const [data, setData] = useState<IWillNewsletterData>(SAMPLE_NEWSLETTER);
  const [editing, setEditing] = useState(true);
  if (checking) return null;

  const upd = <K extends keyof IWillNewsletterData>(k: K, v: IWillNewsletterData[K]) =>
    setData((d) => ({ ...d, [k]: v }));

  return (
    <div className="min-h-screen bg-background">
      <Helmet><title>I WILL Newsletter Template</title></Helmet>
      <div className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">I WILL Newsletter Template</h1>
            <p className="text-sm text-muted-foreground">Reusable weekly issue template. Edit fields, then export.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setEditing((e) => !e)}>
              {editing ? "Hide editor" : "Show editor"}
            </Button>
            <Button onClick={() => navigator.clipboard.writeText(JSON.stringify(data, null, 2)).then(() => alert("Issue JSON copied"))}>
              Copy JSON
            </Button>
          </div>
        </div>
      </div>

      <div className={editing ? "grid lg:grid-cols-[360px_1fr] gap-0" : ""}>
        {editing && (
          <aside className="border-r bg-card/40 p-4 space-y-3 max-h-[calc(100vh-72px)] overflow-y-auto">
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
              <Field label="Excerpt"><Textarea rows={5} value={data.featuredExcerpt} onChange={(e) => upd("featuredExcerpt", e.target.value)} /></Field>
              <Field label="Read More link"><Input value={data.readMoreHref} onChange={(e) => upd("readMoreHref", e.target.value)} /></Field>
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

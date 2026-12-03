import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Eye, Code, Copy, Wand2, Type, Image, Link, Columns, CheckCircle } from "lucide-react";
import { toast } from "sonner";

/* ── Coach Lyman branded HTML wrapper ── */
const BRAND = {
  headerBg: "hsl(225,30%,14%)",
  accent: "hsl(30,80%,55%)",
  accentDark: "hsl(30,80%,45%)",
  bodyBg: "#faf9f7",
  cardBg: "#f0ede8",
  footerBg: "#f5f3f0",
  textPrimary: "hsl(30,15%,15%)",
  textBody: "hsl(30,10%,35%)",
  textMuted: "hsl(30,10%,55%)",
  borderColor: "#e8e5e0",
  white: "#ffffff",
  font: "Georgia,'Times New Roman',serif",
};

type BlockType = "heading" | "text" | "button" | "image" | "divider" | "feature-list" | "testimonial" | "two-column";

interface Block {
  id: string;
  type: BlockType;
  content: string;
  subContent?: string;
  url?: string;
  imageUrl?: string;
  items?: string[];
  buttonStyle?: "primary" | "secondary";
}

const BLOCK_TEMPLATES: Record<string, () => Block> = {
  heading: () => ({ id: crypto.randomUUID(), type: "heading", content: "Your Headline Here" }),
  text: () => ({ id: crypto.randomUUID(), type: "text", content: "Write your email copy here. Use {{name}} for personalization and {{agency}} for their agency name." }),
  button: () => ({ id: crypto.randomUUID(), type: "button", content: "Take Action Now →", url: "https://koalendar.com/e/meet-with-lyman-montgomery", buttonStyle: "primary" }),
  image: () => ({ id: crypto.randomUUID(), type: "image", content: "Image description", imageUrl: "https://coachlyman.com/og-image.jpg" }),
  divider: () => ({ id: crypto.randomUUID(), type: "divider", content: "" }),
  "feature-list": () => ({ id: crypto.randomUUID(), type: "feature-list", content: "What You'll Get:", items: ["Compliance framework implementation", "1-on-1 coaching sessions", "Staff training templates", "Pre-review mock audit"] }),
  testimonial: () => ({ id: crypto.randomUUID(), type: "testimonial", content: "We went from 3-4 citations to zero citations in 6 months.", subContent: "— M. & T. W., Columbus, OH" }),
  "two-column": () => ({ id: crypto.randomUUID(), type: "two-column", content: "Left column content", subContent: "Right column content" }),
};

const STARTER_TEMPLATES: Record<string, { name: string; subject: string; blocks: Block[] }> = {
  blank: {
    name: "Blank",
    subject: "",
    blocks: [
      BLOCK_TEMPLATES.heading(),
      BLOCK_TEMPLATES.text(),
      BLOCK_TEMPLATES.button(),
    ],
  },
  webinar_invite: {
    name: "Webinar Invitation",
    subject: "You're Invited: Free DODD Compliance Training That's Helping Agencies Hit $1M+",
    blocks: [
      { id: crypto.randomUUID(), type: "heading", content: "You're Invited to a Free Live Training" },
      { id: crypto.randomUUID(), type: "text", content: "Hey {{name}}, I'm Dr. Marcus Lyman, and I'm inviting you to a free 90-minute live training designed specifically for DODD agency owners who are tired of living in fear of state reviews." },
      { id: crypto.randomUUID(), type: "feature-list", content: "In This Training You'll Discover:", items: ["The 5-Point Compliance Framework that eliminates costly citations", "How to build systems that keep you review-ready 365 days a year", "The revenue model that took agencies from $380K to $1.2M in 18 months", "Why 73% of agencies fail reviews — and how to be in the top 27%"] },
      { id: crypto.randomUUID(), type: "text", content: "📅 March 31, 2026 at 11:00 AM ET · ⏱ 90 Minutes · 💰 FREE" },
      { id: crypto.randomUUID(), type: "button", content: "Reserve My Seat Now →", url: "https://coachlymancom.lovable.app/webinar", buttonStyle: "primary" },
      { id: crypto.randomUUID(), type: "testimonial", content: "We went from 3-4 citations every review to zero citations in 6 months. Revenue went from $380K to $1.2M.", subContent: "— M. & T. W., Columbus, OH" },
      { id: crypto.randomUUID(), type: "button", content: "Save My Spot →", url: "https://coachlymancom.lovable.app/webinar", buttonStyle: "secondary" },
    ],
  },
  case_study: {
    name: "Case Study",
    subject: "Case Study: From 4 Citations to Zero — How One Agency Did It",
    blocks: [
      { id: crypto.randomUUID(), type: "heading", content: "From 4 Citations to Zero" },
      { id: crypto.randomUUID(), type: "text", content: "{{name}}, I want to share a real transformation story with you." },
      { id: crypto.randomUUID(), type: "text", content: "A Columbus-based agency was receiving 3-4 citations every single review. Staff turnover was high, documentation was inconsistent, and they lived in constant fear of losing their certification." },
      { id: crypto.randomUUID(), type: "text", content: "After implementing the FocusOS Compliance Framework, they passed their next state review with zero citations — for the first time in 11 years. Revenue grew from $380K to $1.2M in 18 months." },
      { id: crypto.randomUUID(), type: "button", content: "Book a Free Strategy Call →", url: "https://koalendar.com/e/meet-with-lyman-montgomery", buttonStyle: "primary" },
    ],
  },
  offer: {
    name: "Limited Offer",
    subject: "[Limited] 3 Spots Left for the FocusOS Compliance Accelerator",
    blocks: [
      { id: crypto.randomUUID(), type: "heading", content: "Only 3 Spots Remaining" },
      { id: crypto.randomUUID(), type: "text", content: "{{name}}, I'm opening enrollment for the FocusOS Compliance Accelerator — my 90-day intensive program for DODD agency owners who are serious about eliminating citations and scaling past $1M." },
      { id: crypto.randomUUID(), type: "feature-list", content: "What You Get:", items: ["Complete FocusOS Compliance Framework Implementation", "6 Private 1-on-1 Coaching Sessions with Dr. Lyman", "Staff Training Templates & SOPs", "Pre-Review Mock Audit", "90-Day Revenue Growth Roadmap"] },
      { id: crypto.randomUUID(), type: "text", content: "💰 Webinar Attendee Price: $2,500 (Regular $4,000) — Save $1,500. Expires in 72 hours." },
      { id: crypto.randomUUID(), type: "button", content: "Claim My Spot Before It's Gone →", url: "https://koalendar.com/e/meet-with-lyman-montgomery", buttonStyle: "primary" },
    ],
  },
};

function blockToHtml(block: Block): string {
  switch (block.type) {
    case "heading":
      return `<h2 style="margin:0 0 16px;color:${BRAND.textPrimary};font-size:22px;font-family:${BRAND.font};">${block.content}</h2>`;
    case "text":
      return `<p style="margin:0 0 20px;color:${BRAND.textBody};font-size:16px;line-height:1.7;">${block.content}</p>`;
    case "button": {
      const isPrimary = block.buttonStyle !== "secondary";
      const bg = isPrimary ? BRAND.accent : BRAND.headerBg;
      return `<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:16px 0;"><a href="${block.url || "#"}" style="display:inline-block;background:${bg};color:${BRAND.white};padding:16px 40px;border-radius:8px;font-size:16px;font-weight:bold;text-decoration:none;font-family:${BRAND.font};">${block.content}</a></td></tr></table>`;
    }
    case "image":
      return `<table width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;"><tr><td align="center"><img src="${block.imageUrl}" alt="${block.content}" style="max-width:100%;border-radius:8px;" /></td></tr></table>`;
    case "divider":
      return `<table width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0;"><tr><td style="border-top:1px solid ${BRAND.borderColor};"></td></tr></table>`;
    case "feature-list":
      return `<table width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;background:${BRAND.headerBg};border-radius:8px;"><tr><td style="padding:24px;"><p style="margin:0 0 12px;color:${BRAND.accent};font-size:14px;font-weight:bold;text-transform:uppercase;letter-spacing:1px;">${block.content}</p><table width="100%" cellpadding="0" cellspacing="0">${(block.items || []).map(item => `<tr><td style="padding:4px 0;color:${BRAND.white};font-size:15px;">✅ ${item}</td></tr>`).join("")}</table></td></tr></table>`;
    case "testimonial":
      return `<table width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;background:${BRAND.cardBg};border-radius:8px;border-left:4px solid ${BRAND.accent};"><tr><td style="padding:20px 24px;"><p style="margin:0 0 8px;color:${BRAND.textBody};font-size:15px;line-height:1.5;font-style:italic;">"${block.content}"</p><p style="margin:0;color:${BRAND.textMuted};font-size:13px;font-weight:bold;">${block.subContent || ""}</p></td></tr></table>`;
    case "two-column":
      return `<table width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;"><tr><td width="48%" valign="top" style="padding-right:12px;"><p style="margin:0;color:${BRAND.textBody};font-size:15px;line-height:1.6;">${block.content}</p></td><td width="4%"></td><td width="48%" valign="top" style="padding-left:12px;"><p style="margin:0;color:${BRAND.textBody};font-size:15px;line-height:1.6;">${block.subContent || ""}</p></td></tr></table>`;
    default:
      return "";
  }
}

function buildFullHtml(subject: string, blocks: Block[], headerLabel: string): string {
  const bodyContent = blocks.map(blockToHtml).join("\n");
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /></head>
<body style="margin:0;padding:0;background:${BRAND.white};font-family:${BRAND.font};">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.white};">
    <tr><td align="center" style="padding:40px 20px;">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
        <tr><td style="background:${BRAND.headerBg};padding:32px 40px;border-radius:12px 12px 0 0;text-align:center;">
          <p style="margin:0 0 4px;color:${BRAND.accent};font-size:12px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;">${headerLabel}</p>
          <h1 style="margin:0;color:${BRAND.white};font-size:26px;line-height:1.3;font-family:${BRAND.font};">${subject}</h1>
        </td></tr>
        <tr><td style="background:${BRAND.bodyBg};padding:40px;border:1px solid ${BRAND.borderColor};border-top:none;">
          ${bodyContent}
        </td></tr>
        <tr><td style="padding:24px 40px;text-align:center;border:1px solid ${BRAND.borderColor};border-top:none;border-radius:0 0 12px 12px;background:${BRAND.footerBg};">
          <p style="margin:0;color:${BRAND.textMuted};font-size:13px;">© ${new Date().getFullYear()} Coach Lyman Leadership Network · <a href="https://coachlyman.com" style="color:${BRAND.accentDark};text-decoration:none;">coachlyman.com</a></p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

const BLOCK_ICONS: Record<BlockType, React.ReactNode> = {
  heading: <Type className="h-4 w-4" />,
  text: <Type className="h-4 w-4" />,
  button: <Link className="h-4 w-4" />,
  image: <Image className="h-4 w-4" />,
  divider: <span className="h-4 w-4 block border-t-2 border-current mt-2" />,
  "feature-list": <CheckCircle className="h-4 w-4" />,
  testimonial: <span className="h-4 w-4 font-bold text-xs">"</span>,
  "two-column": <Columns className="h-4 w-4" />,
};

interface Props {
  onSaveAsTemplate?: (name: string, subject: string, html: string) => void;
  onCreateCampaign?: (name: string, subject: string, html: string) => void;
}

export default function EmailTemplateBuilder({ onSaveAsTemplate, onCreateCampaign }: Props) {
  const [blocks, setBlocks] = useState<Block[]>(STARTER_TEMPLATES.blank.blocks);
  const [subject, setSubject] = useState("");
  const [headerLabel, setHeaderLabel] = useState("COACH LYMAN");
  const [selectedBlock, setSelectedBlock] = useState<string | null>(null);
  const [previewName, setPreviewName] = useState("Marcus");
  const [previewAgency, setPreviewAgency] = useState("Lyman Care Services");
  const [viewMode, setViewMode] = useState<"visual" | "code">("visual");

  const personalize = (text: string) =>
    text
      .replace(/\{\{name\}\}/g, previewName || "there")
      .replace(/\{\{agency\}\}/g, previewAgency || "your agency");

  const fullHtml = useMemo(
    () => buildFullHtml(subject || "Your Subject Line", blocks, headerLabel),
    [blocks, subject, headerLabel]
  );

  const previewHtml = useMemo(
    () => personalize(fullHtml),
    [fullHtml, previewName, previewAgency]
  );

  const updateBlock = (id: string, updates: Partial<Block>) => {
    setBlocks(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b));
  };

  const removeBlock = (id: string) => {
    setBlocks(prev => prev.filter(b => b.id !== id));
    if (selectedBlock === id) setSelectedBlock(null);
  };

  const moveBlock = (id: string, direction: -1 | 1) => {
    setBlocks(prev => {
      const idx = prev.findIndex(b => b.id === id);
      if (idx < 0) return prev;
      const newIdx = idx + direction;
      if (newIdx < 0 || newIdx >= prev.length) return prev;
      const arr = [...prev];
      [arr[idx], arr[newIdx]] = [arr[newIdx], arr[idx]];
      return arr;
    });
  };

  const addBlock = (type: BlockType) => {
    const newBlock = BLOCK_TEMPLATES[type]();
    setBlocks(prev => [...prev, newBlock]);
    setSelectedBlock(newBlock.id);
  };

  const loadTemplate = (key: string) => {
    const tmpl = STARTER_TEMPLATES[key];
    if (!tmpl) return;
    setBlocks(tmpl.blocks.map(b => ({ ...b, id: crypto.randomUUID() })));
    setSubject(tmpl.subject);
    setHeaderLabel(key === "offer" ? "LIMITED AVAILABILITY" : key === "case_study" ? "CASE STUDY" : key === "webinar_invite" ? "FREE LIVE TRAINING" : "COACH LYMAN");
  };

  const copyHtml = () => {
    navigator.clipboard.writeText(fullHtml);
    toast.success("HTML copied to clipboard");
  };

  const selected = blocks.find(b => b.id === selectedBlock);

  return (
    <div className="space-y-4">
      {/* Starter templates */}
      <div className="flex flex-wrap gap-2">
        <span className="text-sm text-muted-foreground self-center mr-1">Start from:</span>
        {Object.entries(STARTER_TEMPLATES).map(([key, tmpl]) => (
          <Button key={key} variant="outline" size="sm" onClick={() => loadTemplate(key)}>
            <Wand2 className="h-3 w-3 mr-1" /> {tmpl.name}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* LEFT: Editor */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Email Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label>Subject Line</Label>
                <Input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Your compelling subject line..." className="mt-1" />
              </div>
              <div>
                <Label>Header Label</Label>
                <Input value={headerLabel} onChange={e => setHeaderLabel(e.target.value)} placeholder="COACH LYMAN" className="mt-1" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs text-muted-foreground">Preview Name</Label>
                  <Input value={previewName} onChange={e => setPreviewName(e.target.value)} className="mt-1 h-8 text-xs" />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Preview Agency</Label>
                  <Input value={previewAgency} onChange={e => setPreviewAgency(e.target.value)} className="mt-1 h-8 text-xs" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Block list */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Content Blocks</CardTitle>
              <CardDescription>Click a block to edit · Drag to reorder</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {blocks.map((block, idx) => (
                <div
                  key={block.id}
                  onClick={() => setSelectedBlock(block.id)}
                  className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-colors ${selectedBlock === block.id ? "border-accent bg-accent/10" : "border-border hover:border-accent/50"}`}
                >
                  <span className="text-muted-foreground">{BLOCK_ICONS[block.type]}</span>
                  <span className="text-sm font-medium capitalize flex-1">{block.type.replace("-", " ")}</span>
                  <span className="text-xs text-muted-foreground truncate max-w-[120px]">{block.content?.slice(0, 30)}</span>
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" className="h-6 w-6" onClick={(e) => { e.stopPropagation(); moveBlock(block.id, -1); }} disabled={idx === 0}>↑</Button>
                    <Button size="icon" variant="ghost" className="h-6 w-6" onClick={(e) => { e.stopPropagation(); moveBlock(block.id, 1); }} disabled={idx === blocks.length - 1}>↓</Button>
                    <Button size="icon" variant="ghost" className="h-6 w-6 text-destructive" onClick={(e) => { e.stopPropagation(); removeBlock(block.id); }}>×</Button>
                  </div>
                </div>
              ))}

              {/* Add block buttons */}
              <div className="pt-3 border-t">
                <p className="text-xs text-muted-foreground mb-2">Add block:</p>
                <div className="flex flex-wrap gap-1">
                  {(Object.keys(BLOCK_TEMPLATES) as BlockType[]).map(type => (
                    <Button key={type} variant="outline" size="sm" className="text-xs h-7" onClick={() => addBlock(type)}>
                      {BLOCK_ICONS[type]} <span className="ml-1 capitalize">{type.replace("-", " ")}</span>
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Block editor */}
          {selected && (
            <Card className="border-accent/30">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg capitalize">Edit {selected.type.replace("-", " ")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {selected.type !== "divider" && (
                  <div>
                    <Label>{selected.type === "button" ? "Button Text" : selected.type === "feature-list" ? "Section Title" : "Content"}</Label>
                    <Textarea value={selected.content} onChange={e => updateBlock(selected.id, { content: e.target.value })} rows={selected.type === "text" ? 4 : 2} className="mt-1" />
                  </div>
                )}
                {(selected.type === "testimonial" || selected.type === "two-column") && (
                  <div>
                    <Label>{selected.type === "testimonial" ? "Attribution" : "Right Column"}</Label>
                    <Input value={selected.subContent || ""} onChange={e => updateBlock(selected.id, { subContent: e.target.value })} className="mt-1" />
                  </div>
                )}
                {(selected.type === "button") && (
                  <>
                    <div>
                      <Label>URL</Label>
                      <Input value={selected.url || ""} onChange={e => updateBlock(selected.id, { url: e.target.value })} className="mt-1" />
                    </div>
                    <div>
                      <Label>Style</Label>
                      <Select value={selected.buttonStyle || "primary"} onValueChange={v => updateBlock(selected.id, { buttonStyle: v as "primary" | "secondary" })}>
                        <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="primary">Primary (Amber)</SelectItem>
                          <SelectItem value="secondary">Secondary (Navy)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}
                {selected.type === "image" && (
                  <div>
                    <Label>Image URL</Label>
                    <Input value={selected.imageUrl || ""} onChange={e => updateBlock(selected.id, { imageUrl: e.target.value })} className="mt-1" />
                  </div>
                )}
                {selected.type === "feature-list" && (
                  <div>
                    <Label>Items (one per line)</Label>
                    <Textarea
                      value={(selected.items || []).join("\n")}
                      onChange={e => updateBlock(selected.id, { items: e.target.value.split("\n").filter(Boolean) })}
                      rows={5}
                      className="mt-1"
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <div className="flex gap-2">
            <Button variant="outline" onClick={copyHtml}><Copy className="h-4 w-4 mr-1" /> Copy HTML</Button>
            {onCreateCampaign && (
              <Button onClick={() => {
                if (!subject) { toast.error("Add a subject line first"); return; }
                onCreateCampaign("Template: " + subject.slice(0, 40), subject, fullHtml);
                toast.success("Campaign created from template");
              }}>
                Create Campaign
              </Button>
            )}
          </div>
        </div>

        {/* RIGHT: Preview */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">From: Dr. Marcus Lyman &lt;info@coachlyman.com&gt;</Badge>
            </div>
            <Tabs value={viewMode} onValueChange={v => setViewMode(v as "visual" | "code")}>
              <TabsList className="h-8">
                <TabsTrigger value="visual" className="text-xs h-6 px-2"><Eye className="h-3 w-3 mr-1" />Preview</TabsTrigger>
                <TabsTrigger value="code" className="text-xs h-6 px-2"><Code className="h-3 w-3 mr-1" />HTML</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {viewMode === "visual" ? (
            <div className="border rounded-lg overflow-hidden bg-white shadow-sm">
              <div className="bg-muted/50 px-4 py-2 border-b flex items-center gap-2">
                <div className="flex gap-1">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                </div>
                <span className="text-xs text-muted-foreground ml-2 truncate">Subject: {subject || "(no subject)"}</span>
              </div>
              <iframe
                srcDoc={previewHtml}
                className="w-full border-0"
                style={{ height: "680px" }}
                title="Email Preview"
                sandbox="allow-same-origin"
              />
            </div>
          ) : (
            <Textarea
              value={fullHtml}
              readOnly
              rows={35}
              className="font-mono text-xs bg-muted/30"
            />
          )}
        </div>
      </div>
    </div>
  );
}

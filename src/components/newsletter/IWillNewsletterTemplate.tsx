import React from "react";
import { ArrowRight, Quote, Target, Lightbulb, CheckCircle2, Calendar, Linkedin, Facebook, Youtube, List, Gift, Smartphone, Mic } from "lucide-react";
import newsletterHeaderImg from "@/assets/newsletter-header.png.asset.json";
import newsletterCompassImg from "@/assets/newsletter-compass.jpg.asset.json";

/**
 * I WILL Newsletter Template
 * Reusable, premium coaching newsletter layout.
 * All copy/imagery is editable via the `data` prop.
 */

export type FrameworkItem = { letter: string; title: string; body: string; color: "teal" | "gold" };
export type SocialLink = { kind: "linkedin" | "facebook" | "youtube"; href: string };

export interface IWillNewsletterData {
  slug?: string;
  issueNumber: string;
  issueDate: string;
  author: string;
  headerSubtitle: string;
  /** Weekly unifying theme (e.g. "Move from Hesitation to Decision") */
  theme?: string;
  featuredLabel?: string;
  featuredTitleLine1: string;
  featuredTitleLine2: string;
  featuredImage: string;
  featuredImageAlt?: string;
  featuredExcerpt: string;
  bodyMarkdown?: string;
  readMoreHref: string;
  insightQuote: string;
  insightAttribution: string;
  focusText: string;
  focusCantWord?: string;
  focusWillWord?: string;
  clarityTip: string;
  framework: FrameworkItem[];
  actionBody: string;
  actionHighlight: string;
  /** I WILL Think — mindset shift / leadership insight (plain text or short markdown) */
  thinkText?: string;
  /** I WILL Act — practical action step or strategy */
  actText?: string;
  /** I WILL Lead — faith / culture / purpose reflection */
  leadText?: string;
  /** Weekly challenge */
  challengeAction?: string;
  challengeQuestion?: string;
  /** Featured resource */
  featuredResourceLabel?: string;
  featuredResourceDescription?: string;
  featuredResourceUrl?: string;
  /** Primary CTA */
  ctaLabel?: string;
  ctaUrl?: string;
  footerQuote: string;
  footerQuoteAccentWord?: string;
  socials: SocialLink[];
  resources?: ResourceLink[];
}

// ---------- Brand tokens ----------
const C = {
  navy: "#0B1F3A",
  navyDark: "#030712",
  gold: "#D4A93A",
  teal: "#0F766E",
  bg: "#F8FAFC",
  white: "#FFFFFF",
  body: "#1F2937",
  muted: "#374151",
  border: "#E5E7EB",
};

const serif = `'Playfair Display', Georgia, serif`;
const sans = `'Inter', Arial, sans-serif`;

// ---------- Sub-components ----------
export const NewsletterHeader: React.FC<{ subtitle?: string }> = () => (
  <div style={{ background: C.navyDark, lineHeight: 0 }}>
    <img
      src={newsletterHeaderImg.url}
      alt="I WILL Newsletter. From I CAN'T to I WILL. Clarity. Confidence. Action. Dr. Lyman A. Montgomery"
      style={{ width: "100%", height: "auto", display: "block" }}
    />
  </div>
);

export const IssueBar: React.FC<{ issueNumber: string; date: string; author: string }> = ({ issueNumber, date, author }) => (
  <div
    style={{
      background: C.teal,
      color: C.white,
      padding: "10px 28px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      fontFamily: sans,
      fontSize: 13,
      fontWeight: 700,
      letterSpacing: 1,
      flexWrap: "wrap",
      gap: 8,
    }}
  >
    <span>ISSUE #{issueNumber} | {date}</span>
    <span>{author}</span>
  </div>
);

export type TOCItem = { label: string; href: string };

export const TableOfContents: React.FC<{ items: TOCItem[] }> = ({ items }) => (
  <div
    style={{
      background: C.bg,
      border: `1px solid ${C.border}`,
      borderLeft: `4px solid ${C.gold}`,
      borderRadius: 10,
      padding: "16px 20px",
      margin: "0 0 28px",
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10, color: C.navy, fontFamily: sans, fontWeight: 700, fontSize: 12.5, letterSpacing: 1.5 }}>
      <List size={16} color={C.teal} />
      IN THIS ISSUE
    </div>
    <ol style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", gridTemplateColumns: "1fr", gap: 6 }}>
      {items.map((it, i) => (
        <li key={i} style={{ display: "flex", alignItems: "baseline", gap: 10, fontFamily: sans, fontSize: 14, color: C.muted }}>
          <span style={{ color: C.teal, fontWeight: 800, minWidth: 22 }}>{String(i + 1).padStart(2, "0")}</span>
          <a href={it.href} style={{ color: C.navy, textDecoration: "none", fontWeight: 600 }}>{it.label}</a>
        </li>
      ))}
    </ol>
  </div>
);

export const FeaturedArticle: React.FC<{
  label: string; line1: string; line2: string; image: string; alt?: string; excerpt: string; href: string;
}> = ({ label, line1, line2, image, alt, excerpt, href }) => (
  <div>
    <div style={{ fontFamily: sans, color: C.teal, fontWeight: 700, fontSize: 13, letterSpacing: 1.5, textTransform: "uppercase" }}>
      {label}
    </div>
    <h2 style={{ fontFamily: serif, fontSize: 38, lineHeight: 1.1, margin: "10px 0 22px", fontWeight: 700 }} className="iwill-feature-title">
      <span style={{ color: C.navy, display: "block" }}>{line1}</span>
      <span style={{ color: C.gold, display: "block" }}>{line2}</span>
    </h2>
    <div className="iwill-feature-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22, alignItems: "start" }}>
      <img
        src={image}
        alt={alt || "Featured"}
        style={{ width: "100%", borderRadius: 10, border: `1px solid ${C.border}`, display: "block", aspectRatio: "4/3", objectFit: "cover" }}
      />
      <div>
        <p style={{ fontFamily: sans, color: C.muted, fontSize: 15, lineHeight: 1.65, margin: 0, whiteSpace: "pre-line" }}>
          {excerpt}
        </p>
        <a
          href={href}
          style={{
            marginTop: 18,
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            background: C.navy,
            color: C.white,
            borderRadius: 8,
            padding: "12px 20px",
            fontFamily: sans,
            fontWeight: 700,
            fontSize: 13,
            letterSpacing: 1,
            textDecoration: "none",
          }}
        >
          READ MORE <ArrowRight size={16} />
        </a>
      </div>
    </div>
  </div>
);

export const WeeklyInsight: React.FC<{ quote: string; attribution: string }> = ({ quote, attribution }) => (
  <div>
    <div style={{ fontFamily: sans, color: C.teal, fontWeight: 700, fontSize: 12.5, letterSpacing: 1.5 }}>
      THIS WEEK'S INSIGHT
    </div>
    <Quote size={28} color={C.teal} style={{ marginTop: 10 }} />
    <p style={{ fontFamily: serif, fontSize: 19, lineHeight: 1.5, color: C.navy, margin: "8px 0 10px", fontStyle: "italic" }}>
      "{quote}"
    </p>
    <div style={{ fontFamily: sans, color: C.teal, fontWeight: 600, fontSize: 13 }}>{attribution}</div>
  </div>
);

export const FocusForWeek: React.FC<{ text: string; cantWord?: string; willWord?: string }> = ({ text, cantWord = "I CAN'T", willWord = "I WILL" }) => {
  // Highlight the can't/will words inside `text`
  const parts = text.split(new RegExp(`(${cantWord}|${willWord})`, "g"));
  return (
    <div>
      <div style={{ fontFamily: sans, color: C.teal, fontWeight: 700, fontSize: 12.5, letterSpacing: 1.5 }}>
        FOCUS FOR THE WEEK
      </div>
      <Target size={28} color={C.navy} style={{ marginTop: 10 }} />
      <p style={{ fontFamily: serif, fontSize: 18, lineHeight: 1.5, color: C.navy, margin: "8px 0 0" }}>
        {parts.map((p, i) =>
          p === cantWord ? <strong key={i} style={{ color: C.teal }}>{p}</strong> :
          p === willWord ? <strong key={i} style={{ color: C.gold }}>{p}</strong> :
          <React.Fragment key={i}>{p}</React.Fragment>
        )}
      </p>
    </div>
  );
};

export const CoachingClarityTip: React.FC<{ body: string }> = ({ body }) => (
  <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden", background: C.white }}>
    <div style={{ background: C.navy, color: C.white, padding: "12px 16px", display: "flex", alignItems: "center", gap: 8, fontFamily: sans, fontWeight: 700, fontSize: 12.5, letterSpacing: 1.2 }}>
      <Lightbulb size={16} color={C.gold} />
      COACHING CLARITY TIP
    </div>
    <div style={{ padding: "18px 20px", fontFamily: sans, fontSize: 14, lineHeight: 1.6, color: C.muted }}>
      {body}
    </div>
  </div>
);

export const IWillFrameworkCard: React.FC<{ items: FrameworkItem[] }> = ({ items }) => (
  <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden", background: C.white }}>
    <div style={{ background: C.navy, color: C.white, padding: "12px 16px", display: "flex", alignItems: "center", gap: 8, fontFamily: sans, fontWeight: 700, fontSize: 12.5, letterSpacing: 1.2 }}>
      <CheckCircle2 size={16} color={C.gold} />
      I WILL FRAMEWORK
    </div>
    <div>
      {items.map((it, i) => (
        <div
          key={i}
          style={{
            display: "flex",
            gap: 12,
            alignItems: "flex-start",
            padding: "12px 16px",
            background: i % 2 === 0 ? C.bg : C.white,
            borderBottom: i < items.length - 1 ? `1px solid ${C.border}` : "none",
          }}
        >
          <span
            style={{
              flex: "0 0 28px",
              height: 28,
              borderRadius: "50%",
              background: it.color === "gold" ? C.gold : C.teal,
              color: C.white,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: sans,
              fontWeight: 800,
              fontSize: 13,
            }}
          >
            {it.letter}
          </span>
          <div style={{ fontFamily: sans, fontSize: 13.5, color: C.muted, lineHeight: 1.5 }}>
            <strong style={{ color: C.navy }}>{it.title}:</strong> {it.body}
          </div>
        </div>
      ))}
    </div>
  </div>
);

// ---------- Themed weekly sections (I WILL Think / Act / Lead) ----------
export const ThemeBanner: React.FC<{ theme: string }> = ({ theme }) => (
  <div style={{ background: `linear-gradient(135deg, ${C.navy} 0%, ${C.teal} 100%)`, color: C.white, borderRadius: 10, padding: "20px 24px", margin: "0 0 28px" }}>
    <div style={{ fontFamily: sans, color: C.gold, fontWeight: 700, fontSize: 12, letterSpacing: 1.8 }}>THIS WEEK'S I WILL THEME</div>
    <div style={{ fontFamily: serif, fontSize: 24, lineHeight: 1.25, marginTop: 8 }}>{theme}</div>
  </div>
);

const PillarSection: React.FC<{ label: string; accent: string; body: string }> = ({ label, accent, body }) => (
  <div style={{ borderLeft: `4px solid ${accent}`, paddingLeft: 18, margin: "0 0 22px" }}>
    <div style={{ fontFamily: sans, color: accent, fontWeight: 800, fontSize: 12.5, letterSpacing: 1.5 }}>{label}</div>
    <p style={{ fontFamily: sans, color: C.body, fontSize: 15, lineHeight: 1.7, margin: "8px 0 0", whiteSpace: "pre-line" }}>{body}</p>
  </div>
);

export const ThemedPillars: React.FC<{ think?: string; act?: string; lead?: string }> = ({ think, act, lead }) => {
  if (!think && !act && !lead) return null;
  return (
    <div style={{ margin: "8px 0 12px" }}>
      {think && <PillarSection label="I WILL THINK" accent={C.teal} body={think} />}
      {act && <PillarSection label="I WILL ACT" accent={C.gold} body={act} />}
      {lead && <PillarSection label="I WILL LEAD" accent={C.navy} body={lead} />}
    </div>
  );
};

export const ChallengeCard: React.FC<{ action: string; question: string }> = ({ action, question }) => (
  <div style={{ background: C.gold, color: C.navyDark, borderRadius: 10, padding: 22, margin: "8px 0 24px" }}>
    <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 12.5, letterSpacing: 1.5, color: C.navy }}>THE I WILL CHALLENGE</div>
    <div style={{ fontFamily: serif, fontSize: 19, lineHeight: 1.4, margin: "10px 0 8px" }}><strong>Do:</strong> {action}</div>
    <div style={{ fontFamily: serif, fontSize: 17, lineHeight: 1.4, fontStyle: "italic" }}><strong>Ask:</strong> {question}</div>
  </div>
);

export const FeaturedResourceCard: React.FC<{ label: string; description?: string; url: string }> = ({ label, description, url }) => (
  <div style={{ border: `1px solid ${C.gold}`, borderRadius: 10, padding: 20, margin: "8px 0 24px", background: C.white }}>
    <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 12.5, letterSpacing: 1.5, color: C.teal }}>FEATURED RESOURCE</div>
    <div style={{ fontFamily: serif, fontSize: 19, color: C.navy, margin: "8px 0 6px" }}>{label}</div>
    {description && <p style={{ fontFamily: sans, fontSize: 14.5, color: C.muted, margin: "0 0 14px", lineHeight: 1.55 }}>{description}</p>}
    <a href={url} style={{ display: "inline-flex", alignItems: "center", gap: 8, background: C.navy, color: C.white, borderRadius: 8, padding: "10px 18px", fontFamily: sans, fontWeight: 700, fontSize: 13, letterSpacing: 1, textDecoration: "none" }}>
      Explore <ArrowRight size={14} />
    </a>
  </div>
);

export const PrimaryCTABanner: React.FC<{ label: string; url: string }> = ({ label, url }) => (
  <div style={{ background: C.navy, color: C.white, borderRadius: 10, padding: 24, textAlign: "center", margin: "8px 0 0" }}>
    <div style={{ fontFamily: sans, color: C.gold, fontWeight: 700, fontSize: 12, letterSpacing: 1.8 }}>TAKE THE NEXT STEP</div>
    <a href={url} style={{ display: "inline-flex", alignItems: "center", gap: 8, background: C.gold, color: C.navyDark, borderRadius: 8, padding: "14px 26px", marginTop: 14, fontFamily: sans, fontWeight: 800, fontSize: 14, letterSpacing: 0.5, textDecoration: "none" }}>
      {label} <ArrowRight size={16} />
    </a>
  </div>
);


export const TakeActionCard: React.FC<{ body: string; highlight: string }> = ({ body, highlight }) => (
  <div style={{ background: C.navy, color: C.white, borderRadius: 10, padding: 24 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 8, color: C.gold, fontFamily: sans, fontWeight: 700, fontSize: 12.5, letterSpacing: 1.2 }}>
      <Calendar size={16} color={C.gold} />
      TAKE ACTION TODAY
    </div>
    <p style={{ fontFamily: sans, fontSize: 14.5, lineHeight: 1.6, color: "rgba(255,255,255,0.9)", margin: "12px 0" }}>
      {body}
    </p>
    <p style={{ fontFamily: serif, fontSize: 16, lineHeight: 1.5, color: C.gold, margin: 0, fontStyle: "italic" }}>
      "{highlight}"
    </p>
  </div>
);

export type ResourceLink = { icon: "app" | "gift" | "mic"; label: string; description: string; href: string };

export const ResourcesCard: React.FC<{ items: ResourceLink[] }> = ({ items }) => {
  const iconFor = (k: ResourceLink["icon"]) =>
    k === "app" ? <Smartphone size={18} color={C.white} /> :
    k === "gift" ? <Gift size={18} color={C.white} /> :
    <Mic size={18} color={C.white} />;
  return (
    <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden", background: C.white, marginTop: 32 }}>
      <div style={{ background: C.navy, color: C.white, padding: "12px 16px", display: "flex", alignItems: "center", gap: 8, fontFamily: sans, fontWeight: 700, fontSize: 12.5, letterSpacing: 1.2 }}>
        <Gift size={16} color={C.gold} />
        FREE RESOURCES & OPPORTUNITIES
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 0 }}>
        {items.map((it, i) => (
          <a
            key={i}
            href={it.href}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "14px 16px",
              borderBottom: i < items.length - 1 ? `1px solid ${C.border}` : "none",
              textDecoration: "none",
              background: i % 2 === 0 ? C.white : C.bg,
            }}
          >
            <span style={{
              flex: "0 0 36px", height: 36, borderRadius: "50%", background: C.teal,
              display: "inline-flex", alignItems: "center", justifyContent: "center",
            }}>
              {iconFor(it.icon)}
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 14, color: C.navy }}>{it.label}</div>
              <div style={{ fontFamily: sans, fontSize: 13, color: C.muted, lineHeight: 1.5 }}>{it.description}</div>
            </div>
            <ArrowRight size={16} color={C.gold} />
          </a>
        ))}
      </div>
    </div>
  );
};

export const NewsletterFooter: React.FC<{ quote: string; accentWord?: string; socials: SocialLink[] }> = ({ quote, accentWord = "Clarity", socials }) => {
  const parts = quote.split(new RegExp(`(${accentWord})`, "g"));
  const iconFor = (k: SocialLink["kind"]) =>
    k === "linkedin" ? <Linkedin size={16} color={C.white} /> :
    k === "facebook" ? <Facebook size={16} color={C.white} /> :
    <Youtube size={16} color={C.white} />;
  return (
    <div style={{ background: C.navy, color: C.white, padding: 28, borderTop: `1px solid ${C.gold}` }}>
      <div className="iwill-footer-grid" style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 20, alignItems: "center" }}>
        <p style={{ fontFamily: serif, fontSize: 18, lineHeight: 1.45, margin: 0, fontStyle: "italic" }}>
          <span style={{ color: C.gold, fontSize: 22, marginRight: 4 }}>"</span>
          {parts.map((p, i) => p === accentWord ? <span key={i} style={{ color: C.teal }}>{p}</span> : <React.Fragment key={i}>{p}</React.Fragment>)}
          <span style={{ color: C.gold, fontSize: 22, marginLeft: 4 }}>"</span>
        </p>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: sans, fontSize: 12, letterSpacing: 2, color: "rgba(255,255,255,0.75)", marginBottom: 10 }}>
            STAY CONNECTED
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            {socials.map((s, i) => (
              <a
                key={i}
                href={s.href}
                aria-label={s.kind}
                style={{
                  width: 32, height: 32, borderRadius: "50%", background: C.teal,
                  display: "inline-flex", alignItems: "center", justifyContent: "center",
                }}
              >
                {iconFor(s.kind)}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------- Main template ----------
export const IWillNewsletterTemplate: React.FC<{ data: IWillNewsletterData }> = ({ data }) => {
  return (
    <div style={{ background: C.bg, padding: "24px 12px", minHeight: "100%", fontFamily: sans }}>
      {/* Responsive helpers scoped to this template */}
      <style>{`
        @media (max-width: 720px) {
          .iwill-header-grid { grid-template-columns: 1fr !important; text-align: left !important; }
          .iwill-header-grid > div:last-child { text-align: left !important; }
          .iwill-header-grid > div:last-child > div { margin-left: 0 !important; }
          .iwill-body-grid { grid-template-columns: 1fr !important; }
          .iwill-insight-grid { grid-template-columns: 1fr !important; border-left: none !important; }
          .iwill-insight-grid > div + div { border-left: none !important; padding-left: 0 !important; margin-top: 20px; }
          .iwill-feature-grid { grid-template-columns: 1fr !important; }
          .iwill-feature-title { font-size: 30px !important; }
          .iwill-footer-grid { grid-template-columns: 1fr !important; text-align: center; }
          .iwill-footer-grid > div:last-child { text-align: center !important; }
          .iwill-footer-grid > div:last-child > div:last-child { justify-content: center !important; }
          .iwill-shell { padding: 22px 18px !important; }
        }
      `}</style>

      <div
        style={{
          maxWidth: 900,
          margin: "0 auto",
          background: C.white,
          border: `1px solid ${C.gold}`,
          borderRadius: 10,
          overflow: "hidden",
          boxShadow: "0 20px 60px -30px rgba(11,31,58,0.45)",
        }}
      >
        <NewsletterHeader subtitle={data.headerSubtitle} />
        <IssueBar issueNumber={data.issueNumber} date={data.issueDate} author={data.author} />

        <div className="iwill-shell" style={{ padding: "32px 36px" }}>
          {data.theme && <ThemeBanner theme={data.theme} />}
          <TableOfContents
            items={[
              ...(data.theme ? [{ label: "This Week's Theme", href: "#theme" }] : []),
              { label: data.featuredTitleLine1 + " " + data.featuredTitleLine2, href: "#featured" },
              ...(data.thinkText ? [{ label: "I WILL Think", href: "#think" }] : []),
              ...(data.actText ? [{ label: "I WILL Act", href: "#act" }] : []),
              ...(data.leadText ? [{ label: "I WILL Lead", href: "#lead" }] : []),
              ...(data.challengeAction ? [{ label: "The I WILL Challenge", href: "#challenge" }] : []),
              ...(data.featuredResourceLabel ? [{ label: "Featured Resource", href: "#featured-resource" }] : []),
              { label: "This Week's Insight", href: "#insight" },
              { label: "I WILL Framework", href: "#framework" },
              ...(data.ctaLabel && data.ctaUrl ? [{ label: "Take the Next Step", href: "#next-step" }] : []),
            ]}
          />
          <div className="iwill-body-grid" style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 32 }}>
            {/* LEFT */}
            <div>
              <div id="featured">
                <FeaturedArticle
                  label={data.featuredLabel || "FEATURED ARTICLE"}
                  line1={data.featuredTitleLine1}
                  line2={data.featuredTitleLine2}
                  image={data.featuredImage}
                  alt={data.featuredImageAlt}
                  excerpt={data.featuredExcerpt}
                  href={data.slug ? `/newsletter/${data.slug}` : data.readMoreHref}
                />
              </div>

              <div style={{ height: 1, background: C.gold, margin: "32px 0" }} />

              <div id="think-act-lead">
                <ThemedPillars think={data.thinkText} act={data.actText} lead={data.leadText} />
              </div>

              {data.challengeAction && data.challengeQuestion && (
                <div id="challenge"><ChallengeCard action={data.challengeAction} question={data.challengeQuestion} /></div>
              )}

              {data.featuredResourceLabel && data.featuredResourceUrl && (
                <div id="featured-resource">
                  <FeaturedResourceCard label={data.featuredResourceLabel} description={data.featuredResourceDescription} url={data.featuredResourceUrl} />
                </div>
              )}

              <div
                className="iwill-insight-grid"
                style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}
              >
                <div id="insight">
                  <WeeklyInsight quote={data.insightQuote} attribution={data.insightAttribution} />
                </div>
                <div id="focus" style={{ borderLeft: `1px solid ${C.gold}`, paddingLeft: 24 }}>
                  <FocusForWeek text={data.focusText} cantWord={data.focusCantWord} willWord={data.focusWillWord} />
                </div>
              </div>
            </div>

            {/* RIGHT */}
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div id="clarity-tip"><CoachingClarityTip body={data.clarityTip} /></div>
              <div id="framework"><IWillFrameworkCard items={data.framework} /></div>
              <div id="take-action"><TakeActionCard body={data.actionBody} highlight={data.actionHighlight} /></div>
            </div>
          </div>

          {data.ctaLabel && data.ctaUrl && (
            <div id="next-step" style={{ marginTop: 28 }}>
              <PrimaryCTABanner label={data.ctaLabel} url={data.ctaUrl} />
            </div>
          )}
        </div>

        {data.resources && data.resources.length > 0 && (
          <div id="resources" className="iwill-shell" style={{ padding: "0 36px 32px" }}>
            <ResourcesCard items={data.resources} />
          </div>
        )}


        <NewsletterFooter quote={data.footerQuote} accentWord={data.footerQuoteAccentWord} socials={data.socials} />
      </div>
    </div>
  );
};

// ---------- Default sample content ----------
export const SAMPLE_NEWSLETTER: IWillNewsletterData = {
  issueNumber: "001",
  issueDate: "July 1, 2026",
  author: "DR. LYMAN A. MONTGOMERY",
  headerSubtitle: "Weekly coaching insights for clarity, confidence, and focused action.",
  featuredLabel: "FEATURED ARTICLE",
  featuredTitleLine1: "Stop Feeling Scattered.",
  featuredTitleLine2: "Start Moving Forward.",
  featuredImage: newsletterCompassImg.url,
  featuredImageAlt: "Brass compass with FOCUS engraved on the dial",
  featuredExcerpt:
    "Many coaches are not stuck because they lack wisdom or compassion. They are stuck because their message, offer, tools, and client experience are scattered.\n\nThe good news? You can move from I CAN'T to I WILL with clarity, confidence, and a plan.",
  readMoreHref: "https://www.coachlyman.com/blog",
  insightQuote: "Clarity is not about having all the answers. It's about knowing the next right step.",
  insightAttribution: "Dr. Lyman A. Montgomery",
  focusText: "Choose one I CAN'T barrier to address and take one small I WILL action.",
  clarityTip:
    "Your message should be clear enough that the right person says, 'That's me,' and your process should be simple enough that they know what to do next.",
  framework: [
    { letter: "I", title: "Intention", body: "Choose direction.", color: "teal" },
    { letter: "W", title: "Worth", body: "Own your value.", color: "gold" },
    { letter: "I", title: "Integrity", body: "Align message and mission.", color: "teal" },
    { letter: "L", title: "Learning", body: "Turn experience into wisdom.", color: "gold" },
    { letter: "L", title: "Leverage", body: "Multiply your impact.", color: "teal" },
  ],
  actionBody: "One decision. One message. One step forward.",
  actionHighlight: "You don't have to see the whole path. Just the next step.",
  theme: "From Hesitation to Decision",
  thinkText: "Hesitation is rarely a thinking problem. It's a meaning problem. Until you decide what this season is FOR, every option will feel equally heavy. Name the season, and the next move starts to choose itself.",
  actText: "Pick the one decision you've postponed for 14+ days. Set a 25-minute timer. Write a one-page brief: what you'd do, what you'd risk, and what becomes possible. Decide before the timer ends. Imperfect motion beats perfect paralysis.",
  leadText: "Leaders don't just make decisions for themselves; they free others to move. When you choose, your team, your family, and your community get permission to choose too. Hesitation is contagious. So is conviction.",
  challengeAction: "Make one I WILL decision this week and tell one person.",
  challengeQuestion: "What would I do this week if I trusted my own conviction the way I want my clients to trust theirs?",
  featuredResourceLabel: "Free: Clarity Starter Kit (PDF)",
  featuredResourceDescription: "A 12-minute self-guided exercise to swap one I CAN'T for one I WILL this week.",
  featuredResourceUrl: "https://gift.focuseddriven.com",
  ctaLabel: "Book a 15-min Strategy Call",
  ctaUrl: "https://www.coachlyman.com/contact",
  footerQuote: "You were called to help. Clarity helps you do it well.",
  footerQuoteAccentWord: "Clarity",
  socials: [
    { kind: "linkedin", href: "https://www.linkedin.com/in/lymanmontgomery" },
    { kind: "facebook", href: "https://www.facebook.com/coachlyman" },
    { kind: "youtube", href: "https://www.youtube.com/@coachlyman" },
  ],
  resources: [
    { icon: "app", label: "Free Coaching App: FocusDriven", description: "Daily clarity, focus, and accountability tools.", href: "https://focuseddriven.com" },
    { icon: "gift", label: "Free Resource Guide", description: "Download the FocusDriven gift bundle to jump-start your week.", href: "https://gift.focuseddriven.com" },
    { icon: "mic", label: "Be a Guest on the Podcast", description: "Apply for I CAN'T to I WILL and share your story.", href: "https://www.coachlyman.com/podcast/i-cant-to-i-will/be-a-guest" },
  ],
};

export default IWillNewsletterTemplate;

import React from "react";
import { ArrowRight, Quote, Target, Lightbulb, CheckCircle2, Calendar, Linkedin, Facebook, Youtube } from "lucide-react";
import newsletterHeaderImg from "@/assets/newsletter-header.png.asset.json";

/**
 * I WILL Newsletter Template
 * Reusable, premium coaching newsletter layout.
 * All copy/imagery is editable via the `data` prop.
 */

export type FrameworkItem = { letter: string; title: string; body: string; color: "teal" | "gold" };
export type SocialLink = { kind: "linkedin" | "facebook" | "youtube"; href: string };

export interface IWillNewsletterData {
  issueNumber: string;
  issueDate: string;
  author: string;
  headerSubtitle: string;
  featuredLabel?: string;
  featuredTitleLine1: string;
  featuredTitleLine2: string;
  featuredImage: string;
  featuredImageAlt?: string;
  featuredExcerpt: string;
  readMoreHref: string;
  insightQuote: string;
  insightAttribution: string;
  focusText: string; // may contain markdown-style **bold** ignored; we accept plain
  focusCantWord?: string; // defaults "I CAN'T"
  focusWillWord?: string; // defaults "I WILL"
  clarityTip: string;
  framework: FrameworkItem[];
  actionBody: string;
  actionHighlight: string;
  footerQuote: string;
  footerQuoteAccentWord?: string; // word colored teal inside footer quote
  socials: SocialLink[];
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
export const NewsletterHeader: React.FC<{ subtitle: string }> = ({ subtitle }) => (
  <div
    style={{
      background: `linear-gradient(135deg, ${C.navyDark} 0%, ${C.navy} 55%, #142a4a 100%)`,
      padding: "36px 36px 32px",
      color: C.white,
      position: "relative",
      overflow: "hidden",
    }}
  >
    {/* Glowing path */}
    <div
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        background:
          "radial-gradient(ellipse 60% 40% at 50% 90%, rgba(212,169,58,0.25), transparent 70%), radial-gradient(ellipse 30% 20% at 50% 60%, rgba(15,118,110,0.25), transparent 70%)",
        pointerEvents: "none",
      }}
    />
    <div className="iwill-header-grid" style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, alignItems: "center" }}>
      <div>
        <div style={{ fontFamily: serif, fontSize: 36, lineHeight: 1, letterSpacing: 1 }}>
          <span style={{ color: C.gold }}>I WILL</span>
        </div>
        <div style={{ fontFamily: sans, fontSize: 14, fontWeight: 700, letterSpacing: 3, color: C.white, marginTop: 4 }}>
          NEWSLETTER
        </div>
        <div style={{ height: 2, width: 64, background: C.gold, margin: "12px 0" }} />
        <div style={{ fontFamily: sans, fontSize: 13, color: "rgba(255,255,255,0.85)", letterSpacing: 0.5 }}>
          Clarity. Confidence. Action.
        </div>
      </div>
      <div style={{ textAlign: "right" }}>
        <div style={{ fontFamily: serif, fontSize: 28, lineHeight: 1.15 }}>
          From <span style={{ color: C.teal }}>I CAN'T</span>
          <br />
          to <span style={{ color: C.gold }}>I WILL</span>
        </div>
        <div style={{ height: 2, width: 64, background: C.teal, marginLeft: "auto", margin: "12px 0 12px auto" }} />
        <div style={{ fontFamily: sans, fontSize: 12.5, color: "rgba(255,255,255,0.8)", maxWidth: 320, marginLeft: "auto" }}>
          {subtitle}
        </div>
      </div>
    </div>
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
    <div style={{ fontFamily: sans, color: C.teal, fontWeight: 600, fontSize: 13 }}>— {attribution}</div>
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
            <strong style={{ color: C.navy }}>{it.title}</strong> — {it.body}
          </div>
        </div>
      ))}
    </div>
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
          <div className="iwill-body-grid" style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 32 }}>
            {/* LEFT */}
            <div>
              <FeaturedArticle
                label={data.featuredLabel || "FEATURED ARTICLE"}
                line1={data.featuredTitleLine1}
                line2={data.featuredTitleLine2}
                image={data.featuredImage}
                alt={data.featuredImageAlt}
                excerpt={data.featuredExcerpt}
                href={data.readMoreHref}
              />

              <div style={{ height: 1, background: C.gold, margin: "32px 0" }} />

              <div
                className="iwill-insight-grid"
                style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}
              >
                <div>
                  <WeeklyInsight quote={data.insightQuote} attribution={data.insightAttribution} />
                </div>
                <div style={{ borderLeft: `1px solid ${C.gold}`, paddingLeft: 24 }}>
                  <FocusForWeek text={data.focusText} cantWord={data.focusCantWord} willWord={data.focusWillWord} />
                </div>
              </div>
            </div>

            {/* RIGHT */}
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <CoachingClarityTip body={data.clarityTip} />
              <IWillFrameworkCard items={data.framework} />
              <TakeActionCard body={data.actionBody} highlight={data.actionHighlight} />
            </div>
          </div>
        </div>

        <NewsletterFooter quote={data.footerQuote} accentWord={data.footerQuoteAccentWord} socials={data.socials} />
      </div>
    </div>
  );
};

// ---------- Default sample content ----------
export const SAMPLE_NEWSLETTER: IWillNewsletterData = {
  issueNumber: "001",
  issueDate: "May 19, 2025",
  author: "DR. LYMAN A. MONTGOMERY",
  headerSubtitle: "Weekly coaching insights for clarity, confidence, and focused action.",
  featuredLabel: "FEATURED ARTICLE",
  featuredTitleLine1: "Stop Feeling Scattered.",
  featuredTitleLine2: "Start Moving Forward.",
  featuredImage: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=900&q=80",
  featuredImageAlt: "Compass pointing toward focus",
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
  footerQuote: "You were called to help. Clarity helps you do it well.",
  footerQuoteAccentWord: "Clarity",
  socials: [
    { kind: "linkedin", href: "https://www.linkedin.com/in/lymanmontgomery" },
    { kind: "facebook", href: "https://www.facebook.com/coachlyman" },
    { kind: "youtube", href: "https://www.youtube.com/@coachlyman" },
  ],
};

export default IWillNewsletterTemplate;

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Slide } from "@/lib/slides/schema";
import { hex, type SlideTheme } from "@/lib/slides/themes";

/** Fits a fixed 1920x1080 slide into its parent, centered. */
export function ScaledSlide({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.2);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => setScale(Math.min(el.clientWidth / 1920, el.clientHeight / 1080) || 0.1);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className={`${/\b(absolute|fixed)\b/.test(className) ? "" : "relative "}overflow-hidden ${className}`}>
      <div style={{ position: "absolute", width: 1920, height: 1080, left: "50%", top: "50%", marginLeft: -960, marginTop: -540, transform: `scale(${scale})`, transformOrigin: "center center" }}>
        {children}
      </div>
    </div>
  );
}

function Editable({ value, editable, onChange, style, placeholder, as = "div" }: {
  value: string; editable?: boolean; onChange?: (v: string) => void; style?: CSSProperties; placeholder?: string; as?: "div" | "span";
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => { if (ref.current && ref.current.innerText !== value) ref.current.innerText = value; }, [value]);
  const Tag = as as any;
  if (!editable) return <Tag style={style}>{value}</Tag>;
  return (
    <Tag
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      role="textbox"
      aria-label={placeholder}
      data-placeholder={placeholder}
      className="slide-editable"
      style={{ ...style, outline: "none", minWidth: 40 }}
      onBlur={(e: any) => { const v = e.currentTarget.innerText.replace(/\n+$/, ""); if (v !== value) onChange?.(v); }}
      onKeyDown={(e: any) => { if (e.key === "Escape") e.currentTarget.blur(); }}
    />
  );
}

/** Editable list: each line is an item. */
function EditableList({ items, editable, onChange, itemStyle, bullet, theme, numbered }: {
  items: string[]; editable?: boolean; onChange?: (v: string[]) => void; itemStyle: CSSProperties; bullet: string; theme: SlideTheme; numbered?: boolean;
}) {
  const list = editable && items.length === 0 ? [""] : items;
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 28 }}>
      {list.map((t, i) => (
        <li key={i} style={{ display: "flex", gap: 24, alignItems: "flex-start" }}>
          <span style={{ color: hex(theme.accent), fontWeight: 700, minWidth: numbered ? 56 : 24, ...itemStyle }}>{numbered ? `${i + 1}.` : bullet}</span>
          <Editable
            value={t}
            editable={editable}
            placeholder="Type a point (Enter-separated lines become new points)"
            style={{ ...itemStyle, flex: 1 }}
            onChange={(v) => {
              const parts = v.split(/\n+/).map((x) => x.trim());
              const next = [...list];
              next.splice(i, 1, ...parts.filter((x, j) => x || j === 0));
              onChange?.(next.filter((x) => x.trim()));
            }}
          />
        </li>
      ))}
    </ul>
  );
}

export interface SlideCanvasProps {
  slide: Slide;
  theme: SlideTheme;
  imageUrl?: string | null;
  editable?: boolean;
  onChange?: (s: Slide) => void;
  index?: number;
  total?: number;
}

/** Canonical renderer used by editor, thumbnails, presenter, public viewer and print. */
export function SlideCanvas({ slide, theme: t, imageUrl, editable, onChange, index, total }: SlideCanvasProps) {
  const set = (patch: Partial<Slide>) => onChange?.({ ...slide, ...patch } as Slide);
  const alt = slide.layout === "title" || slide.layout === "quote";
  const bg = alt ? t.bgAlt : t.bg;
  const fg = hex(alt ? t.textOnAlt : t.text);
  const H: CSSProperties = { fontFamily: t.headingFont, color: fg, fontSize: 84, lineHeight: 1.06, fontWeight: 700, letterSpacing: "-0.02em" };
  const B: CSSProperties = { fontFamily: t.bodyFont, color: fg, fontSize: 38, lineHeight: 1.3 };
  const M: CSSProperties = { ...B, color: hex(alt ? t.textOnAlt : t.muted), fontSize: 34 };
  const pad: CSSProperties = { position: "absolute", inset: 0, padding: "110px 130px 100px", display: "flex", flexDirection: "column" };
  const s = slide as any;

  let content: ReactNode = null;
  switch (slide.layout) {
    case "title":
      content = imageUrl ? (
        <>
          <img src={imageUrl} alt={s.image?.alt || ""} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(90deg, ${hex(t.bgAlt)} 0%, ${hex(t.bgAlt)}e6 38%, ${hex(t.bgAlt)}40 75%, transparent 100%)` }} />
          <div style={{ ...pad, justifyContent: "center" }}>
            <div style={{ width: 140, height: 10, borderRadius: 5, background: hex(t.accent), marginBottom: 56 }} />
            <Editable value={slide.title} editable={editable} placeholder="Deck title" onChange={(v) => set({ title: v })} style={{ ...H, fontSize: 112, maxWidth: 1150, textShadow: "0 4px 24px rgba(0,0,0,0.35)" }} />
            <Editable value={slide.subtitle} editable={editable} placeholder="Subtitle" onChange={(v) => set({ subtitle: v })} style={{ ...M, fontSize: 44, marginTop: 40, maxWidth: 1000, opacity: 0.92 }} />
          </div>
        </>
      ) : (
        <div style={{ ...pad, justifyContent: "center" }}>
          <div style={{ width: 140, height: 10, borderRadius: 5, background: hex(t.accent), marginBottom: 56 }} />
          <Editable value={slide.title} editable={editable} placeholder="Deck title" onChange={(v) => set({ title: v })} style={{ ...H, fontSize: 112, maxWidth: 1500 }} />
          <Editable value={slide.subtitle} editable={editable} placeholder="Subtitle" onChange={(v) => set({ subtitle: v })} style={{ ...M, fontSize: 44, marginTop: 40, maxWidth: 1300, opacity: 0.9 }} />
        </div>
      );
      break;
    case "bullets": {
      const list = <EditableList items={slide.bullets} editable={editable} onChange={(v) => set({ bullets: v })} itemStyle={{ ...B, fontSize: imageUrl ? 38 : 42 }} bullet="▸" theme={t} />;
      content = imageUrl ? (
        <div style={{ position: "absolute", inset: 0, display: "grid", gridTemplateColumns: "1.25fr 1fr" }}>
          <div style={{ padding: "110px 70px 100px 130px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <Editable value={slide.title} editable={editable} placeholder="Slide title" onChange={(v) => set({ title: v })} style={{ ...H, fontSize: 72, marginBottom: 56 }} />
            {list}
          </div>
          <div style={{ padding: 60, display: "flex" }}>
            <img src={imageUrl} alt={s.image?.alt || ""} style={{ flex: 1, width: "100%", height: "100%", objectFit: "cover", borderRadius: 32, boxShadow: "0 30px 80px rgba(0,0,0,0.28)" }} />
          </div>
        </div>
      ) : (
        <div style={pad}>
          <Editable value={slide.title} editable={editable} placeholder="Slide title" onChange={(v) => set({ title: v })} style={{ ...H, marginBottom: 64, maxWidth: 1600 }} />
          <div style={{ background: hex(t.card), borderRadius: 28, padding: "56px 64px", boxShadow: "0 20px 60px rgba(0,0,0,0.12)", borderLeft: `10px solid ${hex(t.accent)}` }}>{list}</div>
        </div>
      );
      break;
    }
    case "stat":
      content = (
        <div style={{ ...pad, justifyContent: "center" }}>
          <Editable value={slide.title} editable={editable} placeholder="Slide title" onChange={(v) => set({ title: v })} style={{ ...H, fontSize: 60, marginBottom: 40 }} />
          <Editable value={slide.stat} editable={editable} placeholder="42%" onChange={(v) => set({ stat: v })} style={{ fontFamily: t.headingFont, fontSize: 260, lineHeight: 1, fontWeight: 800, color: hex(t.accent) }} />
          <Editable value={slide.statLabel} editable={editable} placeholder="What the number means" onChange={(v) => set({ statLabel: v })} style={{ ...B, fontSize: 48, fontWeight: 600, marginTop: 24 }} />
          <Editable value={slide.body} editable={editable} placeholder="Context (optional)" onChange={(v) => set({ body: v })} style={{ ...M, marginTop: 28, maxWidth: 1300 }} />
        </div>
      );
      break;
    case "two_columns":
      content = (
        <div style={pad}>
          <Editable value={slide.title} editable={editable} placeholder="Slide title" onChange={(v) => set({ title: v })} style={{ ...H, marginBottom: 56 }} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, flex: 1 }}>
            {(["left", "right"] as const).map((side) => (
              <div key={side} style={{ background: hex(t.card), borderTop: `8px solid ${hex(side === "left" ? t.accent : t.accent2)}`, borderRadius: 28, padding: "48px 52px", boxShadow: "0 20px 60px rgba(0,0,0,0.12)" }}>
                <Editable value={s[`${side}Title`]} editable={editable} placeholder="Column heading" onChange={(v) => set({ [`${side}Title`]: v } as any)} style={{ ...B, fontWeight: 700, fontSize: 44, marginBottom: 32 }} />
                <EditableList items={s[side]} editable={editable} onChange={(v) => set({ [side]: v } as any)} itemStyle={{ ...B, fontSize: 36 }} bullet="•" theme={t} />
              </div>
            ))}
          </div>
        </div>
      );
      break;
    case "quote":
      content = (
        <div style={{ ...pad, justifyContent: "center", padding: "110px 200px" }}>
          <div style={{ fontFamily: t.headingFont, fontSize: 240, lineHeight: 0.6, color: hex(t.accent), height: 120 }}>“</div>
          <Editable value={slide.quote} editable={editable} placeholder="Quotation (use only real, sourced quotes)" onChange={(v) => set({ quote: v })} style={{ ...H, fontSize: 68, fontWeight: 500, fontStyle: "italic", lineHeight: 1.2 }} />
          <Editable value={slide.attribution} editable={editable} placeholder="Who said it" onChange={(v) => set({ attribution: v })} style={{ ...M, marginTop: 48, color: hex(t.accent), fontWeight: 600 }} />
        </div>
      );
      break;
    case "image_text":
      content = (
        <div style={{ position: "absolute", inset: 0, display: "grid", gridTemplateColumns: "1fr 1fr" }}>
          <div style={{ padding: "110px 80px 100px 130px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <Editable value={slide.title} editable={editable} placeholder="Slide title" onChange={(v) => set({ title: v })} style={{ ...H, fontSize: 72, marginBottom: 40 }} />
            <Editable value={slide.body} editable={editable} placeholder="Supporting text" onChange={(v) => set({ body: v })} style={{ ...B }} />
          </div>
          <div style={{ background: hex(t.card), position: "relative", margin: 60, borderRadius: 32, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,0.28)" }}>
            {imageUrl ? (
              <img src={imageUrl} alt={slide.image.alt || ""} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <div style={{ ...M, position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 80, fontSize: 30 }}>
                {slide.image.path ? "Image unavailable" : "No image yet"}
              </div>
            )}
          </div>
        </div>
      );
      break;
    case "timeline": {
      const items = editable && slide.items.length === 0 ? [{ label: "", text: "" }] : slide.items;
      const setItem = (i: number, patch: Partial<{ label: string; text: string }>) => {
        const next = items.map((it, j) => (j === i ? { ...it, ...patch } : it));
        set({ items: next.filter((it) => it.label.trim() || it.text.trim()) });
      };
      content = (
        <div style={pad}>
          <Editable value={slide.title} editable={editable} placeholder="Slide title" onChange={(v) => set({ title: v })} style={{ ...H, marginBottom: 90 }} />
          <div style={{ position: "relative", display: "grid", gridTemplateColumns: `repeat(${Math.max(items.length, 1)}, 1fr)`, gap: 40 }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 22, height: 6, background: hex(t.accent2), opacity: 0.4 }} />
            {items.map((it, i) => (
              <div key={i} style={{ position: "relative" }}>
                <div style={{ width: 50, height: 50, borderRadius: 25, background: hex(t.accent), marginBottom: 36 }} />
                <Editable value={it.label} editable={editable} placeholder="Date / step" onChange={(v) => setItem(i, { label: v })} style={{ ...B, fontWeight: 700, color: hex(t.accent), fontSize: 36, marginBottom: 16 }} />
                <Editable value={it.text} editable={editable} placeholder="What happens" onChange={(v) => setItem(i, { text: v })} style={{ ...B, fontSize: 32 }} />
              </div>
            ))}
          </div>
          {editable && items.length < 5 && (
            <button type="button" onClick={() => set({ items: [...slide.items, { label: "New", text: "Describe this step" }] })} style={{ ...M, fontSize: 26, marginTop: 40, alignSelf: "flex-start", background: "transparent", border: `2px dashed ${hex(t.muted)}`, borderRadius: 12, padding: "10px 24px", cursor: "pointer" }}>+ Add step</button>
          )}
        </div>
      );
      break;
    }
    case "questions":
      content = (
        <div style={pad}>
          <div style={{ ...M, fontSize: 26, letterSpacing: "0.14em", textTransform: "uppercase", color: hex(t.accent), fontWeight: 700, marginBottom: 20 }}>Discussion</div>
          <Editable value={slide.title} editable={editable} placeholder="Slide title" onChange={(v) => set({ title: v })} style={{ ...H, marginBottom: 56 }} />
          <EditableList items={slide.questions} editable={editable} onChange={(v) => set({ questions: v })} itemStyle={{ ...B, fontSize: 40 }} bullet="?" numbered theme={t} />
        </div>
      );
      break;
  }

  return (
    <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden", background: hex(bg) }}>
      {!alt && <div aria-hidden style={{ position: "absolute", right: -260, top: -260, width: 900, height: 900, borderRadius: "50%", background: `radial-gradient(circle, ${hex(t.accent)}22 0%, transparent 70%)`, pointerEvents: "none" }} />}
      {content}
      {typeof index === "number" && typeof total === "number" && (
        <div style={{ position: "absolute", right: 60, bottom: 40, fontFamily: t.bodyFont, fontSize: 22, color: hex(alt ? t.textOnAlt : t.muted), opacity: 0.7 }}>{index + 1} / {total}</div>
      )}
    </div>
  );
}

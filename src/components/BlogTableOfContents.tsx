import { useState, useEffect, useMemo } from "react";
import { List } from "lucide-react";

interface TOCItem {
  id: string;
  text: string;
  level: number;
}

const BlogTableOfContents = ({ content }: { content: string }) => {
  const [activeId, setActiveId] = useState("");

  const headings = useMemo(() => {
    const lines = content.split("\n");
    const items: TOCItem[] = [];
    lines.forEach((line, i) => {
      if (line.startsWith("## ") && !line.startsWith("### ")) {
        const text = line.slice(3).replace(/\*\*/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").trim();
        items.push({ id: `heading-${i}`, text, level: 2 });
      } else if (line.startsWith("### ")) {
        const text = line.slice(4).replace(/\*\*/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").trim();
        items.push({ id: `heading-${i}`, text, level: 3 });
      }
    });
    return items;
  }, [content]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible) setActiveId(visible.target.id);
      },
      { rootMargin: "-80px 0px -60% 0px", threshold: 0.1 }
    );
    headings.forEach((h) => {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [headings]);

  if (headings.length < 3) return null;

  return (
    <nav aria-label="Table of contents" className="hidden xl:block sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto">
      <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-foreground">
        <List className="w-4 h-4" />
        On this page
      </div>
      <ul className="space-y-1 text-sm border-l border-border pl-3">
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(h.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className={`block py-1 transition-colors ${h.level === 3 ? "pl-3" : ""} ${
                activeId === h.id
                  ? "text-accent font-medium border-l-2 border-accent -ml-[13px] pl-[11px]"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default BlogTableOfContents;

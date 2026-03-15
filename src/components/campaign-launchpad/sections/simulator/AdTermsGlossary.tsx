import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { BookOpen, Search, Lightbulb, AlertTriangle, Monitor } from "lucide-react";
import { AD_TERMS_DATA, AdTerm } from "./adTermsData";

function TermCard({ term }: { term: AdTerm }) {
  return (
    <div className="space-y-2 py-2">
      <p className="text-sm text-foreground">{term.definition}</p>
      
      <div className="rounded-md bg-primary/5 border border-primary/10 p-3 space-y-1">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
          <Lightbulb className="w-3 h-3" /> Real-World Example
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">{term.example}</p>
      </div>

      <div className="rounded-md bg-accent/50 border border-border p-3 space-y-1">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-accent-foreground">
          <AlertTriangle className="w-3 h-3" /> Why It Matters
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">{term.whyItMatters}</p>
      </div>

      {term.platformNote && (
        <div className="rounded-md bg-muted/50 border border-border p-3 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <Monitor className="w-3 h-3" /> Platform Differences
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">{term.platformNote}</p>
        </div>
      )}
    </div>
  );
}

export function AdTermsGlossary() {
  const [search, setSearch] = useState("");

  const filteredData = AD_TERMS_DATA.map(category => ({
    ...category,
    terms: category.terms.filter(t =>
      !search ||
      t.term.toLowerCase().includes(search.toLowerCase()) ||
      t.definition.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter(c => c.terms.length > 0);

  const totalTerms = AD_TERMS_DATA.reduce((sum, c) => sum + c.terms.length, 0);

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm" className="text-xs h-7 gap-1">
          <BookOpen className="w-3 h-3" /> Terms Guide
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader className="space-y-3 pb-4">
          <SheetTitle className="flex items-center gap-2 text-base">
            <BookOpen className="w-5 h-5 text-primary" /> Ad Terms Guide
          </SheetTitle>
          <p className="text-xs text-muted-foreground">
            {totalTerms} essential terms with real-world examples and platform-specific notes.
          </p>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Search terms..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-8 h-8 text-xs"
            />
          </div>
        </SheetHeader>

        {filteredData.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">No terms match "{search}"</p>
        ) : (
          <div className="space-y-4">
            {filteredData.map(category => (
              <div key={category.category}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-base">{category.icon}</span>
                  <h3 className="text-sm font-semibold">{category.category}</h3>
                  <Badge variant="secondary" className="text-[10px] h-4">{category.terms.length}</Badge>
                </div>
                <Accordion type="single" collapsible className="border rounded-md">
                  {category.terms.map((term, i) => (
                    <AccordionItem key={term.term} value={term.term} className={i === category.terms.length - 1 ? "border-b-0" : ""}>
                      <AccordionTrigger className="text-xs font-medium px-3 py-2.5 hover:no-underline">
                        {term.term}
                      </AccordionTrigger>
                      <AccordionContent className="px-3">
                        <TermCard term={term} />
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            ))}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

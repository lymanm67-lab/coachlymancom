import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Rss } from "lucide-react";

const categories = [
  "All",
  "Focus & Productivity",
  "Sacred Greeks",
  "Compliance",
  "Personal Growth",
  "Leadership",
  "Faith & Identity",
];

interface BlogCategoryFilterProps {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const BlogCategoryFilter = ({
  selectedCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
}: BlogCategoryFilterProps) => {
  return (
    <section className="py-8 border-b-2 border-border bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-xl mx-auto mb-5 relative">
          <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search articles..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-11 py-3 border-2 border-border focus:border-primary/40 rounded-xl bg-background"
          />
        </div>
        <div className="flex flex-wrap gap-2 justify-center items-center">
          {categories.map((category) => (
            <Button
              key={category}
              variant={category === selectedCategory ? "default" : "outline"}
              size="sm"
              className={`transition-all duration-200 rounded-full ${
                category === selectedCategory
                  ? "bg-gradient-to-r from-primary to-secondary text-primary-foreground shadow-md scale-105 border-0"
                  : "hover:border-primary/40 hover:text-primary"
              }`}
              onClick={() => onCategoryChange(category)}
            >
              {category}
            </Button>
          ))}
          <a
            href={`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/rss`}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-2"
            title="RSS Feed"
          >
            <Button variant="ghost" size="sm" className="hover:text-energy">
              <Rss className="w-4 h-4" />
            </Button>
          </a>
        </div>
      </div>
    </section>
  );
};

export default BlogCategoryFilter;

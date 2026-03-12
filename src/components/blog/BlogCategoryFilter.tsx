import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Rss, LayoutGrid, Target, Shield, TrendingUp, Crown, Heart, Landmark } from "lucide-react";

const categories = [
  { label: "All", icon: LayoutGrid },
  { label: "Focus & Productivity", icon: Target },
  { label: "Sacred Greeks", icon: Landmark },
  { label: "Compliance", icon: Shield },
  { label: "Personal Growth", icon: TrendingUp },
  { label: "Leadership", icon: Crown },
  { label: "Faith & Identity", icon: Heart },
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
    <section className="py-8 border-b border-border">
      <div className="container mx-auto px-4">
        <div className="max-w-xl mx-auto mb-4 relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search articles..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex flex-wrap gap-2 justify-center items-center">
          {categories.map(({ label, icon: Icon }) => (
            <Button
              key={label}
              variant={label === selectedCategory ? "default" : "outline"}
              size="sm"
              className={`transition-all duration-200 ${label === selectedCategory ? "bg-accent hover:bg-accent/90 scale-105" : "hover:scale-105"}`}
              onClick={() => onCategoryChange(label)}
            >
              <Icon className="w-4 h-4 mr-1.5" />
              {label}
            </Button>
          ))}
          <a
            href={`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/rss`}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-2"
            title="RSS Feed"
          >
            <Button variant="ghost" size="sm">
              <Rss className="w-4 h-4 text-accent" />
            </Button>
          </a>
        </div>
      </div>
    </section>
  );
};

export default BlogCategoryFilter;

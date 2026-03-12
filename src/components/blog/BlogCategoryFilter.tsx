import { Input } from "@/components/ui/input";
import { Search, Rss, LayoutGrid, Target, Shield, TrendingUp, Crown, Heart, Landmark } from "lucide-react";
import { cn } from "@/lib/utils";

const categories = [
  { label: "All", icon: LayoutGrid, color: "bg-blue-500", iconColor: "text-blue-500" },
  { label: "Focus & Productivity", icon: Target, color: "bg-orange-500", iconColor: "text-orange-500" },
  { label: "Sacred Greeks", icon: Landmark, color: "bg-purple-500", iconColor: "text-purple-500" },
  { label: "Compliance", icon: Shield, color: "bg-emerald-500", iconColor: "text-emerald-500" },
  { label: "Personal Growth", icon: TrendingUp, color: "bg-green-500", iconColor: "text-green-500" },
  { label: "Leadership", icon: Crown, color: "bg-amber-500", iconColor: "text-amber-500" },
  { label: "Faith & Identity", icon: Heart, color: "bg-rose-500", iconColor: "text-rose-500" },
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
    <section className="py-4 border-b border-border/50 bg-muted/30 backdrop-blur-sm sticky top-16 z-30">
      <div className="container mx-auto px-4 space-y-3">
        {/* Search + RSS on top */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search articles…"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9 h-9 bg-background/80"
            />
          </div>
          <a
            href={`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/rss`}
            target="_blank"
            rel="noopener noreferrer"
            title="RSS Feed"
            className="shrink-0 p-2 rounded-lg text-muted-foreground hover:text-accent hover:bg-muted transition-colors"
          >
            <Rss className="w-4 h-4" />
          </a>
        </div>

        {/* Category tabs - single row, no wrap */}
        <div className="flex gap-1.5 overflow-x-auto scrollbar-hide">
          {categories.map(({ label, icon: Icon, color, iconColor }) => (
            <button
              key={label}
              onClick={() => onCategoryChange(label)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 whitespace-nowrap shrink-0",
                label === selectedCategory
                  ? `${color} text-white shadow-md`
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
              )}
            >
              <Icon className={cn("w-3.5 h-3.5", label !== selectedCategory && iconColor)} />
              {label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BlogCategoryFilter;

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
    <section className="py-6 border-b border-border/50 bg-muted/30 backdrop-blur-sm sticky top-16 z-30">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center gap-4">
          {/* Category tabs */}
          <div className="flex flex-wrap gap-2 justify-center flex-1">
            {categories.map(({ label, icon: Icon, color, iconColor }) => (
              <button
                key={label}
                onClick={() => onCategoryChange(label)}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                  label === selectedCategory
                    ? `${color} text-white shadow-md`
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
                )}
              >
                <span className={cn(
                  "flex items-center justify-center w-6 h-6 rounded-md",
                  label === selectedCategory ? "bg-white/20" : `bg-muted ${iconColor}`
                )}>
                  <Icon className="w-3.5 h-3.5" />
                </span>
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>

          {/* Search + RSS */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-52">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search…"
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
        </div>
      </div>
    </section>
  );
};

export default BlogCategoryFilter;

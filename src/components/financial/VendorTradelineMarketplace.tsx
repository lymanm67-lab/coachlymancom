import { useState } from "react";
import { Store, CheckCircle2, ExternalLink, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

interface Vendor {
  name: string;
  difficulty: "Easy" | "Moderate" | "Hard";
  terms: string;
  bureaus: string[];
  typicalLimit: string;
  category: string;
}

const vendors: Vendor[] = [
  { name: "Uline", difficulty: "Easy", terms: "Net 30", bureaus: ["D&B", "Experian"], typicalLimit: "$1,000-$5,000", category: "Office Supplies" },
  { name: "Grainger", difficulty: "Easy", terms: "Net 30", bureaus: ["D&B", "Experian", "Equifax"], typicalLimit: "$1,000-$10,000", category: "Industrial" },
  { name: "Quill", difficulty: "Easy", terms: "Net 30", bureaus: ["D&B"], typicalLimit: "$500-$2,000", category: "Office Supplies" },
  { name: "Crown Office Supplies", difficulty: "Easy", terms: "Net 30", bureaus: ["D&B", "Experian"], typicalLimit: "$500-$1,500", category: "Office Supplies" },
  { name: "Strategic Network Solutions", difficulty: "Easy", terms: "Net 30", bureaus: ["D&B", "Experian"], typicalLimit: "$1,000-$5,000", category: "Technology" },
  { name: "Summa Office Supplies", difficulty: "Easy", terms: "Net 30", bureaus: ["D&B", "Experian"], typicalLimit: "$500-$3,000", category: "Office Supplies" },
  { name: "Shirtsy", difficulty: "Easy", terms: "Net 30", bureaus: ["D&B"], typicalLimit: "$500-$2,000", category: "Apparel" },
  { name: "The CEO Creative", difficulty: "Easy", terms: "Net 30", bureaus: ["D&B", "Experian", "Equifax"], typicalLimit: "$1,000-$5,000", category: "Marketing" },
  { name: "Brex", difficulty: "Moderate", terms: "Net 30-60", bureaus: ["D&B", "Experian"], typicalLimit: "$5,000-$50,000", category: "Financial" },
  { name: "Divvy (Bill.com)", difficulty: "Moderate", terms: "Net 30", bureaus: ["D&B", "Experian"], typicalLimit: "$1,000-$25,000", category: "Financial" },
  { name: "Home Depot Commercial", difficulty: "Moderate", terms: "Net 30-60", bureaus: ["D&B"], typicalLimit: "$2,000-$10,000", category: "Construction" },
  { name: "Amazon Business Line of Credit", difficulty: "Hard", terms: "Net 30-55", bureaus: ["D&B"], typicalLimit: "$5,000-$100,000", category: "General" },
];

const difficultyColor = {
  Easy: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800",
  Moderate: "text-amber-600 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800",
  Hard: "text-red-600 bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800",
};

const VendorTradelineMarketplace = () => {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "Easy" | "Moderate" | "Hard">("all");

  const filtered = vendors.filter(v =>
    (filter === "all" || v.difficulty === filter) &&
    (v.name.toLowerCase().includes(search.toLowerCase()) || v.category.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search vendors..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <div className="flex gap-1">
          {(["all", "Easy", "Moderate", "Hard"] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${filter === f ? "bg-primary text-primary-foreground border-primary" : "bg-card hover:bg-muted"}`}>
              {f === "all" ? "All" : f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map(vendor => (
          <div key={vendor.name} className="rounded-xl border bg-card p-4 space-y-3 hover:border-primary/30 transition-colors">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-medium text-sm">{vendor.name}</p>
                <p className="text-xs text-muted-foreground">{vendor.category}</p>
              </div>
              <Badge variant="outline" className={`text-[10px] ${difficultyColor[vendor.difficulty]}`}>
                {vendor.difficulty}
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <p className="text-muted-foreground">Terms</p>
                <p className="font-medium">{vendor.terms}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Typical Limit</p>
                <p className="font-medium">{vendor.typicalLimit}</p>
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Reports To</p>
              <div className="flex gap-1 flex-wrap">
                {vendor.bureaus.map(b => (
                  <Badge key={b} variant="secondary" className="text-[10px]">
                    <CheckCircle2 className="h-2.5 w-2.5 mr-1" />{b}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="text-center text-sm text-muted-foreground py-8">No vendors match your search.</p>
      )}

      <p className="text-xs text-muted-foreground text-center">
        Vendor information is for educational purposes. Verify terms directly with each vendor before applying.
      </p>
    </div>
  );
};

export default VendorTradelineMarketplace;

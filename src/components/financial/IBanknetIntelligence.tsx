import { useState } from "react";
import { Building, Search, MapPin, DollarSign, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface BankProfile {
  name: string;
  location: string;
  totalAssets: string;
  branches: number;
  sbLending: string;
  commercialLoanPortfolio: string;
  assetSize: "Small" | "Mid" | "Large";
}

const sampleBanks: BankProfile[] = [
  { name: "JPMorgan Chase", location: "New York, NY", totalAssets: "$3.7T", branches: 4700, sbLending: "Very Active", commercialLoanPortfolio: "$559B", assetSize: "Large" },
  { name: "KeyBank", location: "Cleveland, OH", totalAssets: "$187B", branches: 1000, sbLending: "Active", commercialLoanPortfolio: "$68B", assetSize: "Large" },
  { name: "Huntington National", location: "Columbus, OH", totalAssets: "$189B", branches: 1000, sbLending: "Very Active", commercialLoanPortfolio: "$54B", assetSize: "Large" },
  { name: "Fifth Third Bank", location: "Cincinnati, OH", totalAssets: "$207B", branches: 1100, sbLending: "Active", commercialLoanPortfolio: "$62B", assetSize: "Large" },
  { name: "First Financial Bank", location: "Cincinnati, OH", totalAssets: "$17B", branches: 150, sbLending: "Active", commercialLoanPortfolio: "$5.2B", assetSize: "Mid" },
  { name: "Park National Bank", location: "Newark, OH", totalAssets: "$9.8B", branches: 100, sbLending: "Moderate", commercialLoanPortfolio: "$3.1B", assetSize: "Mid" },
  { name: "Civista Bank", location: "Sandusky, OH", totalAssets: "$3.7B", branches: 40, sbLending: "Active", commercialLoanPortfolio: "$1.2B", assetSize: "Small" },
  { name: "First Defiance Financial", location: "Defiance, OH", totalAssets: "$4.2B", branches: 50, sbLending: "Moderate", commercialLoanPortfolio: "$1.5B", assetSize: "Small" },
];

const sizeColor = {
  Small: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-400 dark:border-sky-800",
  Mid: "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/40 dark:text-violet-400 dark:border-violet-800",
  Large: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800",
};

const lendingColor: Record<string, string> = {
  "Very Active": "text-emerald-600",
  "Active": "text-primary",
  "Moderate": "text-amber-600",
};

const IBanknetIntelligence = () => {
  const [search, setSearch] = useState("");
  const [sizeFilter, setSizeFilter] = useState<"all" | "Small" | "Mid" | "Large">("all");

  const filtered = sampleBanks.filter(b =>
    (sizeFilter === "all" || b.assetSize === sizeFilter) &&
    (b.name.toLowerCase().includes(search.toLowerCase()) || b.location.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Banking intelligence data sourced from public FDIC filings. Search for commercial lenders by location, size, and lending activity.
      </p>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by bank name or location..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <div className="flex gap-1">
          {(["all", "Small", "Mid", "Large"] as const).map(f => (
            <button key={f} onClick={() => setSizeFilter(f)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${sizeFilter === f ? "bg-primary text-primary-foreground border-primary" : "bg-card hover:bg-muted"}`}>
              {f === "all" ? "All Sizes" : f}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map(bank => (
          <div key={bank.name} className="rounded-xl border bg-card p-4 hover:border-primary/30 transition-colors">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="font-medium">{bank.name}</p>
                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                  <MapPin className="h-3 w-3" />{bank.location}
                </p>
              </div>
              <Badge variant="outline" className={`text-[10px] ${sizeColor[bank.assetSize]}`}>{bank.assetSize}</Badge>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <p className="text-muted-foreground">Total Assets</p>
                <p className="font-semibold">{bank.totalAssets}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Branches</p>
                <p className="font-semibold">{bank.branches.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-muted-foreground">SB Lending</p>
                <p className={`font-semibold ${lendingColor[bank.sbLending] || ""}`}>{bank.sbLending}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Commercial Loans</p>
                <p className="font-semibold">{bank.commercialLoanPortfolio}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="text-center text-sm text-muted-foreground py-8">No banks match your search criteria.</p>
      )}

      <div className="text-center">
        <Button variant="outline" size="sm" onClick={() => window.open("https://www.ibanknet.com", "_blank")} className="gap-1.5">
          <ExternalLink className="h-3 w-3" />
          Visit iBanknet for Full Data
        </Button>
      </div>
    </div>
  );
};

export default IBanknetIntelligence;

import { DocumentBrand } from "./brandConfig";
import { format } from "date-fns";

interface DocumentHeaderProps {
  brand: DocumentBrand;
  title: string;
  subtitle?: string;
  clientName?: string;
  date?: string;
}

export const DocumentHeader = ({ brand, title, subtitle, clientName, date }: DocumentHeaderProps) => (
  <div className="mb-8">
    {/* Hero Banner */}
    <div
      className="relative overflow-hidden rounded-t-xl"
      style={{ backgroundColor: `hsl(${brand.primaryColor})` }}
    >
      <div className="absolute inset-0 opacity-10 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDEwIEwgNDAgMTAgTSAxMCAwIEwgMTAgNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iMC41Ii8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')]" />
      <div className="relative px-8 py-12 sm:py-16">
        <div className="flex justify-between items-start mb-6">
          <img src={brand.logo} alt={brand.name} className="h-10 w-auto brightness-0 invert opacity-90" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight leading-tight max-w-xl">
          {title}
        </h1>
        {subtitle && (
          <p className="text-white/70 mt-3 text-lg italic">{subtitle}</p>
        )}
        <p className="text-white/50 mt-6 text-sm tracking-widest uppercase">{brand.tagline}</p>
      </div>
    </div>

    {/* Meta bar */}
    <div className="bg-muted/30 border-x border-b border-border rounded-b-xl px-8 py-4 flex flex-wrap gap-6 text-sm">
      {clientName && (
        <div>
          <span className="text-muted-foreground">Prepared for </span>
          <span className="font-semibold text-foreground">{clientName}</span>
        </div>
      )}
      <div>
        <span className="text-muted-foreground">Delivered </span>
        <span className="font-semibold text-foreground">{date || format(new Date(), "MMMM d, yyyy")}</span>
      </div>
      <div className="ml-auto">
        <span className="text-muted-foreground">Submitted by </span>
        <span className="font-semibold text-foreground">{brand.companyLine}</span>
      </div>
    </div>
  </div>
);

interface DocumentFooterProps {
  brand: DocumentBrand;
  pageLabel?: string;
}

export const DocumentFooter = ({ brand }: DocumentFooterProps) => (
  <footer className="mt-12 rounded-xl overflow-hidden">
    <div
      className="px-8 py-4 flex flex-wrap items-center justify-between gap-4 text-xs"
      style={{ backgroundColor: `hsl(${brand.primaryColor})` }}
    >
      <span className="text-white/70">{brand.companyLine}</span>
      <div className="flex gap-4 text-white/60">
        <span>{brand.phone}</span>
        <span>{brand.email}</span>
        <span>{brand.website}</span>
      </div>
    </div>
    <div className="text-center py-3 text-[10px] text-muted-foreground">
      &copy; {new Date().getFullYear()} {brand.name}. All rights reserved.
    </div>
  </footer>
);

interface DocumentSectionProps {
  title: string;
  children: React.ReactNode;
  brand?: DocumentBrand;
  variant?: "default" | "highlight";
}

export const DocumentSection = ({ title, children, brand, variant = "default" }: DocumentSectionProps) => (
  <section className="mb-8">
    <div className="flex items-center gap-3 mb-4">
      {brand && variant === "highlight" && (
        <div className="w-1 h-6 rounded-full" style={{ backgroundColor: `hsl(${brand.accentColor})` }} />
      )}
      <h2 className="text-xl font-bold text-foreground tracking-tight">{title}</h2>
    </div>
    <div className="text-muted-foreground leading-relaxed">{children}</div>
  </section>
);

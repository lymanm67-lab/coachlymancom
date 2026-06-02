import { Helmet } from "react-helmet-async";
import AppDevPoolReporter from "@/components/admin/AppDevPoolReporter";

export default function DevPoolReporterPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Helmet>
        <title>Dev Pool Reporter | Admin</title>
        <meta name="description" content="Report Lovable spend and credits to the shared PrismMoney pool." />
      </Helmet>
      <header className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Dev Pool Reporter</h1>
        <p className="text-muted-foreground">
          Log this app's Lovable spend and credits to the shared PrismMoney hub.
        </p>
      </header>
      <AppDevPoolReporter />
    </div>
  );
}

import { Card, CardContent } from "@/components/ui/card";
import { Construction } from "lucide-react";

const PlaceholderModule = ({ title }: { title: string }) => (
  <div className="flex flex-col items-center justify-center py-20 text-center">
    <Construction className="w-12 h-12 text-muted-foreground/40 mb-4" />
    <h2 className="text-lg font-heading font-bold text-foreground">{title}</h2>
    <p className="text-sm text-muted-foreground mt-1 max-w-md">
      This module is coming soon. It will be built as part of your Business Operating System.
    </p>
  </div>
);

export default PlaceholderModule;

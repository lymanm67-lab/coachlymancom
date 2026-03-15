import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SectionProps } from "./SectionProps";
import { GRAPHIC_TEMPLATES, VIDEO_TEMPLATES } from "../types";
import { Layout, Video, Image } from "lucide-react";

export function TemplateLibrary({ draft }: SectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><Layout className="w-5 h-5 text-primary" /> Template Library</CardTitle>
        <CardDescription>Reusable templates for graphics and video matched to your campaign.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="graphic">
          <TabsList className="mb-4">
            <TabsTrigger value="graphic" className="gap-1"><Image className="w-3 h-3" /> Graphics</TabsTrigger>
            <TabsTrigger value="video" className="gap-1"><Video className="w-3 h-3" /> Video</TabsTrigger>
          </TabsList>

          <TabsContent value="graphic">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {GRAPHIC_TEMPLATES.map(t => (
                <div key={t.name} className="rounded-lg border p-3 space-y-2 hover:border-primary/40 transition-colors">
                  <p className="font-medium text-sm">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.useCase}</p>
                  <div className="flex flex-wrap gap-1">
                    {t.platforms.map(p => <Badge key={p} variant="outline" className="text-[10px] h-5">{p}</Badge>)}
                    <Badge variant="secondary" className="text-[10px] h-5">{t.dimensions}</Badge>
                  </div>
                  <p className="text-[10px] text-muted-foreground">CTA: {t.ctaPlacement}</p>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="video">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {VIDEO_TEMPLATES.map(t => (
                <div key={t.name} className="rounded-lg border p-3 space-y-2 hover:border-primary/40 transition-colors">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-sm">{t.name}</p>
                    <Badge variant="secondary" className="text-[10px] h-5">{t.runtime}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{t.useCase}</p>
                  <div className="flex flex-wrap gap-1">
                    {t.platforms.map(p => <Badge key={p} variant="outline" className="text-[10px] h-5">{p}</Badge>)}
                    <Badge variant="outline" className="text-[10px] h-5">{t.ratio}</Badge>
                  </div>
                  <p className="text-[10px] text-muted-foreground">Hook: {t.hookStructure}</p>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

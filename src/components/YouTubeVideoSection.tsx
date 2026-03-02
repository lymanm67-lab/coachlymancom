import { Play } from "lucide-react";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp, textReveal, lineGrow } from "@/lib/motion";
import ScrollReveal from "@/components/ScrollReveal";

export interface YouTubeVideo {
  id: string;
  title: string;
}

interface YouTubeVideoSectionProps {
  heading: string;
  subtitle?: string;
  videos: YouTubeVideo[];
}

const YouTubeVideoSection = ({ heading, subtitle, videos }: YouTubeVideoSectionProps) => {
  if (!videos.length) return null;

  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <ScrollReveal>
          <div className="text-center mb-12 space-y-3">
            <div className="w-12 h-1 bg-accent rounded-full mx-auto" />
            <h2 className="font-heading text-3xl md:text-4xl font-bold">
              {heading}
            </h2>
            {subtitle && (
              <p className="font-body text-muted-foreground text-lg max-w-2xl mx-auto">
                {subtitle}
              </p>
            )}
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {videos.map((video, index) => (
            <ScrollReveal key={video.id} delay={index * 0.08}>
              <div className="group rounded-xl overflow-hidden border border-border/50 bg-card shadow-sm hover:shadow-lg transition-shadow card-elevated">
                <div className="relative aspect-video">
                  <iframe
                    src={`https://www.youtube.com/embed/${video.id}`}
                    title={video.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    loading="lazy"
                    className="w-full h-full"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-heading text-sm font-semibold line-clamp-2">
                    {video.title}
                  </h3>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default YouTubeVideoSection;

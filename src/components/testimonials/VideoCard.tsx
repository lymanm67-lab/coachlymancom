import { useState, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Play } from "lucide-react";
import { motion } from "framer-motion";

export interface VideoTestimonial {
  id: string;
  name: string;
  title: string;
  transcript: string;
}

const VideoCard = ({ video }: { video: VideoTestimonial }) => {
  const [loaded, setLoaded] = useState(false);
  const label = `${video.name} – ${video.title}`;

  return (
    <Card className="overflow-hidden border border-white/10 hover:border-accent/30 transition-all duration-300 bg-white/5 backdrop-blur-sm h-full flex flex-col">
      <CardContent className="p-0 flex flex-col flex-1">
        <div className="relative aspect-video bg-muted">
          {loaded ? (
            <iframe
              src={`https://www.youtube.com/embed/${video.id}?autoplay=1`}
              className="absolute inset-0 w-full h-full"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title={label}
            />
          ) : (
            <button
              onClick={() => setLoaded(true)}
              className="absolute inset-0 w-full h-full cursor-pointer group"
              aria-label={`Play ${label}`}
            >
              <img
                src={`https://img.youtube.com/vi/${video.id}/hqdefault.jpg`}
                alt={label}
                className="w-full h-full object-cover"
                loading="lazy"
                width="480"
                height="360"
              />
              <div className="absolute inset-0 bg-foreground/30 flex items-center justify-center group-hover:bg-foreground/40 transition-colors">
                <motion.div
                  whileHover={{ scale: 1.15 }}
                  transition={{ type: "spring", stiffness: 300, damping: 15 }}
                  className="w-12 h-12 rounded-full bg-accent flex items-center justify-center shadow-lg"
                >
                  <Play className="w-5 h-5 text-accent-foreground ml-0.5" />
                </motion.div>
              </div>
            </button>
          )}
        </div>
        <div className="px-3 py-2.5 flex-1 flex flex-col">
          <p className="font-bold text-sm text-dark-section-foreground truncate">{video.name}</p>
          <p className="text-xs text-dark-section-foreground/60 truncate">{video.title}</p>
          <p className="text-xs text-dark-section-foreground/40 italic mt-2 line-clamp-2 leading-relaxed">
            "{video.transcript}"
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default VideoCard;

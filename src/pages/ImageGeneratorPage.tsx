import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import ImageGenerator from "@/components/ImageGenerator";
import Header from "@/components/Header";
import { useIsMobile } from "@/hooks/use-mobile";

const ImageGeneratorPage = () => {
  const isMobile = useIsMobile();
  const navigate = useNavigate();

  const handleSendToVideo = (imageUrl: string) => {
    navigate(`/video-generator?image=${encodeURIComponent(imageUrl)}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Image Generator | CoachLyman</title>
        <meta name="description" content="Generate photorealistic thumbnails and images using AI." />
      </Helmet>
      {isMobile && <Header />}

      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold mb-2">AI Image Generator</h1>
          <p className="text-muted-foreground">
            Generate photorealistic thumbnails for blogs, social posts, and content.
          </p>
        </div>
        <ImageGenerator onSendToVideo={handleSendToVideo} />
      </div>
    </div>
  );
};

export default ImageGeneratorPage;

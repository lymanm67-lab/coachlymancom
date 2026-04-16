import { Loader2 } from "lucide-react";

interface GeneratingStepProps {
  progress: number;
  prompt: string;
  sourcePreview: string | null;
}

const GeneratingStep = ({ progress, prompt, sourcePreview }: GeneratingStepProps) => (
  <div className="animate-fade-in flex flex-col items-center justify-center py-16 space-y-8">
    <div className="relative">
      <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
      <div className="absolute -bottom-2 -right-2 bg-primary text-primary-foreground text-xs font-bold rounded-full w-8 h-8 flex items-center justify-center">
        {Math.round(progress)}%
      </div>
    </div>

    <div className="text-center space-y-2">
      <h2 className="text-2xl font-heading font-bold">Creating your video</h2>
      <p className="text-muted-foreground max-w-md">
        Our AI is animating your image with cinematic motion. This usually takes 1 to 2 minutes.
      </p>
    </div>

    <div className="w-full max-w-md">
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-primary rounded-full transition-all duration-1000 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="flex justify-between mt-2 text-xs text-muted-foreground">
        <span>Processing</span>
        <span>{progress < 30 ? "Uploading..." : progress < 70 ? "Rendering frames..." : "Finalizing..."}</span>
      </div>
    </div>

    <div className="flex items-center gap-4 p-4 rounded-xl bg-muted/30 border max-w-md w-full">
      {sourcePreview && (
        <img src={sourcePreview} alt="Source" className="w-16 h-16 rounded-lg object-cover" />
      )}
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground font-medium">Motion</p>
        <p className="text-sm truncate">{prompt}</p>
      </div>
    </div>
  </div>
);

export default GeneratingStep;

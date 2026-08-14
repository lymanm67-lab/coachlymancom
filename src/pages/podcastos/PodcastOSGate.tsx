import { Link } from "react-router-dom";
import { Mic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { usePosUser } from "@/hooks/usePodcastOS";

/** Renders children only for signed-in users; otherwise shows a sign-in prompt. */
export default function PodcastOSGate({ children }: { children: React.ReactNode }) {
  const userId = usePosUser();

  if (userId === undefined) {
    return <div className="min-h-screen bg-background" />;
  }

  if (!userId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
            <Mic className="h-10 w-10 text-primary" />
            <div>
              <h1 className="font-heading text-heading">PodcastOS Studio</h1>
              <p className="text-sm text-muted-foreground">
                Sign in to upload episodes, edit transcripts, and generate show notes.
              </p>
            </div>
            <Button asChild>
              <Link to="/login">Sign in</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}

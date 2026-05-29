import { Link } from "react-router-dom";
import { BookOpen, Headphones, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function PortalLearning() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold mb-1 flex items-center gap-2"><BookOpen className="w-6 h-6" /> Learning</h1>
        <p className="text-sm text-muted-foreground">Continue your courses, ebooks, and audio library.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base"><BookOpen className="w-4 h-4" /> Learning tracks</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">Self-paced packaged tracks with audio, ebooks, and quizzes.</p>
            <Button asChild><Link to="/tracks">Browse tracks <ArrowRight className="w-3 h-3 ml-1" /></Link></Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base"><Headphones className="w-4 h-4" /> Audio library</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">Audiobook versions of every framework, narrated for you.</p>
            <Button asChild><Link to="/audio-library">Open audio library <ArrowRight className="w-3 h-3 ml-1" /></Link></Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

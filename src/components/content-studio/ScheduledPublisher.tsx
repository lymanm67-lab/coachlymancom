import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { CalendarDays, Clock, Send, CheckCircle, Loader2, Globe, BookOpen, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

interface ScheduledPublisherProps {
  drafts: any[];
}

export function ScheduledPublisher({ drafts }: ScheduledPublisherProps) {
  const queryClient = useQueryClient();
  const [scheduling, setScheduling] = useState<string | null>(null);
  const [autoSyndicate, setAutoSyndicate] = useState(true);

  const scheduledDrafts = drafts.filter(d => d.scheduled_for);
  const unscheduledDrafts = drafts.filter(d => !d.scheduled_for);

  const schedulePost = async (postId: string, dateTime: string) => {
    setScheduling(postId);
    try {
      const { error } = await supabase
        .from("blog_posts")
        .update({ scheduled_for: new Date(dateTime).toISOString() })
        .eq("id", postId);
      if (error) throw error;
      toast.success("Post scheduled!");
      queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
    } catch (err) {
      toast.error("Scheduling failed: " + (err as Error).message);
    } finally {
      setScheduling(null);
    }
  };

  const publishNow = async (postId: string) => {
    setScheduling(postId);
    try {
      const { error } = await supabase
        .from("blog_posts")
        .update({
          status: "published",
          published_at: new Date().toISOString(),
          scheduled_for: null,
        })
        .eq("id", postId);
      if (error) throw error;

      if (autoSyndicate) {
        try {
          await supabase.functions.invoke("post-to-mastodon", { body: { post_id: postId } });
        } catch {}
      }

      toast.success("Published" + (autoSyndicate ? " & syndicated!" : "!"));
      queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
    } catch (err) {
      toast.error("Publish failed: " + (err as Error).message);
    } finally {
      setScheduling(null);
    }
  };

  const removeSchedule = async (postId: string) => {
    try {
      const { error } = await supabase
        .from("blog_posts")
        .update({ scheduled_for: null })
        .eq("id", postId);
      if (error) throw error;
      toast.success("Schedule removed");
      queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
    } catch (err) {
      toast.error("Failed: " + (err as Error).message);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Clock className="w-5 h-5 text-primary" /> Scheduled Publishing
        </CardTitle>
        <CardDescription>
          Set future publish dates. Posts auto-publish with syndication triggers.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Auto-syndication toggle */}
        <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/30">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-primary" />
            <Label className="text-xs font-medium cursor-pointer">Auto-syndicate on publish (Mastodon)</Label>
          </div>
          <Switch checked={autoSyndicate} onCheckedChange={setAutoSyndicate} />
        </div>

        {/* Scheduled posts */}
        {scheduledDrafts.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              ⏰ Scheduled ({scheduledDrafts.length})
            </p>
            {scheduledDrafts.map(post => (
              <div key={post.id} className="flex items-center gap-3 p-3 rounded-lg border border-purple-500/30 bg-purple-500/5">
                <CalendarDays className="w-4 h-4 text-purple-600 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{post.title}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {new Date(post.scheduled_for).toLocaleString()}
                  </p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-[10px]"
                    onClick={() => publishNow(post.id)}
                    disabled={scheduling === post.id}
                  >
                    {scheduling === post.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3 mr-1" />}
                    Publish Now
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 text-[10px] text-muted-foreground"
                    onClick={() => removeSchedule(post.id)}
                  >
                    ✕
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Unscheduled drafts */}
        {unscheduledDrafts.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              📝 Ready to Schedule ({unscheduledDrafts.length})
            </p>
            {unscheduledDrafts.slice(0, 10).map(post => (
              <ScheduleRow
                key={post.id}
                post={post}
                scheduling={scheduling === post.id}
                onSchedule={(date) => schedulePost(post.id, date)}
                onPublishNow={() => publishNow(post.id)}
              />
            ))}
          </div>
        )}

        {drafts.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Clock className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No drafts to schedule. Generate content first.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ScheduleRow({ post, scheduling, onSchedule, onPublishNow }: {
  post: any;
  scheduling: boolean;
  onSchedule: (date: string) => void;
  onPublishNow: () => void;
}) {
  const [dateTime, setDateTime] = useState("");

  return (
    <div className="flex items-center gap-3 p-3 rounded-lg border">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{post.title}</p>
        <div className="flex items-center gap-2 mt-0.5">
          <Badge variant="outline" className="text-[9px]">{post.category}</Badge>
          {post.word_count && <span className="text-[10px] text-muted-foreground">{post.word_count} words</span>}
        </div>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <Input
          type="datetime-local"
          value={dateTime}
          onChange={e => setDateTime(e.target.value)}
          className="h-7 text-[10px] w-40"
          min={new Date().toISOString().slice(0, 16)}
        />
        <Button
          size="sm"
          variant="outline"
          className="h-7 text-[10px]"
          disabled={!dateTime || scheduling}
          onClick={() => onSchedule(dateTime)}
        >
          {scheduling ? <Loader2 className="w-3 h-3 animate-spin" /> : <CalendarDays className="w-3 h-3" />}
        </Button>
        <Button
          size="sm"
          className="h-7 text-[10px]"
          disabled={scheduling}
          onClick={onPublishNow}
        >
          <Send className="w-3 h-3" />
        </Button>
      </div>
    </div>
  );
}

import { useState } from "react";
import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bot, FileText, Sparkles, Send, Trash2, Eye, CheckCircle, Clock, AlertCircle, Loader2, Lightbulb } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const ContentAdmin = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("posts");

  const { data: posts = [], isLoading: postsLoading } = useQuery({
    queryKey: ["admin-blog-posts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: tasks = [], isLoading: tasksLoading } = useQuery({
    queryKey: ["ai-tasks"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ai_content_tasks")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data;
    },
  });

  const generateBlog = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("ai-blog-worker", {
        body: { action: "generate_blog" },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      toast.success(`Blog post "${data.post?.title}" generated!`);
      queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
      queryClient.invalidateQueries({ queryKey: ["ai-tasks"] });
    },
    onError: (err) => toast.error("Failed to generate: " + (err as Error).message),
  });

  const generateSuggestions = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("ai-blog-worker", {
        body: { action: "generate_suggestions" },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast.success("Content suggestions generated!");
      queryClient.invalidateQueries({ queryKey: ["ai-tasks"] });
    },
    onError: (err) => toast.error("Failed: " + (err as Error).message),
  });

  const weeklyBatch = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("ai-blog-worker", {
        body: { action: "weekly_batch" },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      toast.success(`Weekly batch complete! Post: "${data.post?.title}"`);
      queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
      queryClient.invalidateQueries({ queryKey: ["ai-tasks"] });
    },
    onError: (err) => toast.error("Batch failed: " + (err as Error).message),
  });

  const publishPost = useMutation({
    mutationFn: async (postId: string) => {
      const { error } = await supabase
        .from("blog_posts")
        .update({ status: "published", published_at: new Date().toISOString() })
        .eq("id", postId);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Post published!");
      queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
    },
  });

  const deletePost = useMutation({
    mutationFn: async (postId: string) => {
      const { error } = await supabase.from("blog_posts").delete().eq("id", postId);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Post deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
    },
  });

  const statusIcon = (status: string) => {
    switch (status) {
      case "published": return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "draft": return <Clock className="w-4 h-4 text-yellow-500" />;
      case "failed": return <AlertCircle className="w-4 h-4 text-red-500" />;
      case "processing": return <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />;
      case "completed": return <CheckCircle className="w-4 h-4 text-green-500" />;
      default: return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const drafts = posts.filter((p: any) => p.status === "draft");
  const published = posts.filter((p: any) => p.status === "published");
  const suggestionTasks = tasks.filter((t: any) => t.task_type === "content_suggestion" && t.status === "completed");

  const isGenerating = generateBlog.isPending || generateSuggestions.isPending || weeklyBatch.isPending;

  return (
    <div className="min-h-screen">
      <Helmet>
        <title>Content Admin | AI Blog Worker</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <Header />

      <section className="pt-24 lg:pt-8 pb-8 bg-gradient-to-br from-primary/10 to-background">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-4">
              <Bot className="w-8 h-8 text-accent" />
              <h1 className="text-3xl md:text-4xl font-bold">AI Content Worker</h1>
            </div>
            <p className="text-muted-foreground text-lg">
              Generate, review, and publish AI-powered content for your blog.
            </p>
          </div>
        </div>
      </section>

      {/* Action Buttons */}
      <section className="py-6 border-b border-border">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto flex flex-wrap gap-3">
            <Button
              onClick={() => generateBlog.mutate()}
              disabled={isGenerating}
              className="bg-accent hover:bg-accent/90"
            >
              {generateBlog.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <FileText className="w-4 h-4 mr-2" />}
              Generate Blog Post
            </Button>
            <Button
              onClick={() => generateSuggestions.mutate()}
              disabled={isGenerating}
              variant="outline"
            >
              {generateSuggestions.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Lightbulb className="w-4 h-4 mr-2" />}
              Get Content Ideas
            </Button>
            <Button
              onClick={() => weeklyBatch.mutate()}
              disabled={isGenerating}
              variant="secondary"
            >
              {weeklyBatch.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
              Run Weekly Batch
            </Button>
          </div>
        </div>
      </section>

      {/* Content Tabs */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-6">
                <TabsTrigger value="posts">
                  Drafts ({drafts.length})
                </TabsTrigger>
                <TabsTrigger value="published">
                  Published ({published.length})
                </TabsTrigger>
                <TabsTrigger value="suggestions">
                  Ideas ({suggestionTasks.length})
                </TabsTrigger>
                <TabsTrigger value="activity">
                  Activity Log
                </TabsTrigger>
              </TabsList>

              {/* Drafts */}
              <TabsContent value="posts" className="space-y-4">
                {postsLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                  </div>
                ) : drafts.length === 0 ? (
                  <Card className="border-dashed">
                    <CardContent className="py-12 text-center text-muted-foreground">
                      <FileText className="w-12 h-12 mx-auto mb-4 opacity-30" />
                      <p>No drafts yet. Generate a blog post to get started!</p>
                    </CardContent>
                  </Card>
                ) : (
                  drafts.map((post: any) => (
                    <Card key={post.id} className="border-2">
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              {statusIcon(post.status)}
                              <Badge variant="secondary">{post.category}</Badge>
                            </div>
                            <CardTitle className="text-lg">{post.title}</CardTitle>
                            <CardDescription>{post.excerpt}</CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        {post.social_caption && (
                          <div className="mb-3 p-3 bg-muted/50 rounded-lg">
                            <p className="text-xs font-medium text-muted-foreground mb-1">Social Caption:</p>
                            <p className="text-sm">{post.social_caption}</p>
                          </div>
                        )}
                        {post.email_summary && (
                          <div className="mb-3 p-3 bg-muted/50 rounded-lg">
                            <p className="text-xs font-medium text-muted-foreground mb-1">Email Summary:</p>
                            <p className="text-sm">{post.email_summary}</p>
                          </div>
                        )}
                        <div className="flex gap-2 mt-4">
                          <Button
                            size="sm"
                            onClick={() => publishPost.mutate(post.id)}
                            className="bg-accent hover:bg-accent/90"
                          >
                            <Send className="w-4 h-4 mr-1" /> Publish
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => window.open(`/blog/${post.slug}`, "_blank")}
                          >
                            <Eye className="w-4 h-4 mr-1" /> Preview
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => deletePost.mutate(post.id)}
                          >
                            <Trash2 className="w-4 h-4 mr-1" /> Delete
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>

              {/* Published */}
              <TabsContent value="published" className="space-y-4">
                {published.length === 0 ? (
                  <Card className="border-dashed">
                    <CardContent className="py-12 text-center text-muted-foreground">
                      <CheckCircle className="w-12 h-12 mx-auto mb-4 opacity-30" />
                      <p>No published posts yet.</p>
                    </CardContent>
                  </Card>
                ) : (
                  published.map((post: any) => (
                    <Card key={post.id} className="border-2">
                      <CardHeader className="pb-2">
                        <div className="flex items-center gap-2 mb-1">
                          {statusIcon(post.status)}
                          <Badge variant="secondary">{post.category}</Badge>
                          {post.auto_publish && <Badge variant="outline" className="text-xs">Auto-published</Badge>}
                        </div>
                        <CardTitle className="text-lg">{post.title}</CardTitle>
                        <CardDescription>
                          Published {post.published_at ? new Date(post.published_at).toLocaleDateString() : ""}
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  ))
                )}
              </TabsContent>

              {/* Ideas/Suggestions */}
              <TabsContent value="suggestions" className="space-y-4">
                {suggestionTasks.length === 0 ? (
                  <Card className="border-dashed">
                    <CardContent className="py-12 text-center text-muted-foreground">
                      <Lightbulb className="w-12 h-12 mx-auto mb-4 opacity-30" />
                      <p>No content suggestions yet. Click "Get Content Ideas" to generate some!</p>
                    </CardContent>
                  </Card>
                ) : (
                  suggestionTasks.map((task: any) => (
                    <Card key={task.id} className="border-2">
                      <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                          <Lightbulb className="w-5 h-5 text-accent" />
                          Content Ideas — {new Date(task.created_at).toLocaleDateString()}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {task.output_data?.suggestions?.map((s: any, i: number) => (
                          <div key={i} className="p-3 bg-muted/50 rounded-lg">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant="secondary" className="text-xs">{s.category}</Badge>
                              <Badge variant={s.priority === "high" ? "destructive" : "outline"} className="text-xs">
                                {s.priority}
                              </Badge>
                            </div>
                            <p className="font-medium">{s.title}</p>
                            <p className="text-sm text-muted-foreground">{s.description}</p>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>

              {/* Activity Log */}
              <TabsContent value="activity" className="space-y-3">
                {tasksLoading ? (
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-muted-foreground" />
                ) : tasks.length === 0 ? (
                  <Card className="border-dashed">
                    <CardContent className="py-12 text-center text-muted-foreground">
                      <p>No activity yet.</p>
                    </CardContent>
                  </Card>
                ) : (
                  tasks.map((task: any) => (
                    <div key={task.id} className="flex items-center gap-3 p-3 border rounded-lg">
                      {statusIcon(task.status)}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{task.task_type.replace("_", " ")}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {task.error_message || (task.output_data?.title || task.status)}
                        </p>
                      </div>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(task.created_at).toLocaleString()}
                      </span>
                    </div>
                  ))
                )}
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ContentAdmin;

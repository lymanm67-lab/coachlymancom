import { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { attachAuthorProfiles } from "@/lib/memberDirectory";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, MessageSquare, Pin, Clock, Plus, Send, Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const ForumPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [community, setCommunity] = useState<any>(null);
  const [threads, setThreads] = useState<any[]>([]);
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");
  const [posting, setPosting] = useState(false);

  // Thread detail state
  const [activeThread, setActiveThread] = useState<any>(null);
  const [replies, setReplies] = useState<any[]>([]);
  const [replyText, setReplyText] = useState("");
  const [replying, setReplying] = useState(false);

  const loadThreads = useCallback(async (communityId: string) => {
    const { data } = await supabase
      .from("forum_threads")
      .select("*")
      .eq("community_id", communityId)
      .order("is_pinned", { ascending: false })
      .order("last_reply_at", { ascending: false });
    setThreads(await attachAuthorProfiles(data));
  }, []);

  const loadReplies = useCallback(async (threadId: string) => {
    const { data } = await supabase
      .from("forum_replies")
      .select("*")
      .eq("thread_id", threadId)
      .order("created_at", { ascending: true });
    setReplies(await attachAuthorProfiles(data));
  }, []);

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { navigate("/login"); return; }
      setUserId(user.id);

      const { data: comm } = await supabase
        .from("communities")
        .select("*")
        .eq("slug", slug)
        .single();
      if (!comm) { navigate("/network/communities"); return; }
      setCommunity(comm);
      await loadThreads(comm.id);
      setLoading(false);
    };
    init();
  }, [slug, navigate, loadThreads]);

  const handleCreateThread = async () => {
    if (!newTitle.trim() || !newBody.trim() || !community) return;
    setPosting(true);
    const { error } = await supabase.from("forum_threads").insert({
      community_id: community.id,
      author_id: userId,
      title: newTitle.trim(),
      body: newBody.trim(),
    });
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      setNewTitle("");
      setNewBody("");
      setShowNew(false);
      await loadThreads(community.id);
      toast({ title: "Thread created!" });
    }
    setPosting(false);
  };

  const handleReply = async () => {
    if (!replyText.trim() || !activeThread) return;
    setReplying(true);
    const { error } = await supabase.from("forum_replies").insert({
      thread_id: activeThread.id,
      author_id: userId,
      body: replyText.trim(),
    });
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      setReplyText("");
      await loadReplies(activeThread.id);
    }
    setReplying(false);
  };

  const openThread = async (thread: any) => {
    setActiveThread(thread);
    await loadReplies(thread.id);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="pt-24 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{community?.name} Forum | Coach Lyman Network</title>
        <meta name="description" content={`Discussion forum for ${community?.name} community.`} />
      </Helmet>
      <Header />

      <main className="pt-20 pb-16">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="flex items-center gap-3 mb-6">
            <Button variant="ghost" size="icon" onClick={() => activeThread ? setActiveThread(null) : navigate(`/network/communities/${slug}`)}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-heading font-bold text-foreground">
                {activeThread ? activeThread.title : `${community?.name} Forum`}
              </h1>
              <p className="text-sm text-muted-foreground">
                {activeThread ? `${activeThread.reply_count || 0} replies` : `${threads.length} discussion threads`}
              </p>
            </div>
          </div>

          {/* Thread list */}
          {!activeThread && (
            <>
              <div className="flex justify-end mb-4">
                <Button onClick={() => setShowNew(!showNew)} className="gap-2 bg-accent text-accent-foreground hover:bg-accent/90">
                  <Plus className="w-4 h-4" /> New Thread
                </Button>
              </div>

              {showNew && (
                <Card className="mb-6 border-accent/30">
                  <CardContent className="p-4 space-y-3">
                    <Input placeholder="Thread title..." value={newTitle} onChange={e => setNewTitle(e.target.value)} />
                    <Textarea placeholder="What's on your mind?" rows={4} value={newBody} onChange={e => setNewBody(e.target.value)} />
                    <div className="flex gap-2 justify-end">
                      <Button variant="ghost" onClick={() => setShowNew(false)}>Cancel</Button>
                      <Button onClick={handleCreateThread} disabled={posting} className="gap-2 bg-accent text-accent-foreground">
                        {posting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        Post
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="space-y-3">
                {threads.map(t => (
                  <Card
                    key={t.id}
                    className="cursor-pointer hover:shadow-md transition-shadow border-border/40"
                    onClick={() => openThread(t)}
                  >
                    <CardContent className="p-4 flex items-start gap-4">
                      <Avatar className="w-10 h-10 mt-0.5">
                        <AvatarFallback className="bg-accent/10 text-accent text-sm font-bold">
                          {(t.profiles?.display_name || "?")[0].toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {t.is_pinned && <Pin className="w-3.5 h-3.5 text-accent" />}
                          <h3 className="font-semibold text-foreground truncate">{t.title}</h3>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2">{t.body}</p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                          <span>{t.profiles?.display_name || "Member"}</span>
                          <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" /> {t.reply_count || 0}</span>
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {formatDistanceToNow(new Date(t.last_reply_at || t.created_at), { addSuffix: true })}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {threads.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">No threads yet. Start the conversation!</p>
                )}
              </div>
            </>
          )}

          {/* Thread detail */}
          {activeThread && (
            <div className="space-y-4">
              <Card className="border-accent/20">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <Avatar className="w-9 h-9">
                      <AvatarFallback className="bg-accent/10 text-accent text-sm font-bold">
                        {(activeThread.profiles?.display_name || "?")[0].toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <span className="text-sm font-medium text-foreground">{activeThread.profiles?.display_name || "Member"}</span>
                      <span className="text-xs text-muted-foreground ml-2">
                        {formatDistanceToNow(new Date(activeThread.created_at), { addSuffix: true })}
                      </span>
                    </div>
                    {activeThread.is_pinned && <Badge variant="secondary" className="ml-auto">Pinned</Badge>}
                  </div>
                  <p className="text-foreground whitespace-pre-wrap">{activeThread.body}</p>
                </CardContent>
              </Card>

              {/* Replies */}
              <div className="space-y-3 pl-4 border-l-2 border-border/40">
                {replies.map(r => (
                  <div key={r.id} className="flex gap-3">
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="bg-muted text-muted-foreground text-xs font-bold">
                        {(r.profiles?.display_name || "?")[0].toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-foreground">{r.profiles?.display_name || "Member"}</span>
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(r.created_at), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-sm text-foreground mt-1 whitespace-pre-wrap">{r.body}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Reply input */}
              {!activeThread.is_locked && (
                <div className="flex gap-2 pt-2">
                  <Textarea
                    placeholder="Write a reply..."
                    rows={2}
                    value={replyText}
                    onChange={e => setReplyText(e.target.value)}
                    className="flex-1"
                  />
                  <Button onClick={handleReply} disabled={replying || !replyText.trim()} size="icon" className="bg-accent text-accent-foreground self-end">
                    {replying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default ForumPage;

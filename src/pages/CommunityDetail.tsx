import React, { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Heart, MessageCircle, Pin, Send, Loader2, Users, Search } from "lucide-react";
import { motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";

const CommunityDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [community, setCommunity] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [isMember, setIsMember] = useState(false);
  const [userId, setUserId] = useState("");
  const [newPost, setNewPost] = useState("");
  const [posting, setPosting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [showComments, setShowComments] = useState<Record<string, boolean>>({});
  const [comments, setComments] = useState<Record<string, any[]>>({});
  const [replyingTo, setReplyingTo] = useState<Record<string, string | null>>({});
  const [reactionCounts, setReactionCounts] = useState<Record<string, Record<string, number>>>({});
  const [commentCounts, setCommentCounts] = useState<Record<string, number>>({});
  const [userReactions, setUserReactions] = useState<Record<string, string[]>>({});
  const [showEmojiPicker, setShowEmojiPicker] = useState<string | null>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [showMembers, setShowMembers] = useState(false);
  const [memberSearch, setMemberSearch] = useState("");

  const EMOJI_OPTIONS = ["👍", "❤️", "🔥", "💡", "🙌"];

  const loadPosts = useCallback(async (communityId: string) => {
    const { data } = await supabase
      .from("community_posts")
      .select("*, profiles!community_posts_author_id_fkey(display_name, avatar_url)")
      .eq("community_id", communityId)
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false });
    setPosts(data || []);

    // Load reaction counts and user's own reactions
    if (data && data.length > 0) {
      const postIds = data.map((p: any) => p.id);
      const [countsRes, userRes, commentsRes] = await Promise.all([
        supabase.from("post_reactions").select("post_id, reaction_type").in("post_id", postIds),
        supabase.from("post_reactions").select("post_id, reaction_type").in("post_id", postIds).eq("user_id", userId || ""),
        supabase.from("post_comments").select("post_id").in("post_id", postIds),
      ]);
      const counts: Record<string, Record<string, number>> = {};
      (countsRes.data || []).forEach((r: any) => {
        if (!counts[r.post_id]) counts[r.post_id] = {};
        counts[r.post_id][r.reaction_type] = (counts[r.post_id][r.reaction_type] || 0) + 1;
      });
      setReactionCounts(counts);
      const userReacted: Record<string, string[]> = {};
      (userRes.data || []).forEach((r: any) => {
        if (!userReacted[r.post_id]) userReacted[r.post_id] = [];
        if (!userReacted[r.post_id].includes(r.reaction_type)) userReacted[r.post_id].push(r.reaction_type);
      });
      setUserReactions(userReacted);
      const cCounts: Record<string, number> = {};
      (commentsRes.data || []).forEach((r: any) => {
        cCounts[r.post_id] = (cCounts[r.post_id] || 0) + 1;
      });
      setCommentCounts(cCounts);
    }
  }, [userId]);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { navigate("/login"); return; }
      setUserId(user.id);

      const { data: comm } = await supabase.from("communities").select("*").eq("slug", slug).single();
      if (!comm) { navigate("/network/communities"); return; }
      setCommunity(comm);

      const { data: membership } = await supabase
        .from("community_members")
        .select("id")
        .eq("community_id", comm.id)
        .eq("user_id", user.id)
        .maybeSingle();
      setIsMember(!!membership);

      if (membership) {
        await loadPosts(comm.id);
        // Load community members
        const { data: membersData } = await supabase
          .from("community_members")
          .select("user_id, role, joined_at")
          .eq("community_id", comm.id)
          .order("joined_at", { ascending: true })
          .limit(50);
        
        // Fetch profiles for these members
        if (membersData && membersData.length > 0) {
          const memberIds = membersData.map((m: any) => m.user_id);
          const { data: profilesData } = await supabase
            .from("profiles")
            .select("user_id, display_name, avatar_url, primary_pathway")
            .in("user_id", memberIds);
          
          const profileMap = new Map((profilesData || []).map((p: any) => [p.user_id, p]));
          const enriched = membersData.map((m: any) => ({
            ...m,
            profiles: profileMap.get(m.user_id) || null,
          }));
          setMembers(enriched);
        } else {
          setMembers([]);
        }
      }
      setLoading(false);
    };
    load();
  }, [slug, navigate, loadPosts]);

  // Realtime subscriptions for posts, reactions, and comments
  useEffect(() => {
    if (!community?.id || !isMember) return;

    const channel = supabase
      .channel(`community-${community.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "community_posts", filter: `community_id=eq.${community.id}` },
        () => { loadPosts(community.id); }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "post_reactions" },
        () => { loadPosts(community.id); }
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "post_comments" },
        (payload) => {
          const newComment = payload.new as any;
          // Fetch the full comment with profile info
          supabase
            .from("post_comments")
            .select("*, profiles!post_comments_author_id_fkey(display_name, avatar_url)")
            .eq("id", newComment.id)
            .single()
            .then(({ data }) => {
              if (data) {
                setComments(prev => {
                  const existing = prev[data.post_id] || [];
                  if (existing.some((c: any) => c.id === data.id)) return prev;
                  return { ...prev, [data.post_id]: [...existing, data] };
                });
              }
            });
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [community?.id, isMember, loadPosts]);

  const handleJoin = async () => {
    if (!community) return;
    const { error } = await supabase.from("community_members").insert({ community_id: community.id, user_id: userId });
    if (error) {
      toast({ title: "Failed to join", description: error.message, variant: "destructive" });
      return;
    }
    setIsMember(true);
    await loadPosts(community.id);
    toast({ title: "Welcome to the community!" });
  };

  const handlePost = async () => {
    if (!newPost.trim() || !community) return;
    setPosting(true);
    const { error } = await supabase.from("community_posts").insert({
      community_id: community.id,
      author_id: userId,
      content: newPost.trim(),
    });
    if (error) {
      toast({ title: "Failed to post", description: error.message, variant: "destructive" });
    } else {
      setNewPost("");
    }
    setPosting(false);
  };

  const handleReaction = async (postId: string, emoji: string = "👍") => {
    const alreadyReacted = (userReactions[postId] || []).includes(emoji);
    // Optimistic update
    setUserReactions(prev => {
      const current = prev[postId] || [];
      return { ...prev, [postId]: alreadyReacted ? current.filter(e => e !== emoji) : [...current, emoji] };
    });
    setReactionCounts(prev => {
      const postCounts = { ...(prev[postId] || {}) };
      postCounts[emoji] = Math.max((postCounts[emoji] || 0) + (alreadyReacted ? -1 : 1), 0);
      if (postCounts[emoji] === 0) delete postCounts[emoji];
      return { ...prev, [postId]: postCounts };
    });
    setShowEmojiPicker(null);

    if (alreadyReacted) {
      await supabase.from("post_reactions").delete()
        .eq("post_id", postId).eq("user_id", userId).eq("reaction_type", emoji);
    } else {
      await supabase.from("post_reactions").insert(
        { post_id: postId, user_id: userId, reaction_type: emoji }
      );
      // Notify post author about the reaction
      const post = posts.find((p: any) => p.id === postId);
      if (post && post.author_id !== userId) {
        const { data: profile } = await supabase
          .from("profiles").select("display_name").eq("user_id", userId).single();
        const name = profile?.display_name || "Someone";
        await supabase.from("notifications").insert({
          user_id: post.author_id,
          type: "reaction",
          title: `${name} reacted ${emoji} to your post`,
          body: post.content?.slice(0, 80),
          link: `/network/communities/${slug || ""}`,
          actor_id: userId,
          post_id: postId,
        } as any);
      }
    }
  };

  const toggleComments = async (postId: string) => {
    setShowComments(prev => ({ ...prev, [postId]: !prev[postId] }));
    if (!comments[postId]) {
      const { data } = await supabase
        .from("post_comments")
        .select("*, profiles!post_comments_author_id_fkey(display_name, avatar_url)")
        .eq("post_id", postId)
        .order("created_at");
      setComments(prev => ({ ...prev, [postId]: data || [] }));
    }
  };

  const handleComment = async (postId: string, parentId?: string | null) => {
    const inputKey = parentId || postId;
    const text = commentInputs[inputKey]?.trim();
    if (!text) return;
    const { data, error } = await supabase
      .from("post_comments")
      .insert({ post_id: postId, author_id: userId, content: text, parent_id: parentId || null })
      .select("*, profiles!post_comments_author_id_fkey(display_name, avatar_url)")
      .single();
    if (error) {
      toast({ title: "Failed", description: error.message, variant: "destructive" });
      return;
    }
    setComments(prev => ({ ...prev, [postId]: [...(prev[postId] || []), data] }));
    setCommentInputs(prev => ({ ...prev, [inputKey]: "" }));
    setReplyingTo(prev => ({ ...prev, [postId]: null }));
    // Update comment count
    setCommentCounts(prev => ({ ...prev, [postId]: (prev[postId] || 0) + 1 }));

    // Send notification to the parent comment author or post author
    const senderName = data.profiles?.display_name || "Someone";
    const communitySlug = slug || "";
    if (parentId) {
      // Replying to a comment — notify the comment author
      const parentComment = (comments[postId] || []).find((c: any) => c.id === parentId);
      if (parentComment && parentComment.author_id !== userId) {
        await supabase.from("notifications").insert({
          user_id: parentComment.author_id,
          type: "reply",
          title: `${senderName} replied to your comment`,
          body: text.slice(0, 100),
          link: `/network/communities/${communitySlug}`,
          actor_id: userId,
          post_id: postId,
          comment_id: data.id,
        } as any);
      }
    } else {
      // Top-level comment — notify the post author
      const post = posts.find((p: any) => p.id === postId);
      if (post && post.author_id !== userId) {
        await supabase.from("notifications").insert({
          user_id: post.author_id,
          type: "comment",
          title: `${senderName} commented on your post`,
          body: text.slice(0, 100),
          link: `/network/communities/${communitySlug}`,
          actor_id: userId,
          post_id: postId,
          comment_id: data.id,
        } as any);
      }
    }
  };

  const buildCommentTree = (flatComments: any[]) => {
    const map = new Map<string, any>();
    const roots: any[] = [];
    flatComments.forEach(c => map.set(c.id, { ...c, replies: [] }));
    flatComments.forEach(c => {
      const node = map.get(c.id)!;
      if (c.parent_id && map.has(c.parent_id)) {
        map.get(c.parent_id)!.replies.push(node);
      } else {
        roots.push(node);
      }
    });
    return roots;
  };

  const renderCommentTree = (nodes: any[], postId: string, depth: number): React.ReactNode => {
    return nodes.map(comment => (
      <div key={comment.id} className={depth > 0 ? "ml-6 pl-2 border-l border-border/30" : ""}>
        <div className="flex items-start gap-2 group">
          <Avatar className="w-6 h-6 shrink-0">
            <AvatarImage src={comment.profiles?.avatar_url} />
            <AvatarFallback className="text-[10px] bg-muted">
              {(comment.profiles?.display_name || "U").charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-foreground">
                {comment.profiles?.display_name}
              </span>
              <span className="text-[10px] text-muted-foreground">
                {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
              </span>
            </div>
            <p className="text-xs text-foreground/80 mt-0.5">{comment.content}</p>
            {depth < 3 && (
              <button
                onClick={() => setReplyingTo(prev => ({
                  ...prev,
                  [postId]: prev[postId] === comment.id ? null : comment.id
                }))}
                className="text-[10px] text-muted-foreground hover:text-accent mt-1 transition-colors"
              >
                {replyingTo[postId] === comment.id ? "Cancel" : "Reply"}
              </button>
            )}
            {replyingTo[postId] === comment.id && (
              <div className="flex gap-2 mt-2">
                <input
                  value={commentInputs[comment.id] || ""}
                  onChange={e => setCommentInputs(prev => ({ ...prev, [comment.id]: e.target.value }))}
                  placeholder={`Reply to ${comment.profiles?.display_name}...`}
                  className="flex-1 text-xs bg-muted/50 border border-border/50 rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-accent"
                  maxLength={500}
                  autoFocus
                  onKeyDown={e => e.key === "Enter" && handleComment(postId, comment.id)}
                />
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleComment(postId, comment.id)}
                  className="h-7 px-2"
                >
                  <Send className="w-3 h-3" />
                </Button>
              </div>
            )}
          </div>
        </div>
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-2 space-y-2">
            {renderCommentTree(comment.replies, postId, depth + 1)}
          </div>
        )}
      </div>
    ));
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

  if (!community) return null;

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{community.name} | Coach Lyman Leadership Network</title>
      </Helmet>
      <Header />

      <main className="pt-20 pb-16">
        {/* Community Header */}
        <section className="border-b border-border/30" style={{ backgroundColor: `${community.color}08` }}>
          <div className="container mx-auto px-4 py-6">
            <Link to="/network/communities" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4">
              <ArrowLeft className="w-3.5 h-3.5" /> Communities
            </Link>
            <h1 className="text-2xl md:text-3xl font-heading font-bold" style={{ color: community.color }}>
              {community.name}
            </h1>
             <p className="text-muted-foreground mt-1">{community.description}</p>
             {isMember && (
               <Link
                 to={`/network/communities/${slug}/forum`}
                 className="inline-flex items-center gap-1.5 mt-3 text-sm font-medium hover:underline"
                 style={{ color: community.color }}
               >
                 <MessageCircle className="w-4 h-4" /> Discussion Forum
               </Link>
             )}
           </div>
         </section>

        <div className="container mx-auto px-4 py-6">
          <div className="flex gap-6">
          {/* Main feed */}
          <div className="flex-1 max-w-3xl">
          {!isMember ? (
            <Card className="text-center py-12">
              <CardContent>
                <p className="text-lg font-heading mb-4">Join this community to see discussions and participate.</p>
                <Button onClick={handleJoin} size="lg">Join {community.name}</Button>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* New Post */}
              <Card className="mb-6">
                <CardContent className="py-4 space-y-3">
                  <Textarea
                    value={newPost}
                    onChange={e => setNewPost(e.target.value)}
                    placeholder="Share something with the community..."
                    className="min-h-[80px]"
                    maxLength={2000}
                  />
                  <div className="flex justify-end">
                    <Button onClick={handlePost} disabled={posting || !newPost.trim()} size="sm" className="gap-2">
                      {posting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                      Post
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Posts Feed */}
              {posts.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center text-muted-foreground">
                    <p>No posts yet. Be the first to start a discussion!</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {posts.map((post, i) => (
                    <motion.div
                      key={post.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <Card className="border-border/50">
                        <CardContent className="py-4">
                          {post.is_pinned && (
                            <Badge variant="secondary" className="mb-2 text-[10px] gap-1">
                              <Pin className="w-2.5 h-2.5" /> Pinned
                            </Badge>
                          )}
                          <div className="flex items-start gap-3">
                            <Avatar className="w-9 h-9 shrink-0">
                              <AvatarImage src={post.profiles?.avatar_url} />
                              <AvatarFallback className="text-xs bg-muted">
                                {(post.profiles?.display_name || "U").charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-foreground">
                                  {post.profiles?.display_name || "Member"}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
                                </span>
                              </div>
                              <p className="text-sm text-foreground/90 mt-1 whitespace-pre-wrap">{post.content}</p>

                              {/* Reactions */}
                              <div className="flex items-center gap-1.5 mt-3 flex-wrap">
                                {/* Show existing reaction pills */}
                                {Object.entries(reactionCounts[post.id] || {}).map(([emoji, count]) => (
                                  <button
                                    key={emoji}
                                    onClick={() => handleReaction(post.id, emoji)}
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border transition-colors ${
                                      (userReactions[post.id] || []).includes(emoji)
                                        ? "border-accent bg-accent/10 text-accent font-semibold"
                                        : "border-border bg-muted/50 text-muted-foreground hover:border-accent/50"
                                    }`}
                                  >
                                    <span>{emoji}</span>
                                    <span>{count}</span>
                                  </button>
                                ))}
                                {/* Add reaction button */}
                                <div className="relative">
                                  <button
                                    onClick={() => setShowEmojiPicker(showEmojiPicker === post.id ? null : post.id)}
                                    className="inline-flex items-center justify-center w-7 h-7 rounded-full border border-dashed border-border text-muted-foreground hover:border-accent hover:text-accent transition-colors text-xs"
                                    aria-label="Add reaction"
                                  >
                                    +
                                  </button>
                                  {showEmojiPicker === post.id && (
                                    <div className="absolute bottom-full left-0 mb-1 flex items-center gap-1 bg-popover border border-border rounded-lg shadow-lg p-1.5 z-10">
                                      {EMOJI_OPTIONS.map(emoji => (
                                        <button
                                          key={emoji}
                                          onClick={() => handleReaction(post.id, emoji)}
                                          className={`w-8 h-8 rounded-md flex items-center justify-center text-base hover:bg-accent/10 transition-colors ${
                                            (userReactions[post.id] || []).includes(emoji) ? "bg-accent/15 ring-1 ring-accent" : ""
                                          }`}
                                        >
                                          {emoji}
                                        </button>
                                      ))}
                                    </div>
                                  )}
                                </div>

                                <span className="mx-1" />
                                <button
                                  onClick={() => toggleComments(post.id)}
                                  className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-accent transition-colors"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                  {commentCounts[post.id] ? `${commentCounts[post.id]} ` : ""}{showComments[post.id] ? "Hide" : "Comment"}
                                </button>
                              </div>

                              {/* Comments */}
                              {showComments[post.id] && (
                                <div className="mt-3 pl-2 border-l-2 border-border/50 space-y-3">
                                  {renderCommentTree(buildCommentTree(comments[post.id] || []), post.id, 0)}
                                  {/* Top-level comment input (when not replying to a specific comment) */}
                                  {!replyingTo[post.id] && (
                                    <div className="flex gap-2">
                                      <input
                                        value={commentInputs[post.id] || ""}
                                        onChange={e => setCommentInputs(prev => ({ ...prev, [post.id]: e.target.value }))}
                                        placeholder="Write a comment..."
                                        className="flex-1 text-xs bg-muted/50 border border-border/50 rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-accent"
                                        maxLength={500}
                                        onKeyDown={e => e.key === "Enter" && handleComment(post.id)}
                                      />
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => handleComment(post.id)}
                                        className="h-7 px-2"
                                      >
                                        <Send className="w-3 h-3" />
                                      </Button>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              )}
            </>
          )}
          </div>

          {/* Members Sidebar */}
          {isMember && (
            <>
              {/* Mobile toggle */}
              <button
                onClick={() => setShowMembers(!showMembers)}
                className="lg:hidden fixed bottom-20 right-4 z-30 flex items-center gap-2 px-3 py-2 rounded-full bg-accent text-accent-foreground shadow-lg text-sm font-semibold"
              >
                <Users className="w-4 h-4" />
                {members.length}
              </button>

              <aside className={`${showMembers ? "fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:relative lg:bg-transparent lg:backdrop-blur-none" : "hidden"} lg:block lg:w-64 lg:shrink-0`}>
                <div className={`${showMembers ? "ml-auto w-72 h-full bg-background border-l border-border p-4 overflow-y-auto" : ""} lg:sticky lg:top-16 lg:w-full lg:p-0`}>
                  {showMembers && (
                    <button onClick={() => setShowMembers(false)} className="lg:hidden mb-3 text-sm text-muted-foreground hover:text-foreground">
                      ← Back
                    </button>
                  )}
                  <Card className="border-border/50">
                    <CardContent className="py-4">
                      <div className="flex items-center gap-2 mb-4">
                        <Users className="w-4 h-4 text-muted-foreground" />
                        <h3 className="text-sm font-semibold">Members · {members.length + (community?.member_count_offset || 0)}</h3>
                      </div>
                      <div className="relative mb-3">
                        <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                        <input
                          value={memberSearch}
                          onChange={e => setMemberSearch(e.target.value)}
                          placeholder="Search members…"
                          className="w-full text-xs bg-muted/50 border border-border/50 rounded-md pl-7 pr-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-accent placeholder:text-muted-foreground/60"
                        />
                      </div>
                      <div className="space-y-2.5">
                        {members.filter((m: any) => {
                          if (!memberSearch.trim()) return true;
                          const name = (m.profiles?.display_name || "").toLowerCase();
                          return name.includes(memberSearch.trim().toLowerCase());
                        }).map((m: any, i: number) => {
                          // Simulate online status — first ~40% are "online"
                          const isOnline = i < Math.ceil(members.length * 0.4);
                          const profile = m.profiles;
                          const name = profile?.display_name || "Member";
                          return (
                            <div key={m.user_id} className="flex items-center gap-2.5">
                              <div className="relative">
                                <Avatar className="w-7 h-7">
                                  <AvatarImage src={profile?.avatar_url} />
                                  <AvatarFallback className="text-[10px] bg-muted">{name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-background ${isOnline ? "bg-emerald-500" : "bg-muted-foreground/40"}`} />
                              </div>
                              <div className="min-w-0 flex-1">
                                <Link to="/network/profile" state={{ viewUserId: m.user_id }} className="text-xs font-medium truncate hover:text-accent transition-colors cursor-pointer block">{name}</Link>
                                {m.role !== "member" && (
                                  <span className="text-[10px] text-accent capitalize">{m.role}</span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </aside>
            </>
          )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default CommunityDetail;

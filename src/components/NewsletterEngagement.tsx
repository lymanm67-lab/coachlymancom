import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Heart, ThumbsUp, MessageCircle, Trash2 } from "lucide-react";

type ReactionKind = "like" | "heart";

interface Comment {
  id: string;
  display_name: string;
  body: string;
  created_at: string;
}

function getFingerprint(): string {
  const key = "cl_fp";
  let fp = localStorage.getItem(key);
  if (!fp) {
    fp = crypto.randomUUID();
    localStorage.setItem(key, fp);
  }
  return fp;
}

function formatWhen(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function NewsletterEngagement({ slug }: { slug: string }) {
  const fingerprint = typeof window !== "undefined" ? getFingerprint() : "";
  const [counts, setCounts] = useState<Record<ReactionKind, number>>({ like: 0, heart: 0 });
  const [mine, setMine] = useState<Record<ReactionKind, boolean>>({ like: false, heart: false });
  const [comments, setComments] = useState<Comment[]>([]);
  const [myCommentIds, setMyCommentIds] = useState<Set<string>>(new Set());
  const [userId, setUserId] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user ?? null;
      setUserId(u?.id ?? null);
      setUserName(
        (u?.user_metadata?.full_name as string) ||
          (u?.user_metadata?.name as string) ||
          (u?.email ? u.email.split("@")[0] : ""),
      );
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      const u = session?.user ?? null;
      setUserId(u?.id ?? null);
      setUserName(
        (u?.user_metadata?.full_name as string) ||
          (u?.user_metadata?.name as string) ||
          (u?.email ? u.email.split("@")[0] : ""),
      );
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function loadReactions() {
    // Reader fingerprints stay private: counts come from kinds only, and
    // "mine" is looked up with this browser's own fingerprint.
    const [{ data }, { data: myKinds }] = await Promise.all([
      supabase.from("newsletter_reactions").select("kind").eq("slug", slug),
      supabase.rpc("my_newsletter_reactions" as any, { _slug: slug, _fingerprint: fingerprint }),
    ]);
    const c: Record<ReactionKind, number> = { like: 0, heart: 0 };
    const m: Record<ReactionKind, boolean> = { like: false, heart: false };
    (data ?? []).forEach((r: { kind: string }) => {
      if (r.kind === "like" || r.kind === "heart") c[r.kind]++;
    });
    ((myKinds as string[] | null) ?? []).forEach((k) => {
      if (k === "like" || k === "heart") m[k] = true;
    });
    setCounts(c);
    setMine(m);
  }

  async function loadComments() {
    // Author account IDs stay private; "mine" comes from a lookup scoped to the signed-in reader.
    const { data } = await supabase
      .from("newsletter_comments")
      .select("id,display_name,body,created_at")
      .eq("slug", slug)
      .order("created_at", { ascending: false });
    setComments((data as Comment[]) ?? []);
    const { data: session } = await supabase.auth.getSession();
    if (session.session) {
      const { data: ids } = await supabase.rpc("my_newsletter_comment_ids" as any, { _slug: slug });
      setMyCommentIds(new Set(((ids as string[] | null) ?? []).map(String)));
    } else {
      setMyCommentIds(new Set());
    }
  }

  useEffect(() => {
    loadReactions();
    loadComments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, userId]);

  async function toggleReaction(kind: ReactionKind) {
    if (mine[kind]) {
      const { error } = await supabase.rpc("delete_newsletter_reaction" as any, {
        _slug: slug,
        _kind: kind,
        _fingerprint: fingerprint,
      });
      if (error) {
        toast.error("Could not update reaction");
        return;
      }
      setMine((p) => ({ ...p, [kind]: false }));
      setCounts((p) => ({ ...p, [kind]: Math.max(0, p[kind] - 1) }));
    } else {
      const { error } = await supabase
        .from("newsletter_reactions")
        .insert({ slug, kind, fingerprint });
      if (error) {
        toast.error("Could not add reaction");
        return;
      }
      setMine((p) => ({ ...p, [kind]: true }));
      setCounts((p) => ({ ...p, [kind]: p[kind] + 1 }));
    }
  }

  async function submitComment(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) return;
    const trimmed = body.trim();
    if (trimmed.length < 1 || trimmed.length > 2000) {
      toast.error("Comment must be 1 to 2000 characters");
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from("newsletter_comments").insert({
      slug,
      user_id: userId,
      display_name: userName || "Reader",
      body: trimmed,
    });
    setSubmitting(false);
    if (error) {
      toast.error("Could not post comment");
      return;
    }
    setBody("");
    toast.success("Comment posted");
    loadComments();
  }

  async function deleteComment(id: string) {
    const { error } = await supabase.from("newsletter_comments").delete().eq("id", id);
    if (error) {
      toast.error("Could not delete");
      return;
    }
    setComments((p) => p.filter((c) => c.id !== id));
  }

  return (
    <section className="py-12 border-t border-border">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          {/* Reactions */}
          <div className="flex items-center gap-3 mb-10">
            <button
              type="button"
              onClick={() => toggleReaction("like")}
              aria-pressed={mine.like}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border font-body text-sm transition ${
                mine.like
                  ? "bg-primary/15 border-primary text-primary"
                  : "border-border hover:bg-card"
              }`}
            >
              <ThumbsUp className="w-4 h-4" />
              <span>{counts.like}</span>
              <span className="hidden sm:inline">Likes</span>
            </button>
            <button
              type="button"
              onClick={() => toggleReaction("heart")}
              aria-pressed={mine.heart}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border font-body text-sm transition ${
                mine.heart
                  ? "bg-rose-500/15 border-rose-500 text-rose-400"
                  : "border-border hover:bg-card"
              }`}
            >
              <Heart className={`w-4 h-4 ${mine.heart ? "fill-current" : ""}`} />
              <span>{counts.heart}</span>
              <span className="hidden sm:inline">Hearts</span>
            </button>
            <span className="ml-auto inline-flex items-center gap-2 text-sm text-muted-foreground font-body">
              <MessageCircle className="w-4 h-4" />
              {comments.length} {comments.length === 1 ? "comment" : "comments"}
            </span>
          </div>

          {/* Comment form */}
          <h2 className="font-heading text-2xl font-bold mb-4">Comments</h2>
          {userId ? (
            <form onSubmit={submitComment} className="mb-8 space-y-3">
              <Textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Share your takeaway..."
                rows={4}
                maxLength={2000}
                className="font-body"
              />
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground font-body">
                  Posting as {userName || "Reader"}
                </span>
                <Button type="submit" disabled={submitting || body.trim().length === 0} className="btn-premium font-body">
                  {submitting ? "Posting..." : "Post comment"}
                </Button>
              </div>
            </form>
          ) : (
            <div className="mb-8 p-4 rounded-xl border border-border bg-card/60 text-sm font-body">
              <Link to="/login" className="text-primary underline">
                Sign in
              </Link>{" "}
              to leave a comment. Reactions stay open to everyone.
            </div>
          )}

          {/* Comment list */}
          {comments.length === 0 ? (
            <p className="text-sm text-muted-foreground font-body">
              Be the first to comment on this issue.
            </p>
          ) : (
            <ul className="space-y-4">
              {comments.map((c) => (
                <li key={c.id} className="p-4 rounded-xl border border-border bg-card/60">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-heading font-semibold text-sm">{c.display_name}</span>
                    <span className="text-xs text-muted-foreground font-body">
                      {formatWhen(c.created_at)}
                    </span>
                  </div>
                  <p className="font-body text-sm whitespace-pre-wrap text-foreground/90">{c.body}</p>
                  {myCommentIds.has(c.id) && (
                    <button
                      type="button"
                      onClick={() => deleteComment(c.id)}
                      className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive font-body"
                    >
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

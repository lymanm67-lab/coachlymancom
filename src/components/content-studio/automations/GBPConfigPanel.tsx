import { useState, useEffect } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  Building2, Settings, Activity, MessageSquare, Star, PenTool,
  Loader2, RefreshCw, Send, BarChart3, MapPin, Phone, Globe, ChevronDown
} from "lucide-react";
import { gbpAction } from "@/lib/gbpClient";

interface Props {
  open: boolean;
  onClose: () => void;
}

interface GBPAccount {
  name: string;
  accountName?: string;
  type?: string;
}

interface GBPLocation {
  name: string;
  title: string;
  storefrontAddress?: { addressLines?: string[]; locality?: string; administrativeArea?: string };
  phoneNumbers?: { primaryPhone?: string };
  websiteUri?: string;
}

interface GBPReview {
  name?: string;
  reviewId?: string;
  reviewer?: { displayName?: string; profilePhotoUrl?: string };
  starRating?: string;
  comment?: string;
  reviewReply?: { comment?: string };
  createTime?: string;
}

interface GBPQuestion {
  name?: string;
  text?: string;
  author?: { displayName?: string };
  topAnswers?: { text?: string }[];
  createTime?: string;
}

export function GBPConfigPanel({ open, onClose }: Props) {
  const [accounts, setAccounts] = useState<GBPAccount[]>([]);
  const [locations, setLocations] = useState<GBPLocation[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [reviews, setReviews] = useState<GBPReview[]>([]);
  const [questions, setQuestions] = useState<GBPQuestion[]>([]);
  const [performance, setPerformance] = useState<unknown>(null);
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [newPostContent, setNewPostContent] = useState("");
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [answerText, setAnswerText] = useState<Record<string, string>>({});

  const setLoadingKey = (key: string, val: boolean) =>
    setLoading(prev => ({ ...prev, [key]: val }));

  const accountId = selectedAccount?.replace("accounts/", "");
  const locationId = selectedLocation?.replace(/accounts\/[^/]+\/locations\//, "");

  useEffect(() => {
    if (open) loadAccounts();
  }, [open]);

  const loadAccounts = async () => {
    setLoadingKey("accounts", true);
    try {
      const data = await gbpAction("list-accounts");
      setAccounts(data || []);
      if (data?.length === 1) {
        setSelectedAccount(data[0].name);
        loadLocations(data[0].name);
      }
    } catch (err: any) {
      toast.error("Failed to load GBP accounts: " + err.message);
    } finally {
      setLoadingKey("accounts", false);
    }
  };

  const loadLocations = async (accName: string) => {
    setLoadingKey("locations", true);
    const accId = accName.replace("accounts/", "");
    try {
      const data = await gbpAction("list-locations", { accountId: accId });
      setLocations(data || []);
      if (data?.length >= 1) {
        setSelectedLocation(data[0].name);
      }
    } catch (err: any) {
      toast.error("Failed to load locations: " + err.message);
    } finally {
      setLoadingKey("locations", false);
    }
  };

  const loadReviews = async () => {
    if (!accountId || !locationId) return;
    setLoadingKey("reviews", true);
    try {
      const data = await gbpAction("list-reviews", { accountId, locationId });
      setReviews(data || []);
    } catch (err: any) {
      toast.error("Failed to load reviews: " + err.message);
    } finally {
      setLoadingKey("reviews", false);
    }
  };

  const loadQuestions = async () => {
    if (!locationId) return;
    setLoadingKey("questions", true);
    try {
      const data = await gbpAction("list-questions", { locationId });
      setQuestions(data || []);
    } catch (err: any) {
      toast.error("Failed to load questions: " + err.message);
    } finally {
      setLoadingKey("questions", false);
    }
  };

  const loadPerformance = async () => {
    if (!locationId) return;
    setLoadingKey("performance", true);
    try {
      const data = await gbpAction("get-performance", { locationId });
      setPerformance(data);
    } catch (err: any) {
      toast.error("Failed to load performance data: " + err.message);
    } finally {
      setLoadingKey("performance", false);
    }
  };

  const handleCreatePost = async () => {
    if (!accountId || !locationId || !newPostContent.trim()) return;
    setLoadingKey("posting", true);
    try {
      await gbpAction("create-post", { accountId, locationId, summary: newPostContent });
      toast.success("Post published to Google Business Profile!");
      setNewPostContent("");
    } catch (err: any) {
      toast.error("Failed to create post: " + err.message);
    } finally {
      setLoadingKey("posting", false);
    }
  };

  const handleReplyReview = async (reviewName: string) => {
    const reviewId = reviewName.split("/").pop();
    if (!accountId || !locationId || !reviewId || !replyText[reviewName]?.trim()) return;
    setLoadingKey(`reply-${reviewName}`, true);
    try {
      await gbpAction("reply-review", { accountId, locationId, reviewId, comment: replyText[reviewName] });
      toast.success("Reply posted!");
      setReplyText(prev => ({ ...prev, [reviewName]: "" }));
      loadReviews();
    } catch (err: any) {
      toast.error("Failed to reply: " + err.message);
    } finally {
      setLoadingKey(`reply-${reviewName}`, false);
    }
  };

  const handleAnswerQuestion = async (questionName: string) => {
    const questionId = questionName.split("/").pop();
    if (!locationId || !questionId || !answerText[questionName]?.trim()) return;
    setLoadingKey(`answer-${questionName}`, true);
    try {
      await gbpAction("answer-question", { locationId, questionId, answerText: answerText[questionName] });
      toast.success("Answer posted!");
      setAnswerText(prev => ({ ...prev, [questionName]: "" }));
      loadQuestions();
    } catch (err: any) {
      toast.error("Failed to answer: " + err.message);
    } finally {
      setLoadingKey(`answer-${questionName}`, false);
    }
  };

  const ratingToStars = (rating?: string) => {
    const map: Record<string, number> = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 };
    return map[rating || ""] || 0;
  };

  const noLocation = !selectedLocation;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5" /> Google Business Profile Manager
          </DialogTitle>
          <DialogDescription>
            Manage posts, reviews, Q&A, and analytics for your GBP listing
          </DialogDescription>
        </DialogHeader>

        {/* Account/Location selector */}
        <div className="flex gap-3 flex-wrap">
          {loading.accounts ? (
            <Badge variant="outline" className="gap-1.5"><Loader2 className="w-3 h-3 animate-spin" /> Loading accounts...</Badge>
          ) : accounts.length === 0 ? (
            <div className="text-sm text-muted-foreground">
              No GBP accounts found. Make sure your Google account has Business Profile access.
              <Button variant="outline" size="sm" className="ml-2 gap-1" onClick={loadAccounts}>
                <RefreshCw className="w-3 h-3" /> Retry
              </Button>
            </div>
          ) : (
            <Badge variant="secondary" className="gap-1">
              <MapPin className="w-3 h-3" />
              {selectedLocation ? locations.find(l => l.name === selectedLocation)?.title || "Location" : "No location selected"}
            </Badge>
          )}
        </div>

        <Tabs defaultValue="posts" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="posts" className="gap-1 text-xs"><PenTool className="w-3.5 h-3.5" /> Posts</TabsTrigger>
            <TabsTrigger value="reviews" className="gap-1 text-xs"><Star className="w-3.5 h-3.5" /> Reviews</TabsTrigger>
            <TabsTrigger value="qa" className="gap-1 text-xs"><MessageSquare className="w-3.5 h-3.5" /> Q&A</TabsTrigger>
            <TabsTrigger value="insights" className="gap-1 text-xs"><BarChart3 className="w-3.5 h-3.5" /> Insights</TabsTrigger>
          </TabsList>

          {/* Posts Tab */}
          <TabsContent value="posts" className="space-y-4 mt-4">
            <div className="space-y-3">
              <h4 className="text-sm font-semibold">Create a new GBP Post</h4>
              <Textarea
                placeholder="Write your update... (offers, events, news)"
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                className="min-h-[80px]"
                disabled={noLocation}
              />
              <Button
                size="sm"
                onClick={handleCreatePost}
                disabled={noLocation || !newPostContent.trim() || loading.posting}
                className="gap-1.5"
              >
                {loading.posting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                Publish to GBP
              </Button>
            </div>
          </TabsContent>

          {/* Reviews Tab */}
          <TabsContent value="reviews" className="space-y-4 mt-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold">Reviews</h4>
              <Button variant="outline" size="sm" onClick={loadReviews} disabled={noLocation || loading.reviews} className="gap-1">
                {loading.reviews ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />} Load Reviews
              </Button>
            </div>
            {reviews.length === 0 ? (
              <p className="text-sm text-muted-foreground">Click "Load Reviews" to fetch reviews from your GBP listing.</p>
            ) : (
              <div className="space-y-3">
                {reviews.map((review, i) => (
                  <Card key={review.name || i} className="border-border/50">
                    <CardContent className="p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{review.reviewer?.displayName || "Anonymous"}</span>
                        <div className="flex gap-0.5">
                          {Array.from({ length: ratingToStars(review.starRating) }).map((_, j) => (
                            <Star key={j} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          ))}
                        </div>
                      </div>
                      {review.comment && <p className="text-xs text-muted-foreground">{review.comment}</p>}
                      {review.reviewReply?.comment ? (
                        <div className="bg-muted/30 rounded p-2 text-xs">
                          <span className="font-medium">Your reply:</span> {review.reviewReply.comment}
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <Textarea
                            placeholder="Write a reply..."
                            value={replyText[review.name || ""] || ""}
                            onChange={(e) => setReplyText(prev => ({ ...prev, [review.name || ""]: e.target.value }))}
                            className="min-h-[50px] text-xs"
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleReplyReview(review.name || "")}
                            disabled={!replyText[review.name || ""]?.trim() || loading[`reply-${review.name}`]}
                          >
                            {loading[`reply-${review.name}`] ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Q&A Tab */}
          <TabsContent value="qa" className="space-y-4 mt-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold">Questions & Answers</h4>
              <Button variant="outline" size="sm" onClick={loadQuestions} disabled={noLocation || loading.questions} className="gap-1">
                {loading.questions ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />} Load Q&A
              </Button>
            </div>
            {questions.length === 0 ? (
              <p className="text-sm text-muted-foreground">Click "Load Q&A" to fetch questions from your GBP listing.</p>
            ) : (
              <div className="space-y-3">
                {questions.map((q, i) => (
                  <Card key={q.name || i} className="border-border/50">
                    <CardContent className="p-3 space-y-2">
                      <p className="text-sm font-medium">{q.text}</p>
                      <p className="text-xs text-muted-foreground">Asked by {q.author?.displayName || "Someone"}</p>
                      {q.topAnswers?.[0]?.text ? (
                        <div className="bg-muted/30 rounded p-2 text-xs">
                          <span className="font-medium">Answer:</span> {q.topAnswers[0].text}
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <Textarea
                            placeholder="Write an answer..."
                            value={answerText[q.name || ""] || ""}
                            onChange={(e) => setAnswerText(prev => ({ ...prev, [q.name || ""]: e.target.value }))}
                            className="min-h-[50px] text-xs"
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleAnswerQuestion(q.name || "")}
                            disabled={!answerText[q.name || ""]?.trim() || loading[`answer-${q.name}`]}
                          >
                            {loading[`answer-${q.name}`] ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Insights Tab */}
          <TabsContent value="insights" className="space-y-4 mt-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold">Performance Insights (Last 30 Days)</h4>
              <Button variant="outline" size="sm" onClick={loadPerformance} disabled={noLocation || loading.performance} className="gap-1">
                {loading.performance ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />} Load Insights
              </Button>
            </div>
            {!performance ? (
              <p className="text-sm text-muted-foreground">Click "Load Insights" to view your GBP performance metrics.</p>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {(performance as any)?.timeSeries?.map((series: any, i: number) => (
                  <Card key={i} className="border-border/50">
                    <CardContent className="p-3">
                      <p className="text-xs text-muted-foreground">{series.dailyMetric?.replace(/_/g, " ")}</p>
                      <p className="text-xl font-bold">
                        {series.dailySubEntityResults?.[0]?.timeSeries?.datedValues?.reduce(
                          (sum: number, v: any) => sum + (parseInt(v.value) || 0), 0
                        ) || series.timeSeries?.datedValues?.reduce(
                          (sum: number, v: any) => sum + (parseInt(v.value) || 0), 0
                        ) || 0}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

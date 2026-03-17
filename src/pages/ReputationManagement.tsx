import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Star, Send, Clock, CheckCircle, AlertCircle, Loader2, BarChart3, MessageSquare, Users, TrendingUp, ExternalLink, Copy, Eye, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Link } from "react-router-dom";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-500/15 text-amber-700",
  sent: "bg-blue-500/15 text-blue-700",
  completed: "bg-green-500/15 text-green-700",
  declined: "bg-destructive/15 text-destructive",
};

const ReputationManagement = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const queryClient = useQueryClient();
  const [newRequest, setNewRequest] = useState({ client_email: "", client_name: "", service_type: "coaching", platform: "google" });

  const { data: requests = [], isLoading: requestsLoading } = useQuery({
    queryKey: ["review-requests"],
    queryFn: async () => {
      const { data, error } = await supabase.from("review_requests").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: testimonials = [], isLoading: testimonialsLoading } = useQuery({
    queryKey: ["testimonial-submissions"],
    queryFn: async () => {
      const { data, error } = await supabase.from("testimonial_submissions").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: metrics = [] } = useQuery({
    queryKey: ["review-metrics"],
    queryFn: async () => {
      const { data, error } = await supabase.from("review_metrics").select("*").order("snapshot_date", { ascending: false }).limit(10);
      if (error) throw error;
      return data;
    },
  });

  const sendRequest = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("review_requests").insert({
        ...newRequest,
        status: "pending",
      });
      if (error) throw error;
      // Send review request email
      await supabase.functions.invoke("send-review-request", {
        body: { email: newRequest.client_email, name: newRequest.client_name, platform: newRequest.platform },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["review-requests"] });
      setNewRequest({ client_email: "", client_name: "", service_type: "coaching", platform: "google" });
      toast.success("Review request sent!");
    },
    onError: (e) => toast.error(e.message),
  });

  const approveTestimonial = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("testimonial_submissions").update({ is_approved: true }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["testimonial-submissions"] });
      toast.success("Testimonial approved!");
    },
  });

  const featureTestimonial = useMutation({
    mutationFn: async ({ id, featured }: { id: string; featured: boolean }) => {
      const { error } = await supabase.from("testimonial_submissions").update({ is_featured: featured }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["testimonial-submissions"] });
      toast.success("Updated!");
    },
  });

  const deleteTestimonial = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("testimonial_submissions").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["testimonial-submissions"] });
      toast.success("Deleted");
    },
  });

  if (checking) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  if (!isAdmin) return null;

  const totalRequests = requests.length;
  const sentRequests = requests.filter(r => r.status === "sent" || r.status === "completed").length;
  const completedRequests = requests.filter(r => r.status === "completed").length;
  const conversionRate = sentRequests > 0 ? Math.round((completedRequests / sentRequests) * 100) : 0;
  const pendingTestimonials = testimonials.filter(t => !t.is_approved).length;
  const avgRating = testimonials.length > 0 ? (testimonials.reduce((s, t) => s + (t.rating || 5), 0) / testimonials.length).toFixed(1) : "N/A";

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Reputation Management | Coach Lyman Admin</title>
      </Helmet>
      <Header />

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-8">
          <h1 className="font-heading text-2xl md:text-3xl font-bold mb-2">Reputation Management™</h1>
          <p className="text-muted-foreground font-body">Track reviews, request testimonials, and monitor your online reputation.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
          <Card><CardContent className="p-4 text-center">
            <Send className="w-5 h-5 mx-auto mb-1 text-primary" />
            <p className="text-2xl font-bold">{totalRequests}</p>
            <p className="text-[10px] text-muted-foreground">Requests Sent</p>
          </CardContent></Card>
          <Card><CardContent className="p-4 text-center">
            <CheckCircle className="w-5 h-5 mx-auto mb-1 text-accent" />
            <p className="text-2xl font-bold">{completedRequests}</p>
            <p className="text-[10px] text-muted-foreground">Reviews Received</p>
          </CardContent></Card>
          <Card><CardContent className="p-4 text-center">
            <TrendingUp className="w-5 h-5 mx-auto mb-1 text-secondary" />
            <p className="text-2xl font-bold">{conversionRate}%</p>
            <p className="text-[10px] text-muted-foreground">Conversion Rate</p>
          </CardContent></Card>
          <Card><CardContent className="p-4 text-center">
            <Star className="w-5 h-5 mx-auto mb-1 text-amber-500" />
            <p className="text-2xl font-bold">{avgRating}</p>
            <p className="text-[10px] text-muted-foreground">Avg Rating</p>
          </CardContent></Card>
          <Card><CardContent className="p-4 text-center">
            <AlertCircle className="w-5 h-5 mx-auto mb-1 text-destructive" />
            <p className="text-2xl font-bold">{pendingTestimonials}</p>
            <p className="text-[10px] text-muted-foreground">Pending Approval</p>
          </CardContent></Card>
        </div>

        <Tabs defaultValue="send">
          <TabsList className="mb-4">
            <TabsTrigger value="send"><Send className="w-3.5 h-3.5 mr-1" /> Send Requests</TabsTrigger>
            <TabsTrigger value="testimonials"><MessageSquare className="w-3.5 h-3.5 mr-1" /> Testimonials ({testimonials.length})</TabsTrigger>
            <TabsTrigger value="history"><Clock className="w-3.5 h-3.5 mr-1" /> History</TabsTrigger>
          </TabsList>

          {/* Send Requests Tab */}
          <TabsContent value="send">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Send Review Request</CardTitle>
                  <CardDescription>Request a review from a client via email.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <Label className="text-xs">Client Name</Label>
                    <Input className="h-8 text-sm" value={newRequest.client_name} onChange={e => setNewRequest(p => ({ ...p, client_name: e.target.value }))} placeholder="John Doe" />
                  </div>
                  <div>
                    <Label className="text-xs">Client Email</Label>
                    <Input className="h-8 text-sm" type="email" value={newRequest.client_email} onChange={e => setNewRequest(p => ({ ...p, client_email: e.target.value }))} placeholder="john@example.com" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs">Service</Label>
                      <Select value={newRequest.service_type} onValueChange={v => setNewRequest(p => ({ ...p, service_type: v }))}>
                        <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="coaching">Coaching</SelectItem>
                          <SelectItem value="compliance">Compliance</SelectItem>
                          <SelectItem value="training">Training</SelectItem>
                          <SelectItem value="speaking">Speaking</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs">Platform</Label>
                      <Select value={newRequest.platform} onValueChange={v => setNewRequest(p => ({ ...p, platform: v }))}>
                        <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="google">Google</SelectItem>
                          <SelectItem value="trustpilot">Trustpilot</SelectItem>
                          <SelectItem value="website">Website</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Button className="w-full" onClick={() => sendRequest.mutate()} disabled={!newRequest.client_email || sendRequest.isPending}>
                    {sendRequest.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
                    Send Review Request
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Quick Links</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Link to="/reviews/submit" target="_blank">
                    <Button variant="outline" className="w-full justify-start text-xs gap-2">
                      <ExternalLink className="w-4 h-4" /> Public Testimonial Page
                    </Button>
                  </Link>
                  <Button variant="outline" className="w-full justify-start text-xs gap-2" onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}/reviews/submit`);
                    toast.success("Link copied!");
                  }}>
                    <Copy className="w-4 h-4" /> Copy Submission Link
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Testimonials Tab */}
          <TabsContent value="testimonials">
            {testimonialsLoading ? (
              <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin" /></div>
            ) : testimonials.length === 0 ? (
              <Card className="border-dashed"><CardContent className="py-12 text-center text-muted-foreground">No testimonials yet. Send review requests or share the public submission link.</CardContent></Card>
            ) : (
              <div className="space-y-3">
                {testimonials.map(t => (
                  <Card key={t.id} className={`${t.is_featured ? "border-accent/50 shadow-sm shadow-accent/10" : ""}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-sm">{t.name}</span>
                            {t.company && <span className="text-xs text-muted-foreground">· {t.company}</span>}
                            <div className="flex">
                              {Array.from({ length: t.rating || 5 }).map((_, i) => (
                                <Star key={i} className="w-3 h-3 fill-amber-500 text-amber-500" />
                              ))}
                            </div>
                          </div>
                          <p className="text-xs text-muted-foreground mb-2">{t.email} · {t.service_type} · via {t.source}</p>
                          <p className="text-sm italic">"{t.testimonial}"</p>
                        </div>
                        <div className="flex items-center gap-1 ml-3">
                          {!t.is_approved && (
                            <Button variant="outline" size="sm" className="text-xs text-accent" onClick={() => approveTestimonial.mutate(t.id)}>
                              <CheckCircle className="w-3 h-3 mr-1" /> Approve
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => featureTestimonial.mutate({ id: t.id, featured: !t.is_featured })}>
                            <Star className={`w-3 h-3 ${t.is_featured ? "fill-accent text-accent" : ""}`} />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive/60" onClick={() => deleteTestimonial.mutate(t.id)}>
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-2">
                        <Badge variant="outline" className={t.is_approved ? "text-green-700 bg-green-500/10" : "text-amber-700 bg-amber-500/10"}>
                          {t.is_approved ? "Approved" : "Pending"}
                        </Badge>
                        {t.is_featured && <Badge className="bg-accent/20 text-accent border-accent/30">Featured</Badge>}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history">
            {requestsLoading ? (
              <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin" /></div>
            ) : requests.length === 0 ? (
              <Card className="border-dashed"><CardContent className="py-12 text-center text-muted-foreground">No requests sent yet.</CardContent></Card>
            ) : (
              <div className="space-y-2">
                {requests.map(r => (
                  <Card key={r.id}>
                    <CardContent className="p-3 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">{r.client_name || r.client_email}</p>
                        <p className="text-xs text-muted-foreground">{r.platform} · {r.service_type} · {new Date(r.created_at).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={STATUS_COLORS[r.status] || ""}>{r.status}</Badge>
                        {r.reminder_sent_at && <Badge variant="outline" className="text-[9px]">Reminder sent</Badge>}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      <Footer />
    </div>
  );
};

export default ReputationManagement;

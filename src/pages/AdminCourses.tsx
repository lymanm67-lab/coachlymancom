import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, GripVertical, Eye, EyeOff, BookOpen, Video } from "lucide-react";

interface Course {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  thumbnail_url: string | null;
  category: string;
  tier: string;
  pathway: string | null;
  is_published: boolean;
  sort_order: number;
  created_at: string;
}

interface Module {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  video_url: string | null;
  duration_minutes: number | null;
  sort_order: number;
  is_preview: boolean;
}

const emptyCourse = { title: "", slug: "", description: "", thumbnail_url: "", category: "Leadership", tier: "free", pathway: "general", is_published: false };
const emptyModule = { title: "", description: "", video_url: "", duration_minutes: 0, is_preview: false };

const AdminCourses = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const [courses, setCourses] = useState<Course[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);

  // Course dialog
  const [courseOpen, setCourseOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [courseForm, setCourseForm] = useState(emptyCourse);
  const [saving, setSaving] = useState(false);

  // Module dialog
  const [moduleOpen, setModuleOpen] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [editingModule, setEditingModule] = useState<Module | null>(null);
  const [moduleForm, setModuleForm] = useState(emptyModule);

  const fetchData = async () => {
    setLoading(true);
    const [cRes, mRes] = await Promise.all([
      supabase.from("courses").select("*").order("sort_order"),
      supabase.from("course_modules").select("*").order("sort_order"),
    ]);
    setCourses(cRes.data || []);
    setModules(mRes.data || []);
    setLoading(false);
  };

  useEffect(() => { if (isAdmin) fetchData(); }, [isAdmin]);

  const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  // Course CRUD
  const openNewCourse = () => { setEditingCourse(null); setCourseForm(emptyCourse); setCourseOpen(true); };
  const openEditCourse = (c: Course) => {
    setEditingCourse(c);
    setCourseForm({ title: c.title, slug: c.slug, description: c.description || "", thumbnail_url: c.thumbnail_url || "", category: c.category, tier: c.tier, pathway: c.pathway || "general", is_published: c.is_published });
    setCourseOpen(true);
  };

  const saveCourse = async () => {
    setSaving(true);
    const payload = { ...courseForm, slug: courseForm.slug || slugify(courseForm.title) };
    if (editingCourse) {
      const { error } = await supabase.from("courses").update(payload).eq("id", editingCourse.id);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success("Course updated");
    } else {
      const { error } = await supabase.from("courses").insert(payload);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success("Course created");
    }
    setSaving(false);
    setCourseOpen(false);
    fetchData();
  };

  const deleteCourse = async (id: string) => {
    if (!confirm("Delete this course and all its modules?")) return;
    await supabase.from("course_modules").delete().eq("course_id", id);
    await supabase.from("courses").delete().eq("id", id);
    toast.success("Course deleted");
    fetchData();
  };

  const togglePublish = async (c: Course) => {
    await supabase.from("courses").update({ is_published: !c.is_published }).eq("id", c.id);
    toast.success(c.is_published ? "Unpublished" : "Published");
    fetchData();
  };

  // Module CRUD
  const openNewModule = (courseId: string) => {
    setSelectedCourseId(courseId);
    setEditingModule(null);
    setModuleForm(emptyModule);
    setModuleOpen(true);
  };
  const openEditModule = (m: Module) => {
    setSelectedCourseId(m.course_id);
    setEditingModule(m);
    setModuleForm({ title: m.title, description: m.description || "", video_url: m.video_url || "", duration_minutes: m.duration_minutes || 0, is_preview: m.is_preview });
    setModuleOpen(true);
  };

  const saveModule = async () => {
    setSaving(true);
    const payload = { ...moduleForm, course_id: selectedCourseId!, sort_order: editingModule?.sort_order ?? modules.filter(m => m.course_id === selectedCourseId).length };
    if (editingModule) {
      const { error } = await supabase.from("course_modules").update(payload).eq("id", editingModule.id);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success("Module updated");
    } else {
      const { error } = await supabase.from("course_modules").insert(payload);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success("Module added");
    }
    setSaving(false);
    setModuleOpen(false);
    fetchData();
  };

  const deleteModule = async (id: string) => {
    if (!confirm("Delete this module?")) return;
    await supabase.from("course_modules").delete().eq("id", id);
    toast.success("Module deleted");
    fetchData();
  };

  if (checking || !isAdmin) {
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
      <Helmet><title>Manage Courses | Admin</title></Helmet>
      <Header />

      <main className="pt-20 pb-16">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-heading font-bold text-foreground">Course Manager</h1>
              <p className="text-sm text-muted-foreground">{courses.length} courses, {modules.length} modules</p>
            </div>
            <Button onClick={openNewCourse} className="gap-2"><Plus className="w-4 h-4" /> New Course</Button>
          </div>

          {loading ? (
            <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" /></div>
          ) : courses.length === 0 ? (
            <Card><CardContent className="py-12 text-center text-muted-foreground">
              <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No courses yet. Create your first course to get started.</p>
            </CardContent></Card>
          ) : (
            <div className="space-y-6">
              {courses.map(course => {
                const courseModules = modules.filter(m => m.course_id === course.id).sort((a, b) => a.sort_order - b.sort_order);
                return (
                  <Card key={course.id} className="border-border/50">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <CardTitle className="text-lg font-heading">{course.title}</CardTitle>
                            <Badge variant={course.is_published ? "default" : "secondary"} className="text-xs">
                              {course.is_published ? "Published" : "Draft"}
                            </Badge>
                            <Badge variant="outline" className="text-xs capitalize">{course.pathway}</Badge>
                            <Badge variant="outline" className="text-xs">{course.tier}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-1">{course.description || "No description"}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Button variant="ghost" size="icon" onClick={() => togglePublish(course)} title={course.is_published ? "Unpublish" : "Publish"}>
                            {course.is_published ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => openEditCourse(course)}><Pencil className="w-4 h-4" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => deleteCourse(course.id)} className="text-destructive hover:text-destructive"><Trash2 className="w-4 h-4" /></Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium text-foreground">{courseModules.length} Module{courseModules.length !== 1 ? "s" : ""}</p>
                        <Button variant="outline" size="sm" onClick={() => openNewModule(course.id)} className="gap-1">
                          <Plus className="w-3 h-3" /> Add Module
                        </Button>
                      </div>
                      {courseModules.length > 0 && (
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className="w-8">#</TableHead>
                              <TableHead>Title</TableHead>
                              <TableHead className="w-24">Duration</TableHead>
                              <TableHead className="w-20">Preview</TableHead>
                              <TableHead className="w-24">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {courseModules.map((mod, i) => (
                              <TableRow key={mod.id}>
                                <TableCell className="text-muted-foreground">{i + 1}</TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-2">
                                    {mod.video_url && <Video className="w-3.5 h-3.5 text-accent shrink-0" />}
                                    <span className="text-sm">{mod.title}</span>
                                  </div>
                                </TableCell>
                                <TableCell className="text-sm text-muted-foreground">{mod.duration_minutes ? `${mod.duration_minutes}m` : "—"}</TableCell>
                                <TableCell><Badge variant={mod.is_preview ? "default" : "secondary"} className="text-[10px]">{mod.is_preview ? "Yes" : "No"}</Badge></TableCell>
                                <TableCell>
                                  <div className="flex gap-1">
                                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEditModule(mod)}><Pencil className="w-3 h-3" /></Button>
                                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => deleteModule(mod.id)}><Trash2 className="w-3 h-3" /></Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Course Dialog */}
      <Dialog open={courseOpen} onOpenChange={setCourseOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>{editingCourse ? "Edit Course" : "New Course"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Title *</Label><Input value={courseForm.title} onChange={e => setCourseForm(f => ({ ...f, title: e.target.value, slug: f.slug || slugify(e.target.value) }))} placeholder="Course title" /></div>
            <div><Label>Slug</Label><Input value={courseForm.slug} onChange={e => setCourseForm(f => ({ ...f, slug: e.target.value }))} placeholder="url-friendly-slug" /></div>
            <div><Label>Description</Label><Textarea value={courseForm.description} onChange={e => setCourseForm(f => ({ ...f, description: e.target.value }))} rows={3} /></div>
            <div><Label>Thumbnail URL</Label><Input value={courseForm.thumbnail_url} onChange={e => setCourseForm(f => ({ ...f, thumbnail_url: e.target.value }))} placeholder="https://..." /></div>
            <div className="grid grid-cols-3 gap-3">
              <div><Label>Category</Label><Input value={courseForm.category} onChange={e => setCourseForm(f => ({ ...f, category: e.target.value }))} /></div>
              <div>
                <Label>Tier</Label>
                <Select value={courseForm.tier} onValueChange={v => setCourseForm(f => ({ ...f, tier: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="free">Free</SelectItem><SelectItem value="premium">Premium</SelectItem></SelectContent>
                </Select>
              </div>
              <div>
                <Label>Pathway</Label>
                <Select value={courseForm.pathway} onValueChange={v => setCourseForm(f => ({ ...f, pathway: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="coaching">Coaching</SelectItem>
                    <SelectItem value="sacred-greeks">Sacred Greeks</SelectItem>
                    <SelectItem value="compliance">Compliance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={courseForm.is_published} onCheckedChange={v => setCourseForm(f => ({ ...f, is_published: v }))} />
              <Label>Published</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCourseOpen(false)}>Cancel</Button>
            <Button onClick={saveCourse} disabled={saving || !courseForm.title}>{saving ? "Saving..." : editingCourse ? "Update" : "Create"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Module Dialog */}
      <Dialog open={moduleOpen} onOpenChange={setModuleOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>{editingModule ? "Edit Module" : "Add Module"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Title *</Label><Input value={moduleForm.title} onChange={e => setModuleForm(f => ({ ...f, title: e.target.value }))} placeholder="Module title" /></div>
            <div><Label>Description</Label><Textarea value={moduleForm.description} onChange={e => setModuleForm(f => ({ ...f, description: e.target.value }))} rows={2} /></div>
            <div><Label>Video URL</Label><Input value={moduleForm.video_url} onChange={e => setModuleForm(f => ({ ...f, video_url: e.target.value }))} placeholder="https://youtube.com/..." /></div>
            <div><Label>Duration (minutes)</Label><Input type="number" value={moduleForm.duration_minutes} onChange={e => setModuleForm(f => ({ ...f, duration_minutes: parseInt(e.target.value) || 0 }))} /></div>
            <div className="flex items-center gap-2">
              <Switch checked={moduleForm.is_preview} onCheckedChange={v => setModuleForm(f => ({ ...f, is_preview: v }))} />
              <Label>Free preview (visible to all)</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModuleOpen(false)}>Cancel</Button>
            <Button onClick={saveModule} disabled={saving || !moduleForm.title}>{saving ? "Saving..." : editingModule ? "Update" : "Add"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminCourses;

import { useState, useEffect } from "react";
import TagDot from "@/components/broadcast/TagDot";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Copy, Code, Eye, Trash2, Loader2, FormInput, ExternalLink } from "lucide-react";

interface SignupForm {
  id: string;
  name: string;
  description: string | null;
  tags: string[];
  sequence_id: string | null;
  redirect_url: string | null;
  success_message: string;
  fields: any[];
  style: any;
  is_active: boolean;
  submissions_count: number;
  created_at: string;
}

interface Sequence {
  id: string;
  name: string;
}

export default function SignupFormBuilder() {
  const [forms, setForms] = useState<SignupForm[]>([]);
  const [sequences, setSequences] = useState<Sequence[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [embedCode, setEmbedCode] = useState("");
  const [form, setForm] = useState({
    name: "",
    description: "",
    tags: "",
    sequence_id: "",
    redirect_url: "",
    success_message: "Thanks for subscribing!",
    is_active: true,
  });

  const fetchData = async () => {
    setLoading(true);
    const [fRes, sRes] = await Promise.all([
      supabase.from("email_signup_forms" as any).select("*").order("created_at", { ascending: false }),
      supabase.from("broadcast_sequences").select("id, name"),
    ]);
    setForms((fRes.data as any) || []);
    setSequences((sRes.data as any) || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreate = async () => {
    if (!form.name) { toast.error("Name required"); return; }
    const { error } = await supabase.from("email_signup_forms" as any).insert({
      name: form.name,
      description: form.description || null,
      tags: form.tags.split(",").map(t => t.trim()).filter(Boolean),
      sequence_id: form.sequence_id || null,
      redirect_url: form.redirect_url || null,
      success_message: form.success_message,
      is_active: form.is_active,
    });
    if (error) { toast.error(error.message); return; }
    toast.success("Form created");
    setShowForm(false);
    setForm({ name: "", description: "", tags: "", sequence_id: "", redirect_url: "", success_message: "Thanks for subscribing!", is_active: true });
    fetchData();
  };

  const generateEmbed = (f: SignupForm) => {
    const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
    const code = `<!-- Coach Lyman Signup Form: ${f.name} -->
<div id="cl-form-${f.id}" style="max-width:400px;font-family:system-ui,sans-serif;">
  <form onsubmit="return clSubmit(event,'${f.id}')">
    <input type="email" name="email" placeholder="Enter your email" required
      style="width:100%;padding:12px 16px;border:1px solid #ddd;border-radius:6px;font-size:15px;margin-bottom:8px;box-sizing:border-box;" />
    <input type="text" name="name" placeholder="Your name (optional)"
      style="width:100%;padding:12px 16px;border:1px solid #ddd;border-radius:6px;font-size:15px;margin-bottom:8px;box-sizing:border-box;" />
    <button type="submit"
      style="width:100%;padding:14px;background:#D4A017;color:#fff;border:none;border-radius:6px;font-size:15px;font-weight:700;cursor:pointer;">
      Subscribe
    </button>
  </form>
  <p id="cl-msg-${f.id}" style="display:none;text-align:center;padding:12px;color:#16a34a;font-weight:600;"></p>
</div>
<script>
async function clSubmit(e,fid){
  e.preventDefault();
  var fd=new FormData(e.target);
  var r=await fetch('https://${projectId}.supabase.co/functions/v1/email-track',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({action:'form_submit',form_id:fid,fields:{email:fd.get('email'),name:fd.get('name')}})
  });
  var d=await r.json();
  if(d.success){
    e.target.style.display='none';
    var m=document.getElementById('cl-msg-'+fid);
    m.textContent=d.message||'${f.success_message}';
    m.style.display='block';
  }else{alert(d.error||'Something went wrong');}
  return false;
}
</script>`;
    setEmbedCode(code);
  };

  const deleteForm = async (id: string) => {
    await supabase.from("email_signup_forms" as any).delete().eq("id", id);
    toast.success("Form deleted");
    fetchData();
  };

  if (loading) {
    return <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <FormInput className="h-6 w-6" /> Signup Forms
          </h2>
          <p className="text-muted-foreground">Create embeddable forms to capture leads and auto-enroll in sequences</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-2" /> New Form
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader><CardTitle>Create Signup Form</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Form Name</Label>
                <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g., Blog Sidebar Signup" />
              </div>
              <div>
                <Label>Tags (comma-separated)</Label>
                <Input value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} placeholder="blog-subscriber, newsletter" />
              </div>
            </div>
            <div>
              <Label>Description</Label>
              <Input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Where this form will be used" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Auto-Enroll in Sequence</Label>
                <Select value={form.sequence_id} onValueChange={v => setForm(f => ({ ...f, sequence_id: v }))}>
                  <SelectTrigger><SelectValue placeholder="None" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {sequences.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Success Message</Label>
                <Input value={form.success_message} onChange={e => setForm(f => ({ ...f, success_message: e.target.value }))} />
              </div>
            </div>
            <Button onClick={handleCreate}>Create Form</Button>
          </CardContent>
        </Card>
      )}

      {/* Existing forms */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Form</TableHead>
              <TableHead>Tags</TableHead>
              <TableHead className="text-right">Submissions</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {forms.map(f => (
              <TableRow key={f.id}>
                <TableCell>
                  <div className="font-medium">{f.name}</div>
                  {f.description && <div className="text-xs text-muted-foreground">{f.description}</div>}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-x-2.5 gap-y-1">
                    {(f.tags || []).map(t => <TagDot key={t} tag={t} />)}
                  </div>
                </TableCell>
                <TableCell className="text-right font-medium">{f.submissions_count}</TableCell>
                <TableCell>
                  <Badge variant={f.is_active ? "default" : "secondary"}>
                    {f.is_active ? "Active" : "Inactive"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex gap-1 justify-end">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button size="sm" variant="outline" onClick={() => generateEmbed(f)}>
                          <Code className="h-3 w-3 mr-1" /> Embed
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader><DialogTitle>Embed Code for "{f.name}"</DialogTitle></DialogHeader>
                        <div className="space-y-4">
                          <p className="text-sm text-muted-foreground">Copy this code and paste it into any website to show the signup form.</p>
                          <Textarea value={embedCode} readOnly className="font-mono text-xs h-64" />
                          <Button onClick={() => { navigator.clipboard.writeText(embedCode); toast.success("Copied!"); }}>
                            <Copy className="h-4 w-4 mr-2" /> Copy Code
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                    <Button size="sm" variant="ghost" className="text-destructive" onClick={() => deleteForm(f.id)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {forms.length === 0 && (
              <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">No forms yet</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

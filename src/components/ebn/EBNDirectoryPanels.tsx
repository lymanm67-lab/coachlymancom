import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

type Profile = {
  id?: string; user_id: string; display_name: string; grad_year: number | null; major: string | null;
  industry: string | null; employer: string | null; job_title: string | null; city: string | null;
  bio: string | null; linkedin_url: string | null; contact_email: string | null;
  open_to_mentor: boolean; seeking_mentor: boolean; visible: boolean;
};

const card = "rounded-2xl border border-emerald-800 bg-emerald-950/60 p-5";
const field = "bg-white text-stone-900";

export function MyDirectoryProfile({ userId, email }: { userId: string; email: string }) {
  const [p, setP] = useState<Profile | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    supabase.from("ebn_directory_profiles").select("*").eq("user_id", userId).maybeSingle().then(({ data }) => {
      setP((data as Profile) ?? { user_id: userId, display_name: "", grad_year: null, major: "", industry: "", employer: "", job_title: "", city: "", bio: "", linkedin_url: "", contact_email: email, open_to_mentor: false, seeking_mentor: false, visible: false });
    });
  }, [userId, email]);
  if (!p) return null;
  const set = (k: keyof Profile, v: unknown) => setP({ ...p, [k]: v });
  const save = async () => {
    if (!p.display_name.trim()) return toast.error("Add your name first.");
    setSaving(true);
    const { id: _id, ...row } = p;
    const { error } = await supabase.from("ebn_directory_profiles").upsert(row, { onConflict: "user_id" });
    setSaving(false);
    error ? toast.error("Could not save your profile.") : toast.success(p.visible ? "Saved. You're listed in the directory." : "Saved. Your profile is hidden.");
  };
  return (
    <section className={card}>
      <h2 className="text-xl font-bold">My directory profile</h2>
      <p className="text-sm text-emerald-200">Only signed in Akron-Canton Alumni Bulletin members can see listed profiles. You stay hidden until you turn on "List me".</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Input className={field} placeholder="Full name" value={p.display_name} onChange={(e) => set("display_name", e.target.value)} />
        <Input className={field} placeholder="Grad year (e.g. 1998)" inputMode="numeric" value={p.grad_year ?? ""} onChange={(e) => set("grad_year", e.target.value ? Number(e.target.value.replace(/\D/g, "")) || null : null)} />
        <Input className={field} placeholder="Major" value={p.major ?? ""} onChange={(e) => set("major", e.target.value)} />
        <Input className={field} placeholder="Industry" value={p.industry ?? ""} onChange={(e) => set("industry", e.target.value)} />
        <Input className={field} placeholder="Employer" value={p.employer ?? ""} onChange={(e) => set("employer", e.target.value)} />
        <Input className={field} placeholder="Job title" value={p.job_title ?? ""} onChange={(e) => set("job_title", e.target.value)} />
        <Input className={field} placeholder="City" value={p.city ?? ""} onChange={(e) => set("city", e.target.value)} />
        <Input className={field} placeholder="LinkedIn link" value={p.linkedin_url ?? ""} onChange={(e) => set("linkedin_url", e.target.value)} />
        <Input className={field} placeholder="Contact email shown to members" value={p.contact_email ?? ""} onChange={(e) => set("contact_email", e.target.value)} />
      </div>
      <Textarea className={`${field} mt-3`} placeholder="Short bio" value={p.bio ?? ""} onChange={(e) => set("bio", e.target.value)} />
      <div className="mt-3 flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" checked={p.open_to_mentor} onChange={(e) => set("open_to_mentor", e.target.checked)} /> Open to mentoring</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={p.seeking_mentor} onChange={(e) => set("seeking_mentor", e.target.checked)} /> Looking for a mentor</label>
        <label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={p.visible} onChange={(e) => set("visible", e.target.checked)} /> List me in the directory</label>
      </div>
      <Button className="mt-4" onClick={save} disabled={saving}>{saving ? "Saving..." : "Save profile"}</Button>
    </section>
  );
}

export function AlumniDirectory() {
  const [rows, setRows] = useState<Profile[]>([]);
  const [q, setQ] = useState("");
  const [decade, setDecade] = useState("");
  const [mentor, setMentor] = useState(false);
  useEffect(() => {
    supabase.from("ebn_directory_profiles").select("*").eq("visible", true).order("display_name").then(({ data }) => setRows((data as Profile[]) ?? []));
  }, []);
  const decades = useMemo(() => [...new Set(rows.filter((r) => r.grad_year).map((r) => Math.floor(r.grad_year! / 10) * 10))].sort(), [rows]);
  const list = rows.filter((r) => {
    const t = q.toLowerCase();
    const hit = !t || [r.display_name, r.major, r.industry, r.employer, r.job_title, r.city].some((v) => v?.toLowerCase().includes(t));
    const dec = !decade || (r.grad_year && Math.floor(r.grad_year / 10) * 10 === Number(decade));
    return hit && dec && (!mentor || r.open_to_mentor);
  });
  return (
    <section className={card}>
      <h2 className="text-xl font-bold">Alumni directory</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <Input className={`${field} max-w-xs`} placeholder="Search name, industry, employer, city" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="rounded-md bg-white px-3 text-stone-900" value={decade} onChange={(e) => setDecade(e.target.value)} aria-label="Grad decade">
          <option value="">All decades</option>
          {decades.map((d) => <option key={d} value={d}>{d}s</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={mentor} onChange={(e) => setMentor(e.target.checked)} /> Mentors only</label>
      </div>
      {list.length === 0 ? <p className="mt-4 text-sm text-emerald-200">No members match yet. Add your own profile above to get the directory started.</p> : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {list.map((r) => (
            <div key={r.user_id} className="rounded-xl border border-emerald-800 p-4">
              <p className="font-bold">{r.display_name}{r.grad_year ? ` · '${String(r.grad_year).slice(2)}` : ""}</p>
              <p className="text-sm text-emerald-200">{[r.job_title, r.employer].filter(Boolean).join(", ")}</p>
              <p className="text-xs text-emerald-300">{[r.industry, r.major, r.city].filter(Boolean).join(" · ")}</p>
              {r.bio && <p className="mt-2 text-sm">{r.bio}</p>}
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                {r.open_to_mentor && <span className="rounded-full bg-amber-500/20 px-2 py-0.5">Open to mentoring</span>}
                {r.seeking_mentor && <span className="rounded-full bg-emerald-500/20 px-2 py-0.5">Seeking a mentor</span>}
                {r.contact_email && <a className="underline" href={`mailto:${r.contact_email}`}>Email</a>}
                {r.linkedin_url && <a className="underline" href={r.linkedin_url} target="_blank" rel="noopener noreferrer">LinkedIn</a>}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

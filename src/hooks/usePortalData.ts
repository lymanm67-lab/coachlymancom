import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface PortalUser {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
}

export function usePortalUser() {
  const [user, setUser] = useState<PortalUser | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    let cancelled = false;

    const load = async (session?: any) => {
      const s = session ?? (await supabase.auth.getSession()).data.session;
      if (cancelled) return;

      if (!s) {
        toast({ title: "Please sign in to access your portal" });
        navigate("/login?redirect=/portal", { replace: true });
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("display_name, avatar_url")
        .eq("user_id", s.user.id)
        .maybeSingle();

      if (cancelled) return;

      setUser({
        id: s.user.id,
        email: s.user.email ?? "",
        displayName: profile?.display_name ?? (s.user.email?.split("@")[0] ?? "Friend"),
        avatarUrl: profile?.avatar_url ?? null,
      });
      setLoading(false);
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      void load(session);
    });
    void load();

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [navigate, toast]);

  return { user, loading };
}

export async function fetchPortalSessions(email: string) {
  const { data } = await supabase
    .from("bookings")
    .select("id, start_at, end_at, status, meet_url, guest_timezone, cancel_token, reschedule_token, event_type_id")
    .eq("guest_email", email)
    .order("start_at", { ascending: false })
    .limit(50);
  return data ?? [];
}

export async function fetchPortalDocuments(email: string) {
  const [proposals, agreements, notes, invoices] = await Promise.all([
    supabase.from("proposals").select("id, title, status, share_token, created_at").not("share_token", "is", null).limit(25),
    supabase.from("agreements").select("id, title, status, share_token, signed_at, created_at").not("share_token", "is", null).limit(25),
    supabase.from("promissory_notes").select("id, title, status, share_token, principal_cents, created_at").not("share_token", "is", null).limit(25),
    supabase.from("invoices").select("id, description, status, amount_cents, invoice_url, due_date, paid_at, created_at").eq("customer_email", email).order("created_at", { ascending: false }).limit(25),
  ]);
  return {
    proposals: proposals.data ?? [],
    agreements: agreements.data ?? [],
    notes: notes.data ?? [],
    invoices: invoices.data ?? [],
  };
}

export async function fetchPortalNotes(userId: string) {
  const { data } = await supabase
    .from("session_notes")
    .select("id, body, booking_id, created_at, coach_id")
    .eq("client_user_id", userId)
    .eq("visibility", "shared")
    .order("created_at", { ascending: false });
  return data ?? [];
}

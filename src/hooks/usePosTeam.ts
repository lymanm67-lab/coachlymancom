import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

export type PosTeamRole = "editor" | "viewer";

export interface PosCollaborator {
  id: string;
  project_id: string;
  email: string;
  user_id: string | null;
  role: PosTeamRole;
  invited_by: string;
  accepted_at: string | null;
  created_at: string;
}

/** Everyone invited to collaborate on an episode, oldest first. */
export function usePosCollaborators(projectId?: string) {
  return useQuery({
    enabled: Boolean(projectId),
    queryKey: ["pos-collaborators", projectId],
    queryFn: async (): Promise<PosCollaborator[]> => {
      const { data, error } = await supabase
        .from("pos_collaborators")
        .select("*")
        .eq("project_id", projectId!)
        .order("created_at");
      if (error) throw error;
      return (data ?? []) as PosCollaborator[];
    },
  });
}

/** The signed-in user's role on an episode: owner, editor, viewer, or null. */
export function usePosProjectRole(projectId?: string) {
  return useQuery({
    enabled: Boolean(projectId),
    queryKey: ["pos-project-role", projectId],
    queryFn: async (): Promise<string | null> => {
      const { data, error } = await supabase.rpc("pos_project_role", { _project_id: projectId! });
      if (error) throw error;
      return (data as string | null) ?? null;
    },
  });
}

/** Claims any pending invites that match the signed-in email address. */
export function usePosAcceptInvites() {
  const qc = useQueryClient();
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session || cancelled) return;
      const { data } = await supabase.rpc("pos_accept_invites");
      if (!cancelled && Number(data ?? 0) > 0) {
        qc.invalidateQueries({ queryKey: ["pos-projects"] });
        toast({ title: "Shared episodes added", description: "You now have access to episodes shared with you." });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [qc]);
}

export function useInviteCollaborator(projectId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ email, role }: { email: string; role: PosTeamRole }) => {
      if (!projectId) throw new Error("No episode selected");
      const clean = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) throw new Error("Enter a valid email address");
      const { data: session } = await supabase.auth.getSession();
      const me = session.session?.user;
      if (!me) throw new Error("Sign in first");
      if (clean === (me.email ?? "").toLowerCase()) throw new Error("You already own this episode");

      const { error } = await supabase.from("pos_collaborators").insert({
        project_id: projectId,
        email: clean,
        role,
        invited_by: me.id,
      });
      if (error) {
        if (error.code === "23505" || error.message.includes("duplicate")) {
          throw new Error("That person is already on this episode");
        }
        throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pos-collaborators", projectId] });
      toast({ title: "Teammate invited", description: "They get access the next time they sign in." });
    },
    onError: (e: Error) => toast({ title: "Invite failed", description: e.message, variant: "destructive" }),
  });
}

export function useUpdateCollaboratorRole(projectId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, role }: { id: string; role: PosTeamRole }) => {
      const { error } = await supabase.from("pos_collaborators").update({ role }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pos-collaborators", projectId] });
      toast({ title: "Role updated" });
    },
    onError: (e: Error) => toast({ title: "Could not update role", description: e.message, variant: "destructive" }),
  });
}

export function useRemoveCollaborator(projectId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("pos_collaborators").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pos-collaborators", projectId] });
      toast({ title: "Access removed" });
    },
    onError: (e: Error) => toast({ title: "Could not remove access", description: e.message, variant: "destructive" }),
  });
}

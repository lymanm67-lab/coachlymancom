import { useState } from "react";
import { UserPlus, Trash2, ShieldCheck, Eye, Clock, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  usePosCollaborators,
  usePosProjectRole,
  useInviteCollaborator,
  useUpdateCollaboratorRole,
  useRemoveCollaborator,
  type PosTeamRole,
} from "@/hooks/usePosTeam";

/** Team access for one episode: invite editors or viewers, change roles, revoke. */
export default function TeamPanel({ projectId }: { projectId: string }) {
  const { data: role } = usePosProjectRole(projectId);
  const { data: team = [], isLoading } = usePosCollaborators(projectId);
  const invite = useInviteCollaborator(projectId);
  const updateRole = useUpdateCollaboratorRole(projectId);
  const remove = useRemoveCollaborator(projectId);
  const [email, setEmail] = useState("");
  const [newRole, setNewRole] = useState<PosTeamRole>("editor");
  const isOwner = role === "owner";

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Episode team</CardTitle>
          <CardDescription>
            Editors can transcribe, edit, and export. Viewers can read the episode and its drafts only.
            Your role on this episode: <span className="font-medium">{role ?? "none"}</span>.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isOwner ? (
            <form
              className="flex flex-wrap items-center gap-2"
              onSubmit={async (e) => {
                e.preventDefault();
                await invite.mutateAsync({ email, role: newRole });
                setEmail("");
              }}
            >
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="teammate@example.com"
                className="max-w-xs"
                required
              />
              <Select value={newRole} onValueChange={(v) => setNewRole(v as PosTeamRole)}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="editor">Editor</SelectItem>
                  <SelectItem value="viewer">Viewer</SelectItem>
                </SelectContent>
              </Select>
              <Button type="submit" disabled={invite.isPending}>
                <UserPlus className="mr-1 h-4 w-4" />
                Invite
              </Button>
            </form>
          ) : (
            <p className="rounded-md border border-dashed p-3 text-sm text-muted-foreground">
              Only the episode owner can manage the team.
            </p>
          )}

          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading team.</p>
          ) : team.length === 0 ? (
            <p className="text-sm text-muted-foreground">No one else has access yet.</p>
          ) : (
            <ul className="space-y-2">
              {team.map((member) => (
                <li key={member.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{member.email}</p>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                      {member.accepted_at ? (
                        <>
                          <Check className="h-3 w-3" /> Active since{" "}
                          {new Date(member.accepted_at).toLocaleDateString()}
                        </>
                      ) : (
                        <>
                          <Clock className="h-3 w-3" /> Invited, waiting for first sign in
                        </>
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="gap-1">
                      {member.role === "editor" ? <ShieldCheck className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                      {member.role}
                    </Badge>
                    {isOwner && (
                      <>
                        <Select
                          value={member.role}
                          onValueChange={(v) => updateRole.mutate({ id: member.id, role: v as PosTeamRole })}
                        >
                          <SelectTrigger className="w-28">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="editor">Editor</SelectItem>
                            <SelectItem value="viewer">Viewer</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button
                          size="icon"
                          variant="ghost"
                          title="Remove access"
                          onClick={() => remove.mutate(member.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

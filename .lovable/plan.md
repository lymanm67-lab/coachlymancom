# AI Agent Command Center (consolidated into ERP AI module)

Replace the thin `AIModule.tsx` at `/admin/erp/ai` with a tabbed AI Command Center. No new top-level route, no parallel sidebar. Reuse existing `ai-router` edge function, approval/badge patterns, dark navy + gold tokens.

## Surface

Single page at `/admin/erp/ai`, internal tabs:

```text
Dashboard | Agents | Workspaces | Task Router | Workflows | Prompts | Approvals | Review
```

Tabs are local state (no nested routes) to keep navigation flat and avoid sidebar sprawl. Existing "Open AI Assistant" slide-out stays as the chat surface.

## Database (1 migration, 6 tables)

All admin-only RLS via `has_role(auth.uid(),'admin')`. Standard GRANTs (authenticated + service_role, no anon).

- `ai_agents` — slug, agent_name, tool_name, role, best_tasks[], avoid_tasks[], default_prompt, approval_notes, workspace_tags[], icon, accent_color. Seeded with 5 (ChatGPT, Perplexity, Manus, Claude, Gamma).
- `ai_workspaces` — slug, name, purpose, recommended_workflow (jsonb), warning_text, accent_color. Seeded with 5 (FDCA, FDL, Sacred Greeks, Speaking, Ops).
- `ai_tasks` — title, description, workspace, recommended_agent, secondary_agent, approval_level (green/yellow/red/black enum), status, due_date, notes, final_review_completed, user_id.
- `ai_workflows` — name, workspace, description, steps (jsonb [{step,agent,output}]), recommended_agents[], approval_points[], output_assets[], is_template, user_id. Seeded with 11 templates from the brief.
- `ai_prompts` — title, tool, workspace, approval_level, prompt_text, output_format, notes. Seeded with 5 starter prompts.
- `ai_review_checklists` — asset_name, workspace, approval_level, checklist_items (jsonb with checked state), reviewed_by, review_date, final_status, user_id.

## Edge function (1 new)

`supabase/functions/ai-task-router/index.ts` — admin JWT-verified, uses existing `ai-router` pattern + cost-control guard. Calls Lovable AI Gateway (`google/gemini-3-flash-preview`) with tool-calling to return:

```json
{
  "primary_agent": "chatgpt|perplexity|manus|claude|gamma",
  "secondary_agent": "...|null",
  "approval_level": "green|yellow|red|black",
  "workflow": ["step 1","step 2"],
  "copy_prompt": "...",
  "risk_warning": "...|null",
  "rationale": "one sentence"
}
```

System prompt encodes the routing matrix + compliance/HR/legal/medical -> red/black escalation from the brief. No chat/Claude/Gamma execution endpoints needed (those tools live external; we route + copy).

## Components (new under `src/components/erp/ai/command/`)

- `AICommandCenter.tsx` — tab shell, replaces current `AIModule` body. Existing hero + "Open AI Assistant" button stays at top.
- `tabs/DashboardTab.tsx` — 5 agent cards (compact) + quick task router input + workspace shortcuts + recent tasks.
- `tabs/AgentsTab.tsx` — full agent grid; `AgentCard` with copy prompt / mark assigned / mark reviewed.
- `tabs/WorkspacesTab.tsx` — 5 workspace cards -> detail panel with recommended agent flow + compliance/tone warnings.
- `tabs/TaskRouterTab.tsx` — textarea + result card calling `ai-task-router`.
- `tabs/WorkflowsTab.tsx` — list of seeded templates, clone-to-customize step editor.
- `tabs/PromptsTab.tsx` — search/filter by tool+workspace+approval, copy button.
- `tabs/ApprovalsTab.tsx` — static reference page for the 4-level system.
- `tabs/ReviewTab.tsx` — 12-item checklist runner, saves to `ai_review_checklists`.
- `shared/ApprovalBadge.tsx`, `shared/AgentCard.tsx`, `shared/WorkspaceCard.tsx`.

Existing `useRequireAdmin` already guards `/admin/erp/*`, so no auth changes.

## Edited files

- `src/components/erp/ai/AIModule.tsx` — replace body with `<AICommandCenter />`; keep `onOpenAssistant` prop wiring.
- `mem://index.md` + new `mem://features/ai-command-center.md` memory leaf.

## Design

Dark navy (`bg-dark-section`), gold accent for agent cards, pillar colors only where they map (teal=Compliance/FDCA, gold=Coaching/FDL, amber=Faith/Sacred Greeks). Plus Jakarta Sans. No em/en dashes in any copy. Mobile-responsive grids (1/2/3 cols).

## What we are NOT building (deliberately)

- No direct API calls to ChatGPT/Claude/Gamma/Manus — they remain external; we route + copy prompts.
- No new top-level `/admin/ai-command-center` route.
- No replacement of the existing `AIAssistantPanel` slide-out chat (keeps `engagement-ai` integration).
- No new sidebar entry.

## File count

- New: 1 migration, 1 edge function, ~12 component files.
- Edited: 2 (`AIModule.tsx`, memory index).

## E2E test plan

1. Visit `/admin/erp/ai` -> tabs render, dashboard shows 5 seeded agents.
2. Agents tab -> copy prompt to clipboard works, "mark assigned" inserts `ai_tasks` row.
3. Workspaces tab -> Sacred Greeks shows tone warning; FDCA shows DODD warning.
4. Task Router -> enter "Draft a DODD Medicaid letter for a client" -> returns Claude/ChatGPT + RED approval + warning.
5. Workflows tab -> clone "Weekly Content-to-Client" template, edit a step, save.
6. Prompts tab -> filter to ChatGPT/FDL shows seeded prompt; copy works.
7. Review tab -> complete 12-item checklist, saves row, final_status set.
8. Refresh -> tasks/workflows/reviews persist.
9. Non-admin user hitting `/admin/erp/ai` -> redirected to `/`.
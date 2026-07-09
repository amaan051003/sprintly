# TASK.md — Sprintly Task Tracker

Status legend: `Pending` · `In Progress` · `Blocked` · `Done`
Priority: `P0` (blocking) · `P1` (core) · `P2` (nice-to-have for v1)

---

## Phase 1 — Project Setup

| ID | Title | Priority | Difficulty | Est. Time | Dependencies | Status |
|---|---|---|---|---|---|---|
| TASK-001 | Initialize Next.js 14 App Router + TypeScript project | P0 | Easy | 30 min | None | In Progress |
| TASK-002 | Install & configure Tailwind CSS + shadcn/ui | P0 | Easy | 45 min | TASK-001 | In Progress |
| TASK-003 | Set up ESLint + Prettier with project conventions | P1 | Easy | 30 min | TASK-001 | In Progress |
| TASK-004 | Create folder structure per CLAUDE.md §3 | P0 | Easy | 20 min | TASK-001 | In Progress |
| TASK-005 | Provision Supabase project (Auth, Postgres, Storage, Realtime) | P0 | Easy | 30 min | None | Pending |
| TASK-006 | Install Prisma, connect to Supabase Postgres | P0 | Medium | 45 min | TASK-005 | In Progress |
| TASK-007 | Implement light/dark theme provider + toggle | P1 | Medium | 1 hr | TASK-002 | In Progress |
| TASK-008 | Document environment variables in `.env.example` | P1 | Easy | 15 min | TASK-005, TASK-006 | In Progress |

**TASK-001 detail — Initialize Next.js project**
Description: Scaffold a new Next.js 14 App Router project with TypeScript strict mode enabled.
Acceptance Criteria: Project builds successfully (`npm run build`); `npm run dev` serves a blank page with no console errors.

**TASK-006 detail — Prisma + Supabase connection**
Description: Install Prisma, point `DATABASE_URL` at the Supabase Postgres instance, verify connectivity.
Acceptance Criteria: `npx prisma db push` runs against Supabase without error; a Prisma Studio session can view the (empty) database.

---

## Phase 2 — Authentication

| ID | Title | Priority | Difficulty | Est. Time | Dependencies | Status |
|---|---|---|---|---|---|---|
| TASK-009 | Configure Supabase Auth (email/password) | P0 | Medium | 1 hr | TASK-005 | In Progress |
| TASK-010 | Configure Google OAuth provider | P0 | Medium | 1 hr | TASK-009 | Pending |
| TASK-011 | Configure GitHub OAuth provider | P0 | Medium | 45 min | TASK-009 | Pending |
| TASK-012 | Build Login page | P0 | Medium | 1.5 hr | TASK-009 | In Progress |
| TASK-013 | Build Register page + email verification flow | P0 | Medium | 1.5 hr | TASK-009 | In Progress |
| TASK-014 | Build Password Reset flow | P1 | Medium | 1 hr | TASK-009 | In Progress |
| TASK-015 | Implement Next.js middleware for session-gated `(app)` routes | P0 | Medium | 1 hr | TASK-009 | In Progress |
| TASK-016 | Build `useSession` client hook | P1 | Easy | 30 min | TASK-015 | In Progress |

**TASK-015 detail — Route protection middleware**
Description: Middleware checks for a valid Supabase session cookie on every request under `(app)`; redirects unauthenticated users to `/login`.
Acceptance Criteria: Directly navigating to `/dashboard` while logged out redirects to `/login`; logged-in users pass through unaffected.

---

## Phase 3 — Database & Core Data Model

| ID | Title | Priority | Difficulty | Est. Time | Dependencies | Status |
|---|---|---|---|---|---|---|
| TASK-017 | Define Prisma schema: User, Team, TeamMember | P0 | Medium | 1 hr | TASK-006 | In Progress |
| TASK-018 | Define Prisma schema: Board, Column, Sprint | P0 | Medium | 1 hr | TASK-017 | In Progress |
| TASK-019 | Define Prisma schema: Task, ChecklistItem, Attachment, Label, TaskLabel | P0 | Medium | 1.5 hr | TASK-018 | In Progress |
| TASK-020 | Define Prisma schema: Notification, ImportLog | P0 | Easy | 30 min | TASK-019 | In Progress |
| TASK-021 | Generate & apply initial migration | P0 | Easy | 20 min | TASK-020 | In Progress |
| TASK-022 | Write RLS policies mirroring Permission Matrix (SPEC §8) | P0 | Hard | 3 hr | TASK-021 | Pending |
| TASK-023 | Write seed script (demo Team, Board, Sprint, Tasks) | P1 | Medium | 1.5 hr | TASK-021 | Pending |
| TASK-024 | Test RLS policies against Admin/Manager/Member roles | P0 | Hard | 2 hr | TASK-022, TASK-023 | Pending |

**TASK-022 detail — RLS policies**
Description: For every table, write Row-Level Security policies so Postgres itself enforces team-scoping and role rules as defense-in-depth alongside application-level checks.
Acceptance Criteria: A Member role querying another team's data via direct DB access returns zero rows; Admin-only mutations (e.g., role change) fail at the DB level if attempted as Member.

---

## Phase 4 — Team & Onboarding

| ID | Title | Priority | Difficulty | Est. Time | Dependencies | Status |
|---|---|---|---|---|---|---|
| TASK-025 | Build Onboarding flow (create or join Team) | P0 | Medium | 2 hr | TASK-016, TASK-023 | Pending |
| TASK-026 | Implement `inviteMember` Server Action (single-use, expiring link) | P0 | Medium | 1.5 hr | TASK-024 | Pending |
| TASK-027 | Build invite-acceptance page | P0 | Medium | 1 hr | TASK-026 | Pending |
| TASK-028 | Build Team Members admin page (list, role change, remove) | P1 | Medium | 2 hr | TASK-026 | Pending |
| TASK-029 | Implement central `hasPermission()` utility (lib/auth/permissions.ts) | P0 | Medium | 1.5 hr | TASK-024 | Pending |

**TASK-029 detail — Permission utility**
Description: Single source of truth mapping (role, action, resource) → boolean, used by every Server Action going forward.
Acceptance Criteria: Unit-verified (manually) against every row of the Permission Matrix in SPEC.md §8 before Phase 5 begins.

---

## Phase 5 — Kanban Board Core

| ID | Title | Priority | Difficulty | Est. Time | Dependencies | Status |
|---|---|---|---|---|---|---|
| TASK-030 | Build `KanbanBoard` + `Column` components (static render) | P0 | Medium | 2 hr | TASK-029 | Pending |
| TASK-031 | Build `TaskCard` component | P0 | Easy | 1 hr | TASK-030 | Pending |
| TASK-032 | Implement `createTask` Server Action | P0 | Medium | 1.5 hr | TASK-029 | Pending |
| TASK-033 | Implement `updateTask` Server Action | P0 | Medium | 1.5 hr | TASK-032 | Pending |
| TASK-034 | Implement `moveTask` Server Action (no WIP check yet) | P0 | Medium | 1.5 hr | TASK-032 | Pending |
| TASK-035 | Implement `archiveTask` Server Action | P1 | Easy | 45 min | TASK-032 | Pending |
| TASK-036 | Build Task Detail panel: description + priority + due date + assignee | P0 | Medium | 3 hr | TASK-033 | Pending |
| TASK-037 | Build Checklist sub-feature on Task Detail panel | P1 | Medium | 2 hr | TASK-036 | Pending |
| TASK-038 | Build Attachment upload (Supabase Storage, signed URLs) | P1 | Hard | 3 hr | TASK-036 | Pending |
| TASK-039 | Build Labels (create/assign) sub-feature | P2 | Medium | 2 hr | TASK-036 | Pending |
| TASK-040 | Build "Move to..." fallback menu on TaskCard | P0 | Easy | 1 hr | TASK-034 | Pending |
| TASK-041 | Wire quick-add task input directly on Board columns | P1 | Easy | 1 hr | TASK-032 | Pending |

**TASK-034 detail — moveTask Server Action**
Description: Validates permission (assignee or Manager/Admin per SPEC §8), updates the Task's `columnId`. WIP enforcement added in Phase 6.
Acceptance Criteria: A Member attempting to move a task not assigned to them is rejected server-side with a clear error.

---

## Phase 6 — Drag and Drop + WIP Limits

| ID | Title | Priority | Difficulty | Est. Time | Dependencies | Status |
|---|---|---|---|---|---|---|
| TASK-042 | Integrate dnd-kit into `KanbanBoard` | P0 | Hard | 3 hr | TASK-031, TASK-034 | Pending |
| TASK-043 | Implement optimistic UI update on drag + rollback on rejection | P0 | Hard | 2.5 hr | TASK-042 | Pending |
| TASK-044 | Build WIP limit setting UI (per-column, Admin/Manager) | P1 | Medium | 1.5 hr | TASK-029 | Pending |
| TASK-045 | Add server-side WIP enforcement inside `moveTask` transaction | P0 | Medium | 1.5 hr | TASK-034, TASK-044 | Pending |
| TASK-046 | Add rejected-move UI feedback (shake/toast) | P1 | Easy | 45 min | TASK-043, TASK-045 | Pending |
| TASK-047 | Verify keyboard-accessible fallback still works post-dnd-kit integration | P1 | Easy | 30 min | TASK-042 | Pending |

**TASK-045 detail — Server-side WIP enforcement**
Description: Inside the same DB transaction as the column update, count current tasks in the target column and reject if at/above `wipLimit`.
Acceptance Criteria: Directly invoking the Server Action (bypassing the UI) with a full column still returns a rejection — enforcement cannot be bypassed client-side.

---

## Phase 7 — Realtime Sync

| ID | Title | Priority | Difficulty | Est. Time | Dependencies | Status |
|---|---|---|---|---|---|---|
| TASK-048 | Set up Supabase Realtime channel subscription per Board | P0 | Hard | 2.5 hr | TASK-045 | Pending |
| TASK-049 | Implement client-side event merge/reconciliation logic | P0 | Hard | 3 hr | TASK-048, TASK-043 | Pending |
| TASK-050 | Set up `user:{userId}` channel for personal notifications | P1 | Medium | 1 hr | TASK-048 | Pending |
| TASK-051 | Build reconnect banner + auto-retry on realtime disconnect | P1 | Medium | 1.5 hr | TASK-048 | Pending |
| TASK-052 | Two-client manual test: verify sub-1s propagation of task moves | P0 | Easy | 30 min | TASK-049 | Pending |

**TASK-049 detail — Reconciliation logic**
Description: Merge incoming realtime events with any pending optimistic local state, keyed on `updatedAt`/version to avoid duplicate or stale renders.
Acceptance Criteria: Rapidly moving a card while another user also moves it does not produce duplicate/ghost cards in either session.

---

## Phase 8 — Sprints, Dashboard & Notifications

| ID | Title | Priority | Difficulty | Est. Time | Dependencies | Status |
|---|---|---|---|---|---|---|
| TASK-053 | Implement `createSprint` / `startSprint` / `completeSprint` Server Actions | P0 | Medium | 2.5 hr | TASK-029 | Pending |
| TASK-054 | Build Backlog view for pulling tasks into a Sprint | P0 | Medium | 2 hr | TASK-053 | Pending |
| TASK-055 | Build Sprint completion flow (move incomplete tasks) | P1 | Medium | 1.5 hr | TASK-053 | Pending |
| TASK-056 | Build Dashboard page shell + status-count widget | P0 | Medium | 1.5 hr | TASK-030 | Pending |
| TASK-057 | Build Velocity chart (Recharts) | P1 | Hard | 2.5 hr | TASK-056, TASK-055 | Pending |
| TASK-058 | Build Burndown chart (Recharts) | P1 | Hard | 2.5 hr | TASK-056, TASK-053 | Pending |
| TASK-059 | Build Team Workload widget | P1 | Medium | 1.5 hr | TASK-056 | Pending |
| TASK-060 | Implement Notification model triggers (assignment, status change, sprint events) | P0 | Medium | 2 hr | TASK-050 | Pending |
| TASK-061 | Build Notification bell + panel UI (unread count, mark read) | P0 | Medium | 2 hr | TASK-060 | Pending |
| TASK-062 | Validate velocity/burndown calculations against hand-computed sample data | P0 | Medium | 1 hr | TASK-057, TASK-058 | Pending |

**TASK-062 detail — Chart validation**
Description: Build a known sample dataset by hand, compute expected velocity/burndown values manually, compare against the rendered chart.
Acceptance Criteria: Chart values match hand-computed values exactly for the test dataset.

---

## Phase 9 — Import / Export & Data Cleaning

| ID | Title | Priority | Difficulty | Est. Time | Dependencies | Status |
|---|---|---|---|---|---|---|
| TASK-063 | Build `/api/import` route handler (CSV parsing) | P0 | Medium | 2 hr | TASK-032 | Pending |
| TASK-064 | Build `/api/import` route handler (JSON parsing) | P1 | Easy | 1 hr | TASK-063 | Pending |
| TASK-065 | Implement cleaning pipeline: trim, normalize dates, validate enums | P0 | Hard | 3 hr | TASK-063 | Pending |
| TASK-066 | Implement dedupe-by-external-ID logic | P2 | Medium | 1.5 hr | TASK-065 | Pending |
| TASK-067 | Build per-row error collection + downloadable error report | P0 | Medium | 2 hr | TASK-065 | Pending |
| TASK-068 | Build Import UI (file upload, progress, summary) | P0 | Medium | 2 hr | TASK-067 | Pending |
| TASK-069 | Build `/api/export` route handler (CSV + JSON) | P1 | Medium | 1.5 hr | TASK-019 | Pending |
| TASK-070 | Test import pipeline against deliberately messy 100-row CSV fixture | P0 | Medium | 1.5 hr | TASK-068 | Pending |

**TASK-070 detail — Messy CSV test**
Description: Construct a fixture CSV with missing fields, bad dates, invalid enum values, and duplicate external IDs; run it through import.
Acceptance Criteria: Valid rows import correctly; invalid rows are skipped with an accurate, specific reason each in the error report; no partial/corrupt Task records are created.

---

## Phase 10 — Polish, Manual QA & Deployment

| ID | Title | Priority | Difficulty | Est. Time | Dependencies | Status |
|---|---|---|---|---|---|---|
| TASK-071 | Full manual QA pass against Definition of Done, per feature | P0 | Hard | 4 hr | All prior phases | Pending |
| TASK-072 | Dark mode visual audit across all screens | P1 | Medium | 1.5 hr | TASK-007 | Pending |
| TASK-073 | Drag/drop animation & transition polish pass | P2 | Medium | 2 hr | TASK-046 | Pending |
| TASK-074 | Set up structured server-side logging | P1 | Medium | 1.5 hr | None | Pending |
| TASK-075 | Configure Vercel project + environment variables | P0 | Easy | 45 min | TASK-008 | Pending |
| TASK-076 | Production deployment + smoke test all core flows | P0 | Medium | 2 hr | TASK-075, TASK-071 | Pending |
| TASK-077 | Final sync check: CLAUDE.md/SPEC.md/TASK.md vs. shipped reality | P1 | Easy | 1 hr | TASK-076 | Pending |

**TASK-071 detail — Manual QA pass**
Description: Walk every feature in SPEC.md §9 against the Definition of Done checklist in CLAUDE.md §23, across both themes and all three personas/roles.
Acceptance Criteria: Every checklist item passes; any failures are logged as new tasks before deployment proceeds.

---

## Summary

- Total tasks: 77 (TASK-001 through TASK-077)
- P0 (blocking): 40 tasks
- P1 (core): 28 tasks
- P2 (nice-to-have): 9 tasks

This tracker should be updated in place as work proceeds — statuses move `Pending → In Progress → Done`, and new tasks discovered mid-implementation should be appended with the next sequential ID rather than renumbering existing ones.

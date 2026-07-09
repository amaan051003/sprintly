# PLAN.md — Sprintly Implementation Roadmap

10 phases, sequential with noted dependencies. Complexity: S (small, <1 day) / M (1–3 days) / L (3–7 days), assuming one full-stack engineer.

---

## Phase 1 — Project Setup
**Goals:** Establish the foundation every later phase builds on.
**Deliverables:** Next.js 14 App Router + TypeScript project scaffolded; Tailwind + shadcn/ui installed and configured; Prisma installed; Supabase project connected; ESLint/Prettier configured; folder structure per `CLAUDE.md §3` created; base layout with theme provider (light/dark).
**Dependencies:** None.
**Estimated Complexity:** S
**Risks:** Low — mostly config. Risk of mismatched Next.js/Supabase SDK versions; pin versions early.
**Milestones:** `npm run dev` renders a themed blank shell; Prisma connects to Supabase Postgres.
**Completion Checklist:**
- [ ] Repo initialized, `CLAUDE.md`/`SPEC.md`/`PLAN.md`/`TASK.md` committed
- [ ] Tailwind + shadcn/ui working, dark mode toggle functional on a placeholder page
- [ ] Prisma connected to Supabase, `npx prisma db push` succeeds
- [ ] Environment variables documented in `.env.example`

## Phase 2 — Authentication
**Goals:** Full auth flow, session-gated app shell.
**Deliverables:** Supabase Auth integrated (email/password + Google/GitHub OAuth); login/register/reset-password pages; middleware protecting `(app)` routes; session hook for Client Components.
**Dependencies:** Phase 1.
**Estimated Complexity:** M
**Risks:** OAuth redirect URL misconfiguration between local/prod; email verification UX edge cases.
**Milestones:** A new user can register, verify email, log in via OAuth, and land on Onboarding.
**Completion Checklist:**
- [ ] Email/password + OAuth both functional in dev and prod
- [ ] Middleware blocks unauthenticated access to `(app)` routes
- [ ] Password reset flow works end-to-end

## Phase 3 — Database & Core Data Model
**Goals:** Implement the full schema from `SPEC.md §12`.
**Deliverables:** `prisma/schema.prisma` with User, Team, TeamMember, Board, Column, Sprint, Task, ChecklistItem, Attachment, Label, TaskLabel, Notification, ImportLog; migrations applied; RLS policies mirroring the Permission Matrix; seed script for local dev.
**Dependencies:** Phase 1, 2 (User model ties to Supabase Auth user).
**Estimated Complexity:** M
**Risks:** RLS policy bugs can silently over/under-restrict data — test each policy against each role.
**Milestones:** Seed script populates a demo Team with a Board, Sprint, and sample Tasks; RLS verified per role.
**Completion Checklist:**
- [ ] All entities from SPEC §12 implemented and migrated
- [ ] RLS policies written and tested for Admin/Manager/Member
- [ ] Seed script produces a working demo dataset

## Phase 4 — Team & Onboarding
**Goals:** Team creation/joining, member management, permission plumbing.
**Deliverables:** Onboarding flow (create/join team); Admin member invite (email link) + role management UI; permission-check utility (`lib/auth/permissions.ts`) used by all later Server Actions.
**Dependencies:** Phase 2, 3.
**Estimated Complexity:** M
**Risks:** Invite-link security (must be single-use/expiring).
**Milestones:** A second user can join an existing Team via invite and see the correct role-based UI.
**Completion Checklist:**
- [ ] Team create/join functional
- [ ] Invite link is single-use and expires
- [ ] Central `hasPermission()` utility used consistently

## Phase 5 — Kanban Board Core (read + manual actions, no DnD yet)
**Goals:** Render a Board with its 4 fixed columns and Tasks; Task CRUD via modal; no drag interaction yet (use a "Move to..." menu as the initial, always-available fallback).
**Deliverables:** `KanbanBoard`, `Column`, `TaskCard` components; Task detail panel (description, checklist, labels, priority, due date, attachments upload to Supabase Storage); Server Actions for `createTask`, `updateTask`, `moveTask`, `archiveTask`.
**Dependencies:** Phase 3, 4.
**Estimated Complexity:** L
**Risks:** Task detail panel scope creep (checklist + attachments + labels together is a lot of surface area) — build incrementally, checklist first.
**Milestones:** A user can create a task, edit all its fields, and move it between columns via the fallback menu, with correct permission gating.
**Completion Checklist:**
- [ ] Task CRUD fully functional
- [ ] Checklist, labels, attachments all working
- [ ] Move-via-menu respects Permission Matrix (assignee + Manager/Admin only)

## Phase 6 — Drag and Drop + Server-Enforced WIP Limits
**Goals:** Add dnd-kit-powered drag-and-drop on top of Phase 5's data layer; implement WIP limit enforcement.
**Deliverables:** dnd-kit integrated into `KanbanBoard`; optimistic UI update with server reconciliation/rollback; WIP limit setting UI (Admin/Manager); server-side WIP check inside `moveTask` transaction; keyboard-accessible fallback retained.
**Dependencies:** Phase 5.
**Estimated Complexity:** M
**Risks:** Optimistic-update rollback UX (card "snapping back") needs to feel intentional, not buggy — add a brief shake/transition on rejection.
**Milestones:** Dragging a task into a full column is rejected server-side and the UI clearly communicates why.
**Completion Checklist:**
- [ ] Drag-and-drop works smoothly across all columns
- [ ] WIP limit enforced server-side, verified via direct Server Action call bypassing UI
- [ ] Rejected moves roll back cleanly with a clear message

## Phase 7 — Realtime Sync
**Goals:** Multi-user live updates across boards and notifications.
**Deliverables:** Supabase Realtime channel subscriptions (`board:{boardId}`, `user:{userId}`); client-side merge/reconciliation logic; connection-loss banner + auto-reconnect.
**Dependencies:** Phase 5, 6 (needs stable mutation layer to subscribe to).
**Estimated Complexity:** M
**Risks:** Race conditions between optimistic local updates and incoming realtime events for the same task — resolve by keying reconciliation on `updatedAt`/version.
**Milestones:** Two browser sessions on the same Board see each other's task moves within ~1 second without refreshing.
**Completion Checklist:**
- [ ] Task changes propagate live across sessions
- [ ] No duplicate/ghost cards from race conditions
- [ ] Reconnect banner works when network is interrupted

## Phase 8 — Sprints, Dashboard & Notifications
**Goals:** Sprint mode workflow, Dashboard metrics, in-app notification center.
**Deliverables:** Sprint create/start/complete Server Actions + UI; Backlog view for pulling tasks into a Sprint; Dashboard page (status counts, velocity chart, burndown chart, team workload — Recharts); Notification model wired into task-assignment/status-change/sprint events; notification bell + panel with realtime updates.
**Dependencies:** Phase 3–7.
**Estimated Complexity:** L
**Risks:** Burndown/velocity calculation correctness — validate against hand-computed sample data before trusting the chart.
**Milestones:** A full sprint cycle (create → start → work moves → complete) produces a correct burndown chart; notifications appear live for assignment and sprint events.
**Completion Checklist:**
- [ ] Sprint mode and Continuous mode both functional per Board
- [ ] Velocity + burndown charts verified against known sample data
- [ ] Notification center fully functional with realtime delivery

## Phase 9 — Import / Export & Data Cleaning
**Goals:** CSV/JSON import with backend cleaning pipeline, and export.
**Deliverables:** `/api/import` route handler with cleaning pipeline (trim, normalize dates, validate enums, dedupe); per-row error collection + downloadable error report; `/api/export` route handler (CSV/JSON).
**Dependencies:** Phase 3, 5 (needs Task model and creation logic).
**Estimated Complexity:** M
**Risks:** Real-world CSV messiness (encoding issues, inconsistent date formats) — build the cleaning pipeline with a library of test fixtures covering common malformations.
**Milestones:** A deliberately messy 100-row CSV imports with correct partial success and a clear error report.
**Completion Checklist:**
- [ ] Import handles CSV and JSON
- [ ] Bad rows never block good rows; error report is accurate and downloadable
- [ ] Export produces valid, re-importable CSV/JSON

## Phase 10 — Polish, Manual QA & Deployment
**Goals:** Production readiness.
**Deliverables:** Full manual QA pass against `CLAUDE.md §23 Definition of Done` for every feature; dark mode audit; drag/drop animation polish pass; Vercel production deployment with environment variables configured; basic structured logging in place; final `SPEC.md`/`TASK.md` sync check.
**Dependencies:** Phase 1–9 complete.
**Estimated Complexity:** M
**Risks:** "No automated tests" means this manual QA pass is the only safety net — allocate real time to it, do not compress it.
**Milestones:** Production deployment on Vercel, walked through by all three personas' core flows without error.
**Completion Checklist:**
- [ ] Manual QA checklist completed for every feature in `SPEC.md §9`
- [ ] Dark mode verified on every screen
- [ ] Production deployment live and stable
- [ ] Documentation (`CLAUDE.md`/`SPEC.md`/`TASK.md`) matches shipped reality

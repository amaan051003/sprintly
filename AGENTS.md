# AGENTS.md — Sprintly AI Development Guide

This file is the permanent operating manual for any AI assistant (or human) working on the Sprintly codebase. It must be read before making changes. If a rule here conflicts with a request, flag the conflict — do not silently override this file.

---

## 1. Project Overview

**Sprintly** is a full-stack Agile project management SaaS built as a single **Next.js (App Router)** application — frontend and backend live in one codebase. Teams manage work on a Kanban/Sprint board with four columns: **Backlog → In Progress → Preview → Done**.

Core capabilities: drag-and-drop task management, role-based permissions (Admin/Manager/Member), server-enforced WIP limits, CSV/JSON import with backend data cleaning, in-app notifications, a metrics dashboard, real-time multi-user sync, authentication, multi-team support, and hybrid sprint/continuous-flow workflows.

Reference `SPEC.md` for full requirements, `PLAN.md` for phased delivery, and `TASK.md` for the actionable backlog.

---

## 2. Architecture

- **Framework:** Next.js 14+ App Router, TypeScript strict mode.
- **Rendering:** Server Components by default; Client Components only where interactivity (drag-and-drop, forms, realtime subscriptions) requires it.
- **Backend logic:** Next.js Server Actions + Route Handlers (`app/api/*`) for anything needing a stable HTTP contract (webhooks, imports/exports, third-party callbacks).
- **Database:** PostgreSQL hosted on Supabase.
- **ORM:** Prisma.
- **Auth:** Supabase Auth (email/password + Google/GitHub OAuth), session read via Next.js middleware.
- **Realtime:** Supabase Realtime (Postgres change data capture) subscribed to from Client Components.
- **File storage:** Supabase Storage for task attachments.
- **Styling:** Tailwind CSS + shadcn/ui component primitives.
- **Drag and drop:** dnd-kit.
- **Charts:** Recharts (velocity, burndown, workload).
- **Deployment:** Vercel.

### High-level request flow
1. User interacts with a Client Component (e.g., drags a card).
2. Client calls a Server Action (preferred) or API route.
3. Server Action validates input (Zod), checks permissions, enforces WIP limits, writes to DB via Prisma.
4. Postgres write triggers Supabase Realtime → all subscribed clients receive the update and re-render optimistically-then-confirmed.
5. Notification records are created server-side as a side effect of relevant actions (assignment, mention, status change) and pushed via the same realtime channel.

---

## 3. Folder Structure

```
sprintly/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   ├── register/
│   │   └── layout.tsx
│   ├── (app)/
│   │   ├── dashboard/
│   │   ├── boards/[boardId]/
│   │   ├── sprints/[sprintId]/
│   │   ├── teams/[teamId]/
│   │   ├── settings/
│   │   └── layout.tsx                # Auth-gated shell (nav, notifications)
│   ├── api/
│   │   ├── import/
│   │   ├── export/
│   │   └── webhooks/
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/                           # shadcn primitives
│   ├── board/                        # KanbanBoard, Column, TaskCard
│   ├── dashboard/                    # Charts, widgets
│   ├── notifications/
│   └── shared/
├── lib/
│   ├── actions/                      # Server Actions, grouped by domain
│   ├── db/                           # Prisma client singleton
│   ├── auth/                         # Session helpers, permission checks
│   ├── validation/                   # Zod schemas
│   ├── realtime/                     # Supabase channel hooks
│   └── utils/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── types/
├── AGENTS.md
├── SPEC.md
├── PLAN.md
└── TASK.md
```

---

## 4. Coding Standards

- TypeScript strict mode; no `any` without an inline justification comment.
- Prefer explicit return types on exported functions and Server Actions.
- One component per file; co-locate a component's small helper types in the same file, extract to `types/` only if shared.
- No default exports for components (named exports only) — improves refactor safety and auto-import quality.
- Server Actions are the default data-mutation mechanism. Route Handlers are reserved for: file import/export, webhooks, anything needing a raw HTTP response.

## 5. Naming Conventions

- Files/folders: `kebab-case` (`task-card.tsx`), except Next.js reserved files (`page.tsx`, `layout.tsx`).
- Components: `PascalCase` (`TaskCard`).
- Server Actions: verbNoun, prefixed by domain file, e.g. `lib/actions/tasks.ts` exports `createTask`, `moveTask`, `deleteTask`.
- Database tables: `snake_case`, plural (`tasks`, `sprint_members`).
- Prisma models: `PascalCase` singular (`Task`), Prisma maps to snake_case table names via `@@map`.
- Booleans: `is/has/can` prefix (`isArchived`, `canEditTask`).

## 6. Component Organization

- Server Components fetch data and pass serializable props down.
- Client Components are marked `"use client"` at the top and kept as small/leaf as possible — push interactivity down, keep data-fetching up.
- Board rendering: `KanbanBoard` (client, owns dnd-kit context) → `Column` (client) → `TaskCard` (client, memoized).
- Co-locate a component's Storybook-less "example" usage in comments only if non-obvious.

## 7. Server Action Guidelines

- Every Server Action must, in order: (1) verify session, (2) verify permission for the specific resource (team/board/task), (3) validate input with Zod, (4) perform the mutation inside a Prisma transaction if it touches >1 table, (5) return a typed result `{ success: true, data } | { success: false, error }` — never throw raw errors to the client.
- WIP limit checks happen server-side inside the same transaction as the column-move mutation. Never trust a client-side WIP check alone.
- Server Actions never accept a raw `role` or `permission` from the client — always re-derive from the authenticated session server-side.

## 8. API (Route Handler) Conventions

- Reserved for import/export and webhooks only (see Architecture).
- Responses: `{ data }` on success, `{ error: { code, message } }` on failure, matching HTTP status codes.
- All import routes run through the shared `lib/validation/import-schema.ts` cleaning pipeline (see SPEC.md §Import/Export) before any DB write.

## 9. Database Conventions

- Every table: `id` (UUID, default `gen_random_uuid()`), `created_at`, `updated_at` (auto-managed).
- Soft delete via `archived_at` (nullable timestamp) for Tasks, Boards, Sprints — never hard-delete user-generated content by default.
- Foreign keys always indexed.
- Row-Level Security (RLS) enabled on all Supabase tables as defense-in-depth, even though Server Actions also enforce permissions.

## 10. State Management Rules

- Server state (tasks, boards, notifications) lives in the database and is synced via Supabase Realtime + React state — no separate global client store (Redux/Zustand) for server-owned data.
- Local/ephemeral UI state (modal open, drag state, filter selections) uses component-local `useState` or `useReducer`.
- Optimistic updates are allowed for drag-and-drop only, and must be reconciled/rolled back on server rejection (e.g., WIP limit exceeded).

## 11. Styling Conventions

- Tailwind utility classes only; no ad-hoc inline `style=` except for computed values (e.g., drag transform).
- Design tokens (colors, spacing, radii) defined once in `tailwind.config.ts`; components never hardcode hex values.
- Dark mode via Tailwind's `class` strategy, toggled and persisted per user.

## 12. Accessibility Standards

- Baseline (not full WCAG AA for v1, per product decision): semantic HTML elements, `alt` text on meaningful images, visible focus states, keyboard operability for primary flows (open task, navigate columns) where feasible.
- Drag-and-drop must have a non-drag fallback path (e.g., a "Move to..." menu on the task card) since pure pointer-drag is not keyboard-accessible.

## 13. Security Rules

- Never trust client-supplied role/permission/team-membership — always re-check server-side.
- All Server Actions and Route Handlers validate input with Zod before touching the database.
- Supabase RLS policies mirror application-level permission logic (defense in depth).
- Secrets only in environment variables, never committed; `.env.example` kept up to date without real values.
- File uploads (attachments) validated for type/size before upload to Supabase Storage; storage bucket is private, access via signed URLs.
- Rate-limit import endpoints and auth endpoints.

## 14. Performance Rules

- Use Server Components and streaming (`loading.tsx`, `<Suspense>`) to avoid blocking navigation on slow queries.
- Paginate/virtualize long lists (backlog with 100+ tasks).
- Debounce realtime-triggered re-renders where multiple events can arrive in a burst (e.g., bulk import).
- Dashboard chart queries are pre-aggregated server-side, not computed by shipping raw rows to the client.

## 15. Error Handling

- User-facing errors: friendly message + optional retry action; never show raw stack traces or DB errors to end users.
- Server Actions return typed error objects (see §7); the UI layer maps error codes to messages.
- Unexpected/unknown errors are caught at the nearest `error.tsx` boundary per route segment.
- Import errors are collected per-row (not fail-fast) and reported back as a downloadable error report.

## 16. Logging Strategy

- Structured server-side logs (JSON) for Server Actions and Route Handlers: `{ level, action, userId, resourceId, durationMs, error? }`.
- No PII beyond user ID in logs.
- Client-side errors reported via a lightweight error boundary that logs to the server (no third-party APM required for v1; leave a clear extension point).

## 17. Git Workflow

- `main` is always deployable.
- Feature branches: `feature/<short-description>`, `fix/<short-description>`, `chore/<short-description>`.
- PRs required for merge to `main`; at least a self-review checklist (see Definition of Done) before merge.

## 18. Commit Message Convention

Conventional Commits:
```
feat(board): add WIP limit enforcement to column move action
fix(auth): correct OAuth redirect URL in production
chore(deps): bump prisma to 5.x
docs(spec): clarify permission matrix for Manager role
```

## 19. Testing Strategy

Per product decision, **no automated test suite for v1** — manual QA only. This is a deliberate scope decision, not an oversight. `PLAN.md` and `TASK.md` reflect this. If the project later adds testing, prioritize: Server Action unit tests (permission + WIP logic) first, then critical-path E2E (auth, create task, move task, sprint creation).

## 20. Development Philosophy

- Ship vertical slices (one full feature end-to-end) over horizontal layers.
- Server-enforce every rule that matters (permissions, WIP limits) — client-side checks are UX sugar only.
- Prefer boring, well-understood patterns over clever abstractions.
- Every schema or permission change updates `SPEC.md` in the same PR.

## 21. AI Coding Rules

- Read `SPEC.md`, `PLAN.md`, and the relevant `TASK.md` entries before implementing a task.
- Do not invent requirements not present in `SPEC.md`; if something is ambiguous, add a note to `TASK.md` / ask, don't assume.
- Do not introduce a new library/dependency without checking §2 Architecture first — stick to the established stack.
- Keep `TASK.md` statuses current as work progresses (Pending → In Progress → Done).
- When a change affects the data model, update `prisma/schema.prisma`, generate a migration, and reflect the change in `SPEC.md §Database Design`.

## 22. Things AI Must Never Do

- ❌ Never bypass server-side permission or WIP-limit checks for convenience.
- ❌ Never hard-delete user data — use `archived_at`.
- ❌ Never commit secrets or `.env` files.
- ❌ Never trust client-supplied role/team/permission data.
- ❌ Never introduce global client state management for server-owned data.
- ❌ Never skip Zod validation on a Server Action or Route Handler.
- ❌ Never add automated tests as "extra credit" without being asked — v1 is explicitly manual-QA only; don't silently expand scope.
- ❌ Never start implementation before the corresponding `TASK.md` item exists and is approved.

## 23. Definition of Done

A task is Done only when:
- [ ] Server-side validation and permission checks are implemented.
- [ ] UI reflects loading, empty, error, and success states.
- [ ] Realtime updates propagate correctly to other connected clients (if applicable).
- [ ] Dark mode renders correctly.
- [ ] No console errors/warnings introduced.
- [ ] `TASK.md` status updated to Done.
- [ ] Manually verified against the task's Acceptance Criteria.

## 24. Best Practices Summary

- Server-render by default, hydrate only what needs interactivity.
- Validate everywhere data crosses a trust boundary.
- Small, composable Server Actions over large multi-purpose ones.
- Keep `AGENTS.md`, `SPEC.md`, `PLAN.md`, `TASK.md` in sync with reality — stale docs are worse than no docs.

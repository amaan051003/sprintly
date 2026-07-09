# SPEC.md — Sprintly Software Requirements Specification

Status: Draft v1.0 — pending stakeholder approval per `MASTER PROMPT` workflow.

---

## 1. Product Vision

Sprintly is a lightweight, fast, opinionated Agile project management tool for small-to-mid-sized teams who want the clarity of Kanban with the rhythm of Sprints — without the configuration overhead of larger enterprise tools. It should feel closer to Linear/Height than to Jira: fast, keyboard-friendly where practical, real-time, and visually calm.

## 2. Product Goals

- G1: Let a team go from "sign up" to "first task on the board" in under 5 minutes.
- G2: Make task status always trustworthy — server-enforced rules mean what you see on the board is what's real, for everyone, instantly.
- G3: Give managers visibility (dashboard, WIP limits) without micromanagement overhead.
- G4: Support both structured (sprint) and unstructured (continuous Kanban) teams from the same data model.

## 3. User Personas

| Persona | Role | Goals | Pain Points Today |
|---|---|---|---|
| **Alex, Engineering Manager** | Manager | Plan sprints, monitor velocity/burndown, keep WIP sane | Spreadsheets drift out of date; no enforcement |
| **Priya, Senior Engineer** | Member | Track own tasks, move work across the board quickly | Tools are slow, cluttered, notification-noisy |
| **Sam, Founder/Admin** | Admin | Oversee multiple teams, control access, see org health | No single pane of glass across teams |

## 4. Functional Requirements

### 4.1 Authentication
- FR-1: Users register/login via email+password or OAuth (Google, GitHub).
- FR-2: Email/password accounts require email verification before full access.
- FR-3: Password reset via emailed link (Supabase Auth flow).
- FR-4: Sessions persisted via secure, httpOnly cookies; middleware protects all `(app)` routes.

### 4.2 Teams & Membership
- FR-5: A user belongs to exactly one Team at a time (v1 scope).
- FR-6: An Admin can invite users to the Team via email invite link.
- FR-7: Admin can change a member's role (Admin/Manager/Member) and remove members.

### 4.3 Boards, Sprints & Backlog
- FR-8: A Team has one or more Boards. A Board has exactly 4 fixed columns: Backlog, In Progress, Preview, Done.
- FR-9: A Board can operate in **Sprint mode** (tasks grouped into time-boxed Sprints with start/end dates) or **Continuous mode** (no sprint grouping, backlog prioritized by order) — chosen per Board/project.
- FR-10: In Sprint mode, Managers/Admins can create a Sprint, set start/end dates, and add Backlog tasks into it.
- FR-11: Sprints can be started, and completed (auto or manually); completing a Sprint moves incomplete tasks back to Backlog or into the next Sprint (user choice at completion time).

### 4.4 Tasks
- FR-12: A Task has: title, description (rich text), assignee, priority (Low/Medium/High/Urgent), labels, due date, checklist/subtasks, attachments, status/column, and belongs to one Board (and optionally one Sprint).
- FR-13: Tasks can be created from the Board (quick-add) or a full creation modal.
- FR-14: Tasks support file attachments stored in Supabase Storage (private bucket, signed URLs).
- FR-15: Tasks support a checklist of subtasks with independent completion state.
- FR-16: Task movement between columns is drag-and-drop, with a non-drag "Move to..." fallback for accessibility.

### 4.5 WIP Limits
- FR-17: Each column on a Board can have an optional WIP limit, set by Admin/Manager, default 5.
- FR-18: Attempting to move a task into a column at its WIP limit is **rejected server-side**; the client shows an inline error and the card returns to its origin column.
- FR-19: WIP limits do not apply to Backlog or Done columns (unbounded by definition).

### 4.6 Permissions
- FR-20: Enforced per the Permission Matrix (§8). All enforcement is server-side; client-side checks are UX-only.

### 4.7 Notifications
- FR-21: In-app notifications generated for: task assigned to you, task you're watching changes status, comment/mention on your task, sprint starting/ending, WIP-limit-blocked action (to the actor only).
- FR-22: Notification center (bell icon) shows unread count, list, mark-as-read, mark-all-as-read.
- FR-23: Notifications delivered in real time via Supabase Realtime; no polling required.

### 4.8 Dashboard
- FR-24: Dashboard shows: task counts per status, Sprint progress bar (Sprint mode), **Velocity chart** (completed points/tasks per past N sprints), **Burndown chart** (remaining work vs. time for active Sprint), **Team workload** (open tasks per assignee).
- FR-25: Dashboard data is pre-aggregated server-side, scoped to the user's Team.

### 4.9 Import / Export
- FR-26: Admins/Managers can import Tasks via CSV or JSON.
- FR-27: Import runs a backend cleaning pipeline: trims whitespace, normalizes date formats, validates enum fields (priority, status) against allowed values, deduplicates by external ID if provided, and rejects rows with irrecoverable errors while continuing to process valid rows.
- FR-28: After import, the user receives a summary: rows imported, rows skipped (with reasons), downloadable as a CSV error report.
- FR-29: Boards can be exported to CSV or JSON (full task data).

### 4.10 Realtime
- FR-30: Task creation, updates, moves, and deletions propagate to all connected clients viewing the same Board within ~1 second, without a page refresh.
- FR-31: Notification delivery is realtime (see FR-23).

## 5. Non-Functional Requirements

- NFR-1 (Performance): Initial board load < 2s on broadband for boards with up to ~500 tasks (paginated/virtualized beyond that).
- NFR-2 (Availability): Target 99.5% uptime (Vercel + Supabase managed infra).
- NFR-3 (Security): All mutations server-validated and permission-checked; RLS enabled as defense-in-depth (see CLAUDE.md §13).
- NFR-4 (Accessibility): Baseline — semantic HTML, keyboard-operable core flows, visible focus states. Full WCAG AA is an explicit non-goal for v1.
- NFR-5 (Theming): Light and Dark mode, user-togglable and persisted.
- NFR-6 (Scalability): Data model supports multiple Teams and Boards per Team without redesign; single-team-per-user is a v1 product choice, not a schema constraint (see Future Features).
- NFR-7 (Maintainability): Codebase follows `CLAUDE.md` conventions; no undocumented architectural deviations.

## 6. User Stories & Acceptance Criteria (representative sample)

**US-1:** As a Member, I want to drag a task from Backlog to In Progress so that my team sees my current work.
- AC: Task's column updates for all connected users within 1s. If the target column is at WIP limit, the move is rejected and I see why.

**US-2:** As a Manager, I want to set a WIP limit of 3 on "In Progress" so the team doesn't overcommit.
- AC: Once 3 tasks are In Progress, no further task (drag or manual move) can enter that column until one leaves. Enforcement holds even via direct API calls, not just the UI.

**US-3:** As an Admin, I want to import 200 tasks from a CSV export of our old tool so we don't start from zero.
- AC: Valid rows are created as Tasks; invalid rows are skipped and listed with a specific reason each; I can download an error report.

**US-4:** As a Manager, I want to see a burndown chart for the active Sprint so I know if we're on track.
- AC: Chart shows ideal vs. actual remaining work per day of the Sprint, updates as tasks move to Done.

**US-5:** As a Member, I want a notification when someone assigns me a task so I don't miss new work.
- AC: A notification appears in my notification center in real time; unread count increments.

## 7. Business Rules

- BR-1: A Task always belongs to exactly one Board.
- BR-2: A Task may belong to at most one Sprint at a time.
- BR-3: Only Boards in Sprint mode may have Sprints created against them.
- BR-4: A Sprint cannot be started without at least one Task assigned to it (soft warning, not a hard block).
- BR-5: WIP limits are evaluated at move-time; changing a limit does not retroactively evict tasks already in a column.
- BR-6: A user can only see Teams/Boards/Tasks belonging to their own Team.

## 8. Permission Matrix

| Action | Admin | Manager | Member |
|---|:---:|:---:|:---:|
| Manage billing/org settings | ✅ | ❌ | ❌ |
| Invite/remove team members | ✅ | ❌ | ❌ |
| Change member roles | ✅ | ❌ | ❌ |
| Create/archive Boards | ✅ | ✅ | ❌ |
| Create/start/complete Sprints | ✅ | ✅ | ❌ |
| Set WIP limits | ✅ | ✅ | ❌ |
| Create Tasks | ✅ | ✅ | ✅ |
| Edit any Task | ✅ | ✅ | Own tasks only |
| Move any Task between columns | ✅ | ✅ | Assigned tasks only |
| Delete/archive Task | ✅ | ✅ | Own tasks only |
| Import/Export data | ✅ | ✅ | ❌ |
| View Dashboard | ✅ | ✅ | ✅ (team-scoped) |

## 9. Feature List

Auth (email + OAuth) · Team management & invites · Multi-board support · Sprint mode & Continuous mode · Kanban board with 4 fixed columns · Drag-and-drop with keyboard fallback · Server-enforced WIP limits · Task detail (description, checklist, attachments, labels, priority, due date) · In-app notification center · Dashboard (status counts, velocity, burndown, workload) · CSV/JSON import with data-cleaning pipeline · CSV/JSON export · Realtime sync across users · Light/Dark theme.

## 10. Screen List

1. Login / Register
2. Team Onboarding (create/join team)
3. Board List
4. Kanban Board (core screen)
5. Task Detail Modal/Panel
6. Sprint Planning / Backlog view
7. Dashboard
8. Team Members & Roles (Admin)
9. Import / Export
10. Notification Center (panel, not full page)
11. Account Settings (theme, profile)

## 11. Navigation Flow

```
Login/Register ─▶ (no team?) Onboarding ─▶ Board List ─▶ Kanban Board
                                              │              │
                                              ▼              ▼
                                          Dashboard     Task Detail
                                              │
                                              ▼
                                    Team Settings (Admin/Manager)
```
Persistent shell (once authenticated): top nav with Board switcher, Dashboard link, Notification bell, Theme toggle, Account menu.

## 12. Database Design (high-level entities)

- **User**(id, email, name, avatarUrl, createdAt)
- **Team**(id, name, createdAt)
- **TeamMember**(id, userId, teamId, role[Admin|Manager|Member], joinedAt)
- **Board**(id, teamId, name, mode[Sprint|Continuous], createdAt, archivedAt)
- **Column**(id, boardId, key[Backlog|InProgress|Preview|Done], wipLimit\[nullable], order)
- **Sprint**(id, boardId, name, startDate, endDate, status[Planned|Active|Completed], createdAt)
- **Task**(id, boardId, sprintId\[nullable], columnId, title, description, assigneeId\[nullable], priority, dueDate\[nullable], order, createdAt, updatedAt, archivedAt\[nullable])
- **Checklist Item**(id, taskId, text, isDone, order)
- **Attachment**(id, taskId, fileUrl, fileName, sizeBytes, uploadedById, createdAt)
- **Label**(id, teamId, name, color)
- **TaskLabel**(taskId, labelId)
- **Notification**(id, userId, type, payload(JSON), isRead, createdAt)
- **ImportLog**(id, teamId, initiatedById, fileType, rowsTotal, rowsImported, rowsFailed, errorReportUrl, createdAt)

Relationships: Team 1—N TeamMember; Team 1—N Board; Board 1—4 Column (fixed); Board 1—N Sprint; Board 1—N Task; Sprint 1—N Task (optional); Task 1—N ChecklistItem/Attachment; Task N—N Label.

## 13. API Design (Route Handlers — import/export/webhooks only; all else via Server Actions)

- `POST /api/import` — multipart file (CSV/JSON) + boardId → `{ imported, failed, errorReportUrl }`
- `GET /api/export?boardId=...&format=csv|json` — streams file
- `POST /api/webhooks/supabase` — reserved for future storage/auth webhook handling

Server Actions (indicative, grouped by domain in `lib/actions/`):
- `tasks.ts`: `createTask`, `updateTask`, `moveTask`, `archiveTask`, `addChecklistItem`
- `boards.ts`: `createBoard`, `updateBoard`, `setWipLimit`
- `sprints.ts`: `createSprint`, `startSprint`, `completeSprint`
- `teams.ts`: `inviteMember`, `updateMemberRole`, `removeMember`
- `notifications.ts`: `markAsRead`, `markAllAsRead`

## 14. Realtime Flow

1. Client subscribes to a Supabase Realtime channel scoped to `board:{boardId}` on mount.
2. Any Task insert/update/delete on that board publishes a change event.
3. Client merges the event into local state (reconciling any optimistic update already applied).
4. Notification inserts publish to a `user:{userId}` channel, updating the bell icon/list live.

## 15. Notification Flow

Trigger (assignment, mention, status change, sprint start/end, WIP block) → Server Action creates a `Notification` row inside the same transaction as the triggering mutation → Realtime publishes to `user:{userId}` channel → Client notification center updates unread count and list without polling.

## 16. Authentication Flow

1. User submits email/password or selects OAuth provider.
2. Supabase Auth issues a session; Next.js middleware validates the session cookie on every `(app)` route.
3. New users without a Team are routed to Onboarding (create or join a Team) before reaching the Board List.
4. Password reset: user requests reset → emailed link → new password form → session re-established.

## 17. Sprint Workflow

- Sprint mode Board: Backlog holds unscheduled tasks. Manager/Admin creates a Sprint (name, start/end date), pulls tasks from Backlog into it. Starting a Sprint locks its date range and surfaces it on the Dashboard/burndown. Completing a Sprint prompts what to do with incomplete tasks (move to next Sprint or back to Backlog).
- Continuous mode Board: no Sprint entity used; Backlog is simply prioritized by manual order; Dashboard shows cumulative throughput instead of per-sprint velocity/burndown.

## 18. Kanban Rules

- Exactly 4 columns, fixed keys, not user-renamable in v1 (future: custom columns, see §22).
- A task occupies exactly one column at a time.
- Column order within a board is fixed: Backlog, In Progress, Preview, Done.

## 19. WIP Rules

See FR-17–19 and BR-5. Server is the single source of truth; UI reflects but never decides.

## 20. Task Lifecycle

`Created (Backlog)` → `In Progress` → `Preview` → `Done` → (optional) `Archived`. Tasks can move backward (e.g., Preview → In Progress) if rework is needed; no state is terminal except Archived, and Archived tasks can be restored to Backlog by Admin/Manager.

## 21. Error States

- Form validation errors: inline, field-level.
- WIP limit exceeded: inline toast + card animates back to origin column.
- Import errors: per-row, aggregated into a downloadable report; import never fails 100% due to a subset of bad rows.
- Network/realtime disconnect: subtle banner ("Reconnecting...") with automatic retry; no data loss for in-flight optimistic actions until reconciled.
- Permission denied: action is not exposed in the UI in the first place; if reached anyway (e.g., stale UI), server returns a clear "You don't have permission to do that" error.

## 22. Validation Rules

- Task title: required, 1–200 chars.
- Priority: enum, required, default Medium.
- Due date: optional, must be a valid date, no past-date restriction (backlog grooming may set past-due intentionally).
- Import rows: required fields per row = title, status (mapped to column); invalid enum values are coerced to nearest match if unambiguous, else flagged as an error row.
- WIP limit: integer ≥ 1 or null (unlimited).

## 23. Security Requirements

See `CLAUDE.md §13`. Summary: server-side permission + validation on every mutation, RLS as defense-in-depth, private storage bucket with signed URLs, no client-trusted role data, rate-limited auth/import endpoints.

## 24. Accessibility Requirements

Baseline level (explicit product decision, not full WCAG AA): semantic HTML, keyboard-operable core flows via non-drag fallback, visible focus indicators, sufficient color contrast in both themes for primary text.

## 25. Performance Targets

See NFR-1. Additionally: Server Action round-trip for a task move < 300ms p95 under normal load; Dashboard chart queries pre-aggregated, target < 500ms to render.

## 26. Future Features (explicitly out of v1 scope)

- Multi-team membership per user (currently one team per user).
- Custom/renamable Kanban columns.
- Email and push notification channels.
- Automated test suite (unit/integration/E2E).
- WCAG AA/AAA compliance.
- Time tracking, custom fields, comments/activity log on tasks.
- Public API / third-party integrations (Slack, GitHub linking).

## 27. Risks

- R-1: Supabase Realtime under heavy concurrent load on a single board may need channel-scoping tuning — mitigate by scoping channels per-board, not per-team.
- R-2: No automated tests (product decision) increases regression risk as the codebase grows — mitigate via strict manual QA checklist per `CLAUDE.md §23 Definition of Done`.
- R-3: Import cleaning pipeline complexity (CSV + JSON, multiple legacy formats) could undercount edge cases — mitigate with a clear, downloadable error report so bad rows are never silently dropped.
- R-4: Single-team-per-user constraint may need to change post-launch if customers request multi-team membership — schema should not preclude this later (junction table already supports it; v1 just enforces one row per user at the app layer).

## 28. Assumptions

- A-1: Supabase project (Auth, Postgres, Realtime, Storage) is provisioned and available.
- A-2: Vercel is the deployment target; environment variables for Supabase are configured there.
- A-3: No requirement for offline support in v1.
- A-4: English-only UI for v1 (no i18n requirement stated).
- A-5: "Manual QA only" is an accepted risk tradeoff for v1 velocity, per explicit product decision.

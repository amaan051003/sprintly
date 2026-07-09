import { notFound, redirect } from "next/navigation";
import { KanbanBoard } from "@/components/board/kanban-board";
import { getCurrentMembership, requireCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db/client";

const columnLabels = {
  BACKLOG: "Backlog",
  IN_PROGRESS: "In Progress",
  PREVIEW: "Preview",
  DONE: "Done",
} as const;

export default async function BoardPage({ params }: { params: { boardId: string } }) {
  const user = await requireCurrentUser();
  const membership = await getCurrentMembership(user.id);

  if (!membership) {
    redirect("/onboarding");
  }

  const board = await db.board.findFirst({
    where: {
      id: params.boardId,
      teamId: membership.teamId,
      archivedAt: null,
    },
    include: {
      columns: {
        orderBy: { order: "asc" },
        include: {
          tasks: {
            where: { archivedAt: null },
            orderBy: [{ order: "asc" }, { createdAt: "asc" }],
            include: {
              assignee: {
                select: { email: true },
              },
            },
          },
        },
      },
    },
  });

  if (!board) {
    notFound();
  }

  const columns = board.columns.map((column) => ({
    id: column.id,
    label: columnLabels[column.key],
    wipLimit: column.wipLimit,
    tasks: column.tasks.map((task) => ({
      id: task.id,
      title: task.title,
      priority: task.priority,
      assigneeEmail: task.assignee?.email ?? null,
      columnId: task.columnId,
    })),
  }));

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-2 border-b border-border pb-5">
        <p className="text-sm text-muted-foreground">{membership.team.name}</p>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{board.name}</h1>
            <p className="text-muted-foreground">{board.mode.toLowerCase()} workflow</p>
          </div>
        </div>
      </section>
      <KanbanBoard boardId={board.id} columns={columns} />
    </div>
  );
}

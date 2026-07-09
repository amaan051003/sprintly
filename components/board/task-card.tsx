"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Archive, MoveRight } from "lucide-react";
import { archiveTask, moveTask } from "@/lib/actions/tasks";

type BoardColumnOption = {
  id: string;
  label: string;
};

type TaskCardProps = {
  task: {
    id: string;
    title: string;
    priority: string;
    assigneeEmail: string | null;
    columnId: string;
  };
  columns: BoardColumnOption[];
};

export function TaskCard({ task, columns }: TaskCardProps) {
  const router = useRouter();
  const [error, setError] = React.useState("");
  const [isPending, setIsPending] = React.useState(false);

  async function handleMove(columnId: string) {
    if (columnId === task.columnId) {
      return;
    }

    setError("");
    setIsPending(true);
    const result = await moveTask({ taskId: task.id, columnId });
    setIsPending(false);

    if (!result.success) {
      setError(result.error);
      return;
    }

    router.refresh();
  }

  async function handleArchive() {
    setError("");
    setIsPending(true);
    const result = await archiveTask({ taskId: task.id });
    setIsPending(false);

    if (!result.success) {
      setError(result.error);
      return;
    }

    router.refresh();
  }

  return (
    <article className="rounded-lg border border-border bg-background p-3 shadow-sm">
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-semibold leading-5">{task.title}</h3>
          <button
            type="button"
            onClick={handleArchive}
            disabled={isPending}
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-50"
            aria-label="Archive task"
            title="Archive task"
          >
            <Archive className="h-4 w-4" />
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-md bg-muted px-2 py-1 capitalize">
            {task.priority.toLowerCase()}
          </span>
          {task.assigneeEmail ? <span className="truncate">{task.assigneeEmail}</span> : null}
        </div>
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          <MoveRight className="h-3.5 w-3.5" />
          <span className="sr-only">Move task</span>
          <select
            value={task.columnId}
            onChange={(event) => handleMove(event.target.value)}
            disabled={isPending}
            className="h-8 min-w-0 flex-1 rounded-md border border-input bg-background px-2 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
          >
            {columns.map((column) => (
              <option key={column.id} value={column.id}>
                {column.label}
              </option>
            ))}
          </select>
        </label>
        {error ? <p className="text-xs text-destructive">{error}</p> : null}
      </div>
    </article>
  );
}

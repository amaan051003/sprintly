import { QuickAddTaskForm } from "@/components/board/quick-add-task-form";
import { TaskCard } from "@/components/board/task-card";

type BoardColumn = {
  id: string;
  label: string;
  wipLimit: number | null;
  tasks: {
    id: string;
    title: string;
    priority: string;
    assigneeEmail: string | null;
    columnId: string;
  }[];
};

type KanbanBoardProps = {
  boardId: string;
  columns: BoardColumn[];
};

export function KanbanBoard({ boardId, columns }: KanbanBoardProps) {
  const columnOptions = columns.map((column) => ({
    id: column.id,
    label: column.label,
  }));

  return (
    <div className="grid gap-4 lg:grid-cols-4">
      {columns.map((column) => (
        <section key={column.id} className="flex min-h-[28rem] flex-col rounded-lg bg-muted/40 p-3">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">{column.label}</h2>
              <p className="text-xs text-muted-foreground">
                {column.tasks.length} task{column.tasks.length === 1 ? "" : "s"}
                {column.wipLimit ? ` · WIP ${column.wipLimit}` : ""}
              </p>
            </div>
          </div>
          <div className="mb-3">
            <QuickAddTaskForm boardId={boardId} columnId={column.id} />
          </div>
          <div className="flex flex-1 flex-col gap-3">
            {column.tasks.map((task) => (
              <TaskCard key={task.id} task={task} columns={columnOptions} />
            ))}
            {column.tasks.length === 0 ? (
              <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                No tasks yet
              </div>
            ) : null}
          </div>
        </section>
      ))}
    </div>
  );
}

import { z } from "zod";

export const createTaskSchema = z.object({
  boardId: z.string().uuid(),
  columnId: z.string().uuid(),
  title: z.string().trim().min(1, "Task title is required").max(200),
});

export const moveTaskSchema = z.object({
  taskId: z.string().uuid(),
  columnId: z.string().uuid(),
});

export const archiveTaskSchema = z.object({
  taskId: z.string().uuid(),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type MoveTaskInput = z.infer<typeof moveTaskSchema>;
export type ArchiveTaskInput = z.infer<typeof archiveTaskSchema>;

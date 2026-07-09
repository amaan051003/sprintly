"use server";

import { revalidatePath } from "next/cache";
import { ColumnKey } from "@/lib/generated/prisma";
import { assertPermission } from "@/lib/auth/permissions";
import { requireCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import {
  archiveTaskSchema,
  createTaskSchema,
  moveTaskSchema,
  type ArchiveTaskInput,
  type CreateTaskInput,
  type MoveTaskInput,
} from "@/lib/validation/tasks";

export type TaskActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

async function getMembershipForBoard(userId: string, boardId: string) {
  return db.teamMember.findFirst({
    where: {
      userId,
      team: {
        boards: {
          some: {
            id: boardId,
            archivedAt: null,
          },
        },
      },
    },
    include: { team: true },
  });
}

export async function createTask(input: CreateTaskInput): Promise<TaskActionResult<{ id: string }>> {
  const user = await requireCurrentUser();
  const validation = createTaskSchema.safeParse(input);

  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message ?? "Please check the task details.",
    };
  }

  const column = await db.column.findUnique({
    where: { id: validation.data.columnId },
    include: { board: true },
  });

  if (!column || column.boardId !== validation.data.boardId || column.board.archivedAt) {
    return { success: false, error: "Board column was not found." };
  }

  const membership = await getMembershipForBoard(user.id, validation.data.boardId);
  if (!membership) {
    return { success: false, error: "You don't have access to this board." };
  }

  const permission = assertPermission(membership.role, "createTask");
  if (!permission.success) {
    return permission;
  }

  const task = await db.$transaction(async (tx) => {
    const aggregate = await tx.task.aggregate({
      where: {
        columnId: column.id,
        archivedAt: null,
      },
      _max: { order: true },
    });

    return tx.task.create({
      data: {
        boardId: validation.data.boardId,
        columnId: column.id,
        assigneeId: user.id,
        title: validation.data.title,
        order: (aggregate._max.order ?? -1) + 1,
      },
      select: { id: true },
    });
  });

  revalidatePath(`/boards/${validation.data.boardId}`);
  revalidatePath("/dashboard");

  return { success: true, data: task };
}

export async function moveTask(input: MoveTaskInput): Promise<TaskActionResult> {
  const user = await requireCurrentUser();
  const validation = moveTaskSchema.safeParse(input);

  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message ?? "Please check the move details.",
    };
  }

  const task = await db.task.findUnique({
    where: { id: validation.data.taskId },
    include: { board: true },
  });

  if (!task || task.archivedAt || task.board.archivedAt) {
    return { success: false, error: "Task was not found." };
  }

  const membership = await getMembershipForBoard(user.id, task.boardId);
  if (!membership) {
    return { success: false, error: "You don't have access to this board." };
  }

  const permission = assertPermission(membership.role, "moveTask", {
    isAssignee: task.assigneeId === user.id,
  });
  if (!permission.success) {
    return permission;
  }

  const targetColumn = await db.column.findUnique({
    where: { id: validation.data.columnId },
  });

  if (!targetColumn || targetColumn.boardId !== task.boardId) {
    return { success: false, error: "Target column was not found." };
  }

  try {
    await db.$transaction(async (tx) => {
      if (
        targetColumn.wipLimit !== null &&
        targetColumn.key !== ColumnKey.BACKLOG &&
        targetColumn.key !== ColumnKey.DONE &&
        targetColumn.id !== task.columnId
      ) {
        const activeTaskCount = await tx.task.count({
          where: {
            columnId: targetColumn.id,
            archivedAt: null,
          },
        });

        if (activeTaskCount >= targetColumn.wipLimit) {
          throw new Error("WIP_LIMIT_EXCEEDED");
        }
      }

      const aggregate = await tx.task.aggregate({
        where: {
          columnId: targetColumn.id,
          archivedAt: null,
        },
        _max: { order: true },
      });

      await tx.task.update({
        where: { id: task.id },
        data: {
          columnId: targetColumn.id,
          order: (aggregate._max.order ?? -1) + 1,
        },
      });
    });
  } catch (error) {
    if (error instanceof Error && error.message === "WIP_LIMIT_EXCEEDED") {
      return {
        success: false,
        error: `The ${targetColumn.key.toLowerCase().replace("_", " ")} column is at its WIP limit.`,
      };
    }

    return { success: false, error: "Task could not be moved. Please try again." };
  }

  revalidatePath(`/boards/${task.boardId}`);
  revalidatePath("/dashboard");

  return { success: true, data: undefined };
}

export async function archiveTask(input: ArchiveTaskInput): Promise<TaskActionResult> {
  const user = await requireCurrentUser();
  const validation = archiveTaskSchema.safeParse(input);

  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message ?? "Please check the task details.",
    };
  }

  const task = await db.task.findUnique({
    where: { id: validation.data.taskId },
    include: { board: true },
  });

  if (!task || task.archivedAt || task.board.archivedAt) {
    return { success: false, error: "Task was not found." };
  }

  const membership = await getMembershipForBoard(user.id, task.boardId);
  if (!membership) {
    return { success: false, error: "You don't have access to this board." };
  }

  const permission = assertPermission(membership.role, "archiveTask", {
    isAssignee: task.assigneeId === user.id,
  });
  if (!permission.success) {
    return permission;
  }

  await db.task.update({
    where: { id: task.id },
    data: { archivedAt: new Date() },
  });

  revalidatePath(`/boards/${task.boardId}`);
  revalidatePath("/dashboard");

  return { success: true, data: undefined };
}

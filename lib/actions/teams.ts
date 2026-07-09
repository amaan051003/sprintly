"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { BoardMode, ColumnKey, TeamRole } from "@/lib/generated/prisma";
import { db } from "@/lib/db/client";
import { requireCurrentUser } from "@/lib/auth/session";
import { createTeamSchema, type CreateTeamInput } from "@/lib/validation/teams";

export type TeamActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

const defaultColumns = [
  { key: ColumnKey.BACKLOG, order: 0, wipLimit: null },
  { key: ColumnKey.IN_PROGRESS, order: 1, wipLimit: 5 },
  { key: ColumnKey.PREVIEW, order: 2, wipLimit: 5 },
  { key: ColumnKey.DONE, order: 3, wipLimit: null },
] as const;

export async function createTeamWithBoard(
  input: CreateTeamInput
): Promise<TeamActionResult<{ teamId: string; boardId: string }>> {
  const user = await requireCurrentUser();
  const validation = createTeamSchema.safeParse(input);

  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message ?? "Please check the team details.",
    };
  }

  const existingMembership = await db.teamMember.findFirst({
    where: { userId: user.id },
    select: { id: true },
  });

  if (existingMembership) {
    return {
      success: false,
      error: "You already belong to a team.",
    };
  }

  const result = await db.$transaction(async (tx) => {
    const team = await tx.team.create({
      data: {
        name: validation.data.teamName,
        members: {
          create: {
            userId: user.id,
            role: TeamRole.ADMIN,
          },
        },
      },
    });

    const board = await tx.board.create({
      data: {
        teamId: team.id,
        name: validation.data.boardName,
        mode: BoardMode.CONTINUOUS,
        columns: {
          create: defaultColumns.map((column) => ({
            key: column.key,
            order: column.order,
            wipLimit: column.wipLimit,
          })),
        },
      },
    });

    return { teamId: team.id, boardId: board.id };
  });

  revalidatePath("/", "layout");
  return { success: true, data: result };
}

export async function ensureOnboarded(): Promise<void> {
  const user = await requireCurrentUser();
  const membership = await db.teamMember.findFirst({
    where: { userId: user.id },
    select: { id: true },
  });

  if (!membership) {
    redirect("/onboarding");
  }
}

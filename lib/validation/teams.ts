import { z } from "zod";

export const createTeamSchema = z.object({
  teamName: z.string().trim().min(2, "Team name must be at least 2 characters").max(80),
  boardName: z.string().trim().min(2, "Board name must be at least 2 characters").max(80),
});

export type CreateTeamInput = z.infer<typeof createTeamSchema>;

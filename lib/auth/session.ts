import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/lib/db/client";

export type AuthenticatedUser = {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
};

export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return null;
  }

  const name =
    typeof user.user_metadata.name === "string"
      ? user.user_metadata.name
      : typeof user.user_metadata.full_name === "string"
        ? user.user_metadata.full_name
        : null;

  const avatarUrl =
    typeof user.user_metadata.avatar_url === "string" ? user.user_metadata.avatar_url : null;

  const syncedUser = await db.user.upsert({
    where: { id: user.id },
    update: {
      email: user.email,
      name,
      avatarUrl,
    },
    create: {
      id: user.id,
      email: user.email,
      name,
      avatarUrl,
    },
  });

  return {
    id: syncedUser.id,
    email: syncedUser.email,
    name: syncedUser.name,
    avatarUrl: syncedUser.avatarUrl,
  };
}

export async function requireCurrentUser(): Promise<AuthenticatedUser> {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function getCurrentMembership(userId: string) {
  return db.teamMember.findFirst({
    where: { userId },
    include: {
      team: {
        include: {
          boards: {
            where: { archivedAt: null },
            orderBy: { createdAt: "asc" },
            include: {
              columns: {
                orderBy: { order: "asc" },
              },
            },
          },
        },
      },
    },
  });
}

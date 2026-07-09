import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentMembership, requireCurrentUser } from "@/lib/auth/session";

export default async function DashboardPage() {
  const user = await requireCurrentUser();
  const membership = await getCurrentMembership(user.id);

  if (!membership) {
    redirect("/onboarding");
  }

  const boards = membership.team.boards;

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-3 border-b border-border pb-6">
        <p className="text-sm font-medium text-muted-foreground">{membership.team.name}</p>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground">Your team workspace is ready.</p>
          </div>
          {boards[0] ? (
            <Link
              href={`/boards/${boards[0].id}`}
              className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Open board
            </Link>
          ) : null}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">Role</p>
          <p className="mt-2 text-2xl font-semibold capitalize">{membership.role.toLowerCase()}</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">Boards</p>
          <p className="mt-2 text-2xl font-semibold">{boards.length}</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">Signed in as</p>
          <p className="mt-2 truncate text-base font-semibold">{user.email}</p>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Boards</h2>
        <div className="grid gap-3">
          {boards.map((board) => (
            <Link
              key={board.id}
              href={`/boards/${board.id}`}
              className="rounded-lg border border-border bg-card p-4 transition-colors hover:bg-accent"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-semibold">{board.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {board.columns.length} columns · {board.mode.toLowerCase()} mode
                  </p>
                </div>
                <span className="text-sm text-muted-foreground">Open</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

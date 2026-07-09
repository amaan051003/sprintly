import { redirect } from "next/navigation";
import { CreateTeamForm } from "@/components/onboarding/create-team-form";
import { getCurrentMembership, requireCurrentUser } from "@/lib/auth/session";

export default async function OnboardingPage() {
  const user = await requireCurrentUser();
  const membership = await getCurrentMembership(user.id);

  if (membership?.team.boards[0]) {
    redirect(`/boards/${membership.team.boards[0].id}`);
  }

  return (
    <div className="mx-auto grid min-h-[calc(100vh-12rem)] max-w-4xl items-center gap-8 md:grid-cols-[1fr_24rem]">
      <section className="space-y-4">
        <p className="text-sm font-medium text-muted-foreground">Welcome to Sprintly</p>
        <h1 className="text-4xl font-bold tracking-tight">Set up your team workspace</h1>
        <p className="max-w-xl text-muted-foreground">
          Create your first team and board. Sprintly will add the fixed Backlog, In Progress,
          Preview, and Done columns automatically.
        </p>
      </section>
      <section className="rounded-lg border border-border bg-card p-6 shadow-sm">
        <CreateTeamForm />
      </section>
    </div>
  );
}

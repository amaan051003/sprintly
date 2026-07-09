"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { createTeamWithBoard } from "@/lib/actions/teams";

export function CreateTeamForm() {
  const router = useRouter();
  const [teamName, setTeamName] = React.useState("");
  const [boardName, setBoardName] = React.useState("Product Board");
  const [error, setError] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const result = await createTeamWithBoard({ teamName, boardName });

    if (!result.success) {
      setError(result.error);
      setIsSubmitting(false);
      return;
    }

    router.push(`/boards/${result.data.boardId}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error ? (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      <div className="space-y-2">
        <label htmlFor="team-name" className="text-sm font-medium">
          Team name
        </label>
        <input
          id="team-name"
          value={teamName}
          onChange={(event) => setTeamName(event.target.value)}
          disabled={isSubmitting}
          required
          minLength={2}
          maxLength={80}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none ring-offset-background transition focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
          placeholder="Acme Product"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="board-name" className="text-sm font-medium">
          First board
        </label>
        <input
          id="board-name"
          value={boardName}
          onChange={(event) => setBoardName(event.target.value)}
          disabled={isSubmitting}
          required
          minLength={2}
          maxLength={80}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none ring-offset-background transition focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50"
      >
        {isSubmitting ? "Creating workspace..." : "Create workspace"}
      </button>
    </form>
  );
}

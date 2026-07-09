import React from "react";
import Link from "next/link";
import { ThemeToggle } from "@/components/shared/theme-toggle";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12 sm:px-6 lg:px-8">
      {/* Theme toggle positioning */}
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center">
          <Link
            href="/"
            className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent transition-opacity hover:opacity-90"
          >
            Sprintly
          </Link>
          <p className="mt-2 text-sm text-muted-foreground">
            Lightweight, real-time Agile project management.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-6 shadow-xl sm:p-8">
          {children}
        </div>
      </div>
    </div>
  );
}

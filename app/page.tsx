import { ThemeToggle } from "@/components/shared/theme-toggle";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="text-center">
        <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">
          Welcome to Sprintly
        </h1>
        <p className="mt-4 text-xl text-muted-foreground">
          Agile project management made lightweight, fast, and real-time.
        </p>
      </div>
    </main>
  );
}



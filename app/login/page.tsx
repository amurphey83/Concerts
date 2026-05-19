import { Check } from "lucide-react";
import { ThemeSelector } from "@/components/ThemeSelector";
import { LoginForm } from "@/components/LoginForm";
import { FadeIn } from "@/components/FadeIn";

const BULLETS = [
  "Track all your costs in one place",
  "Rate the fun from 1 to 10",
  "Dashboard with charts and stats",
];

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const configError = error === "config";

  return (
    <section className="from-primary/15 via-base-200 to-secondary/15 relative flex min-h-screen flex-col overflow-hidden bg-gradient-to-br">
      <section
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
        aria-hidden
      />

      <header className="relative flex items-center justify-between px-4 py-4 sm:px-8">
        <p className="text-sm font-semibold uppercase tracking-widest opacity-80">
          Concert Cost Tracker
        </p>
        <ThemeSelector className="max-w-[10rem]" />
      </header>

      <section className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center gap-10 px-4 pb-12 lg:flex-row lg:items-center lg:gap-16">
        <FadeIn className="max-w-xl space-y-4 text-center lg:text-left">
          <p className="text-primary text-sm font-semibold uppercase tracking-wider">
            Your shows, your spend, your story
          </p>
          <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl">
            Remember every concert.
            <br />
            <span className="text-primary">Know what it was worth.</span>
          </h1>
          <p className="text-lg opacity-80">
            Log tickets, travel, food, merch, and how much fun you had — then see
            charts that show your best (and priciest) nights out.
          </p>
          <ul className="hidden list-none gap-3 text-left text-sm sm:grid">
            {BULLETS.map((text) => (
              <li key={text} className="flex items-center gap-2">
                <Check className="text-primary size-4 shrink-0" aria-hidden />
                {text}
              </li>
            ))}
          </ul>
        </FadeIn>

        <LoginForm showConfigError={configError} />
      </section>
    </section>
  );
}

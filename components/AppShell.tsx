"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Compass,
  Heart,
  LayoutDashboard,
  ListMusic,
  LogOut,
  PlusCircle,
  Star,
  User,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ThemeSelector } from "@/components/ThemeSelector";

const NAV = [
  { href: "/dashboard", label: "Dashboard", short: "Home", Icon: LayoutDashboard },
  { href: "/ratings", label: "My Ratings", short: "Rate", Icon: Star },
  { href: "/discover", label: "Discover", short: "Find", Icon: Compass },
  { href: "/favorites", label: "Favorites", short: "Stars", Icon: Heart },
  { href: "/add", label: "Add Concert", short: "Add", Icon: PlusCircle },
  { href: "/concerts", label: "My Concerts", short: "Shows", Icon: ListMusic },
] as const;

export function AppShell({
  children,
  userEmail,
}: {
  children: React.ReactNode;
  userEmail: string;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <section className="flex min-h-screen flex-col pb-24 md:pb-0">
      <header className="border-base-300 bg-base-100/90 sticky top-0 z-30 border-b backdrop-blur">
        <section className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 lg:flex-row lg:items-center lg:justify-between">
          <section className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold tracking-tight">
              Concert Cost Tracker
            </h1>
            <p className="text-sm opacity-70">
              Track shows, discover concerts, and save your favorite artists.
            </p>
          </section>
          <section className="flex flex-wrap items-center gap-2 lg:justify-end">
            <section
              className="bg-base-200/80 flex max-w-[14rem] items-center gap-2 rounded-lg px-3 py-1.5 text-sm"
              title={userEmail}
            >
              <User className="size-4 shrink-0 opacity-60" aria-hidden />
              <span className="truncate">{userEmail}</span>
            </section>
            <ThemeSelector className="max-w-[9rem]" />
            <button
              type="button"
              className="btn btn-outline btn-sm gap-1"
              onClick={handleLogout}
            >
              <LogOut className="size-4" aria-hidden />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </section>
        </section>

        <nav className="border-base-300 mx-auto hidden max-w-6xl overflow-x-auto border-t px-4 md:block">
          <section role="tablist" className="tabs tabs-bordered flex-nowrap">
            {NAV.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                role="tab"
                className={`tab whitespace-nowrap ${
                  pathname === href
                    ? "tab-active !border-b-2 !border-primary"
                    : ""
                }`}
              >
                {label}
              </Link>
            ))}
          </section>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-6">
        {children}
      </main>

      <nav
        className="border-base-300 bg-base-100/95 fixed inset-x-0 bottom-0 z-30 border-t backdrop-blur md:hidden"
        aria-label="Main navigation"
      >
        <section className="flex justify-between px-0.5 py-1">
          {NAV.map(({ href, short, Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`btn btn-ghost flex h-auto min-h-0 min-w-0 flex-1 flex-col gap-0.5 rounded-lg px-0.5 py-1.5 text-[10px] ${
                  active ? "btn-active text-primary" : ""
                }`}
              >
                <Icon className="size-4" aria-hidden />
                <span className="truncate">{short}</span>
              </Link>
            );
          })}
        </section>
      </nav>
    </section>
  );
}

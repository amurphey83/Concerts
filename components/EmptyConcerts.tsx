import Link from "next/link";
import { Music2 } from "lucide-react";
import { FadeIn } from "@/components/FadeIn";

export function EmptyConcerts({ message }: { message: string }) {
  return (
    <FadeIn>
      <section className="hero bg-base-100 border-base-300 min-h-[18rem] rounded-2xl border shadow-sm">
        <section className="hero-content flex-col py-10 text-center">
          <section className="bg-primary/10 mb-2 flex size-20 items-center justify-center rounded-full">
            <Music2 className="text-primary size-10" aria-hidden />
          </section>
          <h2 className="text-xl font-semibold">Nothing here yet</h2>
          <p className="max-w-md py-3 text-sm opacity-80">{message}</p>
          <section className="flex flex-wrap justify-center gap-3">
            <Link href="/add" className="btn btn-primary">
              Add your first concert
            </Link>
            <Link href="/dashboard" className="btn btn-ghost">
              Back to dashboard
            </Link>
          </section>
        </section>
      </section>
    </FadeIn>
  );
}

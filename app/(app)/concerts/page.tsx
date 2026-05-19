import Link from "next/link";
import { ConcertCard } from "@/components/ConcertCard";
import { EmptyConcerts } from "@/components/EmptyConcerts";
import { PageHeader } from "@/components/PageHeader";
import { FadeIn } from "@/components/FadeIn";
import { getUserConcerts } from "@/lib/concerts";
import { withMetrics } from "@/lib/concert-metrics";

export default async function MyConcertsPage() {
  const concerts = await getUserConcerts();
  const enriched = concerts.map(withMetrics);

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        title="My Concerts"
        subtitle="Every show you have logged, with costs and value metrics."
        action={
          <Link href="/add" className="btn btn-primary btn-sm">
            Add concert
          </Link>
        }
      />

      {enriched.length === 0 ? (
        <EmptyConcerts message="No concerts logged yet. Add your first concert to start seeing your dashboard." />
      ) : (
        <section className="grid gap-4 lg:grid-cols-2">
          {enriched.map((concert) => (
            <ConcertCard key={concert.id} concert={concert} />
          ))}
        </section>
      )}
    </FadeIn>
  );
}

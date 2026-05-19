import Link from "next/link";
import { DashboardCharts } from "@/components/DashboardCharts";
import { DashboardStats } from "@/components/DashboardStats";
import { EmptyConcerts } from "@/components/EmptyConcerts";
import { PageHeader } from "@/components/PageHeader";
import { FadeIn } from "@/components/FadeIn";
import { getUserConcerts } from "@/lib/concerts";

export default async function DashboardPage() {
  const concerts = await getUserConcerts();

  return (
    <FadeIn className="space-y-8">
      <PageHeader
        title="Dashboard"
        subtitle="Your concert spending and fun at a glance."
      />

      {concerts.length === 0 ? (
        <EmptyConcerts message="No concerts logged yet. Add your first concert to start seeing your dashboard." />
      ) : (
        <>
          <DashboardStats concerts={concerts} />
          <DashboardCharts concerts={concerts} />
          <p className="text-center text-sm opacity-60">
            <Link href="/add" className="link link-primary">
              Add another concert
            </Link>
          </p>
        </>
      )}
    </FadeIn>
  );
}

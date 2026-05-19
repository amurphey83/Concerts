import Link from "next/link";
import { RatingsSummary } from "@/components/RatingsSummary";
import { PageHeader } from "@/components/PageHeader";
import { FadeIn } from "@/components/FadeIn";
import { getUserConcerts } from "@/lib/concerts";

export default async function RatingsPage() {
  const concerts = await getUserConcerts();
  const autoSeed = concerts.length === 0;

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        title="My ratings"
        subtitle="Your personal 1–10 score for every show. Update ratings anytime."
        action={
          <Link href="/add" className="btn btn-primary btn-sm">
            Add concert
          </Link>
        }
      />
      <RatingsSummary concerts={concerts} autoSeed={autoSeed} />
    </FadeIn>
  );
}

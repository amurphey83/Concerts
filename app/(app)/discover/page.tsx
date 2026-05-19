import { PageHeader } from "@/components/PageHeader";
import { DiscoverTabs } from "@/components/DiscoverTabs";
import { FadeIn } from "@/components/FadeIn";
import { ticketmasterConfigured } from "@/lib/ticketmaster";
import { FeedbackAlert } from "@/components/FeedbackAlert";

export default function DiscoverPage() {
  const configured = ticketmasterConfigured();

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        title="Discover"
        subtitle="Find upcoming concerts near you and explore artists by genre."
      />

      {!configured && (
        <FeedbackAlert
          variant="info"
          message="To enable concert search, add TICKETMASTER_API_KEY to your .env.local file. Get a free key at developer.ticketmaster.com — then restart npm run dev."
        />
      )}

      <DiscoverTabs />
    </FadeIn>
  );
}

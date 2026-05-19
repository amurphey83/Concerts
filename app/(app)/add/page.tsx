import { AddConcertForm } from "@/components/AddConcertForm";
import { PageHeader } from "@/components/PageHeader";
import { FadeIn } from "@/components/FadeIn";

export default function AddConcertPage() {
  return (
    <FadeIn className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Add Concert"
        subtitle="Log a show you attended — costs and your personal rating included."
      />
      <AddConcertForm />
    </FadeIn>
  );
}

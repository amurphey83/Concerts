export default function ConcertsLoading() {
  return (
    <section className="space-y-6" aria-busy="true" aria-label="Loading concerts">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <section className="space-y-2">
          <section className="skeleton h-8 w-40" />
          <section className="skeleton h-4 w-64" />
        </section>
        <section className="skeleton h-8 w-28 rounded-lg" />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <section key={i} className="skeleton h-56 w-full rounded-2xl" />
        ))}
      </section>
    </section>
  );
}

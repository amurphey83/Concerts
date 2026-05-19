export default function DashboardLoading() {
  return (
    <section className="space-y-8" aria-busy="true" aria-label="Loading dashboard">
      <section className="space-y-2">
        <section className="skeleton h-8 w-48" />
        <section className="skeleton h-4 w-72" />
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <section key={i} className="skeleton h-24 w-full rounded-2xl" />
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <section key={i} className="skeleton h-80 w-full rounded-2xl" />
        ))}
      </section>
    </section>
  );
}

export default function RatingsLoading() {
  return (
    <section className="space-y-6">
      <section className="skeleton h-10 w-64" />
      <section className="skeleton h-4 w-96 max-w-full" />
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <section key={i} className="skeleton h-24 rounded-box" />
        ))}
      </section>
      <section className="skeleton h-96 rounded-box" />
    </section>
  );
}

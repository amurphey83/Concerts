import type { ConcertWithMetrics } from "@/lib/concert-metrics";
import {
  formatCurrency,
  formatDate,
  formatNumber,
  topCostCategories,
} from "@/lib/concert-metrics";
import { funRatingBadgeClass } from "@/lib/fun-badge";

export function ConcertCard({ concert }: { concert: ConcertWithMetrics }) {
  const categories = topCostCategories(concert);

  return (
    <article className="card bg-base-100 border-base-300 hover:border-primary/30 border shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <section className="card-body gap-3">
        <header className="flex flex-wrap items-start justify-between gap-2">
          <section className="min-w-0 flex-1">
            <h2 className="card-title line-clamp-1 text-lg">
              {concert.concert_name}
            </h2>
            <p className="text-sm opacity-80">{concert.artist}</p>
          </section>
          <span
            className={`badge badge-lg ${funRatingBadgeClass(concert.fun_rating)}`}
          >
            Rating: {concert.fun_rating}/10
          </span>
        </header>

        <p className="text-sm">
          {concert.venue} · {concert.city}, {concert.state}
        </p>
        <p className="text-sm opacity-70">{formatDate(concert.concert_date)}</p>

        <section className="stats stats-vertical bg-base-200 rounded-box shadow-none lg:stats-horizontal">
          <section className="stat py-3">
            <p className="stat-title text-xs">Total cost</p>
            <p className="stat-value text-lg">{formatCurrency(concert.total)}</p>
          </section>
          <section className="stat py-3">
            <p className="stat-title text-xs">Cost per hour</p>
            <p className="stat-value text-lg">
              {concert.costPerHourValue !== null
                ? formatCurrency(concert.costPerHourValue)
                : "—"}
            </p>
          </section>
          <section className="stat py-3">
            <p className="stat-title text-xs">Fun Points per $100</p>
            <p className="stat-value text-lg">
              {concert.funPer100 !== null
                ? formatNumber(concert.funPer100, 2)
                : "—"}
            </p>
          </section>
        </section>

        {categories.length > 0 && (
          <section className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <span key={cat} className="badge badge-outline badge-sm">
                {cat}
              </span>
            ))}
          </section>
        )}

        {concert.notes && (
          <p className="border-base-300 text-sm opacity-80 border-t pt-3">
            {concert.notes}
          </p>
        )}
      </section>
    </article>
  );
}

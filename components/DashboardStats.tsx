"use client";

import {
  buildDashboardStats,
  formatCurrency,
  formatNumber,
} from "@/lib/concert-metrics";
import type { ConcertRow } from "@/lib/database.types";
import { StaggerItem } from "@/components/FadeIn";

type StatCard = {
  title: string;
  value: string;
  hint?: string;
  highlight?: boolean;
  insight?: boolean;
};

export function DashboardStats({ concerts }: { concerts: ConcertRow[] }) {
  const stats = buildDashboardStats(concerts);

  if (!stats) {
    return null;
  }

  const cards: StatCard[] = [
    {
      title: "Total concerts",
      value: String(stats.count),
      highlight: true,
    },
    {
      title: "Total amount spent",
      value: formatCurrency(stats.totalSpent),
      highlight: true,
    },
    {
      title: "Average cost per concert",
      value: formatCurrency(stats.avgCost),
    },
    {
      title: "Average fun rating",
      value: formatNumber(stats.avgFun, 1),
    },
    {
      title: "Average cost per hour",
      value:
        stats.avgCostPerHour !== null
          ? formatCurrency(stats.avgCostPerHour)
          : "—",
    },
    {
      title: "Best value concert",
      value: stats.bestValue?.concert_name ?? "—",
      hint:
        stats.bestValue?.funPer100 != null
          ? `${formatNumber(stats.bestValue.funPer100, 2)} Fun Points per $100`
          : undefined,
      insight: true,
    },
    {
      title: "Most expensive concert",
      value: stats.mostExpensive.concert_name,
      hint: formatCurrency(stats.mostExpensive.total),
      insight: true,
    },
    {
      title: "Highest fun rating",
      value: stats.highestFun.concert_name,
      hint: `${stats.highestFun.fun_rating}/10`,
      insight: true,
    },
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card, index) => (
        <StaggerItem key={card.title} index={index}>
          <section
            className={`stat bg-base-100 border-base-300 rounded-box border shadow-sm ${
              card.insight ? "border-l-4 border-l-primary" : ""
            }`}
          >
            <p className="stat-title text-xs">{card.title}</p>
            <p
              className={`stat-value truncate ${card.highlight ? "text-2xl" : "text-lg"}`}
              title={card.value}
            >
              {card.value}
            </p>
            {card.hint && (
              <p className="stat-desc text-xs">{card.hint}</p>
            )}
          </section>
        </StaggerItem>
      ))}
    </section>
  );
}

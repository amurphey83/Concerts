import type { ConcertRow } from "@/lib/database.types";

export const COST_FIELDS = [
  { key: "ticket_cost" as const, label: "Tickets" },
  { key: "ticket_fees" as const, label: "Ticket fees" },
  { key: "parking_cost" as const, label: "Parking" },
  { key: "food_drink_cost" as const, label: "Food & drink" },
  { key: "merchandise_cost" as const, label: "Merchandise" },
  { key: "lodging_cost" as const, label: "Hotel / lodging" },
  { key: "travel_cost" as const, label: "Travel / gas" },
  { key: "other_cost" as const, label: "Other" },
];

export type CostKey = (typeof COST_FIELDS)[number]["key"];

export type CostInput = Record<CostKey, number>;

export function totalCost(row: CostInput | ConcertRow): number {
  return COST_FIELDS.reduce((sum, { key }) => sum + Number(row[key] ?? 0), 0);
}

export function costPerHour(total: number, hours: number): number | null {
  if (!hours || hours <= 0) return null;
  return total / hours;
}

export function funPointsPer100(fun: number, total: number): number | null {
  if (!total || total <= 0) return null;
  return (fun / total) * 100;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatNumber(value: number, digits = 2): string {
  return value.toFixed(digits);
}

export function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function truncateLabel(label: string, max = 18): string {
  if (label.length <= max) return label;
  return `${label.slice(0, max - 1)}…`;
}

export function topCostCategories(row: ConcertRow, limit = 3): string[] {
  return COST_FIELDS.map(({ key, label }) => ({
    label,
    amount: Number(row[key] ?? 0),
  }))
    .filter((c) => c.amount > 0)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, limit)
    .map((c) => c.label);
}

export function categoryTotals(concerts: ConcertRow[]) {
  return COST_FIELDS.map(({ key, label }) => ({
    name: label,
    value: concerts.reduce((sum, c) => sum + Number(c[key] ?? 0), 0),
  })).filter((c) => c.value > 0);
}

export type ConcertWithMetrics = ConcertRow & {
  total: number;
  costPerHourValue: number | null;
  funPer100: number | null;
};

export function withMetrics(row: ConcertRow): ConcertWithMetrics {
  const total = totalCost(row);
  return {
    ...row,
    total,
    costPerHourValue: costPerHour(total, Number(row.hours_at_event)),
    funPer100: funPointsPer100(row.fun_rating, total),
  };
}

export function buildDashboardStats(concerts: ConcertRow[]) {
  if (concerts.length === 0) {
    return null;
  }

  const enriched = concerts.map(withMetrics);
  const totals = enriched.map((c) => c.total);
  const totalSpent = totals.reduce((a, b) => a + b, 0);
  const funRatings = enriched.map((c) => c.fun_rating);
  const costPerHours = enriched
    .map((c) => c.costPerHourValue)
    .filter((v): v is number => v !== null);

  const bestValue = enriched.reduce((best, c) => {
    if (c.funPer100 === null) return best;
    if (!best || (best.funPer100 ?? -1) < c.funPer100) return c;
    return best;
  }, null as ConcertWithMetrics | null);

  const mostExpensive = enriched.reduce((max, c) =>
    !max || c.total > max.total ? c : max
  );

  const highestFun = enriched.reduce((max, c) =>
    !max || c.fun_rating > max.fun_rating ? c : max
  );

  return {
    count: concerts.length,
    totalSpent,
    avgCost: totalSpent / concerts.length,
    avgFun: funRatings.reduce((a, b) => a + b, 0) / funRatings.length,
    avgCostPerHour:
      costPerHours.length > 0
        ? costPerHours.reduce((a, b) => a + b, 0) / costPerHours.length
        : null,
    bestValue,
    mostExpensive,
    highestFun,
    enriched,
    categories: categoryTotals(concerts),
  };
}

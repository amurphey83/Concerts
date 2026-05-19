import type { Concert } from "@/types/concert";
import { COST_FIELDS } from "@/types/concert";

type CostSlice = Pick<
  Concert,
  | "ticket_cost"
  | "ticket_fees"
  | "parking_cost"
  | "food_drink_cost"
  | "merchandise_cost"
  | "lodging_cost"
  | "travel_cost"
  | "other_cost"
>;

export function getTotalCost(concert: CostSlice): number {
  return (
    Number(concert.ticket_cost) +
    Number(concert.ticket_fees) +
    Number(concert.parking_cost) +
    Number(concert.food_drink_cost) +
    Number(concert.merchandise_cost) +
    Number(concert.lodging_cost) +
    Number(concert.travel_cost) +
    Number(concert.other_cost)
  );
}

export function getCostPerHour(concert: Concert): number {
  const total = getTotalCost(concert);
  const hours = Number(concert.hours_at_event);
  if (hours <= 0) return 0;
  return total / hours;
}

export function getFunPerDollar(concert: Concert): number {
  const total = getTotalCost(concert);
  if (total <= 0) return 0;
  return concert.fun_rating / total;
}

/** Fun rating scaled per $100 spent — easier to read than tiny decimals */
export function getFunPointsPer100(concert: Concert): number {
  return getFunPerDollar(concert) * 100;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function getTopCostCategories(
  concert: Concert,
  limit = 3
): { label: string; amount: number }[] {
  return COST_FIELDS.map(({ key, label }) => ({
    label,
    amount: Number(concert[key]),
  }))
    .filter((c) => c.amount > 0)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, limit);
}

export function aggregateCategorySpending(concerts: Concert[]) {
  return COST_FIELDS.map(({ key, label }) => ({
    name: label,
    value: concerts.reduce((sum, c) => sum + Number(c[key]), 0),
  })).filter((c) => c.value > 0);
}

export function getDashboardStats(concerts: Concert[]) {
  if (concerts.length === 0) {
    return null;
  }

  const totals = concerts.map(getTotalCost);
  const totalSpent = totals.reduce((a, b) => a + b, 0);
  const funPoints = concerts.map(getFunPointsPer100);
  const costPerHour = concerts.map(getCostPerHour);

  const bestValueIdx = funPoints.indexOf(Math.max(...funPoints));
  const mostExpensiveIdx = totals.indexOf(Math.max(...totals));
  const highestFunIdx = concerts.reduce(
    (best, c, i) => (c.fun_rating > concerts[best].fun_rating ? i : best),
    0
  );

  return {
    totalConcerts: concerts.length,
    totalSpent,
    avgCostPerConcert: totalSpent / concerts.length,
    avgFunRating:
      concerts.reduce((s, c) => s + c.fun_rating, 0) / concerts.length,
    avgCostPerHour:
      costPerHour.reduce((a, b) => a + b, 0) / concerts.length,
    bestValue: concerts[bestValueIdx],
    mostExpensive: concerts[mostExpensiveIdx],
    highestFun: concerts[highestFunIdx],
  };
}

"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  buildDashboardStats,
  formatCurrency,
  formatNumber,
  truncateLabel,
} from "@/lib/concert-metrics";
import type { ConcertRow } from "@/lib/database.types";
import { FadeIn } from "@/components/FadeIn";

const CHART_COLORS = [
  "oklch(var(--p))",
  "oklch(var(--s))",
  "oklch(var(--a))",
  "oklch(var(--in))",
  "oklch(var(--su))",
  "oklch(var(--wa))",
  "oklch(var(--er))",
  "oklch(var(--n))",
];

const CHART_ANIMATION = { animationDuration: 800 };

export function DashboardCharts({ concerts }: { concerts: ConcertRow[] }) {
  const stats = buildDashboardStats(concerts);

  if (!stats || stats.enriched.length === 0) {
    return null;
  }

  const byConcert = stats.enriched.map((c) => ({
    name: truncateLabel(c.concert_name),
    fullName: c.concert_name,
    total: c.total,
    fun: c.fun_rating,
    funPer100: c.funPer100 ?? 0,
  }));

  const categoryData = stats.categories;

  return (
    <FadeIn className="grid gap-6 lg:grid-cols-2">
      <ChartCard
        title="Spending by cost category"
        description="Where your money went across all shows"
      >
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={categoryData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={90}
              isAnimationActive
              {...CHART_ANIMATION}
              label={({ name, percent }) =>
                `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`
              }
            >
              {categoryData.map((_, i) => (
                <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(v: number) => formatCurrency(v)} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard
        title="Total cost by concert"
        description="Compare what each night cost you"
      >
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={byConcert}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={(v) => `$${v}`} />
            <Tooltip
              formatter={(v: number) => formatCurrency(v)}
              labelFormatter={(_, payload) =>
                String(payload?.[0]?.payload?.fullName ?? "")
              }
            />
            <Bar
              dataKey="total"
              fill="oklch(var(--p))"
              radius={[4, 4, 0, 0]}
              isAnimationActive
              {...CHART_ANIMATION}
            />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard
        title="Fun rating by concert"
        description="How much you enjoyed each show (1–10)"
      >
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={byConcert}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis domain={[0, 10]} />
            <Tooltip
              labelFormatter={(_, payload) =>
                String(payload?.[0]?.payload?.fullName ?? "")
              }
            />
            <Bar
              dataKey="fun"
              fill="oklch(var(--s))"
              radius={[4, 4, 0, 0]}
              isAnimationActive
              {...CHART_ANIMATION}
            />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard
        title="Fun Points per $100 by concert"
        description="Higher means more fun for each dollar spent"
      >
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={byConcert.filter((c) => c.funPer100 > 0)}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis />
            <Tooltip
              formatter={(v: number) => formatNumber(v, 2)}
              labelFormatter={(_, payload) =>
                String(payload?.[0]?.payload?.fullName ?? "")
              }
            />
            <Bar
              dataKey="funPer100"
              fill="oklch(var(--a))"
              radius={[4, 4, 0, 0]}
              isAnimationActive
              {...CHART_ANIMATION}
            />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </FadeIn>
  );
}

function ChartCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="card bg-base-100 border-base-300 border shadow-sm">
      <section className="card-body pt-4">
        <h3 className="card-title text-base">{title}</h3>
        <p className="text-base-content/60 -mt-1 text-xs">{description}</p>
        <section className="mt-2">{children}</section>
      </section>
    </section>
  );
}

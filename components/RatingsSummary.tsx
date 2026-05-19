"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Star, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import type { ConcertRow } from "@/lib/database.types";
import { formatDate } from "@/lib/concert-metrics";
import { funRatingBadgeClass } from "@/lib/fun-badge";
import { PersonalRatingSlider } from "@/components/PersonalRatingSlider";
import { FeedbackAlert } from "@/components/FeedbackAlert";
import { EmptyConcerts } from "@/components/EmptyConcerts";

type RatingsSummaryProps = {
  concerts: ConcertRow[];
  autoSeed?: boolean;
};

export function RatingsSummary({
  concerts: initialConcerts,
  autoSeed = false,
}: RatingsSummaryProps) {
  const router = useRouter();
  const [concerts, setConcerts] = useState(initialConcerts);
  const [draftRatings, setDraftRatings] = useState<Record<string, number>>(() =>
    Object.fromEntries(initialConcerts.map((c) => [c.id, c.fun_rating]))
  );
  const [savingId, setSavingId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [seedAttempted, setSeedAttempted] = useState(false);

  const sorted = useMemo(
    () =>
      [...concerts].sort((a, b) => {
        const ratingDiff = b.fun_rating - a.fun_rating;
        if (ratingDiff !== 0) return ratingDiff;
        return b.concert_date.localeCompare(a.concert_date);
      }),
    [concerts]
  );

  useEffect(() => {
    setConcerts(initialConcerts);
    setDraftRatings(
      Object.fromEntries(initialConcerts.map((c) => [c.id, c.fun_rating]))
    );
  }, [initialConcerts]);

  const stats = useMemo(() => {
    if (concerts.length === 0) return null;
    const ratings = concerts.map((c) => c.fun_rating);
    const sum = ratings.reduce((a, b) => a + b, 0);
    const best = concerts.reduce((a, b) =>
      b.fun_rating > a.fun_rating ? b : a
    );
    const lowest = concerts.reduce((a, b) =>
      b.fun_rating < a.fun_rating ? b : a
    );
    return {
      count: concerts.length,
      average: sum / concerts.length,
      best,
      lowest,
    };
  }, [concerts]);

  async function loadSampleConcerts() {
    setSeeding(true);
    setError(null);
    try {
      const res = await fetch("/api/concerts/seed", { method: "POST" });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error ?? "Could not load sample concerts.");
      }
      toast.success(`Added ${json.inserted} sample concerts with ratings.`);
      router.refresh();
    } catch (e) {
      const message = e instanceof Error ? e.message : "Something went wrong.";
      setError(message);
    } finally {
      setSeeding(false);
    }
  }

  useEffect(() => {
    if (autoSeed && initialConcerts.length === 0 && !seedAttempted) {
      setSeedAttempted(true);
      void loadSampleConcerts();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount when empty
  }, []);

  async function saveRating(concertId: string) {
    const rating = draftRatings[concertId];
    const existing = concerts.find((c) => c.id === concertId);
    if (!existing || rating === existing.fun_rating) return;

    setSavingId(concertId);
    setError(null);
    try {
      const res = await fetch(`/api/concerts/${concertId}/rating`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fun_rating: rating }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error ?? "Could not save rating.");
      }
      setConcerts((prev) =>
        prev.map((c) =>
          c.id === concertId ? { ...c, fun_rating: rating } : c
        )
      );
      toast.success("Rating saved.");
      router.refresh();
    } catch (e) {
      const message = e instanceof Error ? e.message : "Something went wrong.";
      setError(message);
      setDraftRatings((prev) => ({
        ...prev,
        [concertId]: existing.fun_rating,
      }));
    } finally {
      setSavingId(null);
    }
  }

  if (concerts.length === 0) {
    return (
      <section className="space-y-4">
        {seeding ? (
          <section className="flex justify-center py-12">
            <span className="loading loading-spinner loading-lg text-primary" />
          </section>
        ) : (
          <>
            <EmptyConcerts message="No concerts yet. Load sample shows to see your ratings summary, or add your own on the Add Concert page." />
            <button
              type="button"
              className={`btn btn-primary ${seeding ? "loading" : ""}`}
              disabled={seeding}
              onClick={() => void loadSampleConcerts()}
            >
              Load sample concerts
            </button>
          </>
        )}
        {error && (
          <FeedbackAlert variant="error" message={error} onDismiss={() => setError(null)} />
        )}
      </section>
    );
  }

  return (
    <section className="space-y-6">
      {error && (
        <FeedbackAlert variant="error" message={error} onDismiss={() => setError(null)} />
      )}

      {stats && (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <article className="stat bg-base-100 border-base-300 rounded-box border shadow-sm">
            <p className="stat-title">Shows rated</p>
            <p className="stat-value text-primary">{stats.count}</p>
          </article>
          <article className="stat bg-base-100 border-base-300 rounded-box border shadow-sm">
            <p className="stat-title">Average rating</p>
            <p className="stat-value text-primary">
              {stats.average.toFixed(1)}
              <span className="text-base font-normal opacity-60">/10</span>
            </p>
          </article>
          <article className="stat bg-base-100 border-base-300 rounded-box border shadow-sm">
            <p className="stat-title">Highest rated</p>
            <p className="stat-desc line-clamp-1">{stats.best.concert_name}</p>
            <p className="stat-value text-lg">{stats.best.fun_rating}/10</p>
          </article>
          <article className="stat bg-base-100 border-base-300 rounded-box border shadow-sm">
            <p className="stat-title">Lowest rated</p>
            <p className="stat-desc line-clamp-1">{stats.lowest.concert_name}</p>
            <p className="stat-value text-lg">{stats.lowest.fun_rating}/10</p>
          </article>
        </section>
      )}

      <section className="card bg-base-100 border-base-300 border shadow-sm">
        <section className="card-body gap-4">
          <header className="flex items-center gap-2">
            <TrendingUp className="text-primary size-5" aria-hidden />
            <h2 className="text-lg font-semibold">All concerts by rating</h2>
          </header>

          <section className="overflow-x-auto">
            <table className="table-zebra table">
              <thead>
                <tr>
                  <th>Concert</th>
                  <th className="hidden sm:table-cell">Date</th>
                  <th>Your rating</th>
                  <th className="w-48">Adjust</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {sorted.map((concert) => {
                  const draft = draftRatings[concert.id] ?? concert.fun_rating;
                  const dirty = draft !== concert.fun_rating;
                  return (
                    <tr key={concert.id}>
                      <td>
                        <p className="font-medium">{concert.concert_name}</p>
                        <p className="text-sm opacity-70">{concert.artist}</p>
                      </td>
                      <td className="hidden whitespace-nowrap sm:table-cell">
                        {formatDate(concert.concert_date)}
                      </td>
                      <td>
                        <span
                          className={`badge gap-1 ${funRatingBadgeClass(concert.fun_rating)}`}
                        >
                          <Star className="size-3 fill-current" aria-hidden />
                          {concert.fun_rating}/10
                        </span>
                      </td>
                      <td>
                        <PersonalRatingSlider
                          value={draft}
                          disabled={savingId === concert.id}
                          onChange={(v) =>
                            setDraftRatings((prev) => ({
                              ...prev,
                              [concert.id]: v,
                            }))
                          }
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`btn btn-primary btn-sm ${savingId === concert.id ? "loading" : ""}`}
                          disabled={!dirty || savingId === concert.id}
                          onClick={() => void saveRating(concert.id)}
                        >
                          Save
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        </section>
      </section>
    </section>
  );
}

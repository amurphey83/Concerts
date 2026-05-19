"use client";

import { useState } from "react";
import { Calendar, MapPin, Search } from "lucide-react";
import { FeedbackAlert } from "@/components/FeedbackAlert";
import { FavoriteButton } from "@/components/FavoriteButton";
import { FormRow, inputClassName } from "@/components/FormRow";
import { MUSIC_GENRES } from "@/lib/music-genres";
import type { TicketmasterEvent } from "@/lib/ticketmaster";

function defaultDates() {
  const start = new Date();
  const end = new Date();
  end.setMonth(end.getMonth() + 3);
  return {
    start: start.toISOString().slice(0, 10),
    end: end.toISOString().slice(0, 10),
  };
}

function formatEventDate(date: string | null, time: string | null) {
  if (!date) return "Date TBA";
  const d = new Date(`${date}T${time ?? "12:00:00"}`);
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    ...(time ? { hour: "numeric", minute: "2-digit" } : {}),
  });
}

type DiscoverConcertsProps = {
  favoriteNames: Set<string>;
  onFavoriteAdded?: () => void;
};

export function DiscoverConcerts({
  favoriteNames,
  onFavoriteAdded,
}: DiscoverConcertsProps) {
  const dates = defaultDates();
  const [zip, setZip] = useState("");
  const [radius, setRadius] = useState("50");
  const [startDate, setStartDate] = useState(dates.start);
  const [endDate, setEndDate] = useState(dates.end);
  const [genreId, setGenreId] = useState("");
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [events, setEvents] = useState<TicketmasterEvent[]>([]);
  const [searched, setSearched] = useState(false);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSearched(true);

    const params = new URLSearchParams({
      zip,
      radius,
      startDate,
      endDate,
    });
    if (genreId) params.set("genreId", genreId);
    if (keyword.trim()) params.set("keyword", keyword.trim());

    const res = await fetch(`/api/events/search?${params}`);
    const data = await res.json();
    setLoading(false);

    if (data.error) {
      setError(data.error);
      setEvents([]);
      return;
    }

    setEvents(data.events ?? []);
  }

  return (
    <section className="space-y-6">
      <section className="card bg-base-100 border-base-300 border shadow-sm">
        <section className="card-body space-y-4">
          <header className="flex items-center gap-2">
            <Search className="text-primary size-5" aria-hidden />
            <section>
              <h3 className="font-semibold">Find upcoming concerts</h3>
              <p className="text-sm opacity-70">
                Search by zip code, date range, and how far you&apos;re willing to
                travel.
              </p>
            </section>
          </header>

          <form className="space-y-3" onSubmit={handleSearch}>
            <FormRow label="Zip code" htmlFor="zip" required>
              <input
                id="zip"
                className={inputClassName}
                placeholder="e.g. 10001"
                value={zip}
                onChange={(e) => setZip(e.target.value)}
                pattern="\d{5}(-\d{4})?"
                required
                maxLength={10}
              />
            </FormRow>
            <FormRow
              label="Max distance"
              htmlFor="radius"
              helper="Miles from your zip code (1–500)"
            >
              <input
                id="radius"
                type="number"
                min={1}
                max={500}
                className={inputClassName}
                value={radius}
                onChange={(e) => setRadius(e.target.value)}
                required
              />
            </FormRow>
            <section className="grid gap-3 sm:grid-cols-2">
              <FormRow label="From date" htmlFor="startDate" required>
                <input
                  id="startDate"
                  type="date"
                  className={inputClassName}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                />
              </FormRow>
              <FormRow label="To date" htmlFor="endDate" required>
                <input
                  id="endDate"
                  type="date"
                  className={inputClassName}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  required
                />
              </FormRow>
            </section>
            <FormRow label="Genre" htmlFor="eventGenre">
              <select
                id="eventGenre"
                className={`select select-bordered select-primary w-full`}
                value={genreId}
                onChange={(e) => setGenreId(e.target.value)}
              >
                {MUSIC_GENRES.map((g) => (
                  <option key={g.id || "all"} value={g.id}>
                    {g.label}
                  </option>
                ))}
              </select>
            </FormRow>
            <FormRow label="Artist keyword" htmlFor="eventKeyword" helper="Optional">
              <input
                id="eventKeyword"
                className={inputClassName}
                placeholder="e.g. Taylor Swift"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </FormRow>
            <button
              type="submit"
              className={`btn btn-primary w-full ${loading ? "loading" : ""}`}
              disabled={loading}
            >
              {loading ? "Searching…" : "Search concerts"}
            </button>
          </form>
        </section>
      </section>

      {error && <FeedbackAlert variant="error" message={error} />}

      {searched && !loading && !error && events.length === 0 && (
        <section className="alert">
          <span>No concerts found. Try a wider date range or larger distance.</span>
        </section>
      )}

      <section className="grid gap-4 lg:grid-cols-2">
        {events.map((event) => {
          const headliner = event.artists[0] ?? event.name;
          return (
            <article
              key={event.id}
              className="card bg-base-100 border-base-300 border shadow-sm lg:card-side"
            >
              {event.imageUrl && (
                <figure className="lg:w-36">
                  <img
                    src={event.imageUrl}
                    alt=""
                    className="h-full max-h-40 w-full object-cover"
                  />
                </figure>
              )}
              <section className="card-body gap-2 p-4">
                <h4 className="card-title line-clamp-2 text-base">{event.name}</h4>
                {event.artists.length > 0 && (
                  <p className="text-sm opacity-80">{event.artists.join(" · ")}</p>
                )}
                <p className="flex items-center gap-1 text-sm">
                  <Calendar className="size-4 shrink-0 opacity-60" />
                  {formatEventDate(event.date, event.time)}
                </p>
                <p className="flex items-center gap-1 text-sm">
                  <MapPin className="size-4 shrink-0 opacity-60" />
                  {event.venue}
                  {event.city && ` · ${event.city}`}
                  {event.state && `, ${event.state}`}
                  {event.distanceMiles != null && (
                    <span className="badge badge-ghost badge-sm ml-1">
                      {event.distanceMiles} mi
                    </span>
                  )}
                </p>
                {event.genre && (
                  <span className="badge badge-outline badge-sm w-fit">
                    {event.genre}
                  </span>
                )}
                <section className="card-actions mt-2 justify-between">
                  <FavoriteButton
                    artistName={headliner}
                    genre={event.genre}
                    imageUrl={event.imageUrl}
                    initialFavorited={favoriteNames.has(headliner)}
                    onChange={onFavoriteAdded}
                  />
                  {event.url && (
                    <a
                      href={event.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost btn-sm"
                    >
                      Tickets
                    </a>
                  )}
                </section>
              </section>
            </article>
          );
        })}
      </section>
    </section>
  );
}

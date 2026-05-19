"use client";

import { useState } from "react";
import { Music } from "lucide-react";
import { FeedbackAlert } from "@/components/FeedbackAlert";
import { FavoriteButton } from "@/components/FavoriteButton";
import { FormRow, inputClassName } from "@/components/FormRow";
import { MUSIC_GENRES } from "@/lib/music-genres";
import type { TicketmasterArtist } from "@/lib/ticketmaster";

type DiscoverArtistsProps = {
  favoriteNames: Set<string>;
  onFavoriteAdded?: () => void;
};

export function DiscoverArtists({
  favoriteNames,
  onFavoriteAdded,
}: DiscoverArtistsProps) {
  const [genreId, setGenreId] = useState("");
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [artists, setArtists] = useState<TicketmasterArtist[]>([]);
  const [searched, setSearched] = useState(false);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSearched(true);

    const params = new URLSearchParams();
    if (genreId) params.set("genreId", genreId);
    if (keyword.trim()) params.set("keyword", keyword.trim());

    const res = await fetch(`/api/artists/search?${params}`);
    const data = await res.json();
    setLoading(false);

    if (data.error) {
      setError(data.error);
      setArtists([]);
      return;
    }

    setArtists(data.artists ?? []);
  }

  return (
    <section className="space-y-6">
      <section className="card bg-base-100 border-base-300 border shadow-sm">
        <section className="card-body space-y-4">
          <header className="flex items-center gap-2">
            <Music className="text-primary size-5" aria-hidden />
            <section>
              <h3 className="font-semibold">Search artists by genre</h3>
              <p className="text-sm opacity-70">
                Pick a genre or type a name, then add artists to your favorites.
              </p>
            </section>
          </header>

          <form className="space-y-3" onSubmit={handleSearch}>
            <FormRow label="Genre" htmlFor="artistGenre">
              <select
                id="artistGenre"
                className="select select-bordered select-primary w-full"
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
            <FormRow label="Artist name" htmlFor="artistKeyword" helper="Optional filter">
              <input
                id="artistKeyword"
                className={inputClassName}
                placeholder="e.g. Billie Eilish"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </FormRow>
            <button
              type="submit"
              className={`btn btn-primary w-full ${loading ? "loading" : ""}`}
              disabled={loading}
            >
              {loading ? "Searching…" : "Search artists"}
            </button>
          </form>
        </section>
      </section>

      {error && <FeedbackAlert variant="error" message={error} />}

      {searched && !loading && !error && artists.length === 0 && (
        <section className="alert">
          <span>No artists found. Try another genre or a different search term.</span>
        </section>
      )}

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {artists.map((artist) => (
          <article
            key={artist.id}
            className="card bg-base-100 border-base-300 border shadow-sm"
          >
            <section className="card-body items-center p-4 text-center">
              {artist.imageUrl ? (
                <img
                  src={artist.imageUrl}
                  alt=""
                  className="size-20 rounded-full object-cover"
                />
              ) : (
                <section className="bg-base-200 flex size-20 items-center justify-center rounded-full">
                  <Music className="size-8 opacity-40" />
                </section>
              )}
              <h4 className="font-semibold">{artist.name}</h4>
              {artist.genres.length > 0 && (
                <section className="flex flex-wrap justify-center gap-1">
                  {artist.genres.slice(0, 2).map((g) => (
                    <span key={g} className="badge badge-outline badge-xs">
                      {g}
                    </span>
                  ))}
                </section>
              )}
              <FavoriteButton
                artistName={artist.name}
                ticketmasterId={artist.id}
                genre={artist.genres[0]}
                imageUrl={artist.imageUrl}
                initialFavorited={favoriteNames.has(artist.name)}
                onChange={onFavoriteAdded}
              />
            </section>
          </article>
        ))}
      </section>
    </section>
  );
}

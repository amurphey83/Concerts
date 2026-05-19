"use client";

import { useCallback, useEffect, useState } from "react";
import { DiscoverArtists } from "@/components/DiscoverArtists";
import { DiscoverConcerts } from "@/components/DiscoverConcerts";

export function DiscoverTabs() {
  const [tab, setTab] = useState<"concerts" | "artists">("concerts");
  const [favoriteNames, setFavoriteNames] = useState<Set<string>>(new Set());

  const loadFavorites = useCallback(async () => {
    const res = await fetch("/api/favorites");
    const data = await res.json();
    const names = new Set<string>(
      (data.favorites ?? []).map((f: { artist_name: string }) => f.artist_name)
    );
    setFavoriteNames(names);
  }, []);

  useEffect(() => {
    void loadFavorites();
  }, [loadFavorites]);

  return (
    <section className="space-y-6">
      <section role="tablist" className="tabs tabs-boxed bg-base-200/80 w-full max-w-md">
        <button
          type="button"
          role="tab"
          className={`tab flex-1 ${tab === "concerts" ? "tab-active" : ""}`}
          onClick={() => setTab("concerts")}
        >
          Concerts near you
        </button>
        <button
          type="button"
          role="tab"
          className={`tab flex-1 ${tab === "artists" ? "tab-active" : ""}`}
          onClick={() => setTab("artists")}
        >
          Artists by genre
        </button>
      </section>

      {tab === "concerts" ? (
        <DiscoverConcerts
          favoriteNames={favoriteNames}
          onFavoriteAdded={loadFavorites}
        />
      ) : (
        <DiscoverArtists
          favoriteNames={favoriteNames}
          onFavoriteAdded={loadFavorites}
        />
      )}
    </section>
  );
}

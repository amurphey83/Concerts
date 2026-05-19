"use client";

import { useCallback, useEffect, useState } from "react";
import { Heart, Music, Trash2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import type { FavoriteArtistRow } from "@/lib/database.types";
export function FavoritesList({
  initialFavorites,
}: {
  initialFavorites: FavoriteArtistRow[];
}) {
  const [favorites, setFavorites] = useState(initialFavorites);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    setFavorites(initialFavorites);
  }, [initialFavorites]);

  const removeFavorite = useCallback(async (id: string, name: string) => {
    setRemovingId(id);
    const res = await fetch(`/api/favorites?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    setRemovingId(null);

    if (!res.ok) {
      const data = await res.json();
      toast.error(data.error ?? "Could not remove favorite.");
      return;
    }

    setFavorites((prev) => prev.filter((f) => f.id !== id));
    toast.success(`Removed ${name} from favorites.`);
  }, []);

  if (favorites.length === 0) {
    return (
      <section className="hero bg-base-100 border-base-300 min-h-[16rem] rounded-2xl border shadow-sm">
        <section className="hero-content text-center">
          <section className="bg-primary/10 mx-auto mb-2 flex size-20 items-center justify-center rounded-full">
            <Heart className="text-primary size-10" aria-hidden />
          </section>
          <h3 className="text-lg font-semibold">No favorite artists yet</h3>
          <p className="max-w-md py-3 text-sm opacity-80">
            Search for concerts or browse artists by genre, then tap Favorite to
            save artists you love.
          </p>
          <Link href="/discover" className="btn btn-primary">
            Discover concerts
          </Link>
        </section>
      </section>
    );
  }

  return (
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {favorites.map((fav) => (
        <article
          key={fav.id}
          className="card bg-base-100 border-base-300 border shadow-sm"
        >
          <section className="card-body items-center p-4 text-center">
            {fav.image_url ? (
              <img
                src={fav.image_url}
                alt=""
                className="size-20 rounded-full object-cover"
              />
            ) : (
              <section className="bg-base-200 flex size-20 items-center justify-center rounded-full">
                <Music className="size-8 opacity-40" />
              </section>
            )}
            <h3 className="font-semibold">{fav.artist_name}</h3>
            {fav.genre && (
              <span className="badge badge-outline badge-sm">{fav.genre}</span>
            )}
            <button
              type="button"
              className={`btn btn-outline btn-error btn-sm gap-1 ${removingId === fav.id ? "loading" : ""}`}
              onClick={() => removeFavorite(fav.id, fav.artist_name)}
              disabled={removingId === fav.id}
            >
              {removingId !== fav.id && <Trash2 className="size-4" />}
              Remove
            </button>
          </section>
        </article>
      ))}
    </section>
  );
}

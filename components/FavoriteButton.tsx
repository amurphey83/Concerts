"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";

type FavoriteButtonProps = {
  artistName: string;
  ticketmasterId?: string | null;
  genre?: string | null;
  imageUrl?: string | null;
  initialFavorited?: boolean;
  size?: "sm" | "md";
  onChange?: () => void;
};

export function FavoriteButton({
  artistName,
  ticketmasterId,
  genre,
  imageUrl,
  initialFavorited = false,
  size = "sm",
  onChange,
}: FavoriteButtonProps) {
  const [favorited, setFavorited] = useState(initialFavorited);
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    if (favorited || loading) return;
    setLoading(true);

    const res = await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        artistName,
        ticketmasterId,
        genre,
        imageUrl,
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      toast.error(data.error ?? "Could not add favorite.");
      return;
    }

    setFavorited(true);
    toast.success(`${artistName} added to favorites!`);
    onChange?.();
  }

  const btnClass = size === "sm" ? "btn-xs" : "btn-sm";

  if (favorited) {
    return (
      <span className={`btn btn-ghost ${btnClass} gap-1 text-error`}>
        <Heart className="size-4 fill-current" aria-hidden />
        Favorited
      </span>
    );
  }

  return (
    <button
      type="button"
      className={`btn btn-outline btn-primary ${btnClass} gap-1 ${loading ? "loading" : ""}`}
      onClick={handleClick}
      disabled={loading}
    >
      {!loading && <Heart className="size-4" aria-hidden />}
      Favorite
    </button>
  );
}

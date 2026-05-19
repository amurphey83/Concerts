import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { FavoritesList } from "@/components/FavoritesList";
import { FadeIn } from "@/components/FadeIn";
import { createClient } from "@/lib/supabase/server";

export default async function FavoritesPage() {
  const supabase = await createClient();
  const { data: favorites } = await supabase
    .from("favorite_artists")
    .select("*")
    .order("artist_name", { ascending: true });

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        title="Favorite artists"
        subtitle="Artists you've saved — use Discover to find more shows."
        action={
          <Link href="/discover" className="btn btn-primary btn-sm">
            Find concerts
          </Link>
        }
      />
      <FavoritesList initialFavorites={favorites ?? []} />
    </FadeIn>
  );
}

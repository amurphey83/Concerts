import { NextResponse } from "next/server";
import type { FavoriteArtistInsert, FavoriteArtistRow } from "@/lib/database.types";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("favorite_artists")
    .select("*")
    .order("artist_name", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ favorites: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  }

  const body = await request.json();
  const artistName = String(body.artistName ?? "").trim();
  if (!artistName) {
    return NextResponse.json({ error: "Artist name is required." }, { status: 400 });
  }

  const row: FavoriteArtistInsert = {
    user_id: user.id,
    artist_name: artistName,
    ticketmaster_attraction_id: body.ticketmasterId ?? null,
    genre: body.genre ?? null,
    image_url: body.imageUrl ?? null,
  };

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return NextResponse.json({ error: "Server configuration error." }, { status: 500 });
  }

  const res = await fetch(`${url}/rest/v1/favorite_artists`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: anonKey,
      Authorization: `Bearer ${session.access_token}`,
      Prefer: "return=representation",
    },
    body: JSON.stringify(row),
  });

  if (!res.ok) {
    const errBody = (await res.json().catch(() => null)) as {
      code?: string;
      message?: string;
    } | null;
    if (res.status === 409 || errBody?.code === "23505") {
      return NextResponse.json(
        { error: `${artistName} is already in your favorites.` },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: errBody?.message ?? "Could not save favorite." },
      { status: res.status }
    );
  }

  const data = (await res.json()) as FavoriteArtistRow | FavoriteArtistRow[];
  const favorite = Array.isArray(data) ? data[0] : data;

  return NextResponse.json({ favorite });
}

export async function DELETE(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing favorite id." }, { status: 400 });
  }

  const { error } = await supabase
    .from("favorite_artists")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

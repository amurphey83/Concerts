import { NextResponse } from "next/server";
import { searchArtists } from "@/lib/ticketmaster";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const genreId = searchParams.get("genreId") ?? undefined;
  const keyword = searchParams.get("keyword") ?? undefined;

  if (!genreId && !keyword?.trim()) {
    return NextResponse.json(
      { error: "Choose a genre or type an artist name to search." },
      { status: 400 }
    );
  }

  const result = await searchArtists({
    genreId: genreId || undefined,
    keyword,
  });

  if (result.error) {
    return NextResponse.json({ error: result.error, artists: [] }, { status: 200 });
  }

  return NextResponse.json({ artists: result.artists });
}

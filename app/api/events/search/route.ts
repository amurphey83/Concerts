import { NextResponse } from "next/server";
import { searchEvents } from "@/lib/ticketmaster";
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
  const postalCode = searchParams.get("zip") ?? "";
  const radiusMiles = Number(searchParams.get("radius") ?? "50");
  const startDate = searchParams.get("startDate") ?? "";
  const endDate = searchParams.get("endDate") ?? "";
  const genreId = searchParams.get("genreId") ?? undefined;
  const keyword = searchParams.get("keyword") ?? undefined;

  if (!/^\d{5}(-\d{4})?$/.test(postalCode.trim())) {
    return NextResponse.json(
      { error: "Please enter a valid US zip code (e.g. 90210)." },
      { status: 400 }
    );
  }
  if (!startDate || !endDate) {
    return NextResponse.json(
      { error: "Please choose a start and end date." },
      { status: 400 }
    );
  }
  if (endDate < startDate) {
    return NextResponse.json(
      { error: "End date must be on or after the start date." },
      { status: 400 }
    );
  }

  const result = await searchEvents({
    postalCode: postalCode.trim().slice(0, 5),
    radiusMiles,
    startDate,
    endDate,
    genreId: genreId || undefined,
    keyword,
  });

  if (result.error) {
    return NextResponse.json({ error: result.error, events: [] }, { status: 200 });
  }

  return NextResponse.json({ events: result.events });
}

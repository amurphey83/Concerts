import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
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
  const rating = Number(body.fun_rating);

  if (!Number.isInteger(rating) || rating < 1 || rating > 10) {
    return NextResponse.json(
      { error: "Rating must be a whole number from 1 to 10." },
      { status: 400 }
    );
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return NextResponse.json({ error: "Server configuration error." }, { status: 500 });
  }

  const res = await fetch(
    `${url}/rest/v1/concerts?id=eq.${encodeURIComponent(id)}&user_id=eq.${encodeURIComponent(user.id)}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        apikey: anonKey,
        Authorization: `Bearer ${session.access_token}`,
        Prefer: "return=representation",
      },
      body: JSON.stringify({ fun_rating: rating }),
    }
  );

  if (!res.ok) {
    const errBody = (await res.json().catch(() => null)) as {
      message?: string;
    } | null;
    return NextResponse.json(
      { error: errBody?.message ?? "Could not save rating." },
      { status: res.status }
    );
  }

  const data = (await res.json()) as { id: string; fun_rating: number }[];
  const concert = data[0];

  if (!concert) {
    return NextResponse.json({ error: "Concert not found." }, { status: 404 });
  }

  return NextResponse.json({ concert });
}

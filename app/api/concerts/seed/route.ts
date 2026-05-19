import { NextResponse } from "next/server";
import { DEMO_CONCERTS } from "@/lib/demo-concerts";
import { createClient } from "@/lib/supabase/server";

export async function POST() {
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

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return NextResponse.json({ error: "Server configuration error." }, { status: 500 });
  }

  const rows = DEMO_CONCERTS.map((concert) => ({
    ...concert,
    user_id: user.id,
  }));

  const res = await fetch(`${url}/rest/v1/concerts`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: anonKey,
      Authorization: `Bearer ${session.access_token}`,
      Prefer: "return=representation",
    },
    body: JSON.stringify(rows),
  });

  if (!res.ok) {
    const errBody = (await res.json().catch(() => null)) as {
      message?: string;
    } | null;
    return NextResponse.json(
      { error: errBody?.message ?? "Could not load sample concerts." },
      { status: res.status }
    );
  }

  const data = (await res.json()) as { id: string }[];
  return NextResponse.json({ inserted: data.length });
}

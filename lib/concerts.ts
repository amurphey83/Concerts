import { createClient } from "@/lib/supabase/server";
import type { ConcertRow } from "@/lib/database.types";

export async function getUserConcerts(): Promise<ConcertRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("concerts")
    .select("*")
    .order("concert_date", { ascending: false });

  if (error) {
    console.error("Failed to load concerts:", error.message);
    return [];
  }

  return data ?? [];
}

import { redirect } from "next/navigation";
import { getSupabaseEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    redirect("/login?error=config");
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    redirect(user ? "/dashboard" : "/login");
  } catch {
    redirect("/login?error=config");
  }
}

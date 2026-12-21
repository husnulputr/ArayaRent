import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Server-side logout handler that invalidates the Supabase SSR session
 * and clears custom admin session cookies.
 */
export async function POST() {
  try {
    const supabase = await getSupabaseServerClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
  } catch {
    // Proceed to expire cookies regardless of upstream Supabase errors
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set("arayarent_admin_token", "", {
    path: "/",
    maxAge: 0,
    sameSite: "lax",
  });

  return response;
}

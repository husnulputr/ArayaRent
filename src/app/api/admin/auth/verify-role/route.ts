import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  try {
    const { accessToken } = await req.json();

    if (!accessToken) {
      return NextResponse.json(
        { success: false, error: "Access token wajib disertakan." },
        { status: 400 }
      );
    }

    // Verify user identity with Supabase using the token
    const serverClient = await getSupabaseServerClient();
    if (!serverClient) {
      return NextResponse.json(
        { success: false, error: "Konfigurasi Supabase belum aktif." },
        { status: 500 }
      );
    }

    const {
      data: { user },
      error: userError,
    } = await serverClient.auth.getUser(accessToken);

    if (userError || !user) {
      return NextResponse.json(
        { success: false, error: "Sesi otentikasi tidak valid atau sudah kedaluwarsa." },
        { status: 401 }
      );
    }

    // Check profiles table
    const serviceClient = getSupabaseServiceClient() || serverClient;
    const { data: profile, error: profileError } = await serviceClient
      .from("profiles")
      .select("role, full_name")
      .eq("id", user.id)
      .maybeSingle();

    if (profile && (profile.role === "admin" || profile.role === "staff")) {
      return NextResponse.json({
        success: true,
        role: profile.role,
        name: profile.full_name || "Admin Araya",
      });
    }

    // If profile row doesn't exist yet, but user is registered as admin email (admin@arayarent.id)
    const isAdminEmail =
      user.email?.toLowerCase() === "admin@arayarent.id" ||
      user.user_metadata?.role === "admin";

    if (isAdminEmail) {
      const adminServiceClient = getSupabaseServiceClient();
      if (adminServiceClient) {
        const { error: upsertError } = await adminServiceClient.from("profiles").upsert(
          {
            id: user.id,
            email: user.email,
            full_name: user.user_metadata?.full_name || "Administrator Araya",
            role: "admin",
          },
          { onConflict: "id" }
        );

        if (!upsertError) {
          return NextResponse.json({
            success: true,
            role: "admin",
            name: "Administrator Araya",
          });
        }
      }
    }

    return NextResponse.json(
      {
        success: false,
        error:
          "Akses ditolak: Akun terdaftar di Supabase Auth, namun belum memiliki izin Administrator di tabel profiles. Pastikan script SQL telah dijalankan.",
      },
      { status: 403 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Terjadi kesalahan internal." },
      { status: 500 }
    );
  }
}

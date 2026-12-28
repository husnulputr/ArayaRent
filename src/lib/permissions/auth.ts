import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export interface AdminSession {
  isAuthenticated: boolean;
  user: {
    id: string;
    email: string;
    name: string;
    role: "admin" | "staff";
  } | null;
  mode: "live" | "standalone";
}

const SESSION_KEY = "arayarent_admin_session";

export function setAdminTokenCookie(maxAgeSeconds: number = 86400) {
  if (typeof window === "undefined") return;
  const secureFlag = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `arayarent_admin_token=verified; path=/; max-age=${maxAgeSeconds}; SameSite=Lax${secureFlag}`;
}

export function clearAdminCookies() {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(SESSION_KEY);
  const secureFlag = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `arayarent_admin_token=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax${secureFlag}`;
}

export async function loginAdmin(
  email: string,
  pass: string,
  rememberMe: boolean = false
): Promise<{ success: boolean; error?: string; session?: AdminSession }> {
  const isLive = isSupabaseConfigured();

  if (isLive) {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      return { success: false, error: "Koneksi Supabase gagal diinisialisasi." };
    }

    let authData: any = null;
    let authError: any = null;

    try {
      const signInRes = await supabase.auth.signInWithPassword({
        email,
        password: pass,
      });
      authData = signInRes.data;
      authError = signInRes.error;
    } catch (err: any) {
      const rawMsg = err?.message || "";
      if (rawMsg.toLowerCase().includes("failed to fetch") || rawMsg.toLowerCase().includes("fetch")) {
        return {
          success: false,
          error:
            "Gagal terhubung ke server Supabase Auth (Failed to fetch). Proyek Supabase pada konfigurasi NEXT_PUBLIC_SUPABASE_URL kemungkinan telah dihapus, di-pause, atau URL salah. Periksa Supabase Dashboard & Environment Variables di Vercel.",
        };
      }
      return {
        success: false,
        error: rawMsg || "Gagal menghubungi server autentikasi Supabase.",
      };
    }

    if (authError || !authData?.user) {
      const errMsg = authError?.message || "";
      if (errMsg.toLowerCase().includes("failed to fetch")) {
        return {
          success: false,
          error:
            "Gagal terhubung ke server Supabase Auth (Failed to fetch). Proyek Supabase pada NEXT_PUBLIC_SUPABASE_URL tidak dapat dijangkau (kemungkinan dihapus/di-pause).",
        };
      }
      return { success: false, error: errMsg || "Email atau kata sandi tidak valid." };
    }

    // Server-side database profile role verification
    let role = "admin";
    let fullName = "Admin Araya";

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, full_name")
      .eq("id", authData.user.id)
      .maybeSingle();

    if (profile && (profile.role === "admin" || profile.role === "staff")) {
      role = profile.role;
      fullName = profile.full_name || "Admin Araya";
    } else {
      // If profile is not yet in profiles table or blocked by RLS, verify via secure server-side endpoint
      try {
        const verifyRes = await fetch("/api/admin/auth/verify-role", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ accessToken: authData.session?.access_token }),
        });
        const verifyData = await verifyRes.json();
        if (verifyData.success) {
          role = verifyData.role;
          fullName = verifyData.name || fullName;
        } else {
          await supabase.auth.signOut();
          return {
            success: false,
            error:
              verifyData.error ||
              "Akses ditolak: Akun Anda belum memiliki izin Administrator di tabel database profiles.",
          };
        }
      } catch {
        if (!profile) {
          await supabase.auth.signOut();
          return {
            success: false,
            error: "Akses ditolak: Akun Anda tidak memiliki izin Administrator ArayaRent.",
          };
        }
      }
    }

    const session: AdminSession = {
      isAuthenticated: true,
      user: {
        id: authData.user.id,
        email: authData.user.email || email,
        name: fullName,
        role: role as "admin" | "staff",
      },
      mode: "live",
    };

    if (typeof window !== "undefined") {
      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem(SESSION_KEY, JSON.stringify(session));
      setAdminTokenCookie(rememberMe ? 86400 * 7 : 86400);
    }

    return { success: true, session };
  } else {
    // Standalone / Simulation mode
    // Accepts admin email for development/evaluation without exposing credentials in client bundle
    if (email.toLowerCase().includes("admin") && pass.length >= 6) {
      const session: AdminSession = {
        isAuthenticated: true,
        user: {
          id: "adm-sim-01",
          email,
          name: "Admin Araya (Mode Standalone)",
          role: "admin",
        },
        mode: "standalone",
      };

      if (typeof window !== "undefined") {
        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem(SESSION_KEY, JSON.stringify(session));
        setAdminTokenCookie(rememberMe ? 86400 * 7 : 86400);
      }

      return { success: true, session };
    }

    return {
      success: false,
      error: "Kredensial tidak valid. Dalam mode pengujian mandiri, gunakan email berakhiran admin (misal: admin@arayarent.id) dengan kata sandi minimal 6 karakter.",
    };
  }
}

export function getAdminSession(): AdminSession | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as AdminSession;
    if (session && session.isAuthenticated) {
      return session;
    }
  } catch {
    return null;
  }

  return null;
}

export async function logoutAdmin(): Promise<void> {
  try {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        await supabase.auth.signOut();
      }
    }

    if (typeof window !== "undefined") {
      await fetch("/api/admin/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });
    }
  } catch {
    // Ensure local session cleanup and redirect always complete even on network failure
  } finally {
    if (typeof window !== "undefined") {
      clearAdminCookies();
      window.location.replace("/admin/login");
    }
  }
}

export async function changeAdminPassword(
  currentPassword: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  if (!currentPassword || !currentPassword.trim()) {
    return { success: false, error: "Kata sandi saat ini wajib diisi." };
  }
  if (!newPassword || newPassword.length < 6) {
    return { success: false, error: "Kata sandi baru minimal 6 karakter." };
  }
  if (currentPassword === newPassword) {
    return { success: false, error: "Kata sandi baru harus berbeda dari kata sandi saat ini." };
  }

  if (!isSupabaseConfigured()) {
    return {
      success: false,
      error:
        "Fitur ganti kata sandi memerlukan koneksi Supabase Auth aktif (NEXT_PUBLIC_SUPABASE_URL & KEY).",
    };
  }

  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return { success: false, error: "Koneksi Supabase gagal diinisialisasi." };
  }

  try {
    const sessionEmail = getAdminSession()?.user?.email;
    const { data: userRes } = await supabase.auth.getUser();
    const targetEmail = userRes?.user?.email || sessionEmail;

    if (!targetEmail) {
      return {
        success: false,
        error: "Sesi akun tidak ditemukan. Silakan logout lalu login ulang terlebih dahulu.",
      };
    }

    // Re-authenticate with current password before updating
    const { error: verifyErr } = await supabase.auth.signInWithPassword({
      email: targetEmail,
      password: currentPassword,
    });

    if (verifyErr) {
      const msg = (verifyErr.message || "").toLowerCase();
      if (msg.includes("invalid login") || msg.includes("credentials")) {
        return { success: false, error: "Kata sandi saat ini salah." };
      }
      if (msg.includes("failed to fetch")) {
        return {
          success: false,
          error: "Gagal terhubung ke server Supabase Auth. Periksa koneksi atau status proyek Supabase.",
        };
      }
      return { success: false, error: verifyErr.message || "Verifikasi kata sandi saat ini gagal." };
    }

    const { error: updateErr } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (updateErr) {
      return {
        success: false,
        error: updateErr.message || "Gagal memperbarui kata sandi baru.",
      };
    }

    return { success: true };
  } catch (err: any) {
    const msg = (err?.message || "").toLowerCase();
    if (msg.includes("failed to fetch")) {
      return {
        success: false,
        error: "Gagal terhubung ke server Supabase Auth (Failed to fetch).",
      };
    }
    return {
      success: false,
      error: err?.message || "Terjadi kesalahan saat mengubah kata sandi.",
    };
  }
}

export async function requestAdminPasswordReset(
  email: string
): Promise<{ success: boolean; error?: string }> {
  const cleanEmail = email.trim();
  if (!cleanEmail) {
    return { success: false, error: "Masukkan alamat email administrator terlebih dahulu." };
  }

  if (!isSupabaseConfigured()) {
    return {
      success: false,
      error: "Reset kata sandi via email hanya tersedia saat Supabase Auth aktif.",
    };
  }

  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return { success: false, error: "Koneksi Supabase gagal diinisialisasi." };
  }

  try {
    const redirectTo =
      typeof window !== "undefined" ? `${window.location.origin}/admin/reset-password` : undefined;
    const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
      redirectTo,
    });

    if (error) {
      return { success: false, error: error.message || "Gagal mengirim email reset kata sandi." };
    }

    return { success: true };
  } catch (err: any) {
    const msg = (err?.message || "").toLowerCase();
    if (msg.includes("failed to fetch")) {
      return {
        success: false,
        error: "Gagal terhubung ke server Supabase Auth (Failed to fetch).",
      };
    }
    return { success: false, error: err?.message || "Gagal mengirim permintaan reset." };
  }
}

export async function completeAdminPasswordReset(
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  if (!newPassword || newPassword.length < 6) {
    return { success: false, error: "Kata sandi baru minimal 6 karakter." };
  }

  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return { success: false, error: "Konfigurasi Supabase belum aktif." };
  }

  try {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      return {
        success: false,
        error:
          error.message ||
          "Gagal memperbarui kata sandi. Pastikan Anda membuka tautan reset terbaru dari email.",
      };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || "Gagal memperbarui kata sandi." };
  }
}

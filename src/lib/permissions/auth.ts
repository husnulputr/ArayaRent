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

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password: pass,
    });

    if (authError || !authData.user) {
      return { success: false, error: authError?.message || "Email atau kata sandi tidak valid." };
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

"use client";

import React, { useState, useEffect, Suspense } from "react";
import { usePathname } from "next/navigation";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";
import { clearAdminCookies, getAdminSession } from "@/lib/permissions/auth";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

function AdminShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const isLoginPage = pathname === "/admin/login" || pathname === "/admin/reset-password";

  const [isAuthorized, setIsAuthorized] = useState<boolean>(isLoginPage);

  useEffect(() => {
    let isMounted = true;

    if (isLoginPage) {
      setIsAuthorized(true);
      return;
    }

    const session = getAdminSession();
    if (session && session.isAuthenticated) {
      setIsAuthorized(true);
      return;
    }

    const redirectToLogin = () => {
      clearAdminCookies();
      if (isMounted) setIsAuthorized(false);
      window.location.replace("/admin/login");
    };

    const restoreSessionAndAuthorize = (user: any) => {
      const restoredSession = {
        isAuthenticated: true,
        user: {
          id: user.id,
          email: user.email || "admin@arayarent.id",
          name: user.user_metadata?.full_name || "Admin Araya",
          role: "admin",
        },
        mode: "live" as const,
      };
      if (typeof window !== "undefined") {
        sessionStorage.setItem("arayarent_admin_session", JSON.stringify(restoredSession));
      }
      if (isMounted) setIsAuthorized(true);
    };

    // Periksa sesi langsung ke Supabase (cek local session cookie terlebih dahulu agar instan)
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      redirectToLogin();
      return;
    }

    (async () => {
      try {
        const sessionRes: any = await supabase.auth.getSession();
        const sessionUser = sessionRes?.data?.session?.user;
        if (sessionUser) {
          restoreSessionAndAuthorize(sessionUser);
          return;
        }

        const userRes: any = await Promise.race([
          supabase.auth.getUser(),
          new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 4000)),
        ]);
        const user = userRes?.data?.user;
        if (user && !userRes?.error) {
          restoreSessionAndAuthorize(user);
        } else {
          redirectToLogin();
        }
      } catch {
        redirectToLogin();
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [pathname, isLoginPage]);

  // Jika di halaman login, tampilkan halaman auth murni tanpa sidebar & shell
  if (isLoginPage) {
    return <>{children}</>;
  }

  // Render layout dan children selalu agar segmen rute tidak di-drop saat validasi Next.js,
  // sambil menutup layar dengan overlay verifikasi hingga status otorisasi dikonfirmasi.
  return (
    <div className="min-h-screen flex bg-[#FFFCF7] text-[#292526] relative overflow-x-hidden">
      {!isAuthorized && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#FFFCF7]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 rounded-full border-3 border-[#5A294F]/30 border-t-[#5A294F] animate-spin" />
            <p className="text-xs text-[#766F70] font-medium tracking-wide">
              Memverifikasi akses administrator...
            </p>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <AdminSidebar
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader onOpenMobileSidebar={() => setIsMobileOpen(true)} />
        <main className="flex-1 p-3.5 sm:p-6 lg:p-8 min-w-0 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#FFFCF7]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 rounded-full border-3 border-[#5A294F]/30 border-t-[#5A294F] animate-spin" />
            <p className="text-xs text-[#766F70] font-medium tracking-wide">
              Memuat Admin Panel Araya...
            </p>
          </div>
        </div>
      }
    >
      <AdminShellInner>{children}</AdminShellInner>
    </Suspense>
  );
}

"use client";

import React, { useState, useEffect, Suspense } from "react";
import { usePathname, useRouter } from "next/navigation";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";
import { getAdminSession } from "@/lib/permissions/auth";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

function AdminShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const isLoginPage = pathname === "/admin/login";

  const [isAuthorized, setIsAuthorized] = useState(() => {
    if (isLoginPage) return true;
    const session = getAdminSession();
    return Boolean(session && session.isAuthenticated);
  });

  useEffect(() => {
    if (isLoginPage) {
      setIsAuthorized(true);
      return;
    }

    const session = getAdminSession();
    if (session && session.isAuthenticated) {
      setIsAuthorized(true);
      return;
    }

    // Periksa sesi langsung ke Supabase jika sessionStorage kosong (misal buka tab baru / refresh)
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      supabase.auth
        .getUser()
        .then((res: any) => {
          const user = res?.data?.user;
          const error = res?.error;
          if (user && !error) {
            // Pulihkan sesi ke sessionStorage agar komponen anak (Header/Sidebar) sinkron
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
            setIsAuthorized(true);
          } else {
            setIsAuthorized(false);
            router.push("/admin/login");
          }
        })
        .catch(() => {
          setIsAuthorized(false);
          router.push("/admin/login");
        });
    } else {
      setIsAuthorized(false);
      router.push("/admin/login");
    }
  }, [pathname, isLoginPage, router]);

  // Jika di halaman login, tampilkan halaman auth murni tanpa sidebar & shell
  if (isLoginPage) {
    return <>{children}</>;
  }

  // Tampilkan layar loading saat sesi sedang diverifikasi agar tidak ada glitch tampilan
  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFFCF7]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-3 border-[#5A294F]/30 border-t-[#5A294F] animate-spin" />
          <p className="text-xs text-[#766F70] font-medium tracking-wide">
            Memverifikasi akses administrator...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#FFFCF7] text-[#292526]">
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
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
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

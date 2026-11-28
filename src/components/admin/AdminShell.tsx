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

  useEffect(() => {
    if (!isLoginPage) {
      const session = getAdminSession();
      if (!session || !session.isAuthenticated) {
        const supabase = getSupabaseBrowserClient();
        if (supabase) {
          supabase.auth.getUser().then(({ data, error }) => {
            if (!data?.user || error) {
              router.push("/admin/login");
            }
          }).catch(() => {
            router.push("/admin/login");
          });
        } else {
          router.push("/admin/login");
        }
      }
    }
  }, [pathname, isLoginPage, router]);

  // If on login page, render clean auth page
  if (isLoginPage) {
    return <>{children}</>;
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

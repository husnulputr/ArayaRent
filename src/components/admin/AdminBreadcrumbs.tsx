"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";

const routeLabels: Record<string, string> = {
  admin: "Admin",
  dashboard: "Dashboard",
  products: "Katalog Produk",
  new: "Tambah Baru",
  edit: "Ubah",
  photos: "Kelola Foto Katalog",
  categories: "Kategori",
  inventory: "Inventaris",
  bookings: "Booking Penyewaan",
  payments: "Pembayaran",
  returns: "Pengembalian",
  reports: "Laporan & Analitik",
  settings: "Pengaturan",
};

export default function AdminBreadcrumbs() {
  const pathname = usePathname();
  // Filter out empty and 'admin' segments since Home icon already points to /admin/dashboard
  const rawSegments = pathname.split("/").filter(Boolean);
  const segments = rawSegments.filter((seg) => seg !== "admin");

  // If on /admin or /admin/dashboard
  const isDashboardOnly = segments.length === 0 || (segments.length === 1 && segments[0] === "dashboard");

  let currentPath = "/admin";

  return (
    <nav
      className="flex items-center text-xs text-[#766F70] space-x-1.5 py-1 px-3 rounded-xl bg-[#F7F5F0]/80 border border-[#DED8D2]/50 shadow-2xs"
      aria-label="Breadcrumb"
    >
      <Link
        href="/admin/dashboard"
        className="flex items-center gap-1.5 text-[#5A294F] hover:text-[#3E1D36] font-medium transition"
        title="Dashboard Utama"
      >
        <Home className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Dashboard</span>
      </Link>

      {!isDashboardOnly &&
        segments
          .filter((seg) => seg !== "dashboard")
          .map((seg, idx, arr) => {
            currentPath += `/${seg}`;
            const isLast = idx === arr.length - 1;
            const label = routeLabels[seg] || seg;

            return (
              <React.Fragment key={currentPath}>
                <ChevronRight className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                {isLast ? (
                  <span className="font-semibold text-[#292526] truncate max-w-40 sm:max-w-none">
                    {label}
                  </span>
                ) : (
                  <Link
                    href={currentPath}
                    className="hover:text-[#5A294F] transition truncate max-w-30 sm:max-w-none"
                  >
                    {label}
                  </Link>
                )}
              </React.Fragment>
            );
          })}
    </nav>
  );
}

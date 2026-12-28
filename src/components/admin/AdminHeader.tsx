"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  Database,
  ShieldCheck,
  LogOut,
  ExternalLink,
  Bell,
  LayoutDashboard,
  CalendarCheck,
  ChevronDown,
  KeyRound,
} from "lucide-react";
import AdminBreadcrumbs from "./AdminBreadcrumbs";
import LogoutConfirmModal from "./LogoutConfirmModal";
import { getDataSourceStatus, getBookings } from "@/lib/data-layer/store";
import { useRealtimeSync } from "@/lib/data-layer/useRealtimeSync";
import { getAdminSession } from "@/lib/permissions/auth";

interface AdminHeaderProps {
  onOpenMobileSidebar: () => void;
}

export default function AdminHeader({ onOpenMobileSidebar }: AdminHeaderProps) {
  const pathname = usePathname();
  const [dbStatus, setDbStatus] = useState<any>(null);
  const [session, setSession] = useState<any>(null);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const loadPending = async () => {
    try {
      const bList = await getBookings({ bookingStatus: "pending" });
      setPendingCount(bList.length);
    } catch {}
  };

  useEffect(() => {
    setDbStatus(getDataSourceStatus());
    setSession(getAdminSession());
    loadPending();
  }, [pathname]);

  useEffect(() => {
    if (!isProfileMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isProfileMenuOpen]);

  useRealtimeSync(() => {
    loadPending();
  });

  return (
    <header className="h-16 sm:h-18 bg-white/95 backdrop-blur-md border-b border-[#E8E2DA] px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sticky top-0 z-20 transition-all">
      <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="md:hidden p-2 rounded-xl border border-[#DED8D2] text-[#292526] hover:bg-[#F7F5F0] transition cursor-pointer shrink-0"
          aria-label="Buka menu navigasi"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Breadcrumb Navigation */}
        <div className="min-w-0 truncate">
          <AdminBreadcrumbs />
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Database Status Indicator */}
        {dbStatus && (
          <div
            className={`hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border shadow-2xs transition-all ${
              dbStatus.isLiveSupabase
                ? "bg-emerald-50/80 text-emerald-900 border-emerald-200"
                : "bg-amber-50/80 text-amber-900 border-amber-200"
            }`}
            title={dbStatus.message}
          >
            <span className="relative flex h-2 w-2">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  dbStatus.isLiveSupabase ? "bg-emerald-400" : "bg-amber-400"
                }`}
              />
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${
                  dbStatus.isLiveSupabase ? "bg-emerald-500" : "bg-amber-500"
                }`}
              />
            </span>
            <Database className="w-3.5 h-3.5 shrink-0 opacity-70" />
            <span className="truncate max-w-50 font-medium">{dbStatus.statusBadge}</span>
          </div>
        )}

        {/* Quick Pending Orders Notification Bell */}
        <Link
          href="/admin/bookings?bookingStatus=pending"
          className="relative p-2 rounded-xl border border-[#DED8D2] hover:border-[#5A294F] bg-[#FFFCF7] hover:bg-[#F7F5F0] text-[#292526] transition shadow-2xs flex items-center justify-center cursor-pointer"
          title={
            pendingCount > 0
              ? `${pendingCount} pesanan sewa menunggu konfirmasi`
              : "Semua pesanan terkonfirmasi"
          }
        >
          <Bell className="w-4 h-4 text-[#5A294F]" />
          {pendingCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center animate-pulse shadow-xs">
              {pendingCount}
            </span>
          )}
        </Link>

        {/* Quick External Link to Public Store */}
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#5A294F] hover:text-[#3E1D36] font-semibold px-3 py-1.5 rounded-xl border border-[#DED8D2] hover:border-gold bg-[#FFFCF7] hover:bg-[#F7F5F0] transition shadow-2xs group"
          title="Buka Website Publik ArayaRent"
        >
          <span>Katalog Publik</span>
          <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform text-gold" />
        </a>

        {/* Profile Dropdown & Quick Logout */}
        <div className="flex items-center gap-2">
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
              aria-expanded={isProfileMenuOpen}
              aria-haspopup="menu"
              className="flex items-center gap-2 p-1 sm:p-1.5 sm:pr-2.5 rounded-full hover:bg-[#F7F5F0] transition border border-transparent hover:border-[#DED8D2] cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-linear-to-tr from-[#3E1D36] to-[#5A294F] text-[#FFFCF7] ring-2 ring-gold/40 flex items-center justify-center font-serif font-bold text-sm shadow-2xs">
                {session?.user?.name ? session.user.name.charAt(0).toUpperCase() : "A"}
              </div>
              <div className="hidden sm:block text-left">
                <div className="text-xs font-bold text-[#292526] leading-none truncate max-w-30">
                  {session?.user?.name || "Administrator"}
                </div>
                <div className="text-[10px] text-gold font-semibold tracking-wider uppercase leading-tight mt-0.5">
                  {session?.user?.role || "Admin"}
                </div>
              </div>
              <ChevronDown
                className={`hidden sm:block w-3.5 h-3.5 text-[#766F70] transition-transform ${
                  isProfileMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isProfileMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-[#DED8D2] py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
              >
                <div className="px-4 py-2.5 border-b border-[#DED8D2]/60 bg-[#F7F5F0]/40">
                  <p className="text-xs font-bold text-[#292526]">
                    {session?.user?.name || "Administrator"}
                  </p>
                  <p className="text-[11px] text-[#766F70] truncate mt-0.5">
                    {session?.user?.email || "admin@arayarent.id"}
                  </p>
                </div>

                <div className="p-1.5 space-y-0.5">
                  <Link
                    href="/admin/dashboard"
                    onClick={() => setIsProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#292526] hover:bg-[#F7F5F0] rounded-xl transition"
                  >
                    <LayoutDashboard className="w-4 h-4 text-[#5A294F]" />
                    <span>Dashboard Utama</span>
                  </Link>
                  <Link
                    href="/admin/bookings"
                    onClick={() => setIsProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#292526] hover:bg-[#F7F5F0] rounded-xl transition"
                  >
                    <CalendarCheck className="w-4 h-4 text-[#5A294F]" />
                    <span>Kelola Booking</span>
                  </Link>
                  <Link
                    href="/admin/settings"
                    onClick={() => setIsProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#292526] hover:bg-[#F7F5F0] rounded-xl transition"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#5A294F]" />
                    <span>Pengaturan Sistem</span>
                  </Link>
                  <Link
                    href="/admin/settings?tab=account"
                    onClick={() => setIsProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#292526] hover:bg-[#F7F5F0] rounded-xl transition"
                  >
                    <KeyRound className="w-4 h-4 text-gold" />
                    <span>Ganti Kata Sandi</span>
                  </Link>
                  <a
                    href="/"
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setIsProfileMenuOpen(false)}
                    className="sm:hidden flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#292526] hover:bg-[#F7F5F0] rounded-xl transition"
                  >
                    <ExternalLink className="w-4 h-4 text-gold" />
                    <span>Katalog Publik</span>
                  </a>
                </div>

                <div className="border-t border-[#DED8D2]/60 my-1" />

                <div className="p-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      setIsLogoutModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition text-left cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout dari Panel</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Direct Header Logout Button */}
          <button
            type="button"
            onClick={() => setIsLogoutModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50/80 hover:bg-rose-600 text-rose-700 hover:text-white text-xs font-semibold transition shadow-2xs cursor-pointer"
            title="Keluar dari Admin Panel"
            aria-label="Keluar dari Admin Panel"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Logout</span>
          </button>
        </div>
      </div>

      <LogoutConfirmModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        userEmail={session?.user?.email}
      />
    </header>
  );
}

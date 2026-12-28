"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Shirt,
  Tag,
  Boxes,
  CalendarCheck,
  CreditCard,
  RotateCcw,
  BarChart3,
  Settings,
  LogOut,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
  X,
  ExternalLink,
} from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import LogoutConfirmModal from "./LogoutConfirmModal";

interface AdminSidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

const mainNavItems = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Katalog Produk", icon: Shirt },
  { href: "/admin/products/photos", label: "Kelola Foto Katalog", icon: ImageIcon },
  { href: "/admin/categories", label: "Kategori", icon: Tag },
  { href: "/admin/inventory", label: "Inventaris", icon: Boxes },
  { href: "/admin/bookings", label: "Booking Penyewaan", icon: CalendarCheck },
  { href: "/admin/payments", label: "Pembayaran", icon: CreditCard },
  { href: "/admin/returns", label: "Pengembalian", icon: RotateCcw },
  { href: "/admin/reports", label: "Laporan", icon: BarChart3 },
];

const systemNavItems = [{ href: "/admin/settings", label: "Pengaturan", icon: Settings }];

export default function AdminSidebar({
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const handleLogoutClick = () => {
    onCloseMobile();
    setIsLogoutModalOpen(true);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#3E1D36] text-[#FFFCF7] select-none overflow-hidden relative">
      {/* Subtle royal Bugis pattern overlay across admin sidebar */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.045] mix-blend-screen z-0"
        style={{
          backgroundImage: "url('/images/araya-pattern-sm.webp')",
          backgroundRepeat: "repeat",
          backgroundSize: "220px auto",
        }}
      />

      {/* Brand Header */}
      <div className="h-16 sm:h-18 px-4 border-b border-white/10 flex items-center justify-between shrink-0 overflow-hidden relative z-10">
        {!isCollapsed ? (
          <div className="flex items-center min-w-0 pr-1">
            <BrandLogo variant="admin" theme="dark" href="/admin/dashboard" showSubtitle={false} />
          </div>
        ) : (
          <div className="mx-auto flex items-center justify-center">
            <BrandLogo variant="icon" theme="dark" href="/admin/dashboard" size={28} />
          </div>
        )}

        {/* Mobile close button */}
        <button
          type="button"
          onClick={onCloseMobile}
          className="md:hidden p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 ml-auto shrink-0"
          aria-label="Tutup navigasi"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto py-5 px-3 space-y-6 relative z-10">
        {/* Main Menu */}
        <div>
          {!isCollapsed && (
            <div className="px-3 mb-2 text-[11px] font-semibold tracking-wider uppercase text-white/40">
              Main Menu
            </div>
          )}
          <nav className="space-y-1">
            {mainNavItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/admin/dashboard"
                  ? pathname === "/admin/dashboard"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onCloseMobile}
                  title={isCollapsed ? item.label : undefined}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition group relative ${
                    isActive
                      ? "bg-[#5A294F] text-[#FFFCF7] shadow-xs border border-gold/40 font-semibold"
                      : "text-white/80 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 shrink-0 transition ${
                      isActive ? "text-gold" : "text-white/60 group-hover:text-white"
                    }`}
                  />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                  {isActive && !isCollapsed && (
                    <span className="w-1.5 h-1.5 rounded-full bg-gold ml-auto" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* System Menu */}
        <div>
          {!isCollapsed && (
            <div className="px-3 mb-2 text-[11px] font-semibold tracking-wider uppercase text-white/40">
              System
            </div>
          )}
          <nav className="space-y-1">
            {systemNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onCloseMobile}
                  title={isCollapsed ? item.label : undefined}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition group ${
                    isActive
                      ? "bg-[#5A294F] text-[#FFFCF7] shadow-xs border border-gold/40 font-semibold"
                      : "text-white/80 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 shrink-0 transition ${
                      isActive ? "text-gold" : "text-white/60 group-hover:text-white"
                    }`}
                  />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}

            {/* Logout button */}
            <button
              type="button"
              onClick={handleLogoutClick}
              title={isCollapsed ? "Logout" : undefined}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-300 hover:text-red-200 hover:bg-red-500/10 transition group text-left cursor-pointer"
            >
              <LogOut className="w-5 h-5 shrink-0 text-red-400 group-hover:text-red-300" />
              {!isCollapsed && <span>Logout</span>}
            </button>
          </nav>
        </div>
      </div>

      {/* Public Site Link & Collapse Toggle Footer */}
      <div className="p-3 border-t border-white/10 space-y-2 relative z-10">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-white/70 hover:text-white hover:bg-white/5 transition"
        >
          <ExternalLink className="w-4 h-4 shrink-0 text-gold" />
          {!isCollapsed && <span>Lihat Website Publik</span>}
        </Link>

        {/* Desktop collapse toggle */}
        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden md:flex w-full items-center justify-center p-2 rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition cursor-pointer"
          title={isCollapsed ? "Perluas Sidebar" : "Perkecil Sidebar"}
        >
          {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:block shrink-0 transition-all duration-300 ease-in-out border-r border-[#34182D] ${
          isCollapsed ? "w-20" : "w-64"
        }`}
      >
        <div
          className="fixed top-0 bottom-0 z-30 h-screen transition-all duration-300 ease-in-out overflow-hidden shadow-lg border-r border-[#34182D]"
          style={{ width: isCollapsed ? "5rem" : "16rem" }}
        >
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile Slide-Out Drawer with Backdrop */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative w-72 max-w-[85vw] h-full shadow-2xl z-10 animate-in slide-in-from-left duration-250">
            {sidebarContent}
          </div>
        </div>
      )}

      <LogoutConfirmModal isOpen={isLogoutModalOpen} onClose={() => setIsLogoutModalOpen(false)} />
    </>
  );
}

"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Boxes,
  CalendarCheck,
  CreditCard,
  TrendingUp,
  Plus,
  FileSpreadsheet,
  AlertTriangle,
  ArrowRight,
  Clock,
  CheckCircle2,
  Calendar,
  RefreshCw,
  Sparkles,
  ShoppingBag,
  Search,
  MessageCircle,
  ExternalLink,
  Layers,
  Receipt,
  RotateCcw,
  Eye,
  Building,
  Image as ImageIcon,
  MapPin,
} from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";
import EmptyState from "@/components/admin/EmptyState";
import ImportWizard from "@/components/admin/ImportWizard";
import QuickWalkInModal from "@/components/admin/QuickWalkInModal";
import QuickAvailabilityCheckerModal from "@/components/admin/QuickAvailabilityCheckerModal";
import { getDashboardStats, getDataSourceStatus } from "@/lib/data-layer/store";
import { useRealtimeSync } from "@/lib/data-layer/useRealtimeSync";
import { formatRupiah, formatDateIndo, ARAYA_GOOGLE_MAPS_URL } from "@/lib/utils/formatters";
import { buildWhatsAppUrl } from "@/lib/whatsapp/notifications";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [currentMonthName, setCurrentMonthName] = useState<string>("");
  const [lastSyncTime, setLastSyncTime] = useState<string>("");

  // Modals state
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isWalkInOpen, setIsWalkInOpen] = useState(false);
  const [isCheckerOpen, setIsCheckerOpen] = useState(false);

  // Filters & active tab
  const [recentSearch, setRecentSearch] = useState("");
  const [recentStatusFilter, setRecentStatusFilter] = useState<string>("all");
  const [agendaTab, setAgendaTab] = useState<"pickups" | "returns" | "verifications">("pickups");

  const agendaRef = useRef<HTMLDivElement | null>(null);
  const dbStatus = getDataSourceStatus();

  const loadStats = async (isManual = false) => {
    if (isManual) setIsRefreshing(true);
    else if (!stats) setIsLoading(true);

    try {
      const data = await getDashboardStats();
      setStats(data);
      const now = new Date();
      setLastSyncTime(
        now.toLocaleTimeString("id-ID", {
          timeZone: "Asia/Makassar",
          hour: "2-digit",
          minute: "2-digit",
        }) + " WITA"
      );
    } catch (err) {
      console.error("[AdminDashboardPage] Failed to load stats:", err);
      setStats((prev: any) =>
        prev || {
          totalProducts: 0,
          publishedProducts: 0,
          draftProducts: 0,
          totalUnits: 0,
          availableUnits: 0,
          reservedUnits: 0,
          rentedUnits: 0,
          maintenanceUnits: 0,
          activeBookings: 0,
          pendingPayments: 0,
          completedRentals: 0,
          verifiedRevenue: 0,
          pureRentalRevenue: 0,
          securityDepositHeld: 0,
          unpaidBalanceTotal: 0,
          totalCashIn: 0,
          topProducts: [],
          recentBookings: [],
          pickupsToday: [],
          returnsToday: [],
          returnsOverdue: [],
          pendingVerifications: [],
          monthlyTrend: [],
        }
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadStats();
    setCurrentMonthName(
      new Date().toLocaleDateString("id-ID", {
        timeZone: "Asia/Makassar",
        month: "long",
        year: "numeric",
      })
    );
  }, []);

  useRealtimeSync(() => {
    loadStats();
  });

  const jumpToAgenda = (tab: "pickups" | "returns" | "verifications") => {
    setAgendaTab(tab);
    agendaRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (isLoading || !stats) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-9 h-9 border-3 border-[#5A294F]/20 border-t-[#5A294F] rounded-full animate-spin" />
          <p className="text-xs text-[#766F70] font-medium">Memuat dashboard...</p>
        </div>
      </div>
    );
  }

  const maxTrendRev = Math.max(...(stats.monthlyTrend?.map((t: any) => t.rev) || [5000000]));
  const totalReturnsAlert = (stats.returnsToday?.length || 0) + (stats.returnsOverdue?.length || 0);

  return (
    <div className="space-y-5 max-w-7xl mx-auto pb-12">
      {/* 1. CLEAN HEADER & PRIMARY ACTIONS */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#E8E2DA] p-4 sm:p-6 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 whitespace-nowrap"
              title={dbStatus.statusBadge}
            >
              <span className="relative flex h-1.5 w-1.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-600" />
              </span>
              <span>Live {lastSyncTime ? `• ${lastSyncTime}` : "Realtime"}</span>
            </span>

            <Link
              href="/admin/products"
              className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#F7F5F0] text-[#5A294F] border border-[#DED8D2] hover:border-[#5A294F] transition whitespace-nowrap"
            >
              {stats.publishedProducts} Busana Aktif
            </Link>

            <a
              href={ARAYA_GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#766F70] hover:text-[#5A294F] transition whitespace-nowrap"
              title="Buka lokasi Butik Araya Official di Google Maps"
            >
              <MapPin className="w-3 h-3 text-gold shrink-0" />
              <span>Maps Butik</span>
            </a>
          </div>

          <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#292526] tracking-tight">
            Dashboard Kasir Araya Official
          </h1>
        </div>

        {/* Clean Action Toolbar */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsWalkInOpen(true)}
            className="col-span-2 sm:col-span-1 px-4 py-2.5 rounded-xl bg-linear-to-r from-[#5A294F] to-[#3E1D36] hover:brightness-110 text-white text-xs font-bold transition shadow-xs flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <ShoppingBag className="w-4 h-4 text-gold shrink-0" />
            <span>+ Catat Sewa</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCheckerOpen(true)}
            className="px-3.5 py-2.5 rounded-xl border border-gold/70 bg-[#FFFCF7] hover:bg-gold/10 text-xs font-semibold text-[#5A294F] transition flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Calendar className="w-3.5 h-3.5 text-gold shrink-0" />
            <span>Cek Jadwal</span>
          </button>

          <Link
            href="/admin/products/new"
            className="px-3.5 py-2.5 rounded-xl border border-[#DED8D2] bg-white hover:bg-[#F7F5F0] text-xs font-semibold text-[#292526] transition flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 text-[#5A294F] shrink-0" />
            <span>Tambah Busana</span>
          </Link>

          <button
            type="button"
            onClick={() => setIsImportOpen(true)}
            className="px-3.5 py-2.5 rounded-xl border border-[#DED8D2] bg-white hover:bg-[#F7F5F0] text-xs font-semibold text-[#292526] transition flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#5A294F] shrink-0" />
            <span>Import CSV</span>
          </button>

          <button
            type="button"
            onClick={() => loadStats(true)}
            disabled={isRefreshing}
            className="col-span-2 sm:col-span-1 px-3 py-2.5 rounded-xl border border-[#DED8D2] bg-white hover:bg-[#F7F5F0] text-[#5A294F] transition cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5 text-xs font-semibold"
            title="Segarkan data dashboard"
          >
            <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${isRefreshing ? "animate-spin" : ""}`} />
            <span className="sm:hidden">Segarkan Data</span>
          </button>
        </div>
      </div>

      {/* 2. INTERACTIVE 4-STEP CASHIER WORKFLOW */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => setIsCheckerOpen(true)}
          className="text-left p-3 sm:p-3.5 rounded-2xl bg-white border border-[#E8E2DA] hover:border-[#5A294F]/40 hover:shadow-2xs transition flex items-center gap-3 cursor-pointer group"
        >
          <span className="w-8 h-8 rounded-xl bg-[#F7F5F0] text-[#5A294F] font-serif font-bold text-xs flex items-center justify-center shrink-0 group-hover:bg-[#5A294F] group-hover:text-white transition">
            1
          </span>
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#292526] truncate">Cek Ketersediaan</div>
            <div className="text-[11px] text-[#766F70] truncate">Pastikan tanggal kosong</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setIsWalkInOpen(true)}
          className="text-left p-3 sm:p-3.5 rounded-2xl bg-white border border-[#E8E2DA] hover:border-[#5A294F]/40 hover:shadow-2xs transition flex items-center gap-3 cursor-pointer group"
        >
          <span className="w-8 h-8 rounded-xl bg-[#F7F5F0] text-[#5A294F] font-serif font-bold text-xs flex items-center justify-center shrink-0 group-hover:bg-[#5A294F] group-hover:text-white transition">
            2
          </span>
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#292526] truncate">Catat Sewa Kasir</div>
            <div className="text-[11px] text-[#766F70] truncate">Durasi standar 3 hari</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            jumpToAgenda(stats.pendingVerifications?.length > 0 ? "verifications" : "pickups")
          }
          className="text-left p-3 sm:p-3.5 rounded-2xl bg-white border border-[#E8E2DA] hover:border-[#5A294F]/40 hover:shadow-2xs transition flex items-center gap-3 cursor-pointer group"
        >
          <span className="w-8 h-8 rounded-xl bg-[#F7F5F0] text-[#5A294F] font-serif font-bold text-xs flex items-center justify-center shrink-0 group-hover:bg-[#5A294F] group-hover:text-white transition">
            3
          </span>
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#292526] truncate">Serah Terima & Lunas</div>
            <div className="text-[11px] text-[#766F70] truncate">Cek agenda & bukti bayar</div>
          </div>
        </button>

        <Link
          href="/admin/returns"
          className="text-left p-3 sm:p-3.5 rounded-2xl bg-white border border-[#E8E2DA] hover:border-[#5A294F]/40 hover:shadow-2xs transition flex items-center gap-3 group"
        >
          <span className="w-8 h-8 rounded-xl bg-[#F7F5F0] text-[#5A294F] font-serif font-bold text-xs flex items-center justify-center shrink-0 group-hover:bg-[#5A294F] group-hover:text-white transition">
            4
          </span>
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#292526] truncate">Inspeksi & Jaminan</div>
            <div className="text-[11px] text-[#766F70] truncate">Kembalikan deposit</div>
          </div>
        </Link>
      </div>

      {/* 3. CLEAN KPI SUMMARY (6 Compact Cards) */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-[#DED8D2] shadow-2xs space-y-1.5 min-w-0">
          <div className="flex items-center justify-between text-[#766F70]">
            <span className="text-[11px] font-medium truncate">Sewa Murni</span>
            <TrendingUp className="w-4 h-4 text-gold shrink-0" />
          </div>
          <div className="font-serif text-base sm:text-lg font-bold text-[#5A294F] truncate">
            {formatRupiah(stats.pureRentalRevenue || stats.verifiedRevenue)}
          </div>
          <div className="text-[11px] text-[#766F70] truncate">
            Jaminan: {formatRupiah(stats.securityDepositHeld || 0)}
          </div>
        </div>

        <Link
          href="/admin/bookings"
          className="bg-white p-4 rounded-2xl border border-[#DED8D2] hover:border-[#5A294F]/40 shadow-2xs space-y-1.5 min-w-0 transition"
        >
          <div className="flex items-center justify-between text-[#766F70]">
            <span className="text-[11px] font-medium truncate">Booking Aktif</span>
            <CalendarCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          </div>
          <div className="font-serif text-base sm:text-lg font-bold text-[#292526] truncate">
            {stats.activeBookings} <span className="text-xs font-sans font-normal text-[#766F70]">aktif</span>
          </div>
          <div className="text-[11px] text-emerald-700 font-medium truncate">
            {stats.completedRentals} selesai
          </div>
        </Link>

        <Link
          href="/admin/inventory"
          className="bg-white p-4 rounded-2xl border border-[#DED8D2] hover:border-[#5A294F]/40 shadow-2xs space-y-1.5 min-w-0 transition"
        >
          <div className="flex items-center justify-between text-[#766F70]">
            <span className="text-[11px] font-medium truncate">Unit Siap</span>
            <Boxes className="w-4 h-4 text-blue-600 shrink-0" />
          </div>
          <div className="font-serif text-base sm:text-lg font-bold text-[#292526] truncate">
            {stats.availableUnits} / {stats.totalUnits}
          </div>
          <div className="text-[11px] text-[#766F70] truncate">
            {stats.rentedUnits} disewa • {stats.maintenanceUnits} rawat
          </div>
        </Link>

        <div className="bg-white p-4 rounded-2xl border border-[#DED8D2] shadow-2xs space-y-1.5 min-w-0">
          <div className="flex items-center justify-between text-[#766F70]">
            <span className="text-[11px] font-medium truncate">Sisa Tagihan DP</span>
            <CreditCard className="w-4 h-4 text-amber-600 shrink-0" />
          </div>
          <div className="font-serif text-base sm:text-lg font-bold text-amber-900 truncate">
            {formatRupiah(stats.unpaidBalanceTotal || 0)}
          </div>
          <div className="text-[11px] text-amber-700 truncate">Pelunasan saat ambil</div>
        </div>

        <button
          type="button"
          onClick={() => jumpToAgenda("pickups")}
          className="text-left bg-white p-4 rounded-2xl border border-[#DED8D2] hover:border-[#5A294F]/40 shadow-2xs space-y-1.5 min-w-0 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-[#766F70]">
            <span className="text-[11px] font-medium truncate">Agenda Hari Ini</span>
            <Calendar className="w-4 h-4 text-purple-600 shrink-0" />
          </div>
          <div className="font-serif text-base sm:text-lg font-bold text-[#292526] truncate">
            {stats.pickupsToday?.length || 0} Ambil • {stats.returnsToday?.length || 0} Balik
          </div>
          <div className="text-[11px] truncate">
            {stats.returnsOverdue?.length > 0 ? (
              <span className="text-rose-600 font-bold">{stats.returnsOverdue.length} lewat batas</span>
            ) : (
              <span className="text-emerald-600 font-medium">Semua tepat waktu</span>
            )}
          </div>
        </button>

        <button
          type="button"
          onClick={() => jumpToAgenda("verifications")}
          className="text-left bg-white p-4 rounded-2xl border border-[#DED8D2] hover:border-[#5A294F]/40 shadow-2xs space-y-1.5 min-w-0 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-[#766F70]">
            <span className="text-[11px] font-medium truncate">Verifikasi Bayar</span>
            <Receipt className="w-4 h-4 text-orange-600 shrink-0" />
          </div>
          <div className="font-serif text-base sm:text-lg font-bold text-orange-950 truncate">
            {stats.pendingVerifications?.length || stats.pendingPayments || 0}{" "}
            <span className="text-xs font-sans font-normal text-[#766F70]">antrean</span>
          </div>
          <div className="text-[11px] text-orange-700 truncate">Klik untuk cek bukti</div>
        </button>
      </div>

      {/* 4. TODAY'S AGENDA (CLEAN TABBED WORKSPACE) */}
      <div
        ref={agendaRef}
        className="bg-white rounded-2xl sm:rounded-3xl border border-[#DED8D2] shadow-2xs overflow-hidden"
      >
        <div className="p-4 sm:p-5 border-b border-[#DED8D2]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FFFCF7]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-gold shrink-0" />
            <h2 className="font-serif text-base sm:text-lg font-bold text-[#292526]">
              Agenda Hari Ini
            </h2>
          </div>

          <div className="grid grid-cols-3 sm:inline-flex items-center p-1 rounded-xl bg-[#F7F5F0] border border-[#DED8D2] w-full sm:w-auto shrink-0">
            <button
              type="button"
              onClick={() => setAgendaTab("pickups")}
              className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                agendaTab === "pickups"
                  ? "bg-[#5A294F] text-white shadow-2xs"
                  : "text-[#766F70] hover:text-[#292526]"
              }`}
            >
              <span>Pengambilan</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  agendaTab === "pickups"
                    ? "bg-white/20 text-white"
                    : "bg-[#DED8D2]/60 text-[#292526]"
                }`}
              >
                {stats.pickupsToday?.length || 0}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setAgendaTab("returns")}
              className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                agendaTab === "returns"
                  ? "bg-[#5A294F] text-white shadow-2xs"
                  : "text-[#766F70] hover:text-[#292526]"
              }`}
            >
              <span>Pengembalian</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  agendaTab === "returns"
                    ? "bg-white/20 text-white"
                    : totalReturnsAlert > 0
                    ? "bg-rose-100 text-rose-700"
                    : "bg-[#DED8D2]/60 text-[#292526]"
                }`}
              >
                {totalReturnsAlert}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setAgendaTab("verifications")}
              className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                agendaTab === "verifications"
                  ? "bg-[#5A294F] text-white shadow-2xs"
                  : "text-[#766F70] hover:text-[#292526]"
              }`}
            >
              <span>Verifikasi</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  agendaTab === "verifications"
                    ? "bg-white/20 text-white"
                    : "bg-[#DED8D2]/60 text-[#292526]"
                }`}
              >
                {stats.pendingVerifications?.length || 0}
              </span>
            </button>
          </div>
        </div>

        {/* Tab 1: Pickups */}
        {agendaTab === "pickups" && (
          <div className="p-4 sm:p-5">
            {!stats.pickupsToday || stats.pickupsToday.length === 0 ? (
              <div className="py-6 flex flex-col items-center justify-center text-center gap-1.5">
                <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                <p className="text-xs font-medium text-[#766F70]">
                  Tidak ada jadwal pengambilan hari ini.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {stats.pickupsToday.map((b: any) => {
                  const waMsg = `Halo Kak ${b.customerName}, busana sewa Anda di Araya Official Makassar (#${b.bookingNumber}) siap diambil hari ini. Google Maps: https://maps.app.goo.gl/JAeDS73bvKqyHDeP8`;
                  const waUrl = buildWhatsAppUrl(b.customerPhone, waMsg);

                  return (
                    <div
                      key={b.id}
                      className="p-3.5 rounded-2xl border border-[#DED8D2] bg-white hover:border-[#5A294F]/50 transition space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold text-[#5A294F] bg-[#5A294F]/10 px-2 py-0.5 rounded-md">
                            {b.bookingNumber}
                          </span>
                          <h4 className="font-serif text-sm font-bold text-[#292526] mt-1 truncate">
                            {b.customerName}
                          </h4>
                          <p className="text-[11px] text-[#766F70]">{b.customerPhone}</p>
                        </div>
                        <StatusBadge status={b.bookingStatus} />
                      </div>

                      <div className="p-2.5 rounded-xl bg-[#F7F5F0] text-xs space-y-0.5">
                        <p className="font-medium text-[#292526] truncate">
                          {b.items?.[0]?.productName || "Paket Busana"} ({b.items?.[0]?.size || "M"})
                        </p>
                        {b.remainingBalance > 0 && (
                          <p className="text-[11px] text-amber-700 font-bold">
                            Sisa lunas: {formatRupiah(b.remainingBalance)}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 py-1.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>
                        <Link
                          href={`/admin/bookings/${b.id}`}
                          className="px-3 py-1.5 rounded-xl border border-[#DED8D2] hover:bg-[#F7F5F0] text-[#5A294F] text-xs font-semibold transition flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Detail</span>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Returns */}
        {agendaTab === "returns" && (
          <div className="p-4 sm:p-5 space-y-3">
            {stats.returnsOverdue?.length > 0 && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 space-y-2.5">
                <div className="flex items-center gap-1.5 text-rose-800 font-bold text-xs">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Lewat Batas ({stats.returnsOverdue.length})</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {stats.returnsOverdue.map((b: any) => {
                    const waMsg = `Halo Kak ${b.customerName}, sewa #${b.bookingNumber} telah melewati batas pengembalian (${formatDateIndo(b.endDate)}). Mohon konfirmasi pengembalian ya Kak.`;
                    const waUrl = buildWhatsAppUrl(b.customerPhone, waMsg);

                    return (
                      <div key={b.id} className="p-3 bg-white rounded-xl border border-rose-200 text-xs space-y-2">
                        <div className="flex justify-between font-bold text-[#292526] gap-2">
                          <span className="truncate">{b.customerName}</span>
                          <span className="text-rose-600 shrink-0">{formatDateIndo(b.endDate)}</span>
                        </div>
                        <div className="flex gap-2">
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="flex-1 py-1.5 px-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold flex items-center justify-center gap-1"
                          >
                            <MessageCircle className="w-3 h-3" />
                            <span>WA</span>
                          </a>
                          <Link
                            href={`/admin/returns?bookingNumber=${b.bookingNumber}`}
                            className="py-1.5 px-3 rounded-lg bg-[#5A294F] hover:bg-[#3E1D36] text-white text-[11px] font-semibold"
                          >
                            Inspeksi
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {!stats.returnsToday || stats.returnsToday.length === 0 ? (
              <div className="py-6 flex flex-col items-center justify-center text-center gap-1.5">
                <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                <p className="text-xs font-medium text-[#766F70]">
                  Tidak ada pengembalian jatuh tempo hari ini.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {stats.returnsToday.map((b: any) => (
                  <div
                    key={b.id}
                    className="p-3.5 rounded-2xl border border-[#DED8D2] bg-white hover:border-[#5A294F]/50 transition space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                          {b.bookingNumber}
                        </span>
                        <h4 className="font-serif text-sm font-bold text-[#292526] mt-1 truncate">
                          {b.customerName}
                        </h4>
                      </div>
                      <StatusBadge status={b.bookingStatus} />
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#F7F5F0] text-xs space-y-0.5">
                      <p className="font-medium text-[#292526] truncate">
                        {b.items?.[0]?.productName || "Paket Busana"}
                      </p>
                      <p className="text-[11px] text-emerald-700 font-semibold">
                        Deposit: {formatRupiah(b.depositAmount || 50000)}
                      </p>
                    </div>

                    <Link
                      href={`/admin/returns?bookingNumber=${b.bookingNumber}`}
                      className="w-full py-1.5 px-3 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Proses Kembali</span>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Verifications */}
        {agendaTab === "verifications" && (
          <div className="p-4 sm:p-5">
            {!stats.pendingVerifications || stats.pendingVerifications.length === 0 ? (
              <div className="py-6 flex flex-col items-center justify-center text-center gap-1.5">
                <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                <p className="text-xs font-medium text-[#766F70]">
                  Semua pembayaran sudah terverifikasi.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {stats.pendingVerifications.map((b: any) => (
                  <div
                    key={b.id}
                    className="p-3.5 rounded-2xl border border-amber-200 bg-amber-50/40 hover:border-[#5A294F]/50 transition space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md">
                          {b.bookingNumber}
                        </span>
                        <h4 className="font-serif text-sm font-bold text-[#292526] mt-1 truncate">
                          {b.customerName}
                        </h4>
                      </div>
                      <StatusBadge status={b.paymentStatus} />
                    </div>

                    <div className="p-2.5 rounded-xl bg-white border border-amber-200/80 text-xs flex items-center justify-between">
                      <span className="text-[#766F70]">
                        {b.paymentType === "dp" ? "DP 50%" : "Lunas"}
                      </span>
                      <span className="font-bold text-[#292526]">
                        {formatRupiah(b.totalAmount)}
                      </span>
                    </div>

                    <Link
                      href={`/admin/bookings/${b.id}`}
                      className="w-full py-1.5 px-3 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                    >
                      <Receipt className="w-3.5 h-3.5 text-gold" />
                      <span>Verifikasi Bukti</span>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 5. RECENT BOOKINGS + INVENTORY & TOP PRODUCTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Recent Bookings Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-[#DED8D2] shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-base sm:text-lg font-bold text-[#292526] flex items-center gap-2">
              <Clock className="w-4 h-4 text-gold" />
              <span>Transaksi Terbaru</span>
            </h2>
            <Link
              href="/admin/bookings"
              className="text-xs font-semibold text-[#5A294F] hover:underline flex items-center gap-1"
            >
              <span>Semua ({stats.recentBookings?.length || 0})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {!stats.recentBookings || stats.recentBookings.length === 0 ? (
            <EmptyState
              title="Belum Ada Transaksi"
              description="Catat sewa pelanggan langsung dari tombol di atas."
              actionText="+ Catat Sewa"
              onAction={() => setIsWalkInOpen(true)}
            />
          ) : (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="relative flex-1 max-w-xs">
                  <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={recentSearch}
                    onChange={(e) => setRecentSearch(e.target.value)}
                    placeholder="Cari nama, HP, no. booking..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-[#DED8D2] bg-[#FFFCF7] focus:bg-white focus:border-[#5A294F] focus:outline-hidden text-xs"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  {[
                    { id: "all", label: "Semua" },
                    { id: "pending", label: "Pending" },
                    { id: "confirmed", label: "Konfirmasi" },
                    { id: "ongoing", label: "Berjalan" },
                    { id: "completed", label: "Selesai" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setRecentStatusFilter(tab.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                        recentStatusFilter === tab.id
                          ? "bg-[#5A294F] text-white"
                          : "bg-[#F7F5F0] text-[#766F70] hover:text-[#292526]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {(() => {
                const q = recentSearch.trim().toLowerCase();
                const filtered = stats.recentBookings.filter((b: any) => {
                  const matchesStatus =
                    recentStatusFilter === "all" || b.bookingStatus === recentStatusFilter;
                  const matchesQuery =
                    !q ||
                    b.bookingNumber?.toLowerCase().includes(q) ||
                    b.customerName?.toLowerCase().includes(q) ||
                    b.customerPhone?.toLowerCase().includes(q) ||
                    b.items?.[0]?.productName?.toLowerCase().includes(q);
                  return matchesStatus && matchesQuery;
                });

                if (filtered.length === 0) {
                  return (
                    <p className="text-xs text-[#766F70] text-center py-6 bg-[#F7F5F0]/50 rounded-2xl border border-dashed border-[#DED8D2]">
                      Tidak ada transaksi yang cocok.
                    </p>
                  );
                }

                return (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#F7F5F0] text-[#766F70] uppercase font-bold text-[10px]">
                        <tr>
                          <th className="p-2.5 rounded-l-xl">Booking</th>
                          <th className="p-2.5">Pelanggan</th>
                          <th className="p-2.5">Busana</th>
                          <th className="p-2.5">Periode</th>
                          <th className="p-2.5">Status</th>
                          <th className="p-2.5 rounded-r-xl text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DED8D2]/50">
                        {filtered.map((b: any) => (
                          <tr key={b.id} className="hover:bg-stone-50/80 transition">
                            <td className="p-2.5 font-bold text-[#5A294F] whitespace-nowrap">
                              <Link
                                href={`/admin/bookings/${b.id}`}
                                className="hover:underline inline-flex items-center gap-1"
                              >
                                <span>{b.bookingNumber}</span>
                                <ExternalLink className="w-3 h-3 opacity-50" />
                              </Link>
                            </td>
                            <td className="p-2.5">
                              <div className="font-semibold text-[#292526]">{b.customerName}</div>
                              <div className="text-[11px] text-[#766F70]">{b.customerPhone}</div>
                            </td>
                            <td className="p-2.5 font-medium text-[#292526] max-w-44 truncate">
                              {b.items?.[0]?.productName || "Paket Busana"}
                            </td>
                            <td className="p-2.5 text-[#766F70] whitespace-nowrap">
                              {formatDateIndo(b.startDate)}
                            </td>
                            <td className="p-2.5">
                              <StatusBadge status={b.bookingStatus} />
                            </td>
                            <td className="p-2.5 font-bold text-[#292526] text-right whitespace-nowrap">
                              {formatRupiah(b.totalAmount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              })()}
            </div>
          )}
        </div>

        {/* Right Column: Inventory Readiness + Top Products */}
        <div className="space-y-5">
          {/* Stock Readiness */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-[#DED8D2] shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-base font-bold text-[#292526]">Kesiapan Stok</h2>
              <Link href="/admin/inventory" className="text-xs font-semibold text-[#5A294F] hover:underline">
                Kelola &rarr;
              </Link>
            </div>

            {stats.totalUnits > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#766F70]">Unit Siap Sewa</span>
                  <span className="font-bold text-[#5A294F]">
                    {Math.round((stats.availableUnits / stats.totalUnits) * 100)}% ({stats.availableUnits}/{stats.totalUnits})
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-stone-100 overflow-hidden flex">
                  <div
                    className="bg-emerald-500 h-full"
                    style={{ width: `${(stats.availableUnits / stats.totalUnits) * 100}%` }}
                  />
                  <div
                    className="bg-blue-500 h-full"
                    style={{ width: `${((stats.reservedUnits || 0) / stats.totalUnits) * 100}%` }}
                  />
                  <div
                    className="bg-[#5A294F] h-full"
                    style={{ width: `${(stats.rentedUnits / stats.totalUnits) * 100}%` }}
                  />
                  <div
                    className="bg-amber-500 h-full"
                    style={{ width: `${(stats.maintenanceUnits / stats.totalUnits) * 100}%` }}
                  />
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#766F70]">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    Tersedia ({stats.availableUnits})
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#5A294F]" />
                    Disewa ({stats.rentedUnits})
                  </span>
                  {stats.maintenanceUnits > 0 && (
                    <span className="flex items-center gap-1 text-amber-700 font-medium">
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                      Perawatan ({stats.maintenanceUnits})
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Top Products */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-[#DED8D2] shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-base font-bold text-[#292526]">Koleksi Terlaris</h2>
              <Link href="/admin/products" className="text-xs text-[#5A294F] hover:underline font-semibold">
                Katalog &rarr;
              </Link>
            </div>

            {!stats.topProducts || stats.topProducts.length === 0 ? (
              <p className="text-xs text-[#766F70] py-4 text-center">Belum ada riwayat sewa.</p>
            ) : (
              <div className="space-y-2">
                {stats.topProducts.slice(0, 4).map((p: any, idx: number) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-[#F7F5F0]/70 border border-[#DED8D2]/50 gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-5 h-5 rounded-full bg-[#5A294F] text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#292526] truncate">{p.name}</p>
                        <p className="text-[10px] text-[#766F70]">{p.count}x disewa</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#5A294F] shrink-0">
                      {formatRupiah(p.revenue)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 6. 6-MONTH PERFORMANCE + QUICK MODULE SHORTCUTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-[#DED8D2] shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-base sm:text-lg font-bold text-[#292526]">
              Tren Pendapatan 6 Bulan
            </h2>
            <span className="text-[11px] font-semibold text-[#5A294F] px-2.5 py-0.5 rounded-full bg-[#5A294F]/10">
              {currentMonthName}
            </span>
          </div>

          <div className="h-44 flex items-end justify-between gap-2 sm:gap-5 pt-4 px-2 border-b border-[#DED8D2]">
            {stats.monthlyTrend?.map((item: any, i: number) => {
              const heightPercent =
                item.rev > 0 && maxTrendRev > 0
                  ? Math.max(12, Math.round((item.rev / maxTrendRev) * 100))
                  : 4;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1.5 group h-full justify-end">
                  <span className="text-[10px] font-bold text-[#5A294F] opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                    {formatRupiah(item.rev)}
                  </span>
                  <div
                    style={{ height: `${heightPercent}%` }}
                    className="w-full max-w-10 bg-linear-to-t from-[#5A294F] to-gold rounded-t-lg transition-all duration-300 group-hover:brightness-110"
                  />
                  <span className="text-[11px] font-bold text-[#292526] truncate">{item.month}</span>
                  <span className="text-[10px] text-[#766F70] -mt-1">{item.tx}x</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Fast Module Shortcuts */}
        <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-[#DED8D2] shadow-2xs space-y-3">
          <h2 className="font-serif text-base font-bold text-[#292526] flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#5A294F]" />
            <span>Akses Modul</span>
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { href: "/admin/products/photos", label: "Foto Massal", icon: ImageIcon, tone: "bg-[#5A294F]/10 text-[#5A294F]" },
              { href: "/admin/inventory", label: "Inventaris", icon: Boxes, tone: "bg-blue-50 text-blue-600" },
              { href: "/admin/payments", label: "Pembayaran", icon: CreditCard, tone: "bg-emerald-50 text-emerald-600" },
              { href: "/admin/returns", label: "Pengembalian", icon: RotateCcw, tone: "bg-purple-50 text-purple-600" },
              { href: "/admin/reports", label: "Laporan", icon: TrendingUp, tone: "bg-amber-50 text-amber-600" },
              { href: "/admin/settings", label: "Pengaturan", icon: Building, tone: "bg-stone-100 text-[#5A294F]" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="p-3 rounded-xl border border-[#E8E2DA] hover:border-[#5A294F]/40 hover:bg-[#FFFCF7] transition flex items-center gap-2.5 group"
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${item.tone}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-semibold text-[#292526] group-hover:text-[#5A294F] truncate">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Modals */}
      <ImportWizard
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onSuccess={() => {
          loadStats();
        }}
      />

      <QuickWalkInModal
        isOpen={isWalkInOpen}
        onClose={() => setIsWalkInOpen(false)}
        onSuccess={() => {
          loadStats();
        }}
      />

      <QuickAvailabilityCheckerModal
        isOpen={isCheckerOpen}
        onClose={() => setIsCheckerOpen(false)}
      />
    </div>
  );
}

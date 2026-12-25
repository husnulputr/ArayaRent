"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Shirt,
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
  Check,
  ExternalLink,
  Layers,
  Receipt,
  RotateCcw,
  DollarSign,
  AlertCircle,
  Eye,
  ShieldCheck,
  Building,
  Image as ImageIcon,
  MapPin,
  LogOut,
} from "lucide-react";
import StatCard from "@/components/admin/StatCard";
import StatusBadge from "@/components/admin/StatusBadge";
import EmptyState from "@/components/admin/EmptyState";
import ImportWizard from "@/components/admin/ImportWizard";
import QuickWalkInModal from "@/components/admin/QuickWalkInModal";
import QuickAvailabilityCheckerModal from "@/components/admin/QuickAvailabilityCheckerModal";
import LogoutConfirmModal from "@/components/admin/LogoutConfirmModal";
import { getDashboardStats, getDataSourceStatus } from "@/lib/data-layer/store";
import { useRealtimeSync } from "@/lib/data-layer/useRealtimeSync";
import { getAdminSession, AdminSession } from "@/lib/permissions/auth";
import { formatRupiah, formatDateIndo, formatDateTimeIndo, ARAYA_GOOGLE_MAPS_URL } from "@/lib/utils/formatters";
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
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  // Admin session & recent table filter
  const [adminSession, setAdminSession] = useState<AdminSession | null>(null);
  const [recentSearch, setRecentSearch] = useState("");
  const [recentStatusFilter, setRecentStatusFilter] = useState<string>("all");

  // Operational Agenda Tab
  const [agendaTab, setAgendaTab] = useState<"pickups" | "returns" | "verifications">("pickups");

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
          second: "2-digit",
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
    setAdminSession(getAdminSession());
    loadStats();
    setCurrentMonthName(
      new Date().toLocaleDateString("id-ID", {
        timeZone: "Asia/Makassar",
        month: "long",
        year: "numeric",
      })
    );
  }, []);

  // Universal Real-time reactive updates
  useRealtimeSync(() => {
    loadStats();
  });

  if (isLoading || !stats) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-[#5A294F]/20 border-t-[#5A294F] rounded-full animate-spin" />
          <p className="text-xs text-[#766F70] font-medium tracking-wide">
            Menyiapkan ringkasan operasional real-time ArayaRent Makassar...
          </p>
        </div>
      </div>
    );
  }

  // Calculate highest revenue in trend for SVG bar scaling
  const maxTrendRev = Math.max(...(stats.monthlyTrend?.map((t: any) => t.rev) || [5000000]));

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      {/* 1. TOP EXECUTIVE HEADER & REALTIME STATUS */}
      <div className="bg-white/80 backdrop-blur-md p-6 sm:p-7 rounded-3xl border border-[#E8E2DA] shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {/* Realtime Live Pulse Badge */}
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600"></span>
                </span>
                <span>Live Realtime Sync Aktif</span>
              </span>

              {/* Data Source Badge */}
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                  dbStatus.isLiveSupabase
                    ? "bg-purple-50 text-purple-800 border-purple-200"
                    : "bg-amber-50 text-amber-800 border-amber-200"
                }`}
              >
                {dbStatus.statusBadge}
              </span>

              {/* Makassar Local Time & Sync */}
              {lastSyncTime && (
                <span className="text-xs text-[#766F70] flex items-center gap-1 font-medium">
                  <Clock className="w-3.5 h-3.5 text-gold" />
                  <span>Sinkronisasi: {lastSyncTime}</span>
                </span>
              )}

              {/* Logged-in Admin Badge */}
              {adminSession?.user && (
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#F7F5F0] text-[#5A294F] border border-[#DED8D2]">
                  Operator: {adminSession.user.name}
                </span>
              )}

              {/* Live Published Catalog Count Badge */}
              <Link
                href="/admin/products"
                className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#5A294F]/10 text-[#5A294F] border border-[#5A294F]/20 hover:bg-[#5A294F] hover:text-white transition"
              >
                Katalog Aktif: {stats.publishedProducts} / {stats.totalProducts} Busana
              </Link>
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-[#292526] tracking-tight">
              Dashboard Kasir & Operasional Araya Official
            </h1>
            <p className="text-xs sm:text-sm text-[#766F70] mt-1 max-w-2xl leading-relaxed">
              Sistem Manajemen Penyewaan Busana Adat & Gaun Pesta Eksklusif • Alur Cepat Kasir Toko & Terintegrasi Real-time
            </p>
            <div className="pt-1.5">
              <a
                href={ARAYA_GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#5A294F]/10 text-[#5A294F] border border-[#5A294F]/20 hover:bg-[#5A294F] hover:text-white transition group"
              >
                <MapPin className="w-3.5 h-3.5 text-gold group-hover:text-white" />
                <span>Lokasi Butik: Jl. Swadaya, Panakkukang, Makassar (Buka Google Maps)</span>
                <ExternalLink className="w-3 h-3 opacity-70" />
              </a>
            </div>
          </div>

          {/* Quick Action Buttons Group */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {/* Quick Walk-In Booking Button */}
            <button
              type="button"
              onClick={() => setIsWalkInOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-linear-to-r from-[#5A294F] to-[#3E1D36] hover:brightness-110 text-white text-xs font-bold transition shadow-sm flex items-center gap-2 cursor-pointer hover:shadow-md"
              title="Catat penyewaan langsung saat pelanggan datang ke butik"
            >
              <ShoppingBag className="w-4 h-4 text-gold" />
              <span>+ Catat Sewa Kasir</span>
            </button>

            {/* Quick Availability Checker */}
            <button
              type="button"
              onClick={() => setIsCheckerOpen(true)}
              className="px-3.5 py-2.5 rounded-xl border border-gold bg-[#FFFCF7] hover:bg-gold/15 text-xs font-bold text-[#5A294F] transition shadow-2xs flex items-center gap-2 cursor-pointer"
              title="Periksa ketersediaan busana pada tanggal tertentu"
            >
              <Calendar className="w-4 h-4 text-gold" />
              <span>Cek Jadwal & Ketersediaan</span>
            </button>

            {/* Import CSV */}
            <button
              type="button"
              onClick={() => setIsImportOpen(true)}
              className="px-3.5 py-2.5 rounded-xl border border-[#DED8D2] hover:border-gold bg-white hover:bg-[#F7F5F0] text-xs font-semibold text-[#292526] transition shadow-2xs flex items-center gap-2 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#5A294F]" />
              <span>Import CSV</span>
            </button>

            {/* Add New Product */}
            <Link
              href="/admin/products/new"
              className="px-3.5 py-2.5 rounded-xl border border-[#DED8D2] bg-white hover:bg-stone-50 text-xs font-semibold text-[#292526] transition shadow-2xs flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#5A294F]" />
              <span>Tambah Busana</span>
            </Link>

            {/* Manual Refresh */}
            <button
              type="button"
              onClick={() => loadStats(true)}
              disabled={isRefreshing}
              className="p-2.5 rounded-xl border border-[#DED8D2] bg-white hover:bg-[#F7F5F0] text-[#292526] transition shadow-2xs cursor-pointer disabled:opacity-50"
              title="Perbarui data sekarang"
            >
              <RefreshCw className={`w-4 h-4 text-[#5A294F] ${isRefreshing ? "animate-spin" : ""}`} />
            </button>

            {/* Quick Dashboard Logout */}
            <button
              type="button"
              onClick={() => setIsLogoutModalOpen(true)}
              className="px-3 py-2.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white text-xs font-bold transition shadow-2xs flex items-center gap-1.5 cursor-pointer"
              title="Keluar dari Admin Panel"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </div>

      {/* CASHIER OPERATIONAL WORKFLOW GUIDE (Mudah Dipahami Kasir Butik) */}
      <div className="bg-linear-to-r from-[#FAF8F5] via-white to-[#F5EDEB] p-5 sm:p-6 rounded-3xl border border-[#DED8D2] shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-full bg-[#5A294F] text-gold flex items-center justify-center text-xs font-bold font-serif">
              ★
            </span>
            <h3 className="font-serif text-base sm:text-lg font-bold text-[#292526]">
              Panduan 4 Langkah Alur Kasir Butik Araya Official
            </h3>
          </div>
          <span className="text-[11px] font-bold text-[#5A294F] bg-[#5A294F]/10 px-3 py-1 rounded-full w-fit">
            Standar Sewa: 3 Hari (Otomatis & Fleksibel)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-white border border-[#DED8D2]/80 space-y-1.5 shadow-2xs">
            <div className="flex items-center gap-2 text-[#5A294F] font-bold">
              <span className="w-5 h-5 rounded-full bg-[#5A294F]/10 text-center leading-5 text-[11px]">1</span>
              <span>Catat Sewa Kasir</span>
            </div>
            <p className="text-[11px] text-[#766F70] leading-relaxed">
              Klik tombol <strong className="text-[#292526]">+ Catat Sewa Kasir</strong> untuk walk-in fitting langsung di butik. Tanggal pengembalian otomatis +3 hari dan dapat disesuaikan.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-white border border-[#DED8D2]/80 space-y-1.5 shadow-2xs">
            <div className="flex items-center gap-2 text-[#5A294F] font-bold">
              <span className="w-5 h-5 rounded-full bg-[#5A294F]/10 text-center leading-5 text-[11px]">2</span>
              <span>Cek Ketersediaan</span>
            </div>
            <p className="text-[11px] text-[#766F70] leading-relaxed">
              Gunakan fitur <strong className="text-[#292526]">Cek Jadwal</strong> untuk memastikan busana tidak bentrok dengan penyewa lain pada tanggal pilihan pelanggan.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-white border border-[#DED8D2]/80 space-y-1.5 shadow-2xs">
            <div className="flex items-center gap-2 text-[#5A294F] font-bold">
              <span className="w-5 h-5 rounded-full bg-[#5A294F]/10 text-center leading-5 text-[11px]">3</span>
              <span>Serah Terima & Pelunasan</span>
            </div>
            <p className="text-[11px] text-[#766F70] leading-relaxed">
              Saat busana diambil pelanggan, periksa sisa piutang DP di menu <strong className="text-[#292526]">Daftar Booking</strong> dan terima pelunasan tunai/transfer.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-white border border-[#DED8D2]/80 space-y-1.5 shadow-2xs">
            <div className="flex items-center gap-2 text-[#5A294F] font-bold">
              <span className="w-5 h-5 rounded-full bg-[#5A294F]/10 text-center leading-5 text-[11px]">4</span>
              <span>Inspeksi & Jaminan</span>
            </div>
            <p className="text-[11px] text-[#766F70] leading-relaxed">
              Saat busana kembali, buka menu <strong className="text-[#292526]">Pengembalian</strong> untuk periksa kondisi busana dan kembalikan deposit jaminan pelanggan.
            </p>
          </div>
        </div>
      </div>

      {/* 2. PRIMARY EXECUTIVE KPI METRICS (6 Cards Grid) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {/* Card 1: Verified Rental Revenue */}
        <div className="bg-white p-5 rounded-3xl border border-[#DED8D2] shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-[#766F70]">
            <span className="text-xs font-medium">Sewa Murni</span>
            <div className="w-8 h-8 rounded-full bg-[#5A294F]/10 text-[#5A294F] flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-gold" />
            </div>
          </div>
          <div className="font-serif text-lg sm:text-xl font-bold text-[#5A294F]">
            {formatRupiah(stats.pureRentalRevenue || stats.verifiedRevenue)}
          </div>
          <div className="text-[11px] text-[#766F70]">
            Jaminan ditahan: <span className="font-semibold">{formatRupiah(stats.securityDepositHeld || 0)}</span>
          </div>
        </div>

        {/* Card 2: Active Bookings */}
        <div className="bg-white p-5 rounded-3xl border border-[#DED8D2] shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-[#766F70]">
            <span className="text-xs font-medium">Booking Aktif</span>
            <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CalendarCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="font-serif text-lg sm:text-xl font-bold text-[#292526]">
            {stats.activeBookings} <span className="text-xs font-sans font-normal text-[#766F70]">pesanan</span>
          </div>
          <div className="text-[11px] text-emerald-700 font-medium">
            {stats.completedRentals} rental telah selesai
          </div>
        </div>

        {/* Card 3: Physical Units Ready */}
        <div className="bg-white p-5 rounded-3xl border border-[#DED8D2] shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-[#766F70]">
            <span className="text-xs font-medium">Unit Inventaris</span>
            <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
              <Boxes className="w-4 h-4" />
            </div>
          </div>
          <div className="font-serif text-lg sm:text-xl font-bold text-[#292526]">
            {stats.availableUnits} / {stats.totalUnits}
          </div>
          <div className="text-[11px] text-[#766F70]">
            {stats.rentedUnits} disewa, {stats.maintenanceUnits} perbaikan
          </div>
        </div>

        {/* Card 4: Unpaid Balance / Outstanding Receivables */}
        <div className="bg-white p-5 rounded-3xl border border-[#DED8D2] shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-[#766F70]">
            <span className="text-xs font-medium">Piutang Sisa DP</span>
            <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <div className="font-serif text-lg sm:text-xl font-bold text-amber-900">
            {formatRupiah(stats.unpaidBalanceTotal || 0)}
          </div>
          <div className="text-[11px] text-amber-700">
            Pelunasan saat serah terima
          </div>
        </div>

        {/* Card 5: Today's Pickups & Returns */}
        <div className="bg-white p-5 rounded-3xl border border-[#DED8D2] shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-[#766F70]">
            <span className="text-xs font-medium">Agenda Hari Ini</span>
            <div className="w-8 h-8 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="font-serif text-lg sm:text-xl font-bold text-[#292526]">
            {stats.pickupsToday?.length || 0} Ambil • {stats.returnsToday?.length || 0} Balik
          </div>
          <div className="text-[11px] text-[#766F70]">
            {stats.returnsOverdue?.length > 0 ? (
              <span className="text-rose-600 font-bold">{stats.returnsOverdue.length} pengembalian lewat batas!</span>
            ) : (
              <span className="text-emerald-600">Semua jadwal tepat waktu</span>
            )}
          </div>
        </div>

        {/* Card 6: Pending Verifications */}
        <div className="bg-white p-5 rounded-3xl border border-[#DED8D2] shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-[#766F70]">
            <span className="text-xs font-medium">Verifikasi Kasir</span>
            <div className="w-8 h-8 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <div className="font-serif text-lg sm:text-xl font-bold text-orange-950">
            {stats.pendingVerifications?.length || stats.pendingPayments || 0} <span className="text-xs font-sans font-normal text-[#766F70]">antrean</span>
          </div>
          <div className="text-[11px] text-orange-800">
            Menunggu verifikasi dana
          </div>
        </div>
      </div>

      {/* 3. TODAY'S OPERATIONAL COMMAND CENTER (Pusat Operasional Galeri Hari Ini) */}
      <div className="bg-white rounded-3xl border border-[#DED8D2] shadow-xs overflow-hidden">
        {/* Panel Header & Tabs */}
        <div className="p-6 border-b border-[#DED8D2]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#FFFCF7]">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Agenda Operasional Hari Ini di Butik</span>
            </div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#292526]">
              Jadwal Serah Terima & Verifikasi Pelanggan
            </h2>
            <p className="text-xs text-[#766F70]">
              Pengambilan busana, pengembalian jaminan, dan bukti pembayaran masuk hari ini di Makassar
            </p>
          </div>

          {/* Tab Switcher */}
          <div className="flex items-center p-1 rounded-2xl bg-[#F7F5F0] border border-[#DED8D2]">
            <button
              type="button"
              onClick={() => setAgendaTab("pickups")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                agendaTab === "pickups"
                  ? "bg-[#5A294F] text-white shadow-xs"
                  : "text-[#766F70] hover:text-[#292526]"
              }`}
            >
              <span>Pengambilan</span>
              <span className="w-5 h-5 rounded-full bg-white/20 text-[10px] flex items-center justify-center font-bold">
                {stats.pickupsToday?.length || 0}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setAgendaTab("returns")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                agendaTab === "returns"
                  ? "bg-[#5A294F] text-white shadow-xs"
                  : "text-[#766F70] hover:text-[#292526]"
              }`}
            >
              <span>Pengembalian</span>
              <span className="w-5 h-5 rounded-full bg-white/20 text-[10px] flex items-center justify-center font-bold">
                {(stats.returnsToday?.length || 0) + (stats.returnsOverdue?.length || 0)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setAgendaTab("verifications")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                agendaTab === "verifications"
                  ? "bg-[#5A294F] text-white shadow-xs"
                  : "text-[#766F70] hover:text-[#292526]"
              }`}
            >
              <span>Verifikasi Bayar</span>
              <span className="w-5 h-5 rounded-full bg-white/20 text-[10px] flex items-center justify-center font-bold">
                {stats.pendingVerifications?.length || 0}
              </span>
            </button>
          </div>
        </div>

        {/* Tab Content 1: Pickups Today */}
        {agendaTab === "pickups" && (
          <div className="p-6">
            {!stats.pickupsToday || stats.pickupsToday.length === 0 ? (
              <div className="text-center py-10 text-xs text-[#766F70] space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                <p className="font-semibold text-[#292526]">
                  Tidak ada jadwal pengambilan baru hari ini.
                </p>
                <p className="text-[11px] text-[#766F70]">
                  Semua busana sewa yang dijadwalkan telah diambil atau belum memasuki tanggal sewa.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {stats.pickupsToday.map((b: any) => {
                  const waMsg = `Halo Kak ${b.customerName}, busana sewa Anda di Araya Official Makassar (#${b.bookingNumber}) siap diambil di butik hari ini. Petunjuk Google Maps: https://maps.app.goo.gl/JAeDS73bvKqyHDeP8 Ditunggu kedatangannya ya Kak!`;
                  const waUrl = buildWhatsAppUrl(b.customerPhone, waMsg);

                  return (
                    <div
                      key={b.id}
                      className="p-4 rounded-2xl border border-[#DED8D2] bg-white hover:border-[#5A294F] transition shadow-2xs space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-bold text-[#5A294F] bg-[#5A294F]/10 px-2 py-0.5 rounded-md">
                            {b.bookingNumber}
                          </span>
                          <h4 className="font-serif text-base font-bold text-[#292526] mt-1">
                            {b.customerName}
                          </h4>
                          <p className="text-xs text-[#766F70]">{b.customerPhone}</p>
                        </div>
                        <StatusBadge status={b.bookingStatus} />
                      </div>

                      <div className="p-2.5 rounded-xl bg-[#F7F5F0] text-xs space-y-1">
                        <p className="font-medium text-[#292526] line-clamp-1">
                          👗 {b.items?.[0]?.productName || "Paket Busana Adat"} (Ukuran {b.items?.[0]?.size || "M"})
                        </p>
                        <p className="text-[11px] text-[#766F70]">
                          Metode: <span className="font-semibold">{b.deliveryMethod}</span>
                        </p>
                        {b.remainingBalance > 0 && (
                          <p className="text-[11px] text-amber-700 font-bold">
                            Sisa Pelunasan: {formatRupiah(b.remainingBalance)}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 py-1.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Hubungi WhatsApp</span>
                        </a>
                        <Link
                          href={`/admin/bookings/${b.id}`}
                          className="p-1.5 rounded-xl border border-[#DED8D2] hover:bg-stone-50 text-[#5A294F] text-xs transition"
                          title="Buka Detail Booking"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab Content 2: Returns Today & Overdue */}
        {agendaTab === "returns" && (
          <div className="p-6 space-y-4">
            {stats.returnsOverdue?.length > 0 && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-2">
                <div className="flex items-center gap-2 text-rose-800 font-bold text-xs uppercase">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  <span>Pengembalian Melebihi Batas Waktu ({stats.returnsOverdue.length} Pelanggan)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {stats.returnsOverdue.map((b: any) => {
                    const waMsg = `Halo Kak ${b.customerName}, masa sewa busana #${b.bookingNumber} di Araya Official telah melewati tanggal pengembalian (${formatDateIndo(b.endDate)}). Mohon segera konfirmasi pengembalian busana ke galeri butik untuk menghindari denda keterlambatan Rp25.000/hari. Terima kasih.`;
                    const waUrl = buildWhatsAppUrl(b.customerPhone, waMsg);

                    return (
                      <div key={b.id} className="p-3 bg-white rounded-xl border border-rose-300 text-xs space-y-2">
                        <div className="flex justify-between font-bold text-[#292526]">
                          <span>{b.customerName}</span>
                          <span className="text-rose-600">Lewat Batas</span>
                        </div>
                        <p className="text-[11px] text-[#766F70]">
                          Selesai: {formatDateIndo(b.endDate)} • {b.customerPhone}
                        </p>
                        <div className="flex gap-2">
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="flex-1 py-1 px-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold text-center flex items-center justify-center gap-1"
                          >
                            <MessageCircle className="w-3 h-3" />
                            <span>Ingatkan WA</span>
                          </a>
                          <Link
                            href={`/admin/returns?bookingNumber=${b.bookingNumber}`}
                            className="py-1 px-2.5 rounded-lg bg-[#5A294F] hover:bg-[#3E1D36] text-white text-[11px] font-semibold"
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
              <div className="text-center py-10 text-xs text-[#766F70] space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                <p className="font-semibold text-[#292526]">
                  Tidak ada jadwal pengembalian jatuh tempo hari ini.
                </p>
                <p className="text-[11px] text-[#766F70]">
                  Semua pengembalian terjadwal pada hari-hari berikutnya.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {stats.returnsToday.map((b: any) => (
                  <div
                    key={b.id}
                    className="p-4 rounded-2xl border border-[#DED8D2] bg-white hover:border-[#5A294F] transition shadow-2xs space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                          {b.bookingNumber}
                        </span>
                        <h4 className="font-serif text-base font-bold text-[#292526] mt-1">
                          {b.customerName}
                        </h4>
                        <p className="text-xs text-[#766F70]">{b.customerPhone}</p>
                      </div>
                      <StatusBadge status={b.bookingStatus} />
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#F7F5F0] text-xs space-y-1">
                      <p className="font-medium text-[#292526] line-clamp-1">
                        👗 {b.items?.[0]?.productName || "Paket Busana"}
                      </p>
                      <p className="text-[11px] text-emerald-700 font-semibold">
                        Deposit Jaminan Kembali: {formatRupiah(b.depositAmount || 50000)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <Link
                        href={`/admin/returns?bookingNumber=${b.bookingNumber}`}
                        className="flex-1 py-1.5 px-3 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Inspeksi & Pengembalian Deposit</span>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab Content 3: Pending Verifications */}
        {agendaTab === "verifications" && (
          <div className="p-6">
            {!stats.pendingVerifications || stats.pendingVerifications.length === 0 ? (
              <div className="text-center py-10 text-xs text-[#766F70] space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                <p className="font-semibold text-[#292526]">
                  Semua transaksi pembayaran telah diverifikasi!
                </p>
                <p className="text-[11px] text-[#766F70]">
                  Tidak ada transfer manual pelanggan yang tertahan di antrean.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {stats.pendingVerifications.map((b: any) => (
                  <div
                    key={b.id}
                    className="p-4 rounded-2xl border border-amber-200 bg-amber-50/50 hover:border-[#5A294F] transition shadow-2xs space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md">
                          {b.bookingNumber}
                        </span>
                        <h4 className="font-serif text-base font-bold text-[#292526] mt-1">
                          {b.customerName}
                        </h4>
                        <p className="text-xs text-[#766F70]">{b.customerPhone}</p>
                      </div>
                      <StatusBadge status={b.paymentStatus} />
                    </div>

                    <div className="p-2.5 rounded-xl bg-white border border-amber-200 text-xs space-y-1">
                      <div className="flex justify-between text-[#766F70]">
                        <span>Total Tagihan:</span>
                        <span className="font-bold text-[#292526]">{formatRupiah(b.totalAmount)}</span>
                      </div>
                      <div className="flex justify-between text-[#766F70]">
                        <span>Metode:</span>
                        <span className="font-semibold">{b.paymentType === "dp" ? "DP 50%" : "Lunas Penuh"}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <Link
                        href={`/admin/bookings/${b.id}`}
                        className="flex-1 py-1.5 px-3 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                      >
                        <Receipt className="w-3.5 h-3.5 text-gold" />
                        <span>Buka & Verifikasi Bukti</span>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 4. VISUAL ANALYTICS & CHARTS SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Dynamic 6-Month Revenue & Transaction Trend Bar */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-[#DED8D2] shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#DED8D2]/60 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold mb-0.5">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Analisis Pendapatan & Volume Rental</span>
              </div>
              <h2 className="font-serif text-lg sm:text-xl font-bold text-[#292526]">
                Tren Performa Butik 6 Bulan Terakhir
              </h2>
              <p className="text-xs text-[#766F70]">
                Perkembangan transaksi sewa busana adat & gaun pesta Araya Official Makassar
              </p>
            </div>
            <span className="text-xs font-semibold text-[#5A294F] px-3 py-1 rounded-full bg-[#5A294F]/10 border border-[#5A294F]/20">
              {currentMonthName}
            </span>
          </div>

          {/* Dynamic SVG Visual Bar Graphic */}
          <div className="pt-2">
            <div className="h-60 flex items-end justify-between gap-3 sm:gap-6 pt-6 px-3 border-b border-[#DED8D2]">
              {stats.monthlyTrend?.map((item: any, i: number) => {
                const heightPercent = item.rev > 0 && maxTrendRev > 0 ? Math.max(12, Math.round((item.rev / maxTrendRev) * 100)) : 4;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                    <span className="text-[10px] font-bold text-[#5A294F] opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                      {formatRupiah(item.rev)}
                    </span>
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className="w-full max-w-11.5 bg-linear-to-t from-[#5A294F] via-[#78396a] to-gold rounded-t-xl transition-all duration-300 group-hover:brightness-110 shadow-xs relative"
                    >
                      <div className="absolute top-1 inset-x-0 mx-auto w-1.5 h-1.5 rounded-full bg-white/70" />
                    </div>
                    <span className="text-[11px] font-bold text-[#292526] mt-1 truncate">
                      {item.month}
                    </span>
                    <span className="text-[10px] text-[#766F70] -mt-1">
                      {item.tx} sewa
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between text-xs text-[#766F70] pt-4 gap-2">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-[#5A294F]" />
                <span>Pendapatan Sewa Terverifikasi (Midtrans & Kasir)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-gold" />
                <span>Titipan Jaminan Aktif: {formatRupiah(stats.securityDepositHeld || 0)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Most frequently rented products */}
        <div className="bg-white rounded-3xl p-6 border border-[#DED8D2] shadow-xs space-y-4">
          <div className="border-b border-[#DED8D2]/60 pb-3 flex items-center justify-between">
            <div>
              <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-gold">
                <Sparkles className="w-3 h-3" />
                <span>Koleksi Terlaris</span>
              </div>
              <h2 className="font-serif text-lg font-bold text-[#292526]">
                Busana Paling Diminati
              </h2>
            </div>
            <Link
              href="/admin/products"
              className="text-xs text-[#5A294F] hover:underline font-semibold"
            >
              Katalog &rarr;
            </Link>
          </div>

          {!stats.topProducts || stats.topProducts.length === 0 ? (
            <p className="text-xs text-[#766F70] italic py-6 text-center">Belum ada riwayat booking.</p>
          ) : (
            <div className="space-y-3">
              {stats.topProducts.map((p: any, idx: number) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-3 rounded-2xl bg-[#F7F5F0]/60 border border-[#DED8D2]/60 hover:border-gold transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-[#5A294F] text-white flex items-center justify-center text-xs font-bold font-serif shrink-0">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#292526] line-clamp-1">{p.name}</p>
                      <p className="text-[11px] text-[#766F70]">{p.count} kali disewa di Makassar</p>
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

      {/* 5. RECENT BOOKINGS & INVENTORY ALERTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Maintenance / Inventory Alerts */}
        <div className="bg-white rounded-3xl p-6 border border-[#DED8D2] shadow-xs space-y-4">
          <div className="border-b border-[#DED8D2]/60 pb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <h2 className="font-serif text-base font-bold text-[#292526]">
                Kesiapan Unit Fisik
              </h2>
            </div>
            <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
              {stats.maintenanceUnits} Dalam Perawatan
            </span>
          </div>

          <div className="space-y-3">
            {/* Unit Readiness Visual Distribution */}
            {stats.totalUnits > 0 && (
              <div className="p-3.5 rounded-2xl bg-[#FFFCF7] border border-[#DED8D2]/80 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-semibold text-[#292526]">
                  <span>Tingkat Kesiapan Stok</span>
                  <span className="text-[#5A294F] font-bold">
                    {Math.round((stats.availableUnits / stats.totalUnits) * 100)}% Siap Sewa
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-stone-200 overflow-hidden flex">
                  <div
                    className="bg-emerald-500 h-full transition-all"
                    style={{ width: `${(stats.availableUnits / stats.totalUnits) * 100}%` }}
                    title={`Tersedia: ${stats.availableUnits}`}
                  />
                  <div
                    className="bg-blue-500 h-full transition-all"
                    style={{ width: `${((stats.reservedUnits || 0) / stats.totalUnits) * 100}%` }}
                    title={`Direservasi: ${stats.reservedUnits || 0}`}
                  />
                  <div
                    className="bg-[#5A294F] h-full transition-all"
                    style={{ width: `${(stats.rentedUnits / stats.totalUnits) * 100}%` }}
                    title={`Disewa: ${stats.rentedUnits}`}
                  />
                  <div
                    className="bg-amber-500 h-full transition-all"
                    style={{ width: `${(stats.maintenanceUnits / stats.totalUnits) * 100}%` }}
                    title={`Perawatan: ${stats.maintenanceUnits}`}
                  />
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-[#766F70]">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    Tersedia ({stats.availableUnits})
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#5A294F]" />
                    Disewa ({stats.rentedUnits})
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    Perawatan ({stats.maintenanceUnits})
                  </span>
                </div>
              </div>
            )}

            {stats.maintenanceUnits > 0 ? (
              <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <span>Unit Dalam Perawatan / Maintenance:</span>
                </p>
                <p className="text-[11px] text-amber-800">
                  Terdapat {stats.maintenanceUnits} unit busana sedang dalam perbaikan kancing atau
                  penyetrikaan uap khusus. Periksa di menu Inventaris.
                </p>
                <Link
                  href="/admin/inventory"
                  className="inline-block mt-1 text-[11px] font-bold text-[#5A294F] hover:underline"
                >
                  Kelola Unit Inventaris &rarr;
                </Link>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Seluruh unit pakaian dalam kondisi prima & siap disewa.</span>
              </div>
            )}

            <div className="p-3.5 rounded-2xl bg-[#F7F5F0] border border-[#DED8D2] text-xs space-y-1">
              <p className="font-bold text-[#292526]">Kebijakan Sanitasi Araya:</p>
              <p className="text-[11px] text-[#766F70] leading-relaxed">
                Setiap baju bodo sutra dan gaun pesta melewati proses dry cleaning higienis sebelum
                diberikan kepada penyewa berikutnya dengan buffer 1 hari.
              </p>
            </div>
          </div>
        </div>

        {/* Recent Bookings Live Feed Table */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-[#DED8D2] shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#DED8D2]/60 pb-3">
            <div>
              <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-gold">
                <Clock className="w-3 h-3" />
                <span>Feed Realtime</span>
              </div>
              <h2 className="font-serif text-lg font-bold text-[#292526]">
                Transaksi Penyewaan Terbaru
              </h2>
            </div>
            <Link
              href="/admin/bookings"
              className="text-xs font-semibold text-[#5A294F] hover:text-[#3E1D36] flex items-center gap-1"
            >
              <span>Semua Booking ({stats.recentBookings?.length || 0})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {!stats.recentBookings || stats.recentBookings.length === 0 ? (
            <EmptyState
              title="Dashboard Kasir Siap Digunakan"
              description="Belum ada riwayat booking baru. Mulai catat penyewaan walk-in pelanggan butik sekarang dengan durasi standar 3 hari yang dapat disesuaikan."
              actionText="+ Catat Sewa Kasir Sekarang"
              onAction={() => setIsWalkInOpen(true)}
            />
          ) : (
            <div className="space-y-3">
              {/* Quick Search & Status Filter */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="relative flex-1 max-w-xs">
                  <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={recentSearch}
                    onChange={(e) => setRecentSearch(e.target.value)}
                    placeholder="Cari nama, HP, atau no. booking..."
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
                      Tidak ada transaksi yang cocok dengan filter pencarian.
                    </p>
                  );
                }

                return (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#F7F5F0] text-[#766F70] uppercase font-bold text-[10px]">
                        <tr>
                          <th className="p-3 rounded-l-xl">No. Booking</th>
                          <th className="p-3">Pelanggan</th>
                          <th className="p-3">Busana Sewa</th>
                          <th className="p-3">Periode</th>
                          <th className="p-3">Status</th>
                          <th className="p-3 rounded-r-xl">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DED8D2]/60">
                        {filtered.map((b: any) => (
                          <tr key={b.id} className="hover:bg-stone-50 transition">
                            <td className="p-3 font-bold text-[#5A294F]">
                              <Link
                                href={`/admin/bookings/${b.id}`}
                                className="hover:underline flex items-center gap-1"
                              >
                                <span>{b.bookingNumber}</span>
                                <ExternalLink className="w-3 h-3 opacity-60" />
                              </Link>
                            </td>
                            <td className="p-3">
                              <div className="font-semibold text-[#292526]">{b.customerName}</div>
                              <div className="text-[11px] text-[#766F70]">{b.customerPhone}</div>
                            </td>
                            <td className="p-3 font-medium text-[#292526]">
                              {b.items?.[0]?.productName || "Paket Busana"}
                            </td>
                            <td className="p-3 text-[#766F70]">
                              {formatDateIndo(b.startDate)} - {formatDateIndo(b.endDate)}
                            </td>
                            <td className="p-3">
                              <StatusBadge status={b.bookingStatus} />
                            </td>
                            <td className="p-3 font-bold text-[#292526]">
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
      </div>

      {/* 6. FAST NAVIGATION SHORTCUTS BAR (Akses Modul Administrasi) */}
      <div className="pt-2">
        <h3 className="font-serif text-base font-bold text-[#292526] mb-3 flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#5A294F]" />
          <span>Akses Cepat Modul Sistem Informasi ArayaRent</span>
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <Link
            href="/admin/products/photos"
            className="p-4 rounded-2xl bg-white border border-[#DED8D2] hover:border-[#5A294F] hover:shadow-xs transition flex flex-col items-center text-center group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-[#5A294F]/10 text-[#5A294F] flex items-center justify-center mb-2 group-hover:scale-110 transition">
              <ImageIcon className="w-5 h-5 text-gold" />
            </div>
            <span className="text-xs font-bold text-[#292526] group-hover:text-[#5A294F]">
              Kelola Foto Massal
            </span>
            <span className="text-[10px] text-[#766F70] mt-0.5">Upload SKU Skala Besar</span>
          </Link>

          <Link
            href="/admin/inventory"
            className="p-4 rounded-2xl bg-white border border-[#DED8D2] hover:border-[#5A294F] hover:shadow-xs transition flex flex-col items-center text-center group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-2 group-hover:scale-110 transition">
              <Boxes className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#292526] group-hover:text-[#5A294F]">
              Manajemen Inventaris
            </span>
            <span className="text-[10px] text-[#766F70] mt-0.5">Barcode & Unit Fisik</span>
          </Link>

          <Link
            href="/admin/payments"
            className="p-4 rounded-2xl bg-white border border-[#DED8D2] hover:border-[#5A294F] hover:shadow-xs transition flex flex-col items-center text-center group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-2 group-hover:scale-110 transition">
              <CreditCard className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#292526] group-hover:text-[#5A294F]">
              Riwayat Pembayaran
            </span>
            <span className="text-[10px] text-[#766F70] mt-0.5">Midtrans & Kasir</span>
          </Link>

          <Link
            href="/admin/returns"
            className="p-4 rounded-2xl bg-white border border-[#DED8D2] hover:border-[#5A294F] hover:shadow-xs transition flex flex-col items-center text-center group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-2 group-hover:scale-110 transition">
              <RotateCcw className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#292526] group-hover:text-[#5A294F]">
              Pengembalian & Denda
            </span>
            <span className="text-[10px] text-[#766F70] mt-0.5">Inspeksi & Jaminan</span>
          </Link>

          <Link
            href="/admin/reports"
            className="p-4 rounded-2xl bg-white border border-[#DED8D2] hover:border-[#5A294F] hover:shadow-xs transition flex flex-col items-center text-center group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-2 group-hover:scale-110 transition">
              <TrendingUp className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#292526] group-hover:text-[#5A294F]">
              Laporan Keuangan
            </span>
            <span className="text-[10px] text-[#766F70] mt-0.5">Ekspor CSV & Analisis</span>
          </Link>

          <Link
            href="/admin/settings"
            className="p-4 rounded-2xl bg-white border border-[#DED8D2] hover:border-[#5A294F] hover:shadow-xs transition flex flex-col items-center text-center group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-stone-100 text-[#5A294F] flex items-center justify-center mb-2 group-hover:scale-110 transition">
              <Building className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#292526] group-hover:text-[#5A294F]">
              Pengaturan Butik
            </span>
            <span className="text-[10px] text-[#766F70] mt-0.5">Kontak & Kebijakan</span>
          </Link>
        </div>
      </div>

      {/* CSV Import Wizard Modal */}
      <ImportWizard
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onSuccess={() => {
          loadStats();
        }}
      />

      {/* Quick Walk-In Booking Modal */}
      <QuickWalkInModal
        isOpen={isWalkInOpen}
        onClose={() => setIsWalkInOpen(false)}
        onSuccess={() => {
          loadStats();
        }}
      />

      {/* Quick Availability Checker Modal */}
      <QuickAvailabilityCheckerModal
        isOpen={isCheckerOpen}
        onClose={() => setIsCheckerOpen(false)}
      />

      {/* Shared Logout Confirmation Modal */}
      <LogoutConfirmModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        userEmail={adminSession?.user?.email}
      />
    </div>
  );
}

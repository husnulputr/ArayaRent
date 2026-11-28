"use client";

import React, { useState, useEffect } from "react";
import {
  BarChart3,
  Download,
  Calendar,
  TrendingUp,
  Shirt,
  Boxes,
  CalendarCheck,
  CheckCircle2,
  Clock,
  HelpCircle,
  FileSpreadsheet,
  ShieldCheck,
} from "lucide-react";
import StatCard from "@/components/admin/StatCard";
import { getReports } from "@/lib/data-layer/store";
import { useRealtimeSync } from "@/lib/data-layer/useRealtimeSync";
import { formatRupiah } from "@/lib/utils/formatters";

export default function AdminReportsPage() {
  const [reports, setReports] = useState<any>(null);
  const [period, setPeriod] = useState<"today" | "7d" | "30d" | "month">("month");
  const [isLoading, setIsLoading] = useState(true);

  const loadReports = () => {
    getReports({ period }).then((data) => {
      setReports(data);
      setIsLoading(false);
    });
  };

  useEffect(() => {
    setIsLoading(true);
    loadReports();
  }, [period]);

  // Universal Real-time report sync
  useRealtimeSync(() => {
    loadReports();
  });

  const handleExportReportCSV = () => {
    if (!reports) return;

    const rows = [
      ["METRIK LAPORAN BISNIS ARAYARENT", "NILAI"],
      ["Periode Laporan", period],
      ["Total Transaksi Rental", reports.totalTransactions],
      ["Booking Aktif", reports.activeBookings],
      ["Rental Selesai", reports.completedRentals],
      ["Pendapatan Sewa Murni (IDR)", reports.pureRentalRevenue || reports.verifiedRevenue],
      ["Titipan Deposit Jaminan Aktif (IDR)", reports.securityDepositHeld || 0],
      ["Denda Keterlambatan Terkumpul (IDR)", reports.lateFeesCollected || 0],
      ["Total Kas Masuk Bruto (IDR)", reports.totalGrossCash || reports.totalCashIn || reports.verifiedRevenue],
      ["Unit Fisik Inventaris", reports.totalUnits],
      ["Unit Tersedia", reports.availableUnits],
      ["Unit Sedang Disewa", reports.rentedUnits],
      ["Unit Perawatan / Cuci", reports.maintenanceUnits],
      [],
      ["PERFORMA KATEGORI", "JUMLAH BOOKING", "PENDAPATAN SEWA MURNI (IDR)"],
      ...reports.categoryPerformance.map((c: any) => [c.name, c.bookingCount, c.revenue]),
    ];

    const csvContent =
      "\uFEFF" + rows.map((r) => r.map((cell: any) => `"${cell ?? ""}"`).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `laporan_bisnis_arayarent_${period}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading || !reports) {
    return (
      <div className="p-12 text-center text-xs text-[#766F70]">
        <div className="w-8 h-8 border-3 border-[#5A294F]/20 border-t-[#5A294F] rounded-full animate-spin mx-auto mb-2" />
        <span>Menghitung metrik analitik bisnis...</span>
      </div>
    );
  }

  // Calculate inventory utilization rate
  const utilizationRate =
    reports.totalUnits > 0
      ? Math.round((reports.rentedUnits / reports.totalUnits) * 100)
      : 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#292526]">
            Laporan Bisnis & Analitik Rental
          </h1>
          <p className="text-xs sm:text-sm text-[#766F70] mt-1">
            Transparansi data penyewaan baju adat Bugis-Makassar pada Araya Official
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Period Selector */}
          <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-[#DED8D2] text-xs">
            {[
              { id: "today", label: "Hari Ini" },
              { id: "7d", label: "7 Hari Terakhir" },
              { id: "30d", label: "30 Hari" },
              { id: "month", label: "Bulan Ini" },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id as any)}
                className={`px-3 py-1.5 rounded-lg transition font-medium cursor-pointer ${
                  period === p.id
                    ? "bg-[#5A294F] text-white shadow-xs font-bold"
                    : "text-[#766F70] hover:text-[#292526]"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportReportCSV}
            className="px-3.5 py-2 rounded-xl border border-[#DED8D2] bg-white hover:bg-stone-50 text-xs font-semibold text-[#292526] transition shadow-xs flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#5A294F]" />
            <span>Ekspor Laporan (CSV)</span>
          </button>
        </div>
      </div>

      {/* Financial KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Pendapatan Sewa Murni"
          value={formatRupiah(reports.pureRentalRevenue || reports.verifiedRevenue)}
          icon={<TrendingUp className="w-5 h-5" />}
          subtitle="Omset sejati (bebas dari deposit)"
          badge={{ text: "Laba Bersih Sewa", variant: "success" }}
        />

        <StatCard
          title="Titipan Deposit Jaminan"
          value={formatRupiah(reports.securityDepositHeld || 0)}
          icon={<ShieldCheck className="w-5 h-5 text-amber-600" />}
          subtitle="Kewajiban titipan penyewa aktif"
          badge={{ text: "Deposit Held", variant: "warning" }}
        />

        <StatCard
          title="Denda Keterlambatan"
          value={formatRupiah(reports.lateFeesCollected || 0)}
          icon={<Clock className="w-5 h-5 text-red-600" />}
          subtitle="Denda terinspeksi saat pengembalian"
          badge={{ text: "Denda Masuk", variant: "neutral" }}
        />

        <StatCard
          title="Total Kas Riil Masuk"
          value={formatRupiah(reports.totalGrossCash || reports.totalCashIn || reports.verifiedRevenue)}
          icon={<Boxes className="w-5 h-5 text-[#5A294F]" />}
          subtitle="Sewa + Deposit + Denda terbayar"
          badge={{ text: "Total Cash In", variant: "plum" }}
        />
      </div>

      {/* Operational KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Tingkat Utilitas Inventaris"
          value={`${utilizationRate}%`}
          icon={<Boxes className="w-5 h-5" />}
          subtitle={`${reports.rentedUnits} dari ${reports.totalUnits} unit disewa`}
          badge={{ text: "Aktif", variant: "plum" }}
        />

        <StatCard
          title="Sewa Berhasil Selesai"
          value={reports.completedRentals}
          icon={<CheckCircle2 className="w-5 h-5" />}
          subtitle="Telah dikembalikan & diinspeksi"
          badge={{ text: "Selesai", variant: "success" }}
        />

        <StatCard
          title="Menunggu Pembayaran"
          value={reports.pendingPayments}
          icon={<Clock className="w-5 h-5" />}
          subtitle="Penyewa belum menyelesaikan transfer"
          badge={{ text: "Pending", variant: "warning" }}
        />
      </div>

      {/* Methodological Documentation Card */}
      <div className="p-4 rounded-3xl bg-[#F7F5F0] border border-[#DED8D2] text-xs space-y-2">
        <div className="flex items-center gap-2 font-serif font-bold text-sm text-[#292526]">
          <HelpCircle className="w-4 h-4 text-gold" />
          <span>Metodologi Perhitungan Data (Standar Proposal Araya Official):</span>
        </div>
        <ul className="list-disc list-inside text-stone-600 space-y-1 text-[11px] leading-relaxed">
          <li>
            <strong>Pemisahan Biaya Sewa vs Deposit Jaminan:</strong> Sesuai aturan akuntansi sewa busana, uang deposit jaminan dipisahkan sebagai titipan (<em>liability</em>) dan tidak dicatat sebagai pendapatan usaha sampai diputuskan apakah dikembalikan atau dipotong denda saat pengembalian.
          </li>
          <li>
            <strong>Pendapatan Sewa Murni:</strong> Dihitung khusus dari akumulasi tarif sewa busana dari transaksi terkonfirmasi (<em>Paid</em>). Booking yang dibatalkan tidak dihitung.
          </li>
          <li>
            <strong>Denda Keterlambatan:</strong> Dihitung otomatis (Rp25.000/hari) saat formulir inspeksi pengembalian disubmit dan memotong jaminan deposit atau dibayarkan langsung oleh penyewa.
          </li>
          <li>
            <strong>Utilitas Inventaris:</strong> Rasio persentase fisik unit yang berstatus <em>Rented</em> terhadap total unit pakaian yang terdaftar di database Araya Official Makassar.
          </li>
        </ul>
      </div>

      {/* Visual Analysis Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Performance Table */}
        <div className="bg-white rounded-3xl p-6 border border-[#DED8D2] shadow-xs space-y-4">
          <div className="border-b border-[#DED8D2]/60 pb-3">
            <h2 className="font-serif text-lg font-bold text-[#292526]">
              Performa Kategori Busana
            </h2>
            <p className="text-xs text-[#766F70]">
              Kontribusi booking dan omset per kategori produk Araya
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F5F0] text-[#766F70] uppercase font-bold text-[10px]">
                <tr>
                  <th className="p-3">Kategori</th>
                  <th className="p-3 text-center">Jumlah Sewa</th>
                  <th className="p-3 text-right">Kontribusi Omset</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DED8D2]/60">
                {reports.categoryPerformance.map((c: any) => (
                  <tr key={c.name} className="hover:bg-stone-50">
                    <td className="p-3 font-bold text-[#292526]">{c.name}</td>
                    <td className="p-3 text-center font-semibold">{c.bookingCount} kali</td>
                    <td className="p-3 text-right font-bold text-[#5A294F]">
                      {formatRupiah(c.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Most frequently rented clothes */}
        <div className="bg-white rounded-3xl p-6 border border-[#DED8D2] shadow-xs space-y-4">
          <div className="border-b border-[#DED8D2]/60 pb-3">
            <h2 className="font-serif text-lg font-bold text-[#292526]">
              5 Busana Paling Populer Disewa
            </h2>
            <p className="text-xs text-[#766F70]">Busana dengan rotasi sewa tertinggi</p>
          </div>

          <div className="space-y-3">
            {reports.topProducts.map((p: any, idx: number) => (
              <div
                key={p.id}
                className="p-3.5 rounded-2xl bg-[#F7F5F0]/60 border border-[#DED8D2] flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#5A294F] text-white flex items-center justify-center text-xs font-bold font-serif">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[#292526]">{p.name}</p>
                    <p className="text-[11px] text-[#766F70]">{p.count} kali disewa</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-bold text-xs text-[#5A294F]">{formatRupiah(p.revenue)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

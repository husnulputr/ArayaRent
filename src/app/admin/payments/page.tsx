"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  CreditCard,
  Search,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Lock,
  ChevronDown,
  Eye,
  Sparkles,
} from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";
import EmptyState from "@/components/admin/EmptyState";
import { getPayments, updateBookingStatus } from "@/lib/data-layer/store";
import { useRealtimeSync } from "@/lib/data-layer/useRealtimeSync";
import { isMidtransConfigured } from "@/lib/supabase/config";
import { Payment } from "@/types";
import { formatRupiah, formatDateTimeIndo } from "@/lib/utils/formatters";

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const midtransReady = isMidtransConfigured();

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const loadPayments = (silent = false) => {
    if (!silent) setIsLoading(true);
    getPayments().then((data) => {
      setPayments(data);
      if (!silent) setIsLoading(false);
    });
  };

  useEffect(() => {
    loadPayments();
  }, []);

  // Universal Real-time payments sync
  useRealtimeSync(() => {
    loadPayments(true);
  });

  // Background silent polling every 4 seconds for multi-device sync
  useEffect(() => {
    const timer = setInterval(() => {
      loadPayments(true);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const handleUpdatePaymentStatus = async (
    payment: Payment,
    newStatus: Payment["paymentStatus"]
  ) => {
    setUpdatingId(payment.id);
    // Optimistic UI update
    setPayments((prev) =>
      prev.map((p) =>
        p.id === payment.id
          ? {
              ...p,
              paymentStatus: newStatus,
              paidAt: newStatus === "paid" ? new Date().toISOString() : p.paidAt,
            }
          : p
      )
    );
    showToast(
      `Pembayaran ${payment.bookingNumber} diperbarui ke "${newStatus.toUpperCase()}" (Realtime ke Frontend)`
    );

    try {
      await updateBookingStatus(payment.bookingId, {
        paymentStatus: newStatus,
        ...(newStatus === "paid" ? { bookingStatus: "confirmed" } : {}),
      });
    } catch (err) {
      console.error("Gagal update status pembayaran:", err);
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = payments.filter((p) => {
    const matchSearch =
      p.bookingNumber.toLowerCase().includes(search.toLowerCase()) ||
      p.customerName.toLowerCase().includes(search.toLowerCase()) ||
      (p.transactionId && p.transactionId.toLowerCase().includes(search.toLowerCase()));

    const matchStatus = statusFilter === "all" || p.paymentStatus === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalVerified = payments
    .filter((p) => p.paymentStatus === "paid")
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#292526]">
            Riwayat Pembayaran Rental
          </h1>
          <p className="text-xs sm:text-sm text-[#766F70] mt-1">
            Rekap transaksi pembayaran terverifikasi melalui payment gateway Midtrans & transfer
          </p>
        </div>

        {/* Realtime Live Indicator */}
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Realtime Sync Aktif</span>
          </span>
        </div>
      </div>

      {/* Floating Feedback Toast */}
      {toastMessage && (
        <div className="p-3.5 px-4.5 rounded-2xl bg-royal-plum text-white text-xs font-medium flex items-center justify-between shadow-lg border border-gold/30 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-gold animate-ping" />
            <CheckCircle2 className="w-4 h-4 text-gold" />
            <span>{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-stone-300 hover:text-white text-xs ml-4"
          >
            ✕
          </button>
        </div>
      )}

      {/* Official Bank Account Information Banner */}
      <div className="p-4 sm:p-5 rounded-3xl bg-linear-to-r from-[#FAF8F5] to-white border border-[#DED8D2] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#5A294F]/10 border border-[#5A294F]/20 flex items-center justify-center text-[#5A294F] shrink-0 font-bold">
            JAGO
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif font-bold text-sm text-[#292526]">Rekening Resmi Pembayaran Butik</span>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-300 px-2 py-0.5 rounded-full font-bold">
                1 Metode Utama
              </span>
            </div>
            <p className="text-xs text-[#766F70] mt-0.5">
              Bank Jago (Kode: 542) • No. Rek: <strong className="text-[#5A294F] font-mono font-bold">501921981642</strong> • a/n <strong>Andi Rabiatul</strong>
            </p>
          </div>
        </div>

        <div className="text-right shrink-0">
          <span className="text-[11px] text-[#766F70] block">Tujuan Transfer Pelanggan</span>
          <span className="text-xs font-semibold text-emerald-700">✓ Ditampilkan di Checkout</span>
        </div>
      </div>

      {/* Midtrans Status Banner */}
      <div
        className={`p-4 rounded-3xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          midtransReady
            ? "bg-emerald-50/70 border-emerald-200 text-emerald-950"
            : "bg-[#F7F5F0] border-[#DED8D2] text-[#292526]"
        }`}
      >
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border ${
              midtransReady
                ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                : "bg-white text-gold border-[#DED8D2]"
            }`}
          >
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif font-bold text-sm">Status Integrasi Midtrans</span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  midtransReady
                    ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                    : "bg-amber-100 text-amber-800 border-amber-300"
                }`}
              >
                {midtransReady ? "Terhubung (Live/Sandbox)" : "Menunggu Konfigurasi Kredensial"}
              </span>
            </div>
            <p className="text-xs text-[#766F70] mt-1 max-w-2xl leading-relaxed">
              {midtransReady
                ? "Notifikasi webhook server-side aktif dengan verifikasi tanda tangan digital SHA512 dan perlindungan idempotensi."
                : "Kredensial Server Key dan Client Key belum diisi di file .env.local. Notifikasi webhook diarahkan ke endpoint /api/webhooks/midtrans."}
            </p>
          </div>
        </div>

        <Link
          href="/admin/settings"
          className="shrink-0 px-4 py-2 rounded-xl border border-[#DED8D2] bg-white hover:bg-stone-50 text-xs font-semibold text-[#5A294F] transition shadow-xs"
        >
          Konfigurasi Midtrans
        </Link>
      </div>

      {/* Total Verified Summary Card */}
      <div className="bg-white p-5 rounded-2xl border border-[#DED8D2] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#766F70]">
            Total Pendapatan Terverifikasi (Paid)
          </span>
          <div className="font-sans text-2xl font-bold text-[#5A294F] mt-1">
            {formatRupiah(totalVerified)}
          </div>
        </div>
        <p className="text-xs text-[#766F70] max-w-md">
          Hanya menghitung pembayaran berstatus <strong>Lunas (Paid)</strong> yang telah diverifikasi
          oleh sistem gateway atau bukti mutasi resmi.
        </p>
      </div>

      {/* Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-[#DED8D2] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-md">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari ID transaksi, no booking, atau penyewa..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs bg-[#F7F5F0]/40"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full sm:w-auto px-3 py-2 rounded-xl border border-[#DED8D2] text-xs bg-white"
        >
          <option value="all">Semua Status Pembayaran</option>
          <option value="paid">Lunas (Paid)</option>
          <option value="pending">Pending</option>
          <option value="failed">Gagal (Failed)</option>
          <option value="refunded">Dikembalikan (Refunded)</option>
        </select>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-3xl border border-[#DED8D2] shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-xs text-[#766F70]">
            <div className="w-7 h-7 border-3 border-[#5A294F]/20 border-t-[#5A294F] rounded-full animate-spin mx-auto mb-2" />
            <span>Memuat data transaksi pembayaran...</span>
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            title="Tidak Ada Riwayat Pembayaran"
            description="Tidak ada catatan transaksi yang sesuai dengan filter pencarian."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F5F0] text-[#766F70] uppercase font-bold text-[10px] border-b border-[#DED8D2]">
                <tr>
                  <th className="p-3.5 pl-6">ID Transaksi & Provider</th>
                  <th className="p-3.5">No. Booking</th>
                  <th className="p-3.5">Nama Pelanggan</th>
                  <th className="p-3.5">Metode Bayar</th>
                  <th className="p-3.5">Nominal Transaksi</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Waktu Pembayaran</th>
                  <th className="p-3.5 pr-6 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DED8D2]/60">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-stone-50 transition">
                    <td className="p-3.5 pl-6">
                      <div className="font-mono font-bold text-[#5A294F]">
                        {p.transactionId || `TRX-${p.id.slice(0, 8)}`}
                      </div>
                      <div className="text-[11px] text-[#766F70]">{p.provider}</div>
                    </td>

                    <td className="p-3.5 font-bold text-[#292526]">
                      <Link href={`/admin/bookings/${p.bookingId}`} className="hover:underline">
                        {p.bookingNumber}
                      </Link>
                    </td>

                    <td className="p-3.5 font-semibold text-[#292526]">{p.customerName}</td>

                    <td className="p-3.5 text-[#766F70]">{p.paymentMethod || "Bank Jago (501921981642)"}</td>

                    <td className="p-3.5 font-sans font-bold text-sm text-[#292526]">
                      {formatRupiah(p.amount)}
                    </td>

                    {/* Interactive Payment Status Selector */}
                    <td className="p-3.5">
                      <div className="relative inline-block group">
                        <select
                          value={p.paymentStatus}
                          onChange={(e) =>
                            handleUpdatePaymentStatus(p, e.target.value as Payment["paymentStatus"])
                          }
                          disabled={updatingId === p.id}
                          aria-label="Ubah status pembayaran"
                          className={`appearance-none cursor-pointer text-[11px] font-semibold pl-3 pr-7 py-1 rounded-full border transition-all duration-200 focus:outline-hidden focus:ring-2 focus:ring-offset-1 shadow-2xs ${
                            p.paymentStatus === "paid"
                              ? "bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100/90 focus:ring-emerald-400"
                              : p.paymentStatus === "pending"
                              ? "bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100/90 focus:ring-amber-400"
                              : p.paymentStatus === "failed"
                              ? "bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100/90 focus:ring-rose-400"
                              : "bg-cyan-50 text-cyan-800 border-cyan-300 hover:bg-cyan-100/90 focus:ring-cyan-400"
                          } ${updatingId === p.id ? "opacity-60 cursor-wait" : ""}`}
                        >
                          <option value="pending">● Pending</option>
                          <option value="paid">● Lunas (Paid)</option>
                          <option value="failed">● Gagal (Failed)</option>
                          <option value="refunded">● Dikembalikan</option>
                        </select>
                        <ChevronDown className="w-3 h-3 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none opacity-60 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </td>

                    <td className="p-3.5 text-[#766F70] text-[11px]">
                      {p.paidAt ? formatDateTimeIndo(p.paidAt) : formatDateTimeIndo(p.createdAt)}
                    </td>

                    <td className="p-3.5 pr-6 text-right">
                      <Link
                        href={`/admin/bookings/${p.bookingId}`}
                        className="px-3 py-1.5 rounded-lg border border-[#DED8D2] hover:bg-[#F7F5F0] text-xs font-semibold text-[#5A294F] transition inline-flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Detail</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

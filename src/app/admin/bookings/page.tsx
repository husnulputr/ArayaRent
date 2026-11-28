"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  Clock,
  RotateCcw,
  User,
  CreditCard,
  Printer,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Sparkles,
  Radio,
} from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";
import EmptyState from "@/components/admin/EmptyState";
import { getBookings, updateBookingStatus } from "@/lib/data-layer/store";
import { useRealtimeSync } from "@/lib/data-layer/useRealtimeSync";
import { Booking } from "@/types";
import { formatRupiah, formatDateIndo } from "@/lib/utils/formatters";

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [bookingStatus, setBookingStatus] = useState("all");
  const [paymentStatus, setPaymentStatus] = useState("all");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const loadBookings = async (silent = false) => {
    if (!silent) setIsLoading(true);
    const data = await getBookings({
      search,
      bookingStatus,
      paymentStatus,
    });
    setBookings(data);
    if (!silent) setIsLoading(false);
  };

  useEffect(() => {
    loadBookings();
  }, [search, bookingStatus, paymentStatus]);

  // Universal Real-time listener for incoming orders and status updates
  useRealtimeSync(() => {
    loadBookings(true);
  });

  // Background silent polling every 4 seconds to guarantee instant multi-device sync
  useEffect(() => {
    const timer = setInterval(() => {
      loadBookings(true);
    }, 4000);
    return () => clearInterval(timer);
  }, [search, bookingStatus, paymentStatus]);

  const handleUpdateBookingStatus = async (
    bookingId: string,
    bookingNumber: string,
    newStatus: Booking["bookingStatus"]
  ) => {
    setUpdatingId(bookingId);
    // 1. Optimistic instant local update
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, bookingStatus: newStatus } : b))
    );
    showToast(`Status booking ${bookingNumber} diperbarui ke "${newStatus.toUpperCase()}" (Realtime ke Frontend)`);

    try {
      await updateBookingStatus(bookingId, { bookingStatus: newStatus });
    } catch (err) {
      console.error("Gagal update booking status:", err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleUpdatePaymentStatus = async (
    bookingId: string,
    bookingNumber: string,
    newStatus: Booking["paymentStatus"]
  ) => {
    setUpdatingId(bookingId);
    // 1. Optimistic instant local update
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, paymentStatus: newStatus } : b))
    );
    showToast(`Status pembayaran ${bookingNumber} diperbarui ke "${newStatus.toUpperCase()}" (Realtime ke Frontend)`);

    try {
      await updateBookingStatus(bookingId, { paymentStatus: newStatus });
    } catch (err) {
      console.error("Gagal update payment status:", err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleResetFilters = () => {
    setSearch("");
    setBookingStatus("all");
    setPaymentStatus("all");
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#292526]">
            Booking Penyewaan Busana
          </h1>
          <p className="text-xs sm:text-sm text-[#766F70] mt-1">
            Kelola pesanan sewa pelanggan, konfirmasi pembayaran, dan jadwal serah terima pakaian
          </p>
        </div>

        {/* Real-time Indicator Pill */}
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Realtime Sync Aktif</span>
          </span>
        </div>
      </div>

      {/* Floating Real-time Feedback Toast */}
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

      {/* Filters Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-[#DED8D2] shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nomor booking atau nama pelanggan..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs bg-[#F7F5F0]/40"
            />
          </div>

          <div>
            <select
              value={bookingStatus}
              onChange={(e) => setBookingStatus(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs bg-white"
            >
              <option value="all">Semua Status Booking</option>
              <option value="pending">Pending (Menunggu)</option>
              <option value="confirmed">Confirmed (Dikonfirmasi)</option>
              <option value="ongoing">Ongoing (Sedang Disewa)</option>
              <option value="completed">Completed (Selesai)</option>
              <option value="cancelled">Cancelled (Dibatalkan)</option>
            </select>
          </div>

          <div>
            <select
              value={paymentStatus}
              onChange={(e) => setPaymentStatus(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs bg-white"
            >
              <option value="all">Semua Status Pembayaran</option>
              <option value="paid">Paid (Lunas)</option>
              <option value="pending">Pending (Menunggu Pembayaran)</option>
              <option value="failed">Failed (Gagal)</option>
              <option value="refunded">Refunded (Dikembalikan)</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-[#766F70] pt-2 border-t border-[#DED8D2]/50">
          <span>
            Menampilkan <strong className="text-[#292526]">{bookings.length}</strong> pesanan sewa
          </span>

          {(search || bookingStatus !== "all" || paymentStatus !== "all") && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-[#5A294F] font-semibold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filter</span>
            </button>
          )}
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-3xl border border-[#DED8D2] shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-xs text-[#766F70]">
            <div className="w-7 h-7 border-3 border-[#5A294F]/20 border-t-[#5A294F] rounded-full animate-spin mx-auto mb-2" />
            <span>Memuat data transaksi booking...</span>
          </div>
        ) : bookings.length === 0 ? (
          <EmptyState
            title="Tidak Ada Booking Ditemukan"
            description="Tidak ada pesanan sewa yang cocok dengan kriteria filter Anda."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F5F0] text-[#766F70] uppercase font-bold text-[10px] border-b border-[#DED8D2]">
                <tr>
                  <th className="p-3.5 pl-6">No. Booking & Tgl</th>
                  <th className="p-3.5">Pelanggan</th>
                  <th className="p-3.5">Busana & Unit</th>
                  <th className="p-3.5">Jadwal Sewa</th>
                  <th className="p-3.5">Total Biaya</th>
                  <th className="p-3.5">Pembayaran</th>
                  <th className="p-3.5">Status Booking</th>
                  <th className="p-3.5 pr-6 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DED8D2]/60">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-stone-50 transition">
                    {/* Booking Number */}
                    <td className="p-3.5 pl-6">
                      <Link
                        href={`/admin/bookings/${b.id}`}
                        className="font-bold text-[#5A294F] hover:underline"
                      >
                        {b.bookingNumber}
                      </Link>
                      <div className="text-[11px] text-[#766F70]">
                        {formatDateIndo(b.createdAt)}
                      </div>
                    </td>

                    {/* Customer */}
                    <td className="p-3.5">
                      <div className="font-semibold text-[#292526]">{b.customerName}</div>
                      <div className="text-[11px] text-[#766F70]">{b.customerPhone}</div>
                    </td>

                    {/* Product & Unit */}
                    <td className="p-3.5">
                      <div className="font-medium text-[#292526] line-clamp-1">
                        {b.items?.[0]?.productName || "Paket Busana"}
                      </div>
                      <div className="text-[11px] text-[#766F70]">
                        Ukuran: {b.items?.[0]?.size || "M"}
                        {b.items?.[0]?.inventoryCode && ` (${b.items[0].inventoryCode})`}
                      </div>
                    </td>

                    {/* Dates */}
                    <td className="p-3.5">
                      <div className="text-[#292526] font-medium">
                        {formatDateIndo(b.startDate)}
                      </div>
                      <div className="text-[11px] text-[#766F70]">
                        s/d {formatDateIndo(b.endDate)} ({b.durationDays} hari)
                      </div>
                    </td>

                    {/* Total Amount */}
                    <td className="p-3.5">
                      <div className="font-bold text-[#292526]">{formatRupiah(b.totalAmount)}</div>
                      <div className="text-[10px] text-[#766F70]">
                        DP: {formatRupiah(b.depositAmount)}
                      </div>
                    </td>

                    {/* Payment Status Dropdown Selector */}
                    <td className="p-3.5">
                      <div className="relative inline-block group">
                        <select
                          value={b.paymentStatus}
                          onChange={(e) =>
                            handleUpdatePaymentStatus(
                              b.id,
                              b.bookingNumber,
                              e.target.value as Booking["paymentStatus"]
                            )
                          }
                          disabled={updatingId === b.id}
                          aria-label="Ubah status pembayaran"
                          className={`appearance-none cursor-pointer text-[11px] font-semibold pl-3 pr-7 py-1 rounded-full border transition-all duration-200 focus:outline-hidden focus:ring-2 focus:ring-offset-1 shadow-2xs ${
                            b.paymentStatus === "paid"
                              ? "bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100/90 focus:ring-emerald-400"
                              : b.paymentStatus === "pending"
                              ? "bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100/90 focus:ring-amber-400"
                              : b.paymentStatus === "failed"
                              ? "bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100/90 focus:ring-rose-400"
                              : "bg-cyan-50 text-cyan-800 border-cyan-300 hover:bg-cyan-100/90 focus:ring-cyan-400"
                          } ${updatingId === b.id ? "opacity-60 cursor-wait" : ""}`}
                        >
                          <option value="pending">● Pending</option>
                          <option value="paid">● Lunas (Paid)</option>
                          <option value="failed">● Gagal (Failed)</option>
                          <option value="refunded">● Dikembalikan</option>
                        </select>
                        <ChevronDown className="w-3 h-3 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none opacity-60 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </td>

                    {/* Booking Status Dropdown Selector */}
                    <td className="p-3.5">
                      <div className="relative inline-block group">
                        <select
                          value={b.bookingStatus}
                          onChange={(e) =>
                            handleUpdateBookingStatus(
                              b.id,
                              b.bookingNumber,
                              e.target.value as Booking["bookingStatus"]
                            )
                          }
                          disabled={updatingId === b.id}
                          aria-label="Ubah status booking"
                          className={`appearance-none cursor-pointer text-[11px] font-semibold pl-3 pr-7 py-1 rounded-full border transition-all duration-200 focus:outline-hidden focus:ring-2 focus:ring-offset-1 shadow-2xs ${
                            b.bookingStatus === "confirmed"
                              ? "bg-blue-50 text-blue-800 border-blue-300 hover:bg-blue-100/90 focus:ring-blue-400"
                              : b.bookingStatus === "ongoing"
                              ? "bg-purple-50 text-[#5A294F] border-purple-300 hover:bg-purple-100/90 focus:ring-purple-400"
                              : b.bookingStatus === "completed"
                              ? "bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100/90 focus:ring-emerald-400"
                              : b.bookingStatus === "cancelled"
                              ? "bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100/90 focus:ring-rose-400"
                              : "bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100/90 focus:ring-amber-400"
                          } ${updatingId === b.id ? "opacity-60 cursor-wait" : ""}`}
                        >
                          <option value="pending">● Pending</option>
                          <option value="confirmed">● Dikonfirmasi</option>
                          <option value="ongoing">● Sedang Disewa</option>
                          <option value="completed">● Selesai</option>
                          <option value="cancelled">● Dibatalkan</option>
                        </select>
                        <ChevronDown className="w-3 h-3 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none opacity-60 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="p-3.5 pr-6 text-right">
                      <Link
                        href={`/admin/bookings/${b.id}`}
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

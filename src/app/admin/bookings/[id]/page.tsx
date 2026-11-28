"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarCheck,
  User,
  Phone,
  Mail,
  Printer,
  CheckCircle2,
  AlertCircle,
  FileText,
  Save,
  Calendar,
  Ban,
  Check,
  Eye,
  RefreshCw,
  MessageCircle,
  RotateCcw,
  MapPin,
  ExternalLink,
} from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";
import {
  getBookingById,
  updateBookingStatus,
  rescheduleBookingAtomic,
  cancelBookingAtomic,
  verifyPaymentProof,
} from "@/lib/data-layer/store";
import { useRealtimeSync } from "@/lib/data-layer/useRealtimeSync";
import {
  generateBookingConfirmedMessage,
  generatePickupReadyMessage,
  generateReturnReminderMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp/notifications";
import { Booking } from "@/types";
import { formatRupiah, formatDateIndo, ARAYA_GOOGLE_MAPS_URL } from "@/lib/utils/formatters";

function BookingDetailContent({ id: propId }: { id?: string }) {
  const routeParams = useParams();
  const rawParamId = Array.isArray(routeParams?.id) ? routeParams.id[0] : routeParams?.id;
  const id = propId || rawParamId || "";

  const [booking, setBooking] = useState<Booking | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Status edit state
  const [targetBookingStatus, setTargetBookingStatus] = useState<Booking["bookingStatus"]>("pending");
  const [targetPaymentStatus, setTargetPaymentStatus] = useState<Booking["paymentStatus"]>("pending");
  const [adminNotes, setAdminNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Reschedule & Operations Modals
  const [isRescheduleOpen, setIsRescheduleOpen] = useState(false);
  const [newStartDate, setNewStartDate] = useState("");
  const [newEndDate, setNewEndDate] = useState("");
  const [isRescheduling, setIsRescheduling] = useState(false);
  const [previewProofModal, setPreviewProofModal] = useState<string | null>(null);

  const loadBooking = () => {
    if (id) {
      getBookingById(id).then((b) => {
        setBooking(b);
        if (b) {
          setTargetBookingStatus(b.bookingStatus);
          setTargetPaymentStatus(b.paymentStatus);
          setAdminNotes(b.adminNotes || "");
          // Pastikan format YYYY-MM-DD untuk input date HTML5
          const safeStart = (b.startDate || "").split("T")[0];
          const safeEnd = (b.endDate || "").split("T")[0];
          setNewStartDate(safeStart);
          setNewEndDate(safeEnd);
        }
        setIsLoading(false);
      });
    }
  };

  useEffect(() => {
    if (id) {
      loadBooking();
    }
  }, [id]);

  // Universal Real-time booking detail sync
  useRealtimeSync(() => {
    loadBooking();
  });

  const handleVerifyProof = async () => {
    if (!booking) return;
    if (!confirm("Konfirmasi verifikasi bahwa dana transfer sudah masuk ke rekening butik?")) return;

    setIsSaving(true);
    const res = await verifyPaymentProof(booking.id, "Staf Kasir Makassar", "Diverifikasi valid");
    setIsSaving(false);

    if (res.success && res.booking) {
      setBooking(res.booking);
      setTargetPaymentStatus("paid");
      setTargetBookingStatus("confirmed");
      setFeedback({ type: "success", text: "Pembayaran berhasil diverifikasi dan pesanan terkonfirmasi!" });
    } else {
      setFeedback({ type: "error", text: res.error || "Gagal memverifikasi pembayaran." });
    }
  };

  const handleReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!booking) return;
    if (newEndDate < newStartDate) {
      alert("Tanggal pengembalian tidak boleh sebelum tanggal mulai sewa.");
      return;
    }

    setIsRescheduling(true);
    const res = await rescheduleBookingAtomic(booking.id, newStartDate, newEndDate, "Staf Operasional Makassar");
    setIsRescheduling(false);

    if (res.success && res.booking) {
      setBooking(res.booking);
      setIsRescheduleOpen(false);
      setFeedback({ type: "success", text: `Jadwal sewa berhasil diubah ke ${newStartDate} s/d ${newEndDate}!` });
    } else {
      alert(res.error || "Gagal mengubah jadwal sewa.");
    }
  };

  const handleCancel = async () => {
    if (!booking) return;
    const reason = prompt("Masukkan alasan pembatalan pemesanan sewa:", "Permintaan pelanggan / jadwal bentrok");
    if (!reason) return;

    setIsSaving(true);
    const res = await cancelBookingAtomic(booking.id, reason, "Staf Operasional Makassar");
    setIsSaving(false);

    if (res.success && res.booking) {
      setBooking(res.booking);
      setTargetBookingStatus("cancelled");
      setFeedback({ type: "success", text: "Booking berhasil dibatalkan dan unit fisik dikembalikan ke status Tersedia." });
    } else {
      setFeedback({ type: "error", text: res.error || "Gagal membatalkan booking." });
    }
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!booking) return;

    setIsSaving(true);
    setFeedback(null);

    const res = await updateBookingStatus(booking.id, {
      bookingStatus: targetBookingStatus,
      paymentStatus: targetPaymentStatus,
      adminNotes,
    });

    setIsSaving(false);
    if (res.success && res.booking) {
      setBooking(res.booking);
      setFeedback({ type: "success", text: "Status booking berhasil diperbarui!" });
      setTimeout(() => setFeedback(null), 3000);
    } else {
      setFeedback({ type: "error", text: res.error || "Gagal memperbarui status booking." });
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="p-12 text-center text-xs text-[#766F70]">
        <div className="w-8 h-8 border-3 border-[#5A294F]/20 border-t-[#5A294F] rounded-full animate-spin mx-auto mb-2" />
        <span>Memuat detail booking...</span>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="p-12 text-center bg-white rounded-3xl border border-[#DED8D2] max-w-lg mx-auto">
        <h2 className="font-serif text-lg font-bold text-[#292526]">Booking Tidak Ditemukan</h2>
        <Link
          href="/admin/bookings"
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#5A294F] text-white text-xs font-semibold"
        >
          &larr; Kembali ke Daftar Booking
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16 print:p-0 print:space-y-4 print:max-w-none">
      {/* Printable Letterhead (Only visible during window.print) */}
      <div className="hidden print:block pb-4 mb-4 border-b-2 border-stone-800 text-center">
        <h1 className="font-serif text-2xl font-bold tracking-wider text-stone-900">
          ARAYA OFFICIAL MAKASSAR
        </h1>
        <p className="text-xs text-stone-600 mt-1">
          Sistem Informasi Penyewaan Busana Adat Bugis-Makassar & Gaun Pesta Eksklusif
        </p>
        <p className="text-[11px] text-stone-500">
          Jl. Swadaya, Masale, Kec. Panakkukang, Kota Makassar, Sulawesi Selatan • WhatsApp: +62 811-4101-4877 (Admin Araya) • Instagram: @arayaofficial.id
        </p>
        <div className="mt-3 pt-2 border-t border-stone-300 flex items-center justify-between text-xs font-bold text-stone-800">
          <span>SURAT PERJANJIAN SEWA & INVOICE RESMI</span>
          <span>NO: {booking.bookingNumber}</span>
        </div>
      </div>

      {/* Top Header (Screen Only) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#DED8D2] print:hidden">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/bookings"
            className="p-2 rounded-xl border border-[#DED8D2] hover:bg-stone-50 transition text-[#292526]"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-[#5A294F]">
                {booking.bookingNumber}
              </span>
              <StatusBadge status={booking.bookingStatus} />
              <StatusBadge status={booking.paymentStatus} />
            </div>
            <p className="text-xs text-[#766F70] mt-0.5">
              Dibuat pada {formatDateIndo(booking.createdAt)}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handlePrint}
          className="px-4 py-2 rounded-xl border border-[#DED8D2] bg-white hover:bg-stone-50 text-xs font-semibold text-[#292526] transition shadow-xs flex items-center gap-2 cursor-pointer"
        >
          <Printer className="w-4 h-4 text-[#5A294F]" />
          <span>Cetak Surat Sewa / Invoice</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-2xl text-xs flex items-center gap-2 border print:hidden ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          )}
          <span className="font-medium">{feedback.text}</span>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Customer & Delivery Details */}
        <div className="space-y-6">
          {/* Customer Card */}
          <div className="bg-white rounded-3xl p-6 border border-[#DED8D2] shadow-xs space-y-4">
            <h2 className="font-serif text-base font-bold text-[#292526] flex items-center gap-2">
              <User className="w-4 h-4 text-[#5A294F]" />
              Data Penyewa
            </h2>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-[#766F70] block text-[11px]">Nama Lengkap:</span>
                <span className="font-bold text-[#292526] text-sm">{booking.customerName}</span>
              </div>

              <div>
                <span className="text-[#766F70] block text-[11px]">Nomor WhatsApp / HP:</span>
                <a
                  href={`https://wa.me/${(booking.customerPhone || "").replace(/[^0-9]/g, "")}`}
                  target="_blank"
                  className="font-bold text-[#5A294F] hover:underline flex items-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{booking.customerPhone || "-"}</span>
                </a>
              </div>

              {booking.customerEmail && (
                <div>
                  <span className="text-[#766F70] block text-[11px]">Alamat Email:</span>
                  <span className="text-[#292526] flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-stone-400" />
                    <span>{booking.customerEmail}</span>
                  </span>
                </div>
              )}

              {booking.idCardNumber && (
                <div>
                  <span className="text-[#766F70] block text-[11px]">Nomor KTP / Identitas:</span>
                  <span className="font-mono text-[#292526] bg-[#F7F5F0] px-2 py-0.5 rounded border border-[#DED8D2]">
                    {booking.idCardNumber}
                  </span>
                </div>
              )}

              <div className="pt-2 border-t border-[#DED8D2]/60">
                <span className="text-[#766F70] block text-[11px]">Metode Serah Terima:</span>
                <span className="font-semibold text-[#292526]">
                  {booking.deliveryMethod || "Pickup di Galeri (Makassar)"}
                </span>

                <div className="mt-2.5 p-3 rounded-2xl bg-ivory border border-[#DED8D2] flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-stone-700">
                    <MapPin className="w-4 h-4 text-[#5A294F] shrink-0" />
                    <div>
                      <span className="font-bold block text-[11px] text-[#292526]">Lokasi Butik Araya Official</span>
                      <span className="text-[10px] text-[#766F70]">Jl. Swadaya, Panakkukang, Makassar</span>
                    </div>
                  </div>
                  <a
                    href={ARAYA_GOOGLE_MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1.5 rounded-xl bg-[#5A294F]/10 hover:bg-[#5A294F] text-[#5A294F] hover:text-white font-semibold text-[11px] flex items-center gap-1 transition shrink-0"
                    title="Buka lokasi di Google Maps"
                  >
                    <span>Google Maps</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Quick WhatsApp Notifier Card */}
          <div className="bg-white rounded-3xl p-6 border border-[#DED8D2] shadow-xs space-y-3 print:hidden">
            <h2 className="font-serif text-sm font-bold text-[#292526] flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-emerald-600" />
              Kirim Notifikasi WhatsApp
            </h2>
            <p className="text-[11px] text-[#766F70]">
              Kirim pesan otomatis langsung ke nomor WhatsApp Kak {booking.customerName}:
            </p>

            <div className="space-y-2 pt-1">
              <a
                href={buildWhatsAppUrl(booking.customerPhone || "", generateBookingConfirmedMessage(booking))}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold flex items-center justify-between transition"
              >
                <span>1. Konfirmasi Reservasi & Rincian</span>
                <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
              </a>

              <a
                href={buildWhatsAppUrl(booking.customerPhone || "", generatePickupReadyMessage(booking))}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold flex items-center justify-between transition"
              >
                <span>2. Busana Siap Diambil</span>
                <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
              </a>

              <a
                href={buildWhatsAppUrl(booking.customerPhone || "", generateReturnReminderMessage(booking))}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold flex items-center justify-between transition"
              >
                <span>3. Pengingat Jadwal Kembali</span>
                <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
              </a>
            </div>
          </div>

          {/* Schedule Card */}
          <div className="bg-white rounded-3xl p-6 border border-[#DED8D2] shadow-xs space-y-4">
            <h2 className="font-serif text-base font-bold text-[#292526] flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-gold" />
              Jadwal Waktu Sewa
            </h2>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-2xl bg-[#F7F5F0] border border-[#DED8D2]/60">
                <span className="text-[#766F70] block text-[11px]">Mulai Sewa (Ambil):</span>
                <span className="font-bold text-[#292526] text-sm">
                  {booking.startDate ? formatDateIndo(booking.startDate) : "-"}
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-[#F7F5F0] border border-[#DED8D2]/60">
                <span className="text-[#766F70] block text-[11px]">Selesai Sewa (Balik):</span>
                <span className="font-bold text-[#5A294F] text-sm">
                  {booking.endDate ? formatDateIndo(booking.endDate) : "-"}
                </span>
              </div>

              <p className="text-[11px] text-[#766F70] italic">
                Durasi total sewa: <strong>{booking.durationDays || 3} hari</strong>
              </p>

              {/* Action buttons for Schedule */}
              <div className="pt-3 border-t border-[#DED8D2]/60 space-y-2 print:hidden">
                {/* Direct link to Return & Inspection for UMKM */}
                {(booking.bookingStatus === "ongoing" || booking.bookingStatus === "confirmed") && (
                  <Link
                    href={`/admin/returns?bookingNumber=${booking.bookingNumber}`}
                    className="w-full py-2.5 px-3 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold text-xs flex items-center justify-center gap-1.5 transition shadow-2xs"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Catat Pengembalian & Cek Aksesoris</span>
                  </Link>
                )}

                <button
                  type="button"
                  onClick={() => setIsRescheduleOpen(true)}
                  disabled={booking.bookingStatus === "completed" || booking.bookingStatus === "cancelled"}
                  className="w-full py-2 px-3 rounded-xl border border-[#5A294F] bg-[#5A294F]/5 hover:bg-[#5A294F]/10 text-[#5A294F] font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-40"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Ubah Jadwal (Reschedule)</span>
                </button>

                {booking.bookingStatus !== "cancelled" && (
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="w-full py-2 px-3 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    <span>Batalkan Booking & Lepas Unit</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Payment Proof Card (If uploaded) */}
          {booking.paymentProofUrl && (
            <div className="bg-white rounded-3xl p-6 border border-[#DED8D2] shadow-xs space-y-3">
              <h2 className="font-serif text-base font-bold text-[#292526] flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#5A294F]" />
                Bukti Transfer Pelanggan
              </h2>

              <div
                className="aspect-video w-full rounded-2xl bg-[#F7F5F0] border border-[#DED8D2] overflow-hidden relative cursor-pointer group"
                onClick={() => setPreviewProofModal(booking.paymentProofUrl || null)}
              >
                <img
                  src={booking.paymentProofUrl}
                  alt="Bukti Transfer"
                  className="w-full h-full object-contain"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-xs font-semibold gap-1">
                  <Eye className="w-4 h-4" />
                  <span>Perbesar Struk</span>
                </div>
              </div>

              {booking.paymentStatus === "pending" && (
                <button
                  type="button"
                  onClick={handleVerifyProof}
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Check className="w-4 h-4" />
                  <span>Verifikasi Lunas (Konfirmasi Transfer)</span>
                </button>
              )}

              {booking.paymentVerifiedBy && (
                <p className="text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 p-2 rounded-xl">
                  ✓ Diverifikasi oleh <strong>{booking.paymentVerifiedBy}</strong> pada{" "}
                  {formatDateIndo(booking.paymentVerifiedAt || "")}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Items, Status Workflow & Admin Notes */}
        <div className="lg:col-span-2 space-y-6">
          {/* Items Table */}
          <div className="bg-white rounded-3xl p-6 border border-[#DED8D2] shadow-xs space-y-4">
            <h2 className="font-serif text-base font-bold text-[#292526]">Rincian Pakaian yang Disewa</h2>

            <div className="border border-[#DED8D2] rounded-2xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F7F5F0] text-[#766F70] uppercase font-bold text-[10px]">
                  <tr>
                    <th className="p-3">Busana & Kode Unit</th>
                    <th className="p-3">Ukuran</th>
                    <th className="p-3">Tarif Sewa</th>
                    <th className="p-3 text-right">Deposit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DED8D2]/60">
                  {(booking.items || []).map((item) => (
                    <tr key={item.id}>
                      <td className="p-3">
                        <div className="font-bold text-[#292526]">{item.productName}</div>
                        {item.inventoryCode && (
                          <div className="font-mono text-[11px] text-[#5A294F]">
                            Unit: {item.inventoryCode}
                          </div>
                        )}
                      </td>
                      <td className="p-3 font-semibold">{item.size}</td>
                      <td className="p-3 font-bold text-[#292526]">
                        {formatRupiah(item.rentalPrice || 0)}
                      </td>
                      <td className="p-3 text-right text-[#766F70]">
                        {formatRupiah(item.deposit || 0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Total calculation summary */}
            <div className="pt-3 border-t border-[#DED8D2] space-y-1.5 text-xs text-right">
              <div className="flex justify-between">
                <span className="text-[#766F70]">Subtotal Biaya Sewa:</span>
                <span className="font-semibold text-[#292526]">
                  {formatRupiah(Math.max(0, (booking.totalAmount || 0) - (booking.depositAmount || 0)))}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#766F70]">Jaminan / Deposit:</span>
                <span className="font-semibold text-[#292526]">
                  {formatRupiah(booking.depositAmount || 0)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#DED8D2] text-sm">
                <span className="font-bold text-[#292526]">Total Tagihan:</span>
                <span className="font-sans font-bold text-base text-[#5A294F]">
                  {formatRupiah(booking.totalAmount || 0)}
                </span>
              </div>
            </div>
          </div>

          {/* Status Transition Control Card (Screen Only) */}
          <div className="bg-white rounded-3xl p-6 border border-[#DED8D2] shadow-xs space-y-4 print:hidden">
            <h2 className="font-serif text-base font-bold text-[#292526]">
              Perbarui Status Booking & Pembayaran
            </h2>

            <form onSubmit={handleUpdateStatus} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#292526] mb-1">
                    Status Operasional Booking
                  </label>
                  <select
                    value={targetBookingStatus}
                    onChange={(e) => setTargetBookingStatus(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden bg-white text-xs"
                  >
                    <option value="pending">Pending (Menunggu Persetujuan)</option>
                    <option value="confirmed">Confirmed (Disetujui/Jadwal Siap)</option>
                    <option value="ongoing">Ongoing (Pakaian Sedang Disewa)</option>
                    <option value="completed">Completed (Selesai Dikembalikan)</option>
                    <option value="cancelled">Cancelled (Dibatalkan)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#292526] mb-1">
                    Status Pembayaran
                  </label>
                  <select
                    value={targetPaymentStatus}
                    onChange={(e) => setTargetPaymentStatus(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden bg-white text-xs"
                  >
                    <option value="pending">Pending (Menunggu Pembayaran)</option>
                    <option value="paid">Paid (Lunas)</option>
                    <option value="failed">Failed (Gagal)</option>
                    <option value="refunded">Refunded (Deposit/Uang Dikembalikan)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#292526] mb-1">
                  Catatan Internal Staf Admin
                </label>
                <textarea
                  rows={3}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Instruksi penyerahan, catatan khusus fitting pelanggan, bukti transfer DP..."
                  className="w-full px-3.5 py-2 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs"
                />
              </div>

              <div className="flex items-center justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-white text-xs font-semibold transition shadow-xs flex items-center gap-2 cursor-pointer"
                >
                  {isSaving ? (
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>Simpan Perubahan Booking</span>
                </button>
              </div>
            </form>
          </div>

          {/* Printable Signature & Terms Block (Only visible during window.print) */}
          <div className="hidden print:block pt-6 border-t border-stone-300 text-xs">
            <div className="mb-4 text-[11px] text-stone-600 leading-relaxed">
              <strong>Ketentuan Sewa:</strong> Penyewa wajib menjaga keutuhan busana dan aksesoris adat. Keterlambatan pengembalian dikenakan denda Rp25.000/hari. Uang jaminan (deposit) akan dikembalikan penuh setelah pemeriksaan pengembalian busana selesai dalam kondisi baik.
            </div>
            <div className="grid grid-cols-2 gap-8 text-center pt-8">
              <div>
                <p className="text-stone-600 mb-16">Pihak Penyewa,</p>
                <p className="font-bold border-b border-stone-800 pb-1 max-w-xs mx-auto text-stone-900">
                  {booking.customerName}
                </p>
                <p className="text-[10px] text-stone-500 mt-0.5">Tanda Tangan & Nama Terang</p>
              </div>
              <div>
                <p className="text-stone-600 mb-16">Galeri Araya Official Makassar,</p>
                <p className="font-bold border-b border-stone-800 pb-1 max-w-xs mx-auto text-stone-900">
                  Staf Operasional / Kasir
                </p>
                <p className="text-[10px] text-stone-500 mt-0.5">Tanda Tangan & Cap Galeri</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RESCHEDULE MODAL */}
      {isRescheduleOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#DED8D2] pb-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#5A294F]" />
                <h3 className="font-bold text-sm text-[#292526]">Ubah Jadwal Sewa (Reschedule)</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsRescheduleOpen(false)}
                className="text-stone-400 hover:text-stone-700 font-bold"
              >
                &times;
              </button>
            </div>

            <p className="text-xs text-[#766F70]">
              Sistem akan secara atomik memeriksa benturan jadwal unit fisik pada tanggal baru sebelum menyimpan perubahan.
            </p>

            <form onSubmit={handleReschedule} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#766F70] mb-1 font-medium">Tanggal Mulai Sewa Baru:</label>
                <input
                  type="date"
                  value={newStartDate}
                  onChange={(e) => setNewStartDate(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-[#DED8D2] font-semibold text-[#292526]"
                />
              </div>

              <div>
                <label className="block text-[#766F70] mb-1 font-medium">Tanggal Selesai (Batas Pengembalian):</label>
                <input
                  type="date"
                  value={newEndDate}
                  onChange={(e) => setNewEndDate(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-[#DED8D2] font-semibold text-[#292526]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#DED8D2]">
                <button
                  type="button"
                  onClick={() => setIsRescheduleOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#DED8D2] text-[#766F70] hover:bg-stone-50 font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isRescheduling}
                  className="px-4 py-2 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-white font-semibold flex items-center gap-1.5 disabled:opacity-50"
                >
                  {isRescheduling ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  <span>Simpan Jadwal Baru</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PROOF ZOOM MODAL */}
      {previewProofModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewProofModal(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-[#DED8D2] flex items-center justify-between">
              <span className="font-bold text-xs text-[#292526]">Struk / Bukti Transfer #{booking.bookingNumber}</span>
              <button
                type="button"
                onClick={() => setPreviewProofModal(null)}
                className="text-stone-400 hover:text-stone-700 font-bold text-lg"
              >
                &times;
              </button>
            </div>
            <div className="p-4 bg-[#F7F5F0] flex items-center justify-center max-h-[70vh] overflow-y-auto">
              <img src={previewProofModal || ""} alt="Bukti Transfer" className="max-h-[60vh] object-contain rounded-xl" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface BookingDetailPageProps {
  params?: Promise<{ id: string }>;
}

export default function BookingDetailPage({ params }: BookingDetailPageProps) {
  // Support both direct Next.js 15 page params and client useParams fallback
  const resolvedId = params ? React.use(params)?.id : undefined;

  return (
    <React.Suspense
      fallback={
        <div className="p-12 text-center text-xs text-[#766F70]">
          <div className="w-8 h-8 border-3 border-[#5A294F]/20 border-t-[#5A294F] rounded-full animate-spin mx-auto mb-2" />
          <span>Memuat detail booking...</span>
        </div>
      }
    >
      <BookingDetailContent id={resolvedId} />
    </React.Suspense>
  );
}

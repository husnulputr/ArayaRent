"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Search,
  CheckCircle2,
  Clock,
  Shirt,
  Calendar,
  CreditCard,
  MapPin,
  MessageCircle,
  AlertCircle,
  Printer,
  ChevronRight,
  Sparkles,
  PackageCheck,
  Store,
  Phone,
} from "lucide-react";
import { Booking } from "@/types";
import { formatRupiah, formatDateIndo, ARAYA_GOOGLE_MAPS_URL } from "@/lib/utils/formatters";
import { buildWhatsAppUrl } from "@/lib/whatsapp/notifications";
import PrintableInvoiceModal from "./PrintableInvoiceModal";

interface TrackingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialBookingNumber?: string;
}

export default function TrackingModal({
  isOpen,
  onClose,
  initialBookingNumber = "",
}: TrackingModalProps) {
  const [query, setQuery] = useState(initialBookingNumber);
  const [isSearching, setIsSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [results, setResults] = useState<Booking[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  const handleSearch = async (searchQuery = query) => {
    const q = searchQuery.trim();
    if (!q) return;

    setIsSearching(true);
    setSearched(true);
    setSelectedBooking(null);

    try {
      const res = await fetch(`/api/bookings?search=${encodeURIComponent(q)}&_t=${Date.now()}`);
      if (res.ok) {
        const data = await res.json();
        const bookings: Booking[] = data.bookings || [];
        setResults(bookings);
        if (bookings.length === 1) {
          setSelectedBooking(bookings[0]);
        }
      } else {
        setResults([]);
      }
    } catch (err) {
      console.error("Gagal melacak pesanan:", err);
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    if (initialBookingNumber) {
      setQuery(initialBookingNumber);
      handleSearch(initialBookingNumber);
    }
  }, [initialBookingNumber]);

  if (!isOpen) return null;

  const getStepProgress = (b: Booking) => {
    // Steps: 1. Booking Diterima -> 2. Pembayaran Diverifikasi -> 3. Siap Diambil / Sedang Disewa -> 4. Selesai
    if (b.bookingStatus === "cancelled") return -1;
    if (b.bookingStatus === "completed") return 4;
    if (b.bookingStatus === "ongoing") return 3;
    if (b.bookingStatus === "confirmed" || b.paymentStatus === "paid") return 2;
    return 1;
  };

  const activeBooking = selectedBooking || (results.length === 1 ? results[0] : null);
  const progressStep = activeBooking ? getStepProgress(activeBooking) : 1;

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
        <div
          className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden border border-[#DED8D2] my-auto flex flex-col max-h-[90vh]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-5 sm:p-6 bg-[#3E1D36] text-[#FFFCF7] flex items-center justify-between relative overflow-hidden shrink-0">
            <div
              className="absolute inset-0 pointer-events-none opacity-10 mix-blend-screen"
              style={{
                backgroundImage: "url('/images/araya-pattern-sm.webp')",
                backgroundRepeat: "repeat",
                backgroundSize: "200px auto",
              }}
            />
            <div className="relative z-10">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gold/20 text-gold text-[10px] font-bold uppercase tracking-wider mb-1">
                <Sparkles className="w-3 h-3" />
                <span>Pelacakan Status Real-Time</span>
              </div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold">
                Lacak Booking Sewa Busana
              </h2>
              <p className="text-xs text-[#F7F5F0]/80 mt-0.5">
                Cek status verifikasi pembayaran, persiapan busana, dan jadwal pengembalian
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="relative z-10 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search Input Bar */}
          <div className="p-4 sm:p-6 border-b border-[#DED8D2] bg-[#FAF8F5] shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSearch();
              }}
              className="flex gap-2"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ketik Nomor Booking (cth: AR-2026-004) atau No. WhatsApp..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs sm:text-sm bg-white font-medium"
                />
              </div>
              <button
                type="submit"
                disabled={isSearching}
                className="px-5 py-2.5 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-white text-xs sm:text-sm font-semibold transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSearching ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
                <span>Cari</span>
              </button>
            </form>
            <p className="text-[11px] text-[#766F70] mt-2">
              💡 Tips: Masukkan nomor booking yang tertera pada struk sewa atau nomor WhatsApp saat reservasi.
            </p>
          </div>

          {/* Modal Body / Results */}
          <div className="p-4 sm:p-6 overflow-y-auto space-y-6">
            {/* Multiple Results Selector (If searching by phone) */}
            {results.length > 1 && !selectedBooking && (
              <div className="space-y-3">
                <p className="text-xs font-bold text-[#292526]">
                  Ditemukan {results.length} pesanan dengan kata kunci tersebut. Pilih salah satu:
                </p>
                <div className="space-y-2">
                  {results.map((b) => (
                    <div
                      key={b.id}
                      onClick={() => setSelectedBooking(b)}
                      className="p-3.5 rounded-2xl border border-[#DED8D2] hover:border-[#5A294F] bg-white cursor-pointer transition flex items-center justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs text-[#5A294F]">
                            {b.bookingNumber}
                          </span>
                          <span className="text-[11px] font-semibold text-[#292526]">
                            • {b.customerName}
                          </span>
                        </div>
                        <p className="text-xs text-[#766F70] mt-0.5">
                          {b.items?.[0]?.productName} ({formatDateIndo(b.startDate)})
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-stone-400" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Back Button if viewed from multi results */}
            {results.length > 1 && selectedBooking && (
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="text-xs text-[#5A294F] font-semibold hover:underline flex items-center gap-1"
              >
                &larr; Pilih pesanan lain
              </button>
            )}

            {/* Active Booking Detail View */}
            {activeBooking && (
              <div className="space-y-6">
                {/* Stepper Progress Bar */}
                {progressStep === -1 ? (
                  <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    <div>
                      <p className="font-bold text-sm">Pesanan Dibatalkan</p>
                      <p className="text-xs text-rose-700">
                        Booking #{activeBooking.bookingNumber} telah dibatalkan. Silakan hubungi admin jika ini keliru.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="bg-[#FAF8F5] p-4 sm:p-5 rounded-2xl border border-[#DED8D2]">
                    <div className="grid grid-cols-4 gap-2 relative">
                      {/* Connecting Line */}
                      <div className="absolute top-4 left-6 right-6 h-0.5 bg-[#DED8D2] z-0" />
                      <div
                        className="absolute top-4 left-6 h-0.5 bg-emerald-600 transition-all duration-500 z-0"
                        style={{
                          width: `${Math.min(100, Math.max(0, ((progressStep - 1) / 3) * 100))}%`,
                        }}
                      />

                      {/* Step 1 */}
                      <div className="flex flex-col items-center text-center relative z-10">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition ${
                            progressStep >= 1
                              ? "bg-emerald-600 text-white shadow-xs"
                              : "bg-white border-2 border-[#DED8D2] text-stone-400"
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] sm:text-[11px] font-bold text-[#292526] mt-1.5">
                          Booking Diterima
                        </span>
                        <span className="text-[9px] text-[#766F70] hidden sm:block">Tercatat di sistem</span>
                      </div>

                      {/* Step 2 */}
                      <div className="flex flex-col items-center text-center relative z-10">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition ${
                            progressStep >= 2
                              ? "bg-emerald-600 text-white shadow-xs"
                              : "bg-white border-2 border-[#DED8D2] text-stone-400"
                          }`}
                        >
                          <CreditCard className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] sm:text-[11px] font-bold text-[#292526] mt-1.5">
                          {activeBooking.paymentStatus === "paid" ? "Pembayaran Lunas" : "Menunggu Verifikasi"}
                        </span>
                        <span className="text-[9px] text-[#766F70] hidden sm:block">Bank Jago</span>
                      </div>

                      {/* Step 3 */}
                      <div className="flex flex-col items-center text-center relative z-10">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition ${
                            progressStep >= 3
                              ? "bg-purple-700 text-white shadow-xs"
                              : "bg-white border-2 border-[#DED8D2] text-stone-400"
                          }`}
                        >
                          <PackageCheck className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] sm:text-[11px] font-bold text-[#292526] mt-1.5">
                          {activeBooking.bookingStatus === "ongoing" ? "Sedang Disewa" : "Siap Diambil"}
                        </span>
                        <span className="text-[9px] text-[#766F70] hidden sm:block">Galeri Makassar</span>
                      </div>

                      {/* Step 4 */}
                      <div className="flex flex-col items-center text-center relative z-10">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition ${
                            progressStep >= 4
                              ? "bg-emerald-600 text-white shadow-xs"
                              : "bg-white border-2 border-[#DED8D2] text-stone-400"
                          }`}
                        >
                          <Store className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] sm:text-[11px] font-bold text-[#292526] mt-1.5">
                          Selesai
                        </span>
                        <span className="text-[9px] text-[#766F70] hidden sm:block">Deposit Kembali</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Booking Summary Card */}
                <div className="p-4 sm:p-5 rounded-2xl border border-[#DED8D2] bg-white space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#DED8D2]/60">
                    <div>
                      <span className="text-[11px] text-[#766F70]">Nomor Booking Resmi:</span>
                      <div className="font-mono text-base font-bold text-[#5A294F]">
                        {activeBooking.bookingNumber}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full ${
                          activeBooking.paymentStatus === "paid"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        Pembayaran: {activeBooking.paymentStatus.toUpperCase()}
                      </span>
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full ${
                          activeBooking.bookingStatus === "confirmed"
                            ? "bg-blue-100 text-blue-800"
                            : activeBooking.bookingStatus === "ongoing"
                            ? "bg-purple-100 text-purple-800"
                            : activeBooking.bookingStatus === "completed"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-stone-100 text-stone-800"
                        }`}
                      >
                        Status: {activeBooking.bookingStatus.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  {/* Customer & Items */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="text-[#766F70] block text-[11px]">Nama Penyewa:</span>
                      <span className="font-bold text-[#292526] text-sm">
                        {activeBooking.customerName}
                      </span>
                      <span className="text-[#766F70] block mt-0.5">
                        WhatsApp: {activeBooking.customerPhone}
                      </span>
                    </div>

                    <div>
                      <span className="text-[#766F70] block text-[11px]">Jadwal Sewa & Waktu Pengambilan:</span>
                      <div className="font-semibold text-[#292526]">
                        {formatDateIndo(activeBooking.startDate)} s/d {formatDateIndo(activeBooking.endDate)}
                      </div>
                      <span className="text-[11px] text-[#5A294F] font-medium">
                        Durasi sewa: {activeBooking.durationDays} hari
                      </span>
                    </div>
                  </div>

                  {/* Rented Items */}
                  <div className="pt-2">
                    <span className="text-[11px] font-bold text-[#766F70] uppercase tracking-wider block mb-2">
                      Busana yang Disewa:
                    </span>
                    <div className="space-y-2">
                      {(activeBooking.items || []).map((item) => (
                        <div
                          key={item.id}
                          className="p-3 rounded-xl bg-[#FAF8F5] border border-[#DED8D2] flex items-center justify-between text-xs"
                        >
                          <div className="flex items-center gap-2.5">
                            <Shirt className="w-4 h-4 text-[#5A294F] shrink-0" />
                            <div>
                              <p className="font-bold text-[#292526]">{item.productName}</p>
                              <p className="text-[11px] text-[#766F70]">
                                Ukuran: {item.size} {item.inventoryCode ? `• Unit: ${item.inventoryCode}` : ""}
                              </p>
                            </div>
                          </div>
                          <span className="font-bold text-[#5A294F]">
                            {formatRupiah(item.rentalPrice)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Payment Details */}
                  <div className="pt-3 border-t border-[#DED8D2] space-y-1.5 text-xs">
                    <div className="flex justify-between text-[#766F70]">
                      <span>Metode Pembayaran:</span>
                      <span className="font-semibold text-[#292526]">Bank Jago (501921981642 a/n Andi Rabiatul)</span>
                    </div>
                    <div className="flex justify-between text-[#766F70]">
                      <span>Total Biaya Sewa + Deposit:</span>
                      <span className="font-bold text-sm text-[#5A294F]">
                        {formatRupiah(activeBooking.totalAmount)}
                      </span>
                    </div>
                    {activeBooking.depositAmount > 0 && (
                      <p className="text-[11px] text-emerald-700">
                        *Termasuk uang jaminan/deposit {formatRupiah(activeBooking.depositAmount)} yang akan dikembalikan saat busana kembali dalam kondisi baik.
                      </p>
                    )}
                  </div>
                </div>

                {/* Pickup Location Info */}
                <div className="p-4 rounded-2xl bg-linear-to-r from-[#FAF8F5] to-white border border-[#DED8D2] flex items-start gap-3 text-xs">
                  <MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <span className="font-bold text-[#292526] block">Lokasi Butik & Galeri Araya Makassar:</span>
                    <p className="text-[#766F70] mt-0.5 leading-relaxed">
                      Jl. Swadaya, Masale, Kec. Panakkukang, Kota Makassar, Sulawesi Selatan.
                      <br />
                      Buka setiap hari pukul 09.00 - 20.00 WITA untuk serah terima busana & fitting.
                    </p>
                    <a
                      href={ARAYA_GOOGLE_MAPS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A294F] hover:text-royal-plum hover:underline mt-1.5"
                    >
                      <span>📍 Petunjuk Arah Google Maps &rarr;</span>
                    </a>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                  <a
                    href={buildWhatsAppUrl(
                      "6281141014877",
                      `Halo Admin Araya Official, saya ingin konfirmasi status booking *#${activeBooking.bookingNumber}* atas nama *${activeBooking.customerName}*. Terima kasih.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-2 transition shadow-xs"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Konfirmasi via WhatsApp Admin</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setShowInvoiceModal(true)}
                    className="w-full sm:w-auto py-3 px-5 rounded-xl border border-[#DED8D2] bg-white hover:bg-stone-50 text-xs font-semibold text-[#292526] flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <Printer className="w-4 h-4 text-[#5A294F]" />
                    <span>Cetak Surat Sewa / Invoice</span>
                  </button>
                </div>
              </div>
            )}

            {/* Empty Search Result */}
            {searched && !isSearching && results.length === 0 && (
              <div className="py-12 text-center space-y-3">
                <AlertCircle className="w-10 h-10 text-stone-300 mx-auto" />
                <h3 className="font-serif text-base font-bold text-[#292526]">
                  Data Booking Tidak Ditemukan
                </h3>
                <p className="text-xs text-[#766F70] max-w-sm mx-auto leading-relaxed">
                  Tidak ditemukan pesanan dengan nomor <strong>"{query}"</strong>. Pastikan format nomor booking sesuai (cth: AR-2026-004) atau hubungi admin butik.
                </p>
                <a
                  href={buildWhatsAppUrl(
                    "6281141014877",
                    `Halo Admin Araya Official, saya ingin menanyakan status pesanan saya, namun nomor booking saya lupa. Bisakah dibantu cek?`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Tanya Admin via WhatsApp</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Printable Invoice Modal Integration */}
      {showInvoiceModal && activeBooking && (
        <PrintableInvoiceModal
          isOpen={showInvoiceModal}
          onClose={() => setShowInvoiceModal(false)}
          booking={activeBooking}
          payment={null}
        />
      )}
    </>
  );
}

"use client";

import React, { useRef } from "react";
import { X, Printer, CheckCircle2, ShieldCheck, Sparkles, MapPin, Phone, Mail, Clock } from "lucide-react";
import { Booking, Payment } from "@/types";
import { formatRupiah, formatDateIndo, ARAYA_GOOGLE_MAPS_URL } from "@/lib/utils/formatters";

interface PrintableInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: Booking | null;
  payment?: Payment | null;
}

export default function PrintableInvoiceModal({
  isOpen,
  onClose,
  booking,
  payment,
}: PrintableInvoiceModalProps) {
  const printRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !booking) return null;

  const handlePrint = () => {
    window.print();
  };

  const isPaid = booking.paymentStatus === "paid";
  const isDownPayment = (booking.downPaymentAmount || 0) < booking.totalAmount && (booking.remainingBalance || 0) > 0;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop - hidden on print */}
      <div
        className="fixed inset-0 bg-text-main/75 backdrop-blur-xs transition-opacity print:hidden"
        onClick={onClose}
      />

      <div className="min-h-full flex items-center justify-center p-3 sm:p-6 print:p-0">
        <div className="relative bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-[#DED8D2] overflow-hidden z-10 my-6 print:shadow-none print:border-none print:rounded-none print:m-0 print:max-w-none">
          
          {/* Action Bar (Screen Only) */}
          <div className="bg-[#FAF8F5] border-b border-[#E8E2DA] px-6 py-4 flex items-center justify-between print:hidden">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-[#5A294F]/10 text-[#5A294F]">
                <Sparkles className="w-4 h-4 text-gold" />
              </span>
              <div>
                <h3 className="font-bold text-sm text-[#292526]">Faktur & Bukti Sewa Resmi</h3>
                <p className="text-[11px] text-[#766F70]">ARAYARENT MAKASSAR • Siap Dicetak / Disimpan PDF</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-[#FFFCF7] text-xs font-semibold shadow-xs transition cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak / PDF</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-full text-[#766F70] hover:text-[#292526] hover:bg-white transition cursor-pointer"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Printable Invoice Sheet */}
          <div ref={printRef} className="p-8 sm:p-10 font-sans text-[#292526] relative bg-[#FFFCF7] print:bg-white print:p-6">
            {/* Watermark Bugis Motifs */}
            <div
              className="absolute inset-0 pointer-events-none opacity-[0.025] mix-blend-multiply z-0 print:hidden"
              style={{
                backgroundImage: "url('/images/araya-pattern-sm.webp')",
                backgroundRepeat: "repeat",
                backgroundSize: "200px auto",
              }}
            />

            {/* Letterhead Header */}
            <div className="relative z-10 border-b-2 border-[#5A294F] pb-6 mb-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-serif font-black tracking-tight text-[#5A294F]">ARAYARENT</span>
                    <span className="text-xs tracking-[0.25em] font-sans font-bold text-gold uppercase">Makassar</span>
                  </div>
                  <p className="text-[11px] font-serif italic text-[#766F70] mt-0.5">
                    Premium Traditional Bugis-Makassar Attire & Luxury Party Gowns
                  </p>
                  <div className="text-[11px] text-[#766F70] mt-2 space-y-0.5">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3 h-3 text-[#5A294F] shrink-0" />
                      <a
                        href={ARAYA_GOOGLE_MAPS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline text-[#292526] hover:text-[#5A294F]"
                      >
                        Jl. Swadaya, Masale, Kec. Panakkukang, Kota Makassar, Sulawesi Selatan (Buka Google Maps)
                      </a>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Phone className="w-3 h-3 text-[#5A294F] shrink-0" />
                      <span>WhatsApp: +62 811-4101-4877 (Admin Araya) • Instagram: @arayaofficial.id • Email: kontak@arayarent.id</span>
                    </p>
                  </div>
                </div>

                <div className="sm:text-right">
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase mb-1.5 border border-[#5A294F]/20 bg-[#5A294F]/10 text-[#5A294F]">
                    {isPaid ? "FAKTUR LUNAS (PAID)" : isDownPayment ? "FAKTUR DP 50%" : "FAKTUR RESERVASI"}
                  </span>
                  <p className="font-mono text-sm font-bold text-[#292526]">
                    NO. {booking.bookingNumber}
                  </p>
                  <p className="text-[11px] text-[#766F70] mt-0.5">
                    Tanggal: {new Date(booking.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
            </div>

            {/* Customer & Rental Period Metadata */}
            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 bg-white p-4 rounded-2xl border border-[#DED8D2] print:border-gray-300 text-xs">
              <div>
                <h4 className="font-bold text-[#5A294F] uppercase text-[10px] tracking-wider mb-1.5">
                  Data Penyewa:
                </h4>
                <p className="font-bold text-sm text-[#292526]">{booking.customerName}</p>
                <p className="text-[#766F70] mt-0.5">WhatsApp: {booking.customerPhone}</p>
                {booking.customerEmail && <p className="text-[#766F70]">Email: {booking.customerEmail}</p>}
                <p className="text-[#766F70] mt-1">
                  Pengambilan: <strong className="text-[#292526]">{booking.deliveryMethod}</strong>
                </p>
                {booking.deliveryAddress && (
                  <p className="text-[#766F70] text-[11px] mt-0.5">Alamat: {booking.deliveryAddress}</p>
                )}
              </div>

              <div>
                <h4 className="font-bold text-[#5A294F] uppercase text-[10px] tracking-wider mb-1.5">
                  Periode Sewa & Pembayaran:
                </h4>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-[#766F70]">Mulai Sewa / Ambil:</span>
                    <strong className="text-[#292526]">{booking.startDate}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#766F70]">Batas Pengembalian:</span>
                    <strong className="text-[#5A294F]">{booking.endDate} (Maks. 18:00 WITA)</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#766F70]">Durasi Sewa:</span>
                    <span className="text-[#292526]">{booking.durationDays || 3} Hari</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#766F70]">Metode Bayar:</span>
                    <span className="font-semibold text-[#292526]">
                      {payment?.provider || (booking.paymentStatus === "paid" ? "Pembayaran Terverifikasi" : "Menunggu Pelunasan")}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Items Table */}
            <div className="relative z-10 mb-6 overflow-hidden rounded-xl border border-[#DED8D2] print:border-gray-300">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#5A294F] text-[#FFFCF7]">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Busana & Kode Unit</th>
                    <th className="py-2.5 px-2 font-semibold text-center">Ukuran</th>
                    <th className="py-2.5 px-2 font-semibold text-center">Durasi</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Harga Sewa</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Deposit Jaminan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E2DA] bg-white">
                  {booking.items && booking.items.length > 0 ? (
                    booking.items.map((it, idx) => (
                      <tr key={it.id || idx}>
                        <td className="py-2.5 px-3">
                          <p className="font-bold text-[#292526]">{it.productName}</p>
                          <span className="text-[10px] text-[#766F70] font-mono">
                            Unit Fisik: {it.inventoryCode || "AUTO-ASSIGNED"}
                          </span>
                        </td>
                        <td className="py-2.5 px-2 text-center font-semibold text-[#5A294F]">
                          {it.size}
                        </td>
                        <td className="py-2.5 px-2 text-center text-[#766F70]">
                          {booking.durationDays || 3} Hari
                        </td>
                        <td className="py-2.5 px-3 text-right font-medium text-[#292526]">
                          {formatRupiah(it.rentalPrice)}
                        </td>
                        <td className="py-2.5 px-3 text-right text-[#766F70]">
                          {formatRupiah(it.deposit)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-3 px-3 text-center text-[#766F70]">
                        Rincian item sewa
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Financial Summary */}
            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
              <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8E2DA] print:border-gray-300 text-[11px] space-y-1.5">
                <h5 className="font-bold text-[#5A294F] uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Ketentuan Garansi & Dry Clean ArayaRent:
                </h5>
                <p className="text-[#766F70]">
                  • <strong>Dry Clean Gratis:</strong> Penyewa dilarang mencuci, mengeringkan, atau menyetrika suhu tinggi sendiri demi menjaga kualitas serat kain adat dan payet.
                </p>
                <p className="text-[#766F70]">
                  • <strong>Pengembalian Deposit:</strong> Deposit jaminan sebesar <strong>{formatRupiah(booking.depositAmount)}</strong> akan ditransfer/dikembalikan penuh 100% setelah unit busana diterima dan diverifikasi bebas robek/noda permanen.
                </p>
                <p className="text-[#766F70]">
                  • <strong>Fitting Cadangan:</strong> Penyesuaian size minor dapat dilakukan langsung di Galeri Butik Panakkukang.
                </p>
                <p className="text-[#766F70] pt-1 border-t border-[#E8E2DA]">
                  • <strong>Rekening Resmi Butik:</strong> Bank Jago • No. Rek: <strong className="text-[#292526] font-mono">501921981642</strong> a/n <strong className="text-[#292526]">Andi Rabiatul</strong>
                </p>
              </div>

              <div className="space-y-2 text-xs bg-white p-4 rounded-2xl border border-[#DED8D2] print:border-gray-300">
                <div className="flex justify-between text-[#766F70]">
                  <span>Total Sewa Busana:</span>
                  <span className="font-semibold text-[#292526]">
                    {formatRupiah(booking.totalAmount - (booking.depositAmount || 0) - (booking.deliveryFee || 0))}
                  </span>
                </div>
                <div className="flex justify-between text-[#766F70]">
                  <span>Deposit Jaminan (Refundable):</span>
                  <span className="font-semibold text-[#292526]">{formatRupiah(booking.depositAmount)}</span>
                </div>
                <div className="flex justify-between text-[#766F70]">
                  <span>Biaya Layanan / Kurir Makassar:</span>
                  <span className="font-semibold text-[#292526]">{formatRupiah(booking.deliveryFee || 0)}</span>
                </div>

                <div className="pt-2 border-t border-[#DED8D2] flex justify-between text-sm font-bold text-[#292526]">
                  <span>Total Nilai Transaksi:</span>
                  <span className="font-serif text-[#5A294F] text-base">{formatRupiah(booking.totalAmount)}</span>
                </div>

                {isDownPayment && (
                  <div className="pt-1 border-t border-dashed border-[#DED8D2] space-y-1 text-[11px]">
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Uang Muka / DP Terbayar:</span>
                      <span>{formatRupiah(booking.downPaymentAmount || 0)}</span>
                    </div>
                    <div className="flex justify-between text-amber-700 font-bold">
                      <span>Sisa Pelunasan saat Pengambilan:</span>
                      <span>{formatRupiah(booking.remainingBalance || 0)}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Signatures & Digital Stamp */}
            <div className="relative z-10 pt-4 border-t border-[#DED8D2] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-3">
                {/* SVG Digital Stamp */}
                <div className="w-14 h-14 rounded-full border-2 border-dashed border-[#5A294F] flex flex-col items-center justify-center text-center p-1 text-[#5A294F]">
                  <span className="text-[7px] font-bold uppercase tracking-widest leading-none">ARAYARENT</span>
                  <CheckCircle2 className="w-4 h-4 text-gold my-0.5" />
                  <span className="text-[6px] font-bold uppercase leading-none">MAKASSAR</span>
                </div>
                <div>
                  <p className="font-bold text-xs text-[#292526]">Validasi Digital Resmi ArayaRent</p>
                  <p className="text-[10px] text-[#766F70]">Dokumen ini adalah bukti transaksi yang sah tanpa cap basah manual.</p>
                </div>
              </div>

              <div className="text-right text-[11px] text-[#766F70]">
                <p>Makassar, {formatDateIndo(booking.createdAt || booking.startDate)}</p>
                <p className="font-serif font-bold text-sm text-[#5A294F] mt-1">Management Araya Official</p>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}


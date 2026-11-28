"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  RotateCcw,
  Search,
  CheckCircle2,
  AlertTriangle,
  Plus,
  X,
  Save,
  Clock,
  Sparkles,
  ClipboardCheck,
  MessageCircle,
} from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";
import EmptyState from "@/components/admin/EmptyState";
import {
  getReturns,
  getBookings,
  submitReturnInspection,
} from "@/lib/data-layer/store";
import { useRealtimeSync } from "@/lib/data-layer/useRealtimeSync";
import {
  generateReturnCompletedMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp/notifications";
import { ReturnRecord, Booking } from "@/types";
import { formatRupiah, formatDateIndo, formatDateTimeIndo } from "@/lib/utils/formatters";

const BUGIS_ACCESSORIES = [
  { id: "bando", name: "Bando / Kutu-kutu Bugis", fee: 50000 },
  { id: "kalung", name: "Kalung Rantai Rumbai Emas", fee: 75000 },
  { id: "pending", name: "Pending Emas (Ikat Pinggang)", fee: 100000 },
  { id: "gelang", name: "Gelang Kanso / Ponto Naga", fee: 35000 },
  { id: "songkok", name: "Songkok Recca / Passapu", fee: 120000 },
  { id: "saputangan", name: "Sapu Tangan Tokko", fee: 20000 },
];

function AdminReturnsContent() {
  const searchParams = useSearchParams();
  const urlBookingNumber = searchParams?.get("bookingNumber") || "";

  const [returnsList, setReturnsList] = useState<ReturnRecord[]>([]);
  const [activeBookings, setActiveBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Inspection modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [selectedItemIndex, setSelectedItemIndex] = useState(0);

  // Inspection form
  const [actualDate, setActualDate] = useState("");
  const [conditionAfter, setConditionAfter] = useState("Sempurna");
  const [missingAcc, setMissingAcc] = useState<string[]>([]);
  const [damageNotes, setDamageNotes] = useState("");
  const [lateDays, setLateDays] = useState(0);
  const [lateFee, setLateFee] = useState(0);
  const [inspectionResult, setInspectionResult] = useState<ReturnRecord["inspectionResult"]>("Sempurna");
  const [adminNotes, setAdminNotes] = useState("");
  const [statusAfter, setStatusAfter] = useState<"Available" | "Maintenance">("Available");
  const [feedback, setFeedback] = useState<string | null>(null);

  const openInspection = (booking: Booking) => {
    setSelectedBooking(booking);
    setSelectedItemIndex(0);
    const nowIso = new Date().toISOString().slice(0, 16);
    setActualDate(nowIso);
    setConditionAfter("Sempurna");
    setMissingAcc([]);
    setDamageNotes("");

    // Calculate late days automatically
    const expectedEnd = new Date(booking.endDate);
    const today = new Date();
    const diffTime = today.getTime() - expectedEnd.getTime();
    const calcLate = diffTime > 0 ? Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24))) : 0;

    setLateDays(calcLate);
    setLateFee(calcLate * 25000);
    setInspectionResult(calcLate > 0 ? "Denda Keterlambatan" : "Sempurna");
    setStatusAfter("Available");
    setAdminNotes(`Pengembalian booking #${booking.bookingNumber}`);
    setIsModalOpen(true);
  };

  const loadData = async () => {
    setIsLoading(true);
    const [rData, bData] = await Promise.all([getReturns(), getBookings()]);
    setReturnsList(rData);
    // Active bookings that can be inspected
    const active = bData.filter((b) => b.bookingStatus === "ongoing" || b.bookingStatus === "confirmed");
    setActiveBookings(active);
    setIsLoading(false);

    // Auto-detect ?bookingNumber query param from dashboard / booking detail
    if (urlBookingNumber) {
      setSearch(urlBookingNumber);
      const target = bData.find(
        (b) => b.bookingNumber.toLowerCase() === urlBookingNumber.toLowerCase()
      );
      if (target) {
        openInspection(target);
      }
    }
  };

  useEffect(() => {
    setActualDate(new Date().toISOString().slice(0, 16));
    loadData();
  }, []);

  // Universal Real-time returns & bookings sync
  useRealtimeSync(() => {
    loadData();
  });

  const handleLateDaysChange = (days: number) => {
    setLateDays(days);
    setLateFee(days * 25000); // Rp25.000 / day late fee
    if (days > 0 && inspectionResult === "Sempurna") {
      setInspectionResult("Denda Keterlambatan");
    }
  };

  const handleConditionChange = (cond: string) => {
    setConditionAfter(cond);
    if (cond === "Kerusakan Ringan" || cond === "Kerusakan Berat") {
      setInspectionResult("Kerusakan Ringan");
      setStatusAfter("Maintenance"); // Send to maintenance
    } else {
      setStatusAfter("Available");
    }
  };

  const handleSubmitInspection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBooking) return;

    const item = selectedBooking.items[selectedItemIndex] || selectedBooking.items[0];

    const res = await submitReturnInspection({
      bookingId: selectedBooking.id,
      bookingNumber: selectedBooking.bookingNumber,
      customerName: selectedBooking.customerName,
      productName: item?.productName || "Busana Adat",
      inventoryCode: item?.inventoryCode || "BDO-010-M-01",
      actualReturnDate: new Date(actualDate).toISOString(),
      conditionAfter,
      missingAccessories: missingAcc,
      damageNotes,
      lateDays,
      lateFeeAssessed: lateFee,
      inspectionResult,
      adminNotes,
      statusAfter,
    });

    if (res.success) {
      setFeedback(`Inspeksi pengembalian booking #${selectedBooking.bookingNumber} berhasil dicatat.`);
      setIsModalOpen(false);
      loadData();
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const filtered = returnsList.filter(
    (r) =>
      r.bookingNumber.toLowerCase().includes(search.toLowerCase()) ||
      r.customerName.toLowerCase().includes(search.toLowerCase()) ||
      r.productName.toLowerCase().includes(search.toLowerCase()) ||
      r.inventoryCode.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#292526]">
            Pengembalian & Inspeksi Busana
          </h1>
          <p className="text-xs sm:text-sm text-[#766F70] mt-1">
            Pemeriksaan kondisi kain, kelengkapan aksesoris adat, dan kalkulasi denda pengembalian
          </p>
        </div>
      </div>

      {feedback && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Pending Returns Banner */}
      {activeBookings.length > 0 && (
        <div className="p-5 rounded-3xl bg-white border border-[#DED8D2] shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-base font-bold text-[#292526] flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-[#5A294F]" />
              Booking yang Sedang Disewa (Siap Diinspeksi saat Balik)
            </h2>
            <span className="text-xs font-bold text-[#5A294F] bg-[#5A294F]/10 px-2.5 py-0.5 rounded-full">
              {activeBookings.length} Busana di Luar
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {activeBookings.map((b) => (
              <div
                key={b.id}
                className="p-3.5 rounded-2xl bg-[#F7F5F0] border border-[#DED8D2] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-xs text-[#5A294F]">
                      {b.bookingNumber}
                    </span>
                    <span className="text-[10px] text-[#766F70]">
                      Batas Balik: {formatDateIndo(b.endDate)}
                    </span>
                  </div>
                  <p className="font-bold text-xs text-[#292526] mt-1">{b.customerName}</p>
                  <p className="text-[11px] text-[#766F70] line-clamp-1">
                    {b.items?.[0]?.productName} ({b.items?.[0]?.inventoryCode || "Unit"})
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openInspection(b)}
                  className="mt-3 w-full py-1.5 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-white text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  <span>Catat Pengembalian & Inspeksi</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* History Table */}
      <div className="bg-white rounded-3xl border border-[#DED8D2] shadow-xs overflow-hidden">
        <div className="p-4 border-b border-[#DED8D2] flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-md">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari riwayat pengembalian..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs bg-[#F7F5F0]/40"
            />
          </div>
          <span className="text-xs text-[#766F70]">
            Total: <strong>{filtered.length}</strong> Riwayat Pengembalian Selesai
          </span>
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-xs text-[#766F70]">
            <div className="w-7 h-7 border-3 border-[#5A294F]/20 border-t-[#5A294F] rounded-full animate-spin mx-auto mb-2" />
            <span>Memuat riwayat pengembalian...</span>
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            title="Belum Ada Pengembalian Selesai"
            description="Pengembalian yang dicatat melalui tombol inspeksi akan terekam riwayatnya di tabel ini."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F5F0] text-[#766F70] uppercase font-bold text-[10px] border-b border-[#DED8D2]">
                <tr>
                  <th className="p-3.5 pl-6">No. Booking</th>
                  <th className="p-3.5">Pelanggan</th>
                  <th className="p-3.5">Busana & Kode Unit</th>
                  <th className="p-3.5">Tanggal Kembali</th>
                  <th className="p-3.5">Kondisi Fisik</th>
                  <th className="p-3.5">Hasil Inspeksi</th>
                  <th className="p-3.5">Denda Telat</th>
                  <th className="p-3.5">Catatan Staf</th>
                  <th className="p-3.5 pr-6 text-right">Aksi WA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DED8D2]/60">
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-stone-50 transition">
                    <td className="p-3.5 pl-6 font-mono font-bold text-[#5A294F]">
                      {r.bookingNumber}
                    </td>
                    <td className="p-3.5 font-bold text-[#292526]">{r.customerName}</td>
                    <td className="p-3.5">
                      <div className="font-semibold text-[#292526]">{r.productName}</div>
                      <div className="font-mono text-[11px] text-[#766F70]">{r.inventoryCode}</div>
                    </td>
                    <td className="p-3.5 text-[#766F70]">
                      {formatDateTimeIndo(r.actualReturnDate)}
                    </td>
                    <td className="p-3.5">{r.conditionAfter}</td>
                    <td className="p-3.5">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${
                          r.inspectionResult === "Sempurna"
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : "bg-amber-50 text-amber-800 border-amber-200"
                        }`}
                      >
                        {r.inspectionResult}
                      </span>
                    </td>
                    <td className="p-3.5 font-bold text-[#292526]">
                      {r.lateFeeAssessed > 0 ? formatRupiah(r.lateFeeAssessed) : "-"}
                    </td>
                    <td className="p-3.5 text-[#766F70] max-w-xs truncate">
                      {r.adminNotes || "-"}
                    </td>
                    <td className="p-3.5 pr-6 text-right">
                      <a
                        href={buildWhatsAppUrl(
                          "081141014877",
                          `✅ *BUKTI PENGEMBALIAN SEWA — ARAYA OFFICIAL MAKASSAR*\n\nHalo Kak ${r.customerName},\nBusana sewa No. Booking: ${r.bookingNumber} telah diterima kembali.\n\n• Busana: ${r.productName} (${r.inventoryCode})\n• Hasil Inspeksi: ${r.inspectionResult}\n• Kondisi: ${r.conditionAfter}\n• Denda Keterlambatan: ${r.lateFeeAssessed > 0 ? formatRupiah(r.lateFeeAssessed) : "Rp 0 (Tepat Waktu)"}\n\nTerima kasih telah menyewa di Araya Official Makassar!`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 font-semibold text-[11px] transition"
                        title="Kirim Bukti Pengembalian via WhatsApp"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Kirim Bukti</span>
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Return Inspection Modal */}
      {isModalOpen && selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-xl bg-white rounded-3xl border border-[#DED8D2] shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-stone-400 hover:text-stone-700"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="font-serif text-lg font-bold text-[#292526] mb-1">
              Formulir Inspeksi Pengembalian Pakaian
            </h2>
            <p className="text-xs text-[#766F70] mb-4">
              Booking: <strong className="text-[#5A294F] font-mono">{selectedBooking.bookingNumber}</strong> — {selectedBooking.customerName}
            </p>

            <form onSubmit={handleSubmitInspection} className="space-y-4 text-xs">
              {/* If booking has multiple items, select which item is being inspected */}
              {selectedBooking.items.length > 1 && (
                <div className="p-3 bg-[#F7F5F0] rounded-xl border border-[#DED8D2]">
                  <label className="block font-semibold text-[#292526] mb-1.5">
                    Pilih Item Busana yang Diinspeksi ({selectedBooking.items.length} item):
                  </label>
                  <select
                    value={selectedItemIndex}
                    onChange={(e) => setSelectedItemIndex(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-[#DED8D2] bg-white font-medium"
                  >
                    {selectedBooking.items.map((it, idx) => (
                      <option key={it.id || idx} value={idx}>
                        {it.productName} — Ukuran {it.size} ({it.inventoryCode || "Unit Standar"})
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#292526] mb-1">
                    Waktu Pengembalian Aktual
                  </label>
                  <input
                    type="datetime-local"
                    value={actualDate}
                    onChange={(e) => setActualDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DED8D2] text-xs"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#292526] mb-1">
                    Kondisi Fisik Kain Setelah Sewa
                  </label>
                  <select
                    value={conditionAfter}
                    onChange={(e) => handleConditionChange(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DED8D2] text-xs bg-white"
                  >
                    <option value="Sempurna">Sempurna (Bersih / Mulus)</option>
                    <option value="Baik">Baik (Sedikit Noda Ringan)</option>
                    <option value="Kerusakan Ringan">Kerusakan Ringan (Kancing Lepas / Jahitan)</option>
                    <option value="Kerusakan Berat">Kerusakan Berat (Robek / Noda Permanen)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#292526] mb-1">
                    Jumlah Hari Keterlambatan
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={lateDays}
                    onChange={(e) => handleLateDaysChange(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-[#DED8D2] text-xs"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#292526] mb-1">
                    Denda Keterlambatan Dikenakan
                  </label>
                  <div className="px-3 py-2 rounded-xl border border-[#DED8D2] bg-[#F7F5F0] font-bold text-red-700">
                    {formatRupiah(lateFee)}
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#292526] mb-1">
                  Hasil Kesimpulan Inspeksi
                </label>
                <select
                  value={inspectionResult}
                  onChange={(e) => setInspectionResult(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-[#DED8D2] text-xs bg-white"
                >
                  <option value="Sempurna">Sempurna (Deposit Kembali Penuh)</option>
                  <option value="Denda Keterlambatan">Denda Keterlambatan (Potong Deposit)</option>
                  <option value="Kerusakan Ringan">Kerusakan Ringan (Perlu Reparasi Staf)</option>
                  <option value="Aksesoris Hilang">Aksesoris Hilang</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#292526] mb-1">
                  Status Unit Inventaris Setelah Balik
                </label>
                <select
                  value={statusAfter}
                  onChange={(e) => setStatusAfter(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-[#DED8D2] text-xs bg-white"
                >
                  <option value="Available">Available (Langsung Siap Sewa Lagi)</option>
                  <option value="Maintenance">Maintenance (Masuk Laundry/Penjahit)</option>
                </select>
                <p className="text-[10px] text-[#766F70] mt-1">
                  Unit pakaian akan otomatis diupdate di database sesuai pilihan status di atas.
                </p>
              </div>

              <div>
                <label className="block font-semibold text-[#292526] mb-1">
                  Pemeriksaan Aksesoris Adat Bugis-Makassar:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 bg-[#F7F5F0] rounded-xl border border-[#DED8D2]">
                  {BUGIS_ACCESSORIES.map((acc) => {
                    const isMissing = missingAcc.includes(acc.name);
                    return (
                      <label key={acc.id} className="flex items-center gap-2 cursor-pointer text-xs">
                        <input
                          type="checkbox"
                          checked={isMissing}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setMissingAcc([...missingAcc, acc.name]);
                              setInspectionResult("Aksesoris Hilang");
                            } else {
                              setMissingAcc(missingAcc.filter((n) => n !== acc.name));
                            }
                          }}
                          className="rounded text-[#5A294F] focus:ring-[#5A294F]"
                        />
                        <span className={isMissing ? "text-red-700 font-semibold" : "text-[#292526]"}>
                          {acc.name} ({formatRupiah(acc.fee)})
                        </span>
                      </label>
                    );
                  })}
                </div>
                {missingAcc.length > 0 && (
                  <p className="text-[10px] text-red-600 mt-1 font-medium">
                    ⚠️ {missingAcc.length} aksesoris ditandai hilang/rusak. Nilai ganti rugi dipotong otomatis dari deposit jaminan.
                  </p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-[#292526] mb-1">
                  Catatan Kerusakan / Pemeriksaan
                </label>
                <textarea
                  rows={2}
                  value={damageNotes}
                  onChange={(e) => setDamageNotes(e.target.value)}
                  placeholder="Deskripsi robekan kain, noda lilin, aksesoris bando yang kurang, dll..."
                  className="w-full px-3 py-2 rounded-xl border border-[#DED8D2] text-xs"
                />
              </div>

              {/* Deposit Resolution Preview Box */}
              <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-1.5">
                <div className="flex items-center justify-between font-semibold text-[#292526]">
                  <span>Deposit Jaminan Tersimpan:</span>
                  <span className="font-mono text-stone-900">{formatRupiah(selectedBooking.depositAmount || 0)}</span>
                </div>
                <div className="flex items-center justify-between text-stone-600">
                  <span>Potongan Denda Keterlambatan:</span>
                  <span className="font-mono text-red-600">- {formatRupiah(lateFee)}</span>
                </div>
                {missingAcc.length > 0 && (
                  <div className="flex items-center justify-between text-stone-600">
                    <span>Potongan Aksesoris Hilang ({missingAcc.length} item):</span>
                    <span className="font-mono text-red-600">
                      - {formatRupiah(missingAcc.reduce((sum, n) => sum + (BUGIS_ACCESSORIES.find(a => a.name === n)?.fee || 0), 0))}
                    </span>
                  </div>
                )}
                {(conditionAfter === "Kerusakan Ringan" || conditionAfter === "Kerusakan Berat") && (
                  <div className="flex items-center justify-between text-stone-600">
                    <span>Potongan Biaya Kerusakan Kain:</span>
                    <span className="font-mono text-red-600">
                      - {formatRupiah(conditionAfter === "Kerusakan Ringan" ? 50000 : 150000)}
                    </span>
                  </div>
                )}
                <div className="pt-1.5 border-t border-amber-300/60 flex items-center justify-between font-bold text-xs">
                  <span className="text-[#5A294F]">Sisa Pengembalian Deposit ke Pelanggan:</span>
                  <span className="font-mono text-emerald-700 text-sm">
                    {formatRupiah(
                      Math.max(
                        0,
                        (selectedBooking.depositAmount || 0) -
                          lateFee -
                          missingAcc.reduce((sum, n) => sum + (BUGIS_ACCESSORIES.find(a => a.name === n)?.fee || 0), 0) -
                          (conditionAfter === "Kerusakan Ringan" ? 50000 : conditionAfter === "Kerusakan Berat" ? 150000 : 0)
                      )
                    )}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-[#DED8D2]/60 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#DED8D2] text-stone-600 hover:bg-stone-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-white font-semibold flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan Hasil Inspeksi & Kembalikan Pakaian</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminReturnsPage() {
  return (
    <React.Suspense
      fallback={
        <div className="p-12 text-center text-xs text-[#766F70]">
          <div className="w-8 h-8 border-3 border-[#5A294F]/20 border-t-[#5A294F] rounded-full animate-spin mx-auto mb-2" />
          <span>Memuat data pengembalian & inspeksi...</span>
        </div>
      }
    >
      <AdminReturnsContent />
    </React.Suspense>
  );
}

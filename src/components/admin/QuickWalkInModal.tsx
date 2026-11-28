"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Plus,
  ShoppingBag,
  User,
  Phone,
  Calendar,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  MapPin,
  FileText,
} from "lucide-react";
import { getProducts, createBooking, getSiteSettings } from "@/lib/data-layer/store";
import { Product, SiteSettings } from "@/types";
import { formatRupiah, formatDateIndo, addDaysToDate, calculateDaysBetween } from "@/lib/utils/formatters";

interface QuickWalkInModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function QuickWalkInModal({ isOpen, onClose, onSuccess }: QuickWalkInModalProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorFeedback, setErrorFeedback] = useState<string | null>(null);
  const [successBookingNumber, setSuccessBookingNumber] = useState<string | null>(null);

  // Form Fields
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [idCardNumber, setIdCardNumber] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [durationDays, setDurationDays] = useState(3);
  const [paymentType, setPaymentType] = useState<"full" | "dp">("full");
  const [paymentMethod, setPaymentMethod] = useState("tunai");
  const [deliveryMethod, setDeliveryMethod] = useState<"pickup" | "delivery">("pickup");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [fittingNotes, setFittingNotes] = useState("");

  useEffect(() => {
    if (isOpen) {
      const today = new Date().toISOString().slice(0, 10);
      setStartDate(today);
      setEndDate(addDaysToDate(today, 3));
      setDurationDays(3);
      setErrorFeedback(null);
      setSuccessBookingNumber(null);
      setIsLoadingProducts(true);

      Promise.all([
        getProducts({ publicationStatus: "published", pageSize: 150 }),
        getSiteSettings(),
      ]).then(([pRes, sRes]) => {
        setProducts(pRes.products || []);
        if (pRes.products && pRes.products.length > 0) {
          setSelectedProductId(pRes.products[0].id);
          setSelectedSize(pRes.products[0].sizes?.[0] || "M");
        }
        setSettings(sRes);
        setIsLoadingProducts(false);
      });
    }
  }, [isOpen]);

  const handleStartDateChange = (val: string) => {
    setStartDate(val);
    if (val) {
      // Auto-set return date to 3 days after start date by default
      const autoEnd = addDaysToDate(val, durationDays || 3);
      setEndDate(autoEnd);
    }
  };

  const handleEndDateChange = (val: string) => {
    setEndDate(val);
    if (startDate && val) {
      const diff = calculateDaysBetween(startDate, val);
      setDurationDays(diff);
    }
  };

  const handlePresetDays = (days: number) => {
    setDurationDays(days);
    if (startDate) {
      setEndDate(addDaysToDate(startDate, days));
    }
  };

  const selectedProduct = products.find((p) => p.id === selectedProductId);

  // Handle product change
  const handleProductChange = (productId: string) => {
    setSelectedProductId(productId);
    const prod = products.find((p) => p.id === productId);
    if (prod && prod.sizes && prod.sizes.length > 0) {
      setSelectedSize(prod.sizes[0]);
    }
  };

  // Pricing calculations
  const rentPrice = selectedProduct?.price || 0;
  const depositAmount = selectedProduct?.deposit || 50000;
  const courierFee = deliveryMethod === "delivery" ? 25000 : 0;
  const totalAmount = rentPrice + depositAmount + courierFee;
  const downPaymentAmount = paymentType === "dp" ? Math.round(rentPrice * 0.5) + depositAmount + courierFee : totalAmount;
  const remainingBalance = totalAmount - downPaymentAmount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      setErrorFeedback("Nama dan nomor WhatsApp pelanggan wajib diisi.");
      return;
    }
    if (!selectedProduct) {
      setErrorFeedback("Pilih busana yang akan disewa.");
      return;
    }

    setIsSubmitting(true);
    setErrorFeedback(null);

    try {
      const res = await createBooking({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerEmail: customerEmail.trim() || undefined,
        idCardNumber: idCardNumber.trim() || undefined,
        deliveryMethod: deliveryMethod === "delivery" ? "delivery" : "pickup",
        address: deliveryMethod === "delivery" ? deliveryAddress : undefined,
        paymentMethod: paymentMethod === "tunai" ? "Kasir Butik (Tunai)" : paymentMethod === "qris" ? "QRIS Instant" : "Transfer Bank",
        paymentType,
        initialPaymentStatus: "paid", // Walk-in boutique orders processed by cashier are immediately paid
        notes: fittingNotes ? `Catatan fitting walk-in: ${fittingNotes}` : "Sewa langsung via Kasir Butik Araya Official",
        startDate,
        endDate,
        durationDays: Number(durationDays) || 3,
        items: [
          {
            productId: selectedProduct.id,
            productName: selectedProduct.name,
            size: selectedSize || selectedProduct.sizes[0] || "M",
            startDate,
            endDate,
          },
        ],
      });

      if (res.success && res.booking) {
        setSuccessBookingNumber(res.booking.bookingNumber);
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 1600);
      } else {
        setErrorFeedback(res.error || "Gagal mencatat penyewaan walk-in.");
      }
    } catch (err: any) {
      setErrorFeedback(err.message || "Terjadi kendala saat memproses pesanan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-text-main/70 backdrop-blur-xs transition-opacity" onClick={onClose} />

      <div className="min-h-full flex items-center justify-center p-3 sm:p-6">
        <div className="relative bg-[#FFFCF7] rounded-3xl max-w-2xl w-full shadow-2xl border border-[#DED8D2] overflow-hidden z-10 my-6">
          {/* Header */}
          <div className="bg-linear-to-r from-[#5A294F] to-[#3E1D36] text-white p-5 sm:p-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-gold">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-lg sm:text-xl font-bold tracking-wide">
                  Catat Sewa Kasir (Walk-In)
                </h3>
                <p className="text-xs text-white/80">
                  Input pesanan langsung pelanggan datang ke Galeri Butik Araya Makassar
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Success Banner */}
          {successBookingNumber ? (
            <div className="p-8 text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="font-serif text-xl font-bold text-[#292526]">
                Penyewaan Berhasil Dicatat!
              </h4>
              <p className="text-sm text-[#766F70]">
                Nomor Booking: <span className="font-bold text-[#5A294F]">{successBookingNumber}</span>
              </p>
              <p className="text-xs text-emerald-700 bg-emerald-50 py-1.5 px-3 rounded-full inline-block">
                Unit fisik telah dialokasikan & status pembayaran Lunas.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
              {errorFeedback && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{errorFeedback}</span>
                </div>
              )}

              {/* Section 1: Customer Info */}
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-gold flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" />
                  <span>1. Data Pelanggan / Penyewa</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#292526] mb-1">
                      Nama Lengkap *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Contoh: Andi Nurhaliza"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#DED8D2] bg-white text-xs text-[#292526] focus:outline-none focus:ring-2 focus:ring-[#5A294F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#292526] mb-1">
                      Nomor WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="0812xxxxxxxx"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#DED8D2] bg-white text-xs text-[#292526] focus:outline-none focus:ring-2 focus:ring-[#5A294F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#292526] mb-1">
                      Nomor KTP / Identitas (Opsional)
                    </label>
                    <input
                      type="text"
                      value={idCardNumber}
                      onChange={(e) => setIdCardNumber(e.target.value)}
                      placeholder="7371xxxxxxxxxxxx"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#DED8D2] bg-white text-xs text-[#292526] focus:outline-none focus:ring-2 focus:ring-[#5A294F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#292526] mb-1">
                      Email (Opsional)
                    </label>
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="pelanggan@email.com"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#DED8D2] bg-white text-xs text-[#292526] focus:outline-none focus:ring-2 focus:ring-[#5A294F]"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Clothing Item & Size */}
              <div className="space-y-3 pt-2 border-t border-[#DED8D2]/60">
                <p className="text-xs font-bold uppercase tracking-wider text-gold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>2. Busana & Ukuran</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#292526] mb-1">
                      Pilih Model Busana *
                    </label>
                    {isLoadingProducts ? (
                      <div className="p-2 text-xs text-[#766F70]">Memuat koleksi busana...</div>
                    ) : (
                      <select
                        value={selectedProductId}
                        onChange={(e) => handleProductChange(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-[#DED8D2] bg-white text-xs text-[#292526] focus:outline-none focus:ring-2 focus:ring-[#5A294F]"
                      >
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({p.category}) — {formatRupiah(p.price)}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#292526] mb-1">
                      Pilih Ukuran *
                    </label>
                    <select
                      value={selectedSize}
                      onChange={(e) => setSelectedSize(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#DED8D2] bg-white text-xs text-[#292526] focus:outline-none focus:ring-2 focus:ring-[#5A294F]"
                    >
                      {selectedProduct?.sizes?.map((sz) => (
                        <option key={sz} value={sz}>
                          Ukuran {sz}
                        </option>
                      )) || <option value="All Size">All Size</option>}
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 3: Dates & Duration */}
              <div className="space-y-3 pt-2 border-t border-[#DED8D2]/60">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-gold flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>3. Jadwal Sewa</span>
                  </p>
                  <span className="text-[11px] font-semibold text-[#5A294F] bg-[#5A294F]/10 px-2.5 py-0.5 rounded-full">
                    {durationDays} Hari Sewa
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#292526] mb-1">
                      Mulai Sewa / Ambil Busana *
                    </label>
                    <input
                      type="date"
                      required
                      value={startDate}
                      onChange={(e) => handleStartDateChange(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#DED8D2] bg-white text-xs text-[#292526] focus:outline-none focus:ring-2 focus:ring-[#5A294F]"
                    />
                    <p className="text-[10px] text-stone-500 mt-1">Tanggal busana diambil / fitting awal</p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#292526] mb-1">
                      Tanggal Pengembalian Busana *
                    </label>
                    <input
                      type="date"
                      required
                      min={startDate}
                      value={endDate}
                      onChange={(e) => handleEndDateChange(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#DED8D2] bg-white text-xs text-[#292526] focus:outline-none focus:ring-2 focus:ring-[#5A294F]"
                    />
                    <p className="text-[10px] text-stone-500 mt-1">Otomatis 3 hari, dapat disesuaikan</p>
                  </div>
                </div>

                {/* Quick Presets for Cashier Convenience */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[10px] text-stone-500 font-medium mr-1">Preset Durasi:</span>
                  {[
                    { days: 3, label: "3 Hari (Standar Butik)" },
                    { days: 4, label: "4 Hari" },
                    { days: 5, label: "5 Hari" },
                    { days: 7, label: "7 Hari (1 Minggu)" },
                  ].map((preset) => (
                    <button
                      key={preset.days}
                      type="button"
                      onClick={() => handlePresetDays(preset.days)}
                      className={`text-[11px] px-2.5 py-1 rounded-lg border font-medium transition cursor-pointer ${
                        durationDays === preset.days
                          ? "bg-[#5A294F] text-white border-[#5A294F]"
                          : "bg-white text-stone-700 border-stone-200 hover:border-[#5A294F]/40"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Section 4: Payment & Delivery Method */}
              <div className="space-y-3 pt-2 border-t border-[#DED8D2]/60">
                <p className="text-xs font-bold uppercase tracking-wider text-gold flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>4. Pembayaran & Pengambilan</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#292526] mb-1">
                      Tipe Bayar
                    </label>
                    <select
                      value={paymentType}
                      onChange={(e) => setPaymentType(e.target.value as any)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#DED8D2] bg-white text-xs text-[#292526] focus:outline-none focus:ring-2 focus:ring-[#5A294F]"
                    >
                      <option value="full">Lunas Penuh (100%)</option>
                      <option value="dp">Uang Muka (DP 50%)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#292526] mb-1">
                      Metode Pembayaran
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#DED8D2] bg-white text-xs text-[#292526] focus:outline-none focus:ring-2 focus:ring-[#5A294F]"
                    >
                      <option value="transfer">Transfer Bank Jago (501921981642 a/n Andi Rabiatul)</option>
                      <option value="tunai">Kasir Butik (Tunai)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#292526] mb-1">
                      Pengambilan
                    </label>
                    <select
                      value={deliveryMethod}
                      onChange={(e) => setDeliveryMethod(e.target.value as any)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#DED8D2] bg-white text-xs text-[#292526] focus:outline-none focus:ring-2 focus:ring-[#5A294F]"
                    >
                      <option value="pickup">Ambil di Butik (Makassar)</option>
                      <option value="delivery">Kirim Kurir Kota (+Rp25.000)</option>
                    </select>
                  </div>
                </div>

                {deliveryMethod === "delivery" && (
                  <div>
                    <label className="block text-xs font-medium text-[#292526] mb-1">
                      Alamat Antar di Makassar
                    </label>
                    <input
                      type="text"
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Jalan, No. Rumah, Kelurahan/Kecamatan di Makassar"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#DED8D2] bg-white text-xs text-[#292526]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-[#292526] mb-1">
                    Catatan Fitting / Ukuran Tubuh
                  </label>
                  <input
                    type="text"
                    value={fittingNotes}
                    onChange={(e) => setFittingNotes(e.target.value)}
                    placeholder="Contoh: Pinggang dikecilkan 2 cm, aksesoris bando emas lengkap"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#DED8D2] bg-white text-xs text-[#292526]"
                  />
                </div>
              </div>

              {/* Total Calculation Card */}
              <div className="p-4 rounded-2xl bg-[#F7F5F0] border border-[#DED8D2] space-y-1.5 text-xs">
                <div className="flex justify-between text-[#766F70]">
                  <span>Biaya Sewa Busana:</span>
                  <span className="font-semibold text-[#292526]">{formatRupiah(rentPrice)}</span>
                </div>
                <div className="flex justify-between text-[#766F70]">
                  <span>Titipan Deposit Jaminan (Bisa Refund):</span>
                  <span className="font-semibold text-[#292526]">{formatRupiah(depositAmount)}</span>
                </div>
                {deliveryMethod === "delivery" && (
                  <div className="flex justify-between text-[#766F70]">
                    <span>Ongkir Kurir Makassar:</span>
                    <span className="font-semibold text-[#292526]">Rp25.000</span>
                  </div>
                )}
                <div className="pt-2 border-t border-[#DED8D2] flex justify-between text-sm font-bold text-[#5A294F]">
                  <span>Total Tagihan:</span>
                  <span>{formatRupiah(totalAmount)}</span>
                </div>
                {paymentType === "dp" && (
                  <div className="flex justify-between text-xs text-amber-700 font-semibold pt-1">
                    <span>Bayar Sekarang (DP 50% + Jaminan):</span>
                    <span>{formatRupiah(downPaymentAmount)} (Sisa: {formatRupiah(remainingBalance)})</span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="px-4 py-2.5 rounded-xl border border-[#DED8D2] text-xs font-semibold text-[#766F70] hover:bg-stone-50 transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-white text-xs font-bold transition shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Memproses...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-gold" />
                      <span>Konfirmasi & Cetak Nota</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

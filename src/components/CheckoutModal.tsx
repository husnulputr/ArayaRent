"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  CheckCircle2,
  CreditCard,
  MapPin,
  User,
  MessageCircle,
  AlertCircle,
  Loader2,
  QrCode,
  Copy,
  Check,
  Clock,
  ArrowLeft,
  ExternalLink,
  Receipt,
  UploadCloud,
  FileCheck,
  Store,
  ShieldCheck,
  Building2,
  FileText,
} from "lucide-react";
import { CartItem } from "./CartDrawer";
import {
  createBooking,
  confirmBookingPayment,
  getSiteSettings,
  syncCreatedBooking,
  broadcastStoreUpdate,
} from "@/lib/data-layer/store";
import { formatRupiah, ARAYA_GOOGLE_MAPS_URL, addDaysToDate } from "@/lib/utils/formatters";
import { Booking, Payment } from "@/types";
import PrintableInvoiceModal from "./PrintableInvoiceModal";

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onOrderSuccess: () => void;
}

type CheckoutStep = "form" | "payment" | "success";

export const OFFICIAL_BANK_ACCOUNT = {
  bankName: "Bank Jago",
  accountNumber: "501921981642",
  accountHolder: "Andi Rabiatul",
};

export default function CheckoutModal({
  isOpen,
  onClose,
  items,
  onOrderSuccess,
}: CheckoutModalProps) {
  const [step, setStep] = useState<CheckoutStep>("form");

  // Default empty form fields for fresh user entry
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    deliveryMethod: "pickup", // "pickup" | "delivery"
    address: "",
    paymentMethod: "bank_jago", // Single payment method: Transfer Bank Jago
    notes: "",
  });

  const [createdBooking, setCreatedBooking] = useState<Booking | null>(null);
  const [createdPayment, setCreatedPayment] = useState<Payment | null>(null);
  const [paymentType, setPaymentType] = useState<"full" | "dp">("full");
  const [paymentTimeStr, setPaymentTimeStr] = useState<string>("");

  // Proof upload state
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [isUploadingProof, setIsUploadingProof] = useState(false);
  const [proofError, setProofError] = useState<string | null>(null);
  const [proofSuccess, setProofSuccess] = useState(false);
  const [showPrintInvoice, setShowPrintInvoice] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [adminWhatsApp, setAdminWhatsApp] = useState("6281141014877");
  const [copiedRekening, setCopiedRekening] = useState(false);
  const [copiedAmount, setCopiedAmount] = useState(false);

  // 15-minute countdown for payment
  const [timeLeft, setTimeLeft] = useState(900); // 15:00

  // Card Form Simulation State (blank defaults)
  const [cardData, setCardData] = useState({
    number: "",
    name: "",
    expiry: "",
    cvv: "",
  });

  useEffect(() => {
    getSiteSettings().then((s) => {
      if (s?.businessProfile?.whatsapp) {
        setAdminWhatsApp(s.businessProfile.whatsapp.replace(/[^0-9]/g, ""));
      }
    });
  }, []);

  // Timer countdown while in payment step
  useEffect(() => {
    if (step !== "payment") return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [step]);

  // Reset step if closed and re-opened
  useEffect(() => {
    if (isOpen && step === "success") {
      setStep("form");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const subtotal = items.reduce((acc, item) => acc + item.product.price * (item.quantity || 1), 0);
  const totalDeposit = items.reduce((acc, item) => acc + item.product.deposit * (item.quantity || 1), 0);
  const deliveryFee = formData.deliveryMethod === "delivery" ? 25000 : 0;
  const grandTotal = subtotal + totalDeposit + deliveryFee;

  const downPaymentAmount = paymentType === "dp"
    ? Math.round(subtotal * 0.5) + totalDeposit + deliveryFee
    : grandTotal;
  const remainingBalance = grandTotal - downPaymentAmount;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTimer = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  const handleCopyRekening = () => {
    navigator.clipboard.writeText(OFFICIAL_BANK_ACCOUNT.accountNumber);
    setCopiedRekening(true);
    setTimeout(() => setCopiedRekening(false), 2000);
  };

  const handleCopyAmount = () => {
    const amount = createdBooking?.downPaymentAmount || downPaymentAmount;
    navigator.clipboard.writeText(amount.toString());
    setCopiedAmount(true);
    setTimeout(() => setCopiedAmount(false), 2000);
  };

  // STEP 1: Submit Form & Create Booking
  const handleProceedToPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setErrorMessage("Nama lengkap wajib diisi.");
      return;
    }
    if (!formData.phone.trim()) {
      setErrorMessage("Nomor WhatsApp aktif wajib diisi.");
      return;
    }
    if (formData.deliveryMethod === "delivery" && !formData.address.trim()) {
      setErrorMessage("Alamat pengiriman di Makassar wajib diisi.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: formData.name.trim(),
          customerPhone: formData.phone.trim(),
          customerEmail: formData.email.trim() || undefined,
          deliveryMethod: formData.deliveryMethod,
          address: formData.deliveryMethod === "delivery" ? formData.address.trim() : undefined,
          paymentMethod: formData.paymentMethod,
          paymentType,
          notes: formData.notes.trim() || undefined,
          startDate: items[0]?.startDate,
          endDate: items[0]?.endDate,
          durationDays: items[0]?.durationDays || 3,
          items: items.map((i) => ({
            productId: i.product.id,
            productName: i.product.name,
            size: i.size,
            startDate: i.startDate,
            endDate: i.endDate || addDaysToDate(i.startDate, i.durationDays || 3),
            durationDays: i.durationDays || i.product.rentalDurationDays || 3,
          })),
        }),
      });

      const data = await res.json();

      if (data.success && data.booking) {
        setCreatedBooking(data.booking);
        setCreatedPayment(data.payment || null);
        syncCreatedBooking(data.booking, data.payment || null);
        setTimeLeft(900);
        setStep("payment");
      } else {
        setErrorMessage(data.error || "Gagal mencatat pemesanan sewa.");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Terjadi kendala saat memproses booking.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // STEP 1.5: Upload Manual Transfer Proof
  const handleUploadProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createdBooking || !proofFile) return;

    setIsUploadingProof(true);
    setProofError(null);

    try {
      const fd = new FormData();
      fd.append("bookingNumber", createdBooking.bookingNumber);
      fd.append("file", proofFile);

      const res = await fetch("/api/payments/upload-proof", {
        method: "POST",
        body: fd,
      });

      const data = await res.json();
      if (data.success) {
        setProofSuccess(true);
        broadcastStoreUpdate("BOOKING_UPDATED", {
          bookingNumber: createdBooking.bookingNumber,
          action: "proof_uploaded",
        });
        setTimeout(() => {
          setStep("success");
          onOrderSuccess();
        }, 1500);
      } else {
        setProofError(data.error || "Gagal mengunggah bukti pembayaran.");
      }
    } catch (err: any) {
      setProofError(err.message || "Gagal mengirim bukti pembayaran.");
    } finally {
      setIsUploadingProof(false);
    }
  };

  // STEP 2: Execute & Confirm Payment
  const handleExecutePayment = async () => {
    if (!createdBooking) return;
    setIsVerifyingPayment(true);
    setErrorMessage(null);

    await new Promise((resolve) => setTimeout(resolve, 1000));

    try {
      const providerLabel = "Transfer Bank Jago (501921981642 a/n Andi Rabiatul)";

      const res = await confirmBookingPayment(createdBooking.id, {
        paymentMethod: "Transfer Bank Jago",
        provider: providerLabel,
        transactionId: `TX-JAGO-${Date.now().toString().slice(-7)}`,
      });

      if (res.success && res.booking) {
        setCreatedBooking(res.booking);
        setCreatedPayment(res.payment || null);
        syncCreatedBooking(res.booking, res.payment || null);
        setPaymentTimeStr(
          `${new Date().toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })} • ${new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })} WITA`
        );
        setStep("success");
        onOrderSuccess();
      } else {
        setErrorMessage(res.error || "Gagal memverifikasi pembayaran.");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Terjadi kendala saat konfirmasi pembayaran.");
    } finally {
      setIsVerifyingPayment(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-text-main/60 backdrop-blur-xs transition-opacity"
        onClick={() => {
          if (!isVerifyingPayment && !isSubmitting) onClose();
        }}
      />

      <div className="min-h-full flex items-center justify-center p-3 sm:p-6">
        <div className="relative bg-[#FFFCF7] rounded-3xl max-w-xl w-full shadow-2xl border border-[#DED8D2] overflow-hidden z-10 my-6 transition-all">
          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            disabled={isVerifyingPayment || isSubmitting}
            className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-white text-[#292526] hover:text-[#5A294F] flex items-center justify-center transition border border-[#DED8D2] cursor-pointer disabled:opacity-40"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" />
          </button>

          {/* ========================================================================= */}
          {/* STEP 1: FORMULIR SEWA BERSIH & RAPI */}
          {/* ========================================================================= */}
          {step === "form" && (
            <div className="p-6 sm:p-7 relative z-10">
              <div className="mb-5">
                <h2 className="font-serif text-2xl font-bold text-[#292526]">
                  Pemesanan Sewa Busana
                </h2>
                <p className="text-xs text-[#766F70] mt-0.5">
                  Lengkapi data pemesanan untuk konfirmasi busana pilihan Anda
                </p>
              </div>

              {errorMessage && (
                <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <form onSubmit={handleProceedToPayment} className="space-y-4">
                {/* Data Penyewa */}
                <div className="space-y-2.5">
                  <span className="text-[11px] font-bold text-[#5A294F] uppercase tracking-wider block">
                    Data Penyewa
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] text-[#766F70] mb-1 font-medium">
                        Nama Lengkap *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Nama lengkap Anda"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full bg-white border border-[#DED8D2] rounded-xl px-3 py-2 text-xs sm:text-sm text-[#292526] placeholder:text-stone-400 focus:border-[#5A294F] focus:outline-none transition shadow-2xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#766F70] mb-1 font-medium">
                        Nomor WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="08xxxxxxxxxx"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full bg-white border border-[#DED8D2] rounded-xl px-3 py-2 text-xs sm:text-sm text-[#292526] placeholder:text-stone-400 focus:border-[#5A294F] focus:outline-none transition shadow-2xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-[#766F70] mb-1 font-medium">
                      Email (Opsional)
                    </label>
                    <input
                      type="email"
                      placeholder="email@contoh.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-white border border-[#DED8D2] rounded-xl px-3 py-2 text-xs sm:text-sm text-[#292526] placeholder:text-stone-400 focus:border-[#5A294F] focus:outline-none transition shadow-2xs"
                    />
                  </div>
                </div>

                {/* Metode Pengambilan */}
                <div className="space-y-2 pt-1">
                  <span className="text-[11px] font-bold text-[#5A294F] uppercase tracking-wider block">
                    Metode Pengambilan
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, deliveryMethod: "pickup" })}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        formData.deliveryMethod === "pickup"
                          ? "bg-[#5A294F]/10 border-[#5A294F] text-[#5A294F]"
                          : "bg-white border-[#DED8D2] text-[#292526] hover:bg-stone-50"
                      }`}
                    >
                      <div className="font-bold text-xs flex items-center justify-between">
                        <span>Ambil di Butik</span>
                        {formData.deliveryMethod === "pickup" && <Check className="w-3.5 h-3.5" />}
                      </div>
                      <p className="text-[10px] text-[#766F70] mt-0.5">Gratis • Jl. Swadaya, Masale, Panakkukang</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, deliveryMethod: "delivery" })}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        formData.deliveryMethod === "delivery"
                          ? "bg-[#5A294F]/10 border-[#5A294F] text-[#5A294F]"
                          : "bg-white border-[#DED8D2] text-[#292526] hover:bg-stone-50"
                      }`}
                    >
                      <div className="font-bold text-xs flex items-center justify-between">
                        <span>Kirim Kurir</span>
                        {formData.deliveryMethod === "delivery" && <Check className="w-3.5 h-3.5" />}
                      </div>
                      <p className="text-[10px] text-[#766F70] mt-0.5">+Rp25.000 • Area Makassar</p>
                    </button>
                  </div>

                  {formData.deliveryMethod === "pickup" && (
                    <div className="p-2.5 rounded-xl bg-ivory border border-[#DED8D2] text-xs flex items-center justify-between mt-1">
                      <div className="flex items-center gap-1.5 text-stone-700">
                        <MapPin className="w-3.5 h-3.5 text-[#5A294F] shrink-0" />
                        <span className="text-[11px]">Butik: Jl. Swadaya, Masale, Panakkukang</span>
                      </div>
                      <a
                        href={ARAYA_GOOGLE_MAPS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] font-bold text-[#5A294F] hover:text-royal-plum hover:underline flex items-center gap-0.5 shrink-0 ml-2"
                      >
                        <span>Buka Maps</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}

                  {formData.deliveryMethod === "delivery" && (
                    <div className="pt-1">
                      <label className="block text-[11px] text-[#766F70] mb-1 font-medium">
                        Alamat Pengiriman *
                      </label>
                      <textarea
                        rows={2}
                        required
                        placeholder="Tuliskan alamat lengkap pengiriman di Makassar"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        className="w-full bg-white border border-[#DED8D2] rounded-xl px-3 py-2 text-xs sm:text-sm text-[#292526] placeholder:text-stone-400 focus:border-[#5A294F] focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                {/* Skema & Pilihan Pembayaran */}
                <div className="space-y-2 pt-1">
                  <span className="text-[11px] font-bold text-[#5A294F] uppercase tracking-wider block">
                    Skema Pembayaran
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setPaymentType("full")}
                      className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                        paymentType === "full"
                          ? "bg-[#5A294F]/10 border-[#5A294F] text-[#5A294F] font-bold"
                          : "bg-white border-[#DED8D2] text-[#292526] hover:bg-stone-50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>Lunas Penuh (100%)</span>
                        {paymentType === "full" && <Check className="w-3.5 h-3.5" />}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentType("dp")}
                      className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                        paymentType === "dp"
                          ? "bg-[#5A294F]/10 border-[#5A294F] text-[#5A294F] font-bold"
                          : "bg-white border-[#DED8D2] text-[#292526] hover:bg-stone-50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>Uang Muka / DP (50%)</span>
                        {paymentType === "dp" && <Check className="w-3.5 h-3.5" />}
                      </div>
                    </button>
                  </div>

                  <span className="text-[11px] font-bold text-[#5A294F] uppercase tracking-wider block pt-1">
                    Metode Pembayaran
                  </span>
                  <div className="p-3.5 rounded-2xl bg-white border-2 border-[#5A294F] shadow-xs flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#5A294F]/10 flex items-center justify-center text-[#5A294F] shrink-0">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-[#292526]">Transfer Bank Jago</span>
                          <span className="text-[9px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-full font-bold">
                            Rekening Resmi
                          </span>
                        </div>
                        <p className="text-[11px] text-[#766F70] mt-0.5 font-mono">
                          501921981642 • a/n Andi Rabiatul
                        </p>
                      </div>
                    </div>
                    <CheckCircle2 className="w-5 h-5 text-[#5A294F] shrink-0" />
                  </div>
                </div>

                {/* Catatan Tambahan (Opsional) */}
                <div>
                  <label className="block text-[11px] text-[#766F70] mb-1 font-medium">
                    Catatan Fitting / Acara (Opsional)
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Request fitting cadangan size L"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full bg-white border border-[#DED8D2] rounded-xl px-3 py-2 text-xs text-[#292526] placeholder:text-stone-400 focus:border-[#5A294F] focus:outline-none"
                  />
                </div>

                {/* Ringkasan Biaya Bersih */}
                <div className="p-3.5 rounded-xl bg-[#F7F5F0] border border-[#DED8D2] space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#766F70]">
                    <span>Sewa ({items.length} busana)</span>
                    <span className="font-medium text-[#292526]">{formatRupiah(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#766F70]">
                    <span>Deposit Jaminan (Refundable)</span>
                    <span className="font-medium text-[#292526]">{formatRupiah(totalDeposit)}</span>
                  </div>
                  {formData.deliveryMethod === "delivery" && (
                    <div className="flex justify-between text-[#766F70]">
                      <span>Ongkir Kurir Makassar</span>
                      <span className="font-medium text-[#292526]">{formatRupiah(deliveryFee)}</span>
                    </div>
                  )}

                  <div className="pt-2 border-t border-[#DED8D2] flex justify-between items-center text-sm font-bold text-[#292526]">
                    <span>Tagihan Sekarang:</span>
                    <span className="font-serif text-[#5A294F] text-base font-bold">
                      {formatRupiah(downPaymentAmount)}
                    </span>
                  </div>

                  {paymentType === "dp" && (
                    <div className="flex justify-between text-[11px] text-gold font-semibold pt-0.5">
                      <span>Sisa saat ambil busana:</span>
                      <span>{formatRupiah(remainingBalance)}</span>
                    </div>
                  )}
                </div>

                {/* Tombol Submit */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 px-6 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-[#FFFCF7] text-xs sm:text-sm font-semibold transition shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-gold" />
                      <span>Memproses Booking...</span>
                    </>
                  ) : (
                    <span>Lanjut ke Pembayaran ({formatRupiah(downPaymentAmount)})</span>
                  )}
                </button>
              </form>
            </div>
          )}

          {/* ========================================================================= */}
          {/* STEP 2: PROSES PEMBAYARAN RINGKAS & TO THE POINT */}
          {/* ========================================================================= */}
          {step === "payment" && (
            <div className="p-6 sm:p-7 relative z-10">
              <button
                type="button"
                onClick={() => setStep("form")}
                disabled={isVerifyingPayment}
                className="inline-flex items-center gap-1.5 text-xs text-[#766F70] hover:text-[#5A294F] font-medium mb-3 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Ubah Data</span>
              </button>

              {/* Status Header */}
              <div className="bg-[#FAF8F5] p-3 rounded-xl border border-[#E8E2DA] flex items-center justify-between mb-4 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                    Menunggu Bayar
                  </span>
                  <p className="text-[11px] text-[#766F70] mt-1">
                    No: <strong className="text-[#292526] font-mono">{createdBooking?.bookingNumber}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-1.5 text-amber-700 font-mono font-bold bg-white px-2.5 py-1 rounded-lg border border-[#DED8D2]">
                  <Clock className="w-3.5 h-3.5 text-amber-600" />
                  <span>{formattedTimer}</span>
                </div>
              </div>

              {/* Highlight Tagihan */}
              <div className="text-center py-2 mb-4">
                <span className="text-[11px] text-[#766F70] uppercase tracking-wider block font-medium">
                  Total yang Harus Dibayar
                </span>
                <div className="font-serif text-3xl font-bold text-[#5A294F] mt-0.5">
                  {formatRupiah(createdBooking?.downPaymentAmount || grandTotal)}
                </div>
              </div>

              {errorMessage && (
                <div className="mb-3 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* METODE PEMBAYARAN TUNGGAL: TRANSFER BANK JAGO */}
              <div className="bg-white rounded-2xl p-5 border border-[#DED8D2] shadow-xs space-y-4 mb-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#DED8D2]/60">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#5A294F]" />
                    <span className="font-bold text-xs text-[#292526]">Rekening Resmi Pembayaran Butik</span>
                  </div>
                  <span className="text-[11px] font-bold text-[#5A294F] bg-[#5A294F]/10 px-2.5 py-0.5 rounded-full border border-[#5A294F]/20">
                    Bank Jago
                  </span>
                </div>

                {/* Box No Rekening + Copy Button */}
                <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E8E2DA] space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-[#766F70]">
                    <span>Nomor Rekening Tujuan:</span>
                    <span className="font-semibold text-[#5A294F]">Bank Jago (Kode: 542)</span>
                  </div>

                  <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-[#DED8D2] shadow-2xs">
                    <span className="font-mono text-lg sm:text-xl font-bold text-[#292526] tracking-wider">
                      {OFFICIAL_BANK_ACCOUNT.accountNumber}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyRekening}
                      className="px-3 py-1.5 rounded-lg bg-[#5A294F] hover:bg-[#3E1D36] text-white text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 shadow-xs"
                    >
                      {copiedRekening ? <Check className="w-3.5 h-3.5 text-gold" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedRekening ? "Tersalin!" : "Salin No. Rek"}</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-0.5">
                    <span className="text-[#766F70]">Atas Nama Penerima:</span>
                    <strong className="text-[#292526] font-bold">{OFFICIAL_BANK_ACCOUNT.accountHolder}</strong>
                  </div>
                </div>

                {/* Box Jumlah Transfer Tepat + Copy Button */}
                <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[11px] text-amber-900 block font-medium">Jumlah Transfer Tepat:</span>
                    <span className="font-sans font-bold text-amber-950 text-base">
                      {formatRupiah(createdBooking?.downPaymentAmount || grandTotal)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyAmount}
                    className="px-3 py-1.5 rounded-lg bg-amber-200/80 hover:bg-amber-300 text-amber-900 font-semibold text-xs transition cursor-pointer flex items-center gap-1"
                  >
                    {copiedAmount ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedAmount ? "Tersalin!" : "Salin Jumlah"}</span>
                  </button>
                </div>
              </div>

              {/* UPLOAD STRUK (RINGKAS) */}
              <div className="p-3 bg-white rounded-xl border border-[#DED8D2] space-y-2 mb-4 text-xs">
                <span className="font-semibold text-[#292526] text-[11px] block">
                  Unggah Bukti Transfer (Opsional)
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setProofFile(e.target.files[0]);
                      }
                    }}
                    className="text-[11px] text-stone-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[10px] file:font-semibold file:bg-stone-100 hover:file:bg-stone-200 cursor-pointer"
                  />
                  {proofFile && (
                    <button
                      type="button"
                      onClick={handleUploadProof}
                      disabled={isUploadingProof}
                      className="px-3 py-1 rounded-lg bg-emerald-700 text-white text-[11px] font-semibold hover:bg-emerald-800 shrink-0"
                    >
                      {isUploadingProof ? "Mengirim..." : "Kirim Bukti"}
                    </button>
                  )}
                </div>
                {proofSuccess && <p className="text-[10px] text-emerald-700">✓ Bukti terkirim ke kasir</p>}
                {proofError && <p className="text-[10px] text-red-600">{proofError}</p>}
              </div>

              {/* TOMBOL KONFIRMASI PEMBAYARAN */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleExecutePayment}
                  disabled={isVerifyingPayment}
                  className="w-full py-3 px-6 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-[#FFFCF7] text-xs sm:text-sm font-semibold transition shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isVerifyingPayment ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-gold" />
                      <span>Memverifikasi Pembayaran...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-gold" />
                      <span>Konfirmasi Pembayaran Selesai (Sudah Transfer)</span>
                    </>
                  )}
                </button>

                {createdBooking && (
                  <a
                    href={`https://wa.me/${adminWhatsApp}?text=${encodeURIComponent(
                      `Halo Araya Makassar, saya telah melakukan transfer sewa busana ke Bank Jago (501921981642 a/n Andi Rabiatul):\n• No. Booking: ${createdBooking.bookingNumber}\n• Nama: ${createdBooking.customerName}\n• Jumlah: ${formatRupiah(createdBooking.downPaymentAmount || createdBooking.totalAmount)}\nMohon verifikasi pembayaran saya. Terima kasih!`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-3 rounded-xl border border-emerald-600 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-600" />
                    <span>Kirim Bukti Transfer ke WhatsApp Admin</span>
                  </a>
                )}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* STEP 3: SUKSES BERSIH & RAPI */}
          {/* ========================================================================= */}
          {step === "success" && (
            <div className="p-7 sm:p-8 text-center relative z-10">
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <h2 className="font-serif text-2xl font-bold text-[#292526]">
                Pemesanan Berhasil!
              </h2>
              <p className="text-xs text-[#766F70] mt-1">
                Terima kasih, <strong>{formData.name}</strong>. Busana Anda telah tercatat dalam sistem.
              </p>

              {/* Ringkasan Nota */}
              <div className="my-5 p-4 rounded-xl bg-white border border-[#DED8D2] text-xs text-left max-w-sm mx-auto space-y-2">
                <div className="flex justify-between border-b border-stone-100 pb-1.5">
                  <span className="text-[#766F70]">Nomor Booking:</span>
                  <span className="font-mono font-bold text-[#5A294F]">{createdBooking?.bookingNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#766F70]">Nama:</span>
                  <span className="font-medium text-[#292526]">{formData.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#766F70]">Metode Pembayaran:</span>
                  <span className="font-medium text-[#292526]">Transfer Bank Jago</span>
                </div>
                <div className="flex justify-between text-[11px] text-[#766F70]">
                  <span>Rekening Butik:</span>
                  <span className="font-mono text-[#5A294F] font-semibold">501921981642 (Andi Rabiatul)</span>
                </div>
                <div className="flex justify-between border-t border-stone-100 pt-1.5 font-bold text-sm">
                  <span>Total Terbayar:</span>
                  <span className="text-[#5A294F] font-serif">{formatRupiah(grandTotal)}</span>
                </div>
              </div>

              {/* Lokasi Pengambilan Busana di Butik */}
              {formData.deliveryMethod === "pickup" && (
                <div className="my-3 p-3.5 rounded-2xl bg-ivory border border-[#DED8D2] text-xs text-left max-w-sm mx-auto space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#5A294F] flex items-center gap-1.5 text-xs">
                      <MapPin className="w-4 h-4 text-gold" />
                      <span>Lokasi Pengambilan Busana</span>
                    </span>
                    <a
                      href={ARAYA_GOOGLE_MAPS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#5A294F] hover:underline"
                    >
                      <span>Buka Maps</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <p className="text-[11px] text-[#766F70] leading-relaxed">
                    Galeri Araya: Jl. Swadaya, Masale, Panakkukang, Makassar. Buka setiap hari 09.00 - 20.00 WITA.
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col gap-2 max-w-sm mx-auto">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (createdBooking?.bookingNumber) {
                      window.dispatchEvent(
                        new CustomEvent("open-tracking-modal", {
                          detail: { bookingNumber: createdBooking.bookingNumber },
                        })
                      );
                    }
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <FileText className="w-4 h-4 text-gold" />
                  <span>Lacak Status Pesanan Ini</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowPrintInvoice(true)}
                  className="w-full py-2.5 px-4 rounded-xl bg-gold/15 hover:bg-gold/25 text-[#5A294F] text-xs font-bold border border-gold/30 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Receipt className="w-4 h-4 text-gold" />
                  <span>Cetak Nota / Invoice (PDF)</span>
                </button>

                <div className="flex gap-2">
                  <a
                    href="/admin/bookings"
                    target="_blank"
                    className="flex-1 py-2 px-3 rounded-xl bg-[#F7F5F0] hover:bg-stone-200 text-[#292526] text-xs font-semibold border border-[#DED8D2] flex items-center justify-center gap-1"
                  >
                    <span>Cek di Admin</span>
                    <ExternalLink className="w-3 h-3 text-gold" />
                  </a>

                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 py-2 px-3 rounded-xl bg-white hover:bg-[#F7F5F0] text-[#766F70] text-xs font-medium border border-[#DED8D2] cursor-pointer"
                  >
                    Selesai
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Official Printable Invoice Modal */}
      <PrintableInvoiceModal
        isOpen={showPrintInvoice}
        onClose={() => setShowPrintInvoice(false)}
        booking={createdBooking}
        payment={createdPayment}
      />
    </div>
  );
}

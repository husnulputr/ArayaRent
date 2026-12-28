"use client";

import React, { useState, useEffect } from "react";
import {
  Settings,
  Building,
  FileText,
  CreditCard,
  ShieldCheck,
  Save,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Sparkles,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
} from "lucide-react";
import { getSiteSettings, updateSiteSettings } from "@/lib/data-layer/store";
import { useRealtimeSync } from "@/lib/data-layer/useRealtimeSync";
import { isMidtransConfigured, isSupabaseConfigured } from "@/lib/supabase/config";
import { changeAdminPassword, getAdminSession, AdminSession } from "@/lib/permissions/auth";
import { SiteSettings } from "@/types";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [activeTab, setActiveTab] = useState<"business" | "policy" | "content" | "payment" | "account">("business");
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [adminSession, setAdminSession] = useState<AdminSession | null>(null);

  // Change password states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [isUpdatingPass, setIsUpdatingPass] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Form states
  const [businessName, setBusinessName] = useState("");
  const [websiteName, setWebsiteName] = useState("");
  const [address, setAddress] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [instagram, setInstagram] = useState("");
  const [email, setEmail] = useState("");

  const [defaultDuration, setDefaultDuration] = useState(3);
  const [pickupInst, setPickupInst] = useState("");
  const [returnInst, setReturnInst] = useState("");
  const [lateFee, setLateFee] = useState(25000);
  const [defaultDeposit, setDefaultDeposit] = useState(50000);
  const [damageTerms, setDamageTerms] = useState("");
  const [bufferDays, setBufferDays] = useState(1);
  const [dpPercentage, setDpPercentage] = useState(50);
  const [courierFee, setCourierFee] = useState(25000);

  const [heroHeading, setHeroHeading] = useState("");
  const [heroDescription, setHeroDescription] = useState("");
  const [promoBanner, setPromoBanner] = useState("");
  const [promoActive, setPromoActive] = useState(true);

  const loadSettings = () => {
    getSiteSettings().then((s) => {
      setSettings(s);
      setBusinessName(s.businessProfile.businessName);
      setWebsiteName(s.businessProfile.websiteName);
      setAddress(s.businessProfile.address);
      setWhatsapp(s.businessProfile.whatsapp);
      setInstagram(s.businessProfile.instagram);
      setEmail(s.businessProfile.email);

      setDefaultDuration(s.rentalPolicy.defaultDurationDays);
      setPickupInst(s.rentalPolicy.pickupInstructions);
      setReturnInst(s.rentalPolicy.returnInstructions);
      setLateFee(s.rentalPolicy.lateFeePerDay);
      setDefaultDeposit(s.rentalPolicy.defaultDeposit);
      setDamageTerms(s.rentalPolicy.damageTerms);
      setBufferDays((s.rentalPolicy as any).maintenanceBufferDays ?? 1);
      setDpPercentage((s.rentalPolicy as any).downPaymentPercentage ?? 50);
      setCourierFee((s.rentalPolicy as any).courierFeeMakassar ?? 25000);

      setHeroHeading(s.websiteContent.heroHeading);
      setHeroDescription(s.websiteContent.heroDescription);
      setPromoBanner(s.websiteContent.promoBannerText);
      setPromoActive(s.websiteContent.promoBannerActive);
    });
  };

  useEffect(() => {
    loadSettings();
    setAdminSession(getAdminSession());
    if (typeof window !== "undefined") {
      const tab = new URLSearchParams(window.location.search).get("tab");
      if (tab === "business" || tab === "policy" || tab === "content" || tab === "payment" || tab === "account") {
        setActiveTab(tab);
      }
    }
  }, []);

  const handlePasswordChange = async () => {
    setPasswordFeedback(null);

    if (!currentPassword.trim()) {
      setPasswordFeedback({ type: "error", message: "Kata sandi saat ini wajib diisi." });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordFeedback({ type: "error", message: "Kata sandi baru minimal 6 karakter." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordFeedback({
        type: "error",
        message: "Konfirmasi kata sandi baru tidak cocok.",
      });
      return;
    }

    setIsUpdatingPass(true);
    try {
      const res = await changeAdminPassword(currentPassword, newPassword);
      if (res.success) {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setPasswordFeedback({
          type: "success",
          message: "Kata sandi administrator berhasil diperbarui! Gunakan kata sandi baru saat login berikutnya.",
        });
      } else {
        setPasswordFeedback({
          type: "error",
          message: res.error || "Gagal memperbarui kata sandi.",
        });
      }
    } finally {
      setIsUpdatingPass(false);
    }
  };

  // Universal Real-time settings sync (only when not actively editing)
  useRealtimeSync(() => {
    if (!isSaving) {
      loadSettings();
    }
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedback(null);

    const updated = await updateSiteSettings({
      businessProfile: {
        businessName,
        websiteName,
        address,
        whatsapp,
        instagram,
        email,
      },
      rentalPolicy: {
        defaultDurationDays: defaultDuration,
        pickupInstructions: pickupInst,
        returnInstructions: returnInst,
        lateFeePerDay: lateFee,
        defaultDeposit,
        damageTerms,
        maintenanceBufferDays: bufferDays,
        downPaymentPercentage: dpPercentage,
        courierFeeMakassar: courierFee,
      } as any,
      websiteContent: {
        heroHeading,
        heroDescription,
        heroImage: "/images/hero-baju-bodo.jpg",
        promoBannerText: promoBanner,
        promoBannerActive: promoActive,
      },
    });

    setIsSaving(false);
    setFeedback("Pengaturan sistem berhasil disimpan!");
    setTimeout(() => setFeedback(null), 3000);
  };

  const midtransConnected = isMidtransConfigured();
  const supabaseConnected = isSupabaseConfigured();

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      {/* Header */}
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#292526]">
          Pengaturan Sistem Arayarent
        </h1>
        <p className="text-xs sm:text-sm text-[#766F70] mt-1">
          Konfigurasi profil usaha, kebijakan rental, integrasi pembayaran, dan teks website publik
        </p>
      </div>

      {feedback && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 bg-white rounded-2xl border border-[#DED8D2] shadow-xs overflow-x-auto text-xs font-semibold">
        {[
          { id: "business", label: "Profil Bisnis", icon: Building },
          { id: "policy", label: "Kebijakan Rental", icon: FileText },
          { id: "content", label: "Konten Website", icon: Sparkles },
          { id: "payment", label: "Gateway Pembayaran", icon: CreditCard },
          { id: "account", label: "Akun Admin", icon: ShieldCheck },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition cursor-pointer shrink-0 ${
                active
                  ? "bg-[#5A294F] text-white shadow-xs"
                  : "text-[#766F70] hover:text-[#292526] hover:bg-stone-50"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Form Containers */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* TAB 1: BUSINESS PROFILE */}
        {activeTab === "business" && (
          <div className="bg-white rounded-3xl p-6 border border-[#DED8D2] shadow-xs space-y-4">
            <h2 className="font-serif text-base font-bold text-[#292526]">
              Profil Usaha Galeri Araya Official
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-[#292526] mb-1">Nama Bisnis</label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#292526] mb-1">Nama Platform Website</label>
                <input
                  type="text"
                  value={websiteName}
                  onChange={(e) => setWebsiteName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-[#292526] mb-1">
                  Alamat Lengkap Galeri (Makassar)
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#292526] mb-1">Nomor WhatsApp Resmi</label>
                <input
                  type="text"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#292526] mb-1">Akun Instagram</label>
                <input
                  type="text"
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#292526] mb-1">Email Kontak</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] text-xs"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: RENTAL POLICY */}
        {activeTab === "policy" && (
          <div className="bg-white rounded-3xl p-6 border border-[#DED8D2] shadow-xs space-y-4">
            <h2 className="font-serif text-base font-bold text-[#292526]">
              Aturan & Kebijakan Rental Busana
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-[#292526] mb-1">Durasi Sewa Standar (Hari)</label>
                <input
                  type="number"
                  value={defaultDuration}
                  onChange={(e) => setDefaultDuration(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#292526] mb-1">Deposit Jaminan Standar (Rp)</label>
                <input
                  type="number"
                  step="5000"
                  value={defaultDeposit}
                  onChange={(e) => setDefaultDeposit(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#292526] mb-1">Denda Terlambat per Hari (Rp)</label>
                <input
                  type="number"
                  step="5000"
                  value={lateFee}
                  onChange={(e) => setLateFee(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#292526] mb-1">Jeda Waktu Perawatan (Hari)</label>
                <input
                  type="number"
                  min="0"
                  max="3"
                  value={bufferDays}
                  onChange={(e) => setBufferDays(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] text-xs"
                />
                <span className="text-[10px] text-[#766F70]">Jeda dry clean sebelum unit disewa lagi</span>
              </div>

              <div>
                <label className="block font-semibold text-[#292526] mb-1">Besaran Uang Muka / DP (%)</label>
                <input
                  type="number"
                  min="10"
                  max="100"
                  step="5"
                  value={dpPercentage}
                  onChange={(e) => setDpPercentage(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] text-xs"
                />
                <span className="text-[10px] text-[#766F70]">Persentase pembayaran awal sewa</span>
              </div>

              <div>
                <label className="block font-semibold text-[#292526] mb-1">Ongkir Kurir Makassar (Rp)</label>
                <input
                  type="number"
                  step="5000"
                  value={courierFee}
                  onChange={(e) => setCourierFee(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] text-xs"
                />
                <span className="text-[10px] text-[#766F70]">Tarif kirim kurir lokal Makassar</span>
              </div>

              <div className="sm:col-span-3">
                <label className="block font-semibold text-[#292526] mb-1">Instruksi Pengambilan (Pickup)</label>
                <textarea
                  rows={2}
                  value={pickupInst}
                  onChange={(e) => setPickupInst(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#DED8D2] text-xs"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block font-semibold text-[#292526] mb-1">Instruksi Pengembalian</label>
                <textarea
                  rows={2}
                  value={returnInst}
                  onChange={(e) => setReturnInst(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#DED8D2] text-xs"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block font-semibold text-[#292526] mb-1">Syarat Kerusakan Kain & Aksesoris</label>
                <textarea
                  rows={2}
                  value={damageTerms}
                  onChange={(e) => setDamageTerms(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#DED8D2] text-xs"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: WEBSITE CONTENT */}
        {activeTab === "content" && (
          <div className="bg-white rounded-3xl p-6 border border-[#DED8D2] shadow-xs space-y-4">
            <h2 className="font-serif text-base font-bold text-[#292526]">
              Konten Teks Website Publik
            </h2>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#292526] mb-1">Judul Utama Hero</label>
                <input
                  type="text"
                  value={heroHeading}
                  onChange={(e) => setHeroHeading(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#292526] mb-1">Deskripsi Hero</label>
                <textarea
                  rows={2}
                  value={heroDescription}
                  onChange={(e) => setHeroDescription(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#DED8D2] text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#292526] mb-1">Teks Banner Promosi</label>
                <input
                  type="text"
                  value={promoBanner}
                  onChange={(e) => setPromoBanner(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] text-xs"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer font-semibold text-[#292526]">
                <input
                  type="checkbox"
                  checked={promoActive}
                  onChange={(e) => setPromoActive(e.target.checked)}
                  className="w-4 h-4 rounded text-[#5A294F]"
                />
                <span>Aktifkan Banner Promosi di Bagian Atas Halaman Publik</span>
              </label>
            </div>
          </div>
        )}

        {/* TAB 4: REKENING & METODE PEMBAYARAN */}
        {activeTab === "payment" && (
          <div className="bg-white rounded-3xl p-6 border border-[#DED8D2] shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-[#DED8D2] pb-3">
              <div>
                <h2 className="font-serif text-base font-bold text-[#292526]">
                  Rekening Resmi Pembayaran Butik (Satu-satunya Cara)
                </h2>
                <p className="text-xs text-[#766F70] mt-0.5">
                  Rekening tujuan transfer resmi yang aktif ditampilkan ke pelanggan pada saat checkout pemesanan sewa.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                Aktif
              </span>
            </div>

            {/* Official Bank Account Detail Card */}
            <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-[#E8E2DA] space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-3.5 rounded-xl bg-white border border-[#DED8D2]">
                  <span className="text-[11px] text-[#766F70] block">Nama Bank:</span>
                  <strong className="text-sm text-[#5A294F] font-bold">Bank Jago</strong>
                  <span className="text-[10px] text-stone-400 block mt-0.5">Kode Bank: 542</span>
                </div>
                <div className="p-3.5 rounded-xl bg-white border border-[#DED8D2]">
                  <span className="text-[11px] text-[#766F70] block">Nomor Rekening:</span>
                  <strong className="text-base text-[#292526] font-mono font-bold tracking-wider">501921981642</strong>
                  <span className="text-[10px] text-emerald-700 block mt-0.5">✓ Siap Salin di Checkout</span>
                </div>
                <div className="p-3.5 rounded-xl bg-white border border-[#DED8D2]">
                  <span className="text-[11px] text-[#766F70] block">Atas Nama Rekening:</span>
                  <strong className="text-sm text-[#292526] font-bold">Andi Rabiatul</strong>
                  <span className="text-[10px] text-stone-400 block mt-0.5">Pemilik Resmi</span>
                </div>
              </div>
            </div>

            <h3 className="font-serif text-sm font-bold text-[#292526] pt-2">
              Konfigurasi Payment Gateway Tambahan (Midtrans)
            </h3>

            <div className="p-4 rounded-2xl bg-[#F7F5F0] border border-[#DED8D2] text-xs space-y-3">
              <div className="flex items-center gap-2 font-bold text-[#292526]">
                <Lock className="w-4 h-4 text-[#5A294F]" />
                <span>Keamanan Kredensial Server-Side:</span>
              </div>
              <p className="text-stone-600 text-[11px] leading-relaxed">
                Demi standar keamanan e-commerce perbankan, <strong>Server Key</strong> Midtrans
                tidak pernah ditampilkan di antarmuka browser. Kredensial dikonfigurasi melalui file
                lingkungan server <code>.env.local</code>.
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-3 rounded-2xl bg-stone-50 border border-stone-200">
                <div>
                  <span className="font-bold text-[#292526]">Status Midtrans:</span>
                  <p className="text-[11px] text-[#766F70]">
                    {midtransConnected
                      ? "Kredensial Server Key terpasang"
                      : "Belum dikonfigurasi (Gunakan file .env.local)"}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold border ${
                    midtransConnected
                      ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                      : "bg-amber-100 text-amber-800 border-amber-300"
                  }`}
                >
                  {midtransConnected ? "Terkoneksi" : "Pending Konfigurasi"}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-2xl bg-stone-50 border border-stone-200">
                <div>
                  <span className="font-bold text-[#292526]">Endpoint Webhook Notifikasi:</span>
                  <p className="text-[11px] text-[#5A294F] font-mono mt-0.5">
                    /api/webhooks/midtrans
                  </p>
                </div>
                <span className="text-[11px] text-stone-500 font-mono">POST (Idempotent)</span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-2xl bg-stone-50 border border-stone-200">
                <div>
                  <span className="font-bold text-[#292526]">Verifikasi Tanda Tangan:</span>
                  <p className="text-[11px] text-[#766F70]">
                    SHA512 Hash(order_id + status_code + gross_amount + ServerKey)
                  </p>
                </div>
                <span className="text-xs text-emerald-700 font-bold">Aktif</span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: ADMIN ACCOUNT */}
        {activeTab === "account" && (
          <div className="bg-white rounded-3xl p-6 border border-[#DED8D2] shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#DED8D2]/60">
              <div>
                <h2 className="font-serif text-base font-bold text-[#292526]">Akun Administrator</h2>
                <p className="text-xs text-[#766F70] mt-0.5">
                  Kelola informasi akun dan perbarui kata sandi login Admin Panel
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-[11px] font-semibold border w-fit ${
                  supabaseConnected
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                    : "bg-amber-50 text-amber-800 border-amber-200"
                }`}
              >
                {supabaseConnected ? "Supabase Auth Aktif" : "Mode Standalone"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-[#292526] mb-1">Email Akun Admin</label>
                <input
                  type="email"
                  readOnly
                  value={adminSession?.user?.email || "admin@arayarent.id"}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] bg-[#F7F5F0] text-stone-700 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#292526] mb-1">Nama & Tingkat Izin</label>
                <div className="px-3.5 py-2.5 rounded-xl border border-[#DED8D2] bg-[#F7F5F0] text-[#5A294F] font-bold text-xs truncate">
                  {adminSession?.user?.name || "Administrator Araya"} ({(adminSession?.user?.role || "admin").toUpperCase()})
                </div>
              </div>
            </div>

            {/* Change Password Section */}
            <div className="pt-4 border-t border-[#DED8D2]/60 space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#5A294F]/10 text-[#5A294F] flex items-center justify-center">
                  <KeyRound className="w-4 h-4 text-gold" />
                </div>
                <div>
                  <h3 className="font-serif text-sm font-bold text-[#292526]">
                    Ganti Kata Sandi Login
                  </h3>
                  <p className="text-[11px] text-[#766F70]">
                    Masukkan kata sandi lama untuk verifikasi sebelum menyimpan kata sandi baru (minimal 6 karakter).
                  </p>
                </div>
              </div>

              {passwordFeedback && (
                <div
                  className={`p-3.5 rounded-2xl text-xs border flex items-start gap-2.5 ${
                    passwordFeedback.type === "success"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                      : "bg-rose-50 border-rose-200 text-rose-800"
                  }`}
                >
                  {passwordFeedback.type === "success" ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <span className="leading-relaxed">{passwordFeedback.message}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-[#292526] mb-1">
                    Kata Sandi Saat Ini
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrentPass ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Masukkan sandi lama"
                      autoComplete="current-password"
                      className="w-full pl-3.5 pr-9 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPass(!showCurrentPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                      aria-label="Lihat kata sandi saat ini"
                    >
                      {showCurrentPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-[#292526] mb-1">
                    Kata Sandi Baru
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPass ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimal 6 karakter"
                      autoComplete="new-password"
                      className="w-full pl-3.5 pr-9 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPass(!showNewPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                      aria-label="Lihat kata sandi baru"
                    >
                      {showNewPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-[#292526] mb-1">
                    Ulangi Kata Sandi Baru
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPass ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Ketik ulang sandi baru"
                      autoComplete="new-password"
                      className="w-full pl-3.5 pr-9 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPass(!showConfirmPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                      aria-label="Lihat konfirmasi kata sandi"
                    >
                      {showConfirmPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end pt-1">
                <button
                  type="button"
                  onClick={handlePasswordChange}
                  disabled={isUpdatingPass}
                  className="px-5 py-2.5 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-white text-xs font-semibold transition shadow-xs flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {isUpdatingPass ? (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <KeyRound className="w-4 h-4 text-gold" />
                  )}
                  <span>Simpan Kata Sandi Baru</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Save Button (hidden on Account tab which has its own password action) */}
        {activeTab !== "account" && (
          <div className="flex items-center justify-end pt-4 border-t border-[#DED8D2]">
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-white text-xs font-semibold transition shadow-xs flex items-center gap-2 cursor-pointer"
            >
              {isSaving ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>Simpan Semua Perubahan Pengaturan</span>
            </button>
          </div>
        )}
      </form>
    </div>
  );
}

/* eslint-disable react-hooks/immutability */
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, LoginFormValues } from "@/lib/validations/common";
import { loginAdmin, requestAdminPasswordReset } from "@/lib/permissions/auth";
import { getDataSourceStatus } from "@/lib/data-layer/store";
import { Eye, EyeOff, Lock, Mail, ArrowRight, ShieldCheck, AlertCircle, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showForgotBox, setShowForgotBox] = useState(false);
  const [resetEmail, setResetEmail] = useState("admin@arayarent.id");
  const [isSendingReset, setIsSendingReset] = useState(false);
  const [resetFeedback, setResetFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const dbStatus = getDataSourceStatus();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema) as any,
    defaultValues: {
      email: "admin@arayarent.id",
      password: "",
      rememberMe: true,
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await loginAdmin(data.email, data.password, data.rememberMe);
      if (res.success) {
        window.location.href = "/admin/dashboard";
      } else {
        setErrorMessage(res.error || "Gagal masuk. Periksa kembali email dan kata sandi Anda.");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Terjadi kesalahan saat memproses login.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendResetEmail = async () => {
    setResetFeedback(null);
    setIsSendingReset(true);
    try {
      const res = await requestAdminPasswordReset(resetEmail);
      if (res.success) {
        setResetFeedback({
          type: "success",
          message: `Tautan ubah kata sandi telah dikirim ke ${resetEmail}. Periksa kotak masuk/spam email Anda.`,
        });
      } else {
        setResetFeedback({
          type: "error",
          message: res.error || "Gagal mengirim tautan reset kata sandi.",
        });
      }
    } finally {
      setIsSendingReset(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4 sm:p-6 bg-[#FAF4F0] text-[#292526] relative overflow-hidden">
      {/* Subtle royal Bugis pattern overlay across admin login background */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.045] mix-blend-multiply z-0"
        style={{
          backgroundImage: "url('/images/araya-pattern-sm.webp')",
          backgroundRepeat: "repeat",
          backgroundSize: "280px auto",
        }}
      />
      {/* Decorative luxury gradient blobs */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#5A294F]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-gold/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-white rounded-3xl border border-[#DED8D2] shadow-xl p-8 relative z-10 overflow-hidden">
        {/* Subtle top card pattern watermark */}
        <div
          className="absolute top-0 inset-x-0 h-28 pointer-events-none opacity-[0.035] mix-blend-multiply z-0"
          style={{
            backgroundImage: "url('/images/araya-pattern-sm.webp')",
            backgroundRepeat: "repeat",
            backgroundSize: "200px auto",
          }}
        />
        <div className="relative z-10">
          {/* Brand Header */}
          <div className="text-center space-y-2 mb-8">
            <BrandLogo variant="stacked" className="mx-auto" />
            <p className="text-xs text-[#766F70] uppercase tracking-wider font-semibold mt-2">
              Admin Panel — Araya Official Makassar
            </p>
          </div>

          {/* System Data Mode Alert */}
          <div
            className={`mb-6 p-3 rounded-2xl text-xs border flex items-start gap-2.5 ${
              dbStatus.isLiveSupabase
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-amber-50 text-amber-800 border-amber-200"
            }`}
          >
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="text-[11px] leading-relaxed">
              <span className="font-bold">{dbStatus.statusBadge}: </span>
              {dbStatus.isLiveSupabase
                ? "Autentikasi langsung via Supabase Auth & PostgreSQL."
                : "Mode mandiri aktif. Masukkan email berawalan admin (cth: admin@arayarent.id) & sandi minimal 6 karakter."}
            </div>
          </div>

          {/* Error Alert */}
          {errorMessage && (
            <div className="mb-6 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit((data: any) => onSubmit(data))} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#292526] mb-1.5">
                Email Administrator
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  {...register("email")}
                  placeholder="admin@arayarent.id"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-sm bg-white"
                />
              </div>
              {errors.email && (
                <p className="text-[11px] text-red-600 mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#292526] mb-1.5">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  {...register("password")}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-sm bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 p-0.5"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-[11px] text-red-600 mt-1">{errors.password.message}</p>
              )}
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-[#766F70]">
                <input
                  type="checkbox"
                  {...register("rememberMe")}
                  className="w-4 h-4 rounded text-[#5A294F] focus:ring-[#5A294F]"
                />
                <span>Ingat sesi ini</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  setShowForgotBox(!showForgotBox);
                  setResetFeedback(null);
                }}
                className="text-[11px] text-[#5A294F] hover:underline font-semibold cursor-pointer"
              >
                Lupa / ganti kata sandi?
              </button>
            </div>

            {showForgotBox && (
              <div className="p-3.5 rounded-2xl bg-[#FFFCF7] border border-[#DED8D2] space-y-2.5 text-xs">
                <p className="text-[11px] text-[#766F70] leading-relaxed">
                  Masukkan email admin terdaftar untuk menerima tautan ubah kata sandi via email.
                </p>
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="admin@arayarent.id"
                    className="flex-1 px-3 py-2 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleSendResetEmail}
                    disabled={isSendingReset}
                    className="px-3.5 py-2 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-white text-xs font-semibold transition cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  >
                    {isSendingReset ? "Mengirim..." : "Kirim Link"}
                  </button>
                </div>
                {resetFeedback && (
                  <div
                    className={`p-2.5 rounded-xl text-[11px] flex items-start gap-2 border ${
                      resetFeedback.type === "success"
                        ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                        : "bg-red-50 border-red-200 text-red-800"
                    }`}
                  >
                    {resetFeedback.type === "success" ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
                    )}
                    <span>{resetFeedback.message}</span>
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-4 py-3 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-[#FFFCF7] text-sm font-semibold transition shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Masuk ke Admin Panel</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-[#DED8D2]/60 text-center">
            <Link
              href="/"
              className="text-xs text-[#5A294F] hover:text-[#3E1D36] font-semibold hover:underline"
            >
              &larr; Kembali ke Katalog Publik Arayarent
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

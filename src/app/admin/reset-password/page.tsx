"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Lock, Eye, EyeOff, CheckCircle2, AlertCircle, KeyRound, ArrowRight } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import { completeAdminPasswordReset } from "@/lib/permissions/auth";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function AdminResetPasswordPage() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || typeof window === "undefined") return;

    const code = new URLSearchParams(window.location.search).get("code");
    if (code) {
      supabase.auth.exchangeCodeForSession(code).catch(() => {});
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (newPassword.length < 6) {
      setFeedback({ type: "error", message: "Kata sandi baru minimal 6 karakter." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setFeedback({ type: "error", message: "Konfirmasi kata sandi tidak cocok." });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await completeAdminPasswordReset(newPassword);
      if (res.success) {
        setIsDone(true);
        setFeedback({
          type: "success",
          message: "Kata sandi administrator berhasil diperbarui. Silakan login kembali.",
        });
      } else {
        setFeedback({
          type: "error",
          message: res.error || "Gagal menyimpan kata sandi baru.",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4 sm:p-6 bg-[#FAF4F0] text-[#292526]">
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#DED8D2] shadow-xl p-8 space-y-6">
        <div className="text-center space-y-2">
          <BrandLogo variant="stacked" className="mx-auto" />
          <h1 className="font-serif text-xl font-bold text-[#292526] pt-2">
            Atur Ulang Kata Sandi Admin
          </h1>
          <p className="text-xs text-[#766F70]">
            Buat kata sandi baru untuk akun Admin Panel ArayaRent Anda.
          </p>
        </div>

        {feedback && (
          <div
            className={`p-3.5 rounded-2xl text-xs border flex items-start gap-2.5 ${
              feedback.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-red-50 border-red-200 text-red-800"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        {isDone ? (
          <Link
            href="/admin/login"
            className="w-full py-3 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-[#FFFCF7] text-sm font-semibold transition shadow-md flex items-center justify-center gap-2"
          >
            <span>Lanjut ke Halaman Login</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#292526] mb-1.5">
                Kata Sandi Baru
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showNew ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-sm bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                >
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#292526] mb-1.5">
                Ulangi Kata Sandi Baru
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ketik ulang sandi baru"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-sm bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-[#FFFCF7] text-sm font-semibold transition shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <KeyRound className="w-4 h-4 text-gold" />
                  <span>Simpan Kata Sandi Baru</span>
                </>
              )}
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-[#DED8D2]/60 text-center">
          <Link href="/admin/login" className="text-xs text-[#5A294F] hover:underline font-semibold">
            &larr; Kembali ke Login Admin
          </Link>
        </div>
      </div>
    </div>
  );
}

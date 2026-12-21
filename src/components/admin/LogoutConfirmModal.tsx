"use client";

import React, { useEffect, useState } from "react";
import { LogOut, ShieldAlert, X } from "lucide-react";
import { logoutAdmin } from "@/lib/permissions/auth";

interface LogoutConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail?: string;
}

/**
 * Shared confirmation modal for safely ending the administrator session.
 */
export default function LogoutConfirmModal({
  isOpen,
  onClose,
  userEmail,
}: LogoutConfirmModalProps) {
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isLoggingOut) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isLoggingOut, onClose]);

  if (!isOpen) return null;

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    await logoutAdmin();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-modal-title"
      onClick={() => {
        if (!isLoggingOut) onClose();
      }}
    >
      <div
        className="w-full max-w-sm bg-white rounded-3xl border border-[#DED8D2] shadow-2xl p-6 space-y-5 relative animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          disabled={isLoggingOut}
          aria-label="Tutup dialog"
          className="absolute top-4 right-4 p-1.5 rounded-xl text-stone-400 hover:text-[#292526] hover:bg-[#F7F5F0] transition cursor-pointer disabled:opacity-40"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="space-y-1 pr-4">
            <h3
              id="logout-modal-title"
              className="font-serif text-lg font-bold text-[#292526]"
            >
              Keluar dari Admin Panel?
            </h3>
            <p className="text-xs text-[#766F70] leading-relaxed">
              Sesi administrator Anda
              {userEmail ? (
                <>
                  {" "}
                  (<span className="font-semibold text-[#292526]">{userEmail}</span>)
                </>
              ) : null}{" "}
              akan diakhiri dan Anda perlu login kembali untuk mengakses dashboard.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoggingOut}
            className="px-4 py-2 rounded-xl border border-[#DED8D2] bg-white hover:bg-[#F7F5F0] text-xs font-semibold text-[#292526] transition cursor-pointer disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleConfirmLogout}
            disabled={isLoggingOut}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition shadow-xs flex items-center gap-2 cursor-pointer disabled:opacity-70"
          >
            {isLoggingOut ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Mengakhiri Sesi...</span>
              </>
            ) : (
              <>
                <LogOut className="w-3.5 h-3.5" />
                <span>Ya, Logout Sekarang</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

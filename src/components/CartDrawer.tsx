"use client";

import React from "react";
import Image from "next/image";
import { X, Trash2, ShoppingBag, ArrowRight, ShieldCheck, Minus, Plus } from "lucide-react";
import { Product } from "@/types";
import { formatRupiah } from "@/lib/utils/formatters";
import { formatReadableDateIndo } from "@/lib/utils/cart-storage";

export interface CartItem {
  id: string;
  product: Product;
  size: string;
  startDate: string;
  endDate?: string;
  durationDays?: number;
  quantity?: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onRemoveItem: (id: string) => void;
  onUpdateQuantity?: (id: string, nextQty: number) => void;
  onCheckout: () => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  onRemoveItem,
  onUpdateQuantity,
  onCheckout,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const totalPcs = items.reduce((acc, item) => acc + (item.quantity || 1), 0);
  const subtotal = items.reduce((acc, item) => acc + item.product.price * (item.quantity || 1), 0);
  const totalDeposit = items.reduce((acc, item) => acc + item.product.deposit * (item.quantity || 1), 0);
  const grandTotal = subtotal + totalDeposit;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#240C20]/60 backdrop-blur-xs transition-opacity duration-300"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-8 sm:pl-10">
        <div className="w-screen max-w-md bg-ivory shadow-2xl border-l border-border flex flex-col justify-between">
          
          {/* Header */}
          <div className="p-5 sm:p-6 border-b border-border bg-ivory-warm flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-royal-plum text-white flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </span>
              <div>
                <h2 className="font-serif text-lg sm:text-xl font-bold text-text-main">
                  Keranjang
                </h2>
                <p className="text-[11px] text-stone-500">{totalPcs} busana dipilih</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white text-royal-plum hover:bg-ivory border border-border flex items-center justify-center transition cursor-pointer"
              aria-label="Tutup tas"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-3.5">
            {items.length === 0 ? (
              <div className="text-center py-20 px-4">
                <div className="w-16 h-16 rounded-full bg-ivory-warm border border-border flex items-center justify-center mx-auto mb-4 text-royal-plum">
                  <ShoppingBag className="w-7 h-7 opacity-50" />
                </div>
                <p className="font-serif text-xl font-bold text-text-main">Tas sewa masih kosong</p>
                <p className="text-xs text-stone-500 mt-1 max-w-xs mx-auto leading-relaxed">
                  Pilih busana tenun Bugis-Makassar atau gaun pesta favorit Anda dari katalog untuk memulai pemesanan.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-6 px-6 py-2.5 rounded-full bg-royal-plum text-white text-xs font-semibold hover:bg-royal-plum-deep transition shadow-xs cursor-pointer"
                >
                  Jelajahi Koleksi
                </button>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl bg-white border border-border flex gap-3.5 items-center shadow-2xs hover:border-royal-plum/40 transition"
                >
                  {/* Thumbnail */}
                  <div className="relative w-16 h-20 rounded-xl overflow-hidden bg-ivory-warm shrink-0 border border-border">
                    <Image
                      src={item.product.image}
                      alt={item.product.name}
                      fill
                      className="object-cover object-center"
                      sizes="64px"
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-dusty-lavender-dark block">
                      {item.product.category}
                    </span>
                    <h4 className="font-sans text-xs sm:text-sm font-semibold text-text-main truncate">
                      {item.product.name}
                    </h4>

                    <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[11px] text-stone-500">
                      <span className="bg-ivory-warm px-2 py-0.5 rounded-md font-medium text-royal-plum">
                        Size: {item.size}
                      </span>
                      <span>Mulai: {formatReadableDateIndo(item.startDate)}</span>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-xs sm:text-sm font-bold text-royal-plum">
                          {formatRupiah(item.product.price * (item.quantity || 1))}
                        </span>
                        <span className="text-[10px] text-stone-400">
                          + Dep: {formatRupiah((item.product.deposit || 0) * (item.quantity || 1))}
                        </span>
                      </div>

                      {onUpdateQuantity && (
                        <div className="flex items-center gap-1 bg-ivory-warm rounded-full px-1.5 py-0.5 border border-border">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.id, Math.max(1, (item.quantity || 1) - 1))}
                            aria-label="Kurangi jumlah"
                            className="w-5 h-5 rounded-full bg-white text-royal-plum hover:bg-royal-plum hover:text-white flex items-center justify-center transition cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-[11px] font-bold px-1.5 text-text-main">
                            {item.quantity || 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.id, Math.min(20, (item.quantity || 1) + 1))}
                            aria-label="Tambah jumlah"
                            className="w-5 h-5 rounded-full bg-white text-royal-plum hover:bg-royal-plum hover:text-white flex items-center justify-center transition cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Remove Button */}
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.id)}
                    className="p-2 text-stone-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                    aria-label="Hapus item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Footer Checkout Summary */}
          {items.length > 0 && (
            <div className="p-5 sm:p-6 border-t border-border bg-ivory-warm space-y-3">
              <div className="space-y-1.5 text-xs text-[#52494E]">
                <div className="flex justify-between">
                  <span>Harga Sewa</span>
                  <span className="font-semibold text-text-main">{formatRupiah(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Deposit Jaminan (kembali penuh)</span>
                  <span className="font-semibold text-text-main">{formatRupiah(totalDeposit)}</span>
                </div>
                <div className="pt-2 border-t border-[#DDD3CC] flex justify-between items-baseline text-sm font-bold text-text-main">
                  <span>Total</span>
                  <span className="font-serif text-lg font-bold text-royal-plum">
                    {formatRupiah(grandTotal)}
                  </span>
                </div>
              </div>

              {/* Guarantees */}
              <div className="p-2.5 rounded-xl bg-white/70 border border-[#DDD3CC] flex items-center gap-2 text-[10.5px] text-[#52494E]">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Sudah termasuk laundry higienis &amp; perawatan.</span>
              </div>

              {/* Checkout CTA */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={onCheckout}
                  className="w-full py-3.5 px-6 rounded-xl bg-royal-plum hover:bg-royal-plum-deep text-white text-xs sm:text-sm font-semibold tracking-wide transition shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Lanjut Pemesanan</span>
                  <ArrowRight className="w-4 h-4 text-gold" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-2.5 px-4 rounded-xl border border-[#DDD3CC] bg-white hover:bg-ivory text-royal-plum text-xs font-semibold transition cursor-pointer"
                >
                  + Tambah Busana Lain
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

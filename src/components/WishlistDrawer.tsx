"use client";

import React from "react";
import Image from "next/image";
import { X, Heart, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { Product } from "@/types";

interface WishlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  wishlistProducts: Product[];
  onRemoveFromWishlist: (product: Product) => void;
  onOpenQuickView: (product: Product) => void;
}

export default function WishlistDrawer({
  isOpen,
  onClose,
  wishlistProducts,
  onRemoveFromWishlist,
  onOpenQuickView,
}: WishlistDrawerProps) {
  if (!isOpen) return null;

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
                <Heart className="w-4 h-4 fill-current" />
              </span>
              <div>
                <h2 className="font-serif text-lg sm:text-xl font-bold text-text-main">
                  Wishlist Koleksi
                </h2>
                <p className="text-[11px] text-stone-500">{wishlistProducts.length} busana tersimpan</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white text-royal-plum hover:bg-ivory border border-border flex items-center justify-center transition cursor-pointer"
              aria-label="Tutup wishlist"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Items List */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-3.5">
            {wishlistProducts.length === 0 ? (
              <div className="text-center py-20 px-4">
                <div className="w-16 h-16 rounded-full bg-ivory-warm border border-border flex items-center justify-center mx-auto mb-4 text-royal-plum">
                  <Heart className="w-7 h-7 opacity-40" />
                </div>
                <p className="font-serif text-xl font-bold text-text-main">Belum ada busana tersimpan</p>
                <p className="text-xs text-stone-500 mt-1 max-w-xs mx-auto leading-relaxed">
                  Sentuh ikon hati pada busana favorit Anda untuk menyimpannya di daftar impian.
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
              wishlistProducts.map((product) => (
                <div
                  key={product.id}
                  className="p-3.5 rounded-2xl bg-white border border-border flex gap-3.5 items-center justify-between shadow-2xs hover:border-royal-plum/40 transition"
                >
                  <div
                    onClick={() => {
                      onOpenQuickView(product);
                      onClose();
                    }}
                    className="flex gap-3 items-center flex-1 cursor-pointer min-w-0"
                  >
                    <div className="relative w-16 h-20 rounded-xl overflow-hidden bg-ivory-warm shrink-0 border border-border">
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        className="object-cover"
                        sizes="64px"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-dusty-lavender-dark block">
                        {product.category}
                      </span>
                      <h4 className="font-sans text-xs sm:text-sm font-semibold text-text-main truncate">
                        {product.name}
                      </h4>
                      <p className="text-xs sm:text-sm font-bold text-royal-plum mt-1">
                        {product.formattedPrice}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onOpenQuickView(product);
                        onClose();
                      }}
                      className="p-2 rounded-lg bg-royal-plum text-white hover:bg-royal-plum-deep transition cursor-pointer"
                      title="Sewa Busana"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveFromWishlist(product)}
                      className="p-2 text-stone-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                      title="Hapus"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

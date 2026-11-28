"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Search, X, ArrowRight, Sparkles } from "lucide-react";
import { Product } from "@/types";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onApplySearchFilter: (query: string) => void;
}

export default function SearchModal({
  isOpen,
  onClose,
  products,
  onSelectProduct,
  onApplySearchFilter,
}: SearchModalProps) {
  const [query, setQuery] = useState("");

  if (!isOpen) return null;

  const filtered = query.trim()
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.category.toLowerCase().includes(query.toLowerCase()) ||
          (p.description && p.description.toLowerCase().includes(query.toLowerCase()))
      )
    : [];

  const handleQuickTag = (tag: string) => {
    setQuery(tag);
    onApplySearchFilter(tag);
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onApplySearchFilter(query.trim());
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#240C20]/70 backdrop-blur-xs transition-opacity duration-300"
        onClick={onClose}
      />

      <div className="min-h-full flex items-start justify-center p-4 sm:p-6 pt-16 sm:pt-20">
        <div className="relative bg-ivory rounded-4xl max-w-2xl w-full shadow-2xl border border-border overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-200">
          {/* Search Header */}
          <div className="p-5 sm:p-6 border-b border-border bg-ivory-warm">
            <form onSubmit={handleSubmit} className="flex items-center gap-3">
              <Search className="w-5 h-5 text-royal-plum shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari Baju Bodo, Jas Tutup, Gaun Pesta, Raugard..."
                className="w-full bg-transparent text-base sm:text-lg text-text-main placeholder:text-stone-400 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="p-1 text-stone-400 hover:text-royal-plum"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="p-2 text-stone-400 hover:text-royal-plum rounded-full hover:bg-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </form>

            {/* Quick Filter Tags */}
            <div className="flex items-center gap-2 mt-4 flex-wrap text-xs">
              <span className="text-stone-500 font-medium text-[11px]">Tren Pencarian:</span>
              {["Raugard", "Baju Bodo", "Jas Tutup", "Gaun Pesta", "Tenun Plum"].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleQuickTag(tag)}
                  className="px-3 py-1 rounded-full bg-white hover:bg-royal-plum hover:text-white text-royal-plum border border-[#DDD3CC] transition-colors cursor-pointer text-[11px] font-medium"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Search Results */}
          <div className="max-h-[60vh] overflow-y-auto p-4 sm:p-6 space-y-2.5">
            {query.trim() === "" ? (
              <div className="text-center py-10 text-xs text-stone-400">
                Ketik nama busana atau pilih kategori di atas untuk menemukan busana idaman Anda.
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-12">
                <p className="font-serif text-lg text-royal-plum">Tidak ada busana ditemukan</p>
                <p className="text-xs text-stone-500 mt-1">
                  Coba gunakan kata kunci lain seperti &quot;Baju Bodo&quot; atau &quot;Jas&quot;.
                </p>
              </div>
            ) : (
              filtered.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    onSelectProduct(item);
                    onClose();
                  }}
                  className="p-3 rounded-2xl bg-white border border-border hover:border-royal-plum/40 flex items-center justify-between gap-3 cursor-pointer transition shadow-2xs hover:shadow-xs group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-14 h-16 rounded-xl overflow-hidden bg-ivory-warm shrink-0 border border-border">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform"
                        sizes="56px"
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-dusty-lavender-dark block">
                        {item.category}
                      </span>
                      <h4 className="font-sans text-xs sm:text-sm font-semibold text-text-main truncate group-hover:text-royal-plum transition-colors">
                        {item.name}
                      </h4>
                      <p className="text-xs font-bold text-royal-plum mt-0.5">
                        {item.formattedPrice}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-xs font-semibold text-royal-plum group-hover:translate-x-1 transition-transform shrink-0">
                    <span className="hidden sm:inline">Pilih</span>
                    <ArrowRight className="w-3.5 h-3.5" />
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

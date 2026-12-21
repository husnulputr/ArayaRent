"use client";

import React, { useState, useMemo, useEffect } from "react";
import ProductCard from "./ProductCard";
import { Product } from "@/types";
import { Calendar, RotateCcw } from "lucide-react";
import { useRealtimeSync } from "@/lib/data-layer/useRealtimeSync";

interface ProductGridProps {
  products: Product[];
  wishlistIds: string[];
  activeFilter: string;
  searchFilter: string;
  onFilterChange: (category: string) => void;
  onToggleWishlist: (product: Product) => void;
  onOpenQuickView: (product: Product) => void;
  onClearSearch: () => void;
}

export default function ProductGrid({
  products,
  wishlistIds,
  activeFilter,
  searchFilter,
  onFilterChange,
  onToggleWishlist,
  onOpenQuickView,
  onClearSearch,
}: ProductGridProps) {
  const filterTabs = useMemo(() => {
    const baseTabs = [
      { label: "Semua", value: "all" },
      { label: "Baju Bodo", value: "baju-bodo" },
      { label: "Jas Tutup Bugis", value: "jas-tutup" },
      { label: "Gaun Pesta", value: "gaun-pesta" },
      { label: "Jas Modern", value: "jas-modern" },
    ];
    const seen = new Set(baseTabs.map((t) => t.value));

    for (const p of products) {
      const slug = p.categorySlug?.trim();
      const label = p.category?.trim();
      if (slug && label && !seen.has(slug)) {
        seen.add(slug);
        baseTabs.push({ label, value: slug });
      }
    }

    return baseTabs;
  }, [products]);

  // Date and Size Availability Filter state
  const [minDate, setMinDate] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("all");
  const [showFilterDrawer, setShowFilterDrawer] = useState<boolean>(false);
  const [_isCheckingAvail, setIsCheckingAvail] = useState<boolean>(false);
  const [availabilityMap, setAvailabilityMap] = useState<
    Record<string, { available: boolean; availableSizes: string[]; availableUnitsCount: number }>
  >({});

  useEffect(() => {
    setMinDate(new Date().toISOString().slice(0, 10));
  }, []);

  const fetchAvailability = (date: string, size?: string) => {
    if (!date) {
      setAvailabilityMap({});
      return;
    }

    setIsCheckingAvail(true);
    fetch(`/api/bookings/check-availability?_t=${Date.now()}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        startDate: date,
        durationDays: 3,
        size: size !== "all" ? size : undefined,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.availabilityMap) {
          setAvailabilityMap(data.availabilityMap);
        }
      })
      .catch((err) => console.error("Gagal memeriksa ketersediaan:", err))
      .finally(() => setIsCheckingAvail(false));
  };

  useEffect(() => {
    fetchAvailability(selectedDate, selectedSize);
  }, [selectedDate, selectedSize]);

  // Universal Real-time availability sync when admin updates booking/status
  useRealtimeSync(() => {
    if (selectedDate) {
      fetchAvailability(selectedDate, selectedSize);
    }
  });

  const resetDateFilter = () => {
    setSelectedDate("");
    setSelectedSize("all");
    setAvailabilityMap({});
  };

  const filteredProducts = useMemo(() => {
    const list = products.filter((p) => {
      const matchesCategory =
        activeFilter === "all" ||
        p.categorySlug === activeFilter ||
        p.category.toLowerCase().includes(activeFilter.toLowerCase());

      const matchesSearch =
        !searchFilter ||
        p.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
        p.category.toLowerCase().includes(searchFilter.toLowerCase()) ||
        p.description.toLowerCase().includes(searchFilter.toLowerCase());

      return matchesCategory && matchesSearch;
    });

    return list;
  }, [products, activeFilter, searchFilter]);

  return (
    <section id="katalog" className="py-6 sm:py-10 px-3 sm:px-6">
      <div className="max-w-7xl mx-auto">
        {/* Exact Reference Decorative Section Divider: ─────── ◆   c a t a l o g   ◆ ─────── */}
        <div className="flex items-center justify-center my-4 sm:my-6 select-none">
          <div className="h-px bg-dusty-lavender-light flex-1 max-w-40 sm:max-w-60" />

          <div className="flex items-center gap-3 sm:gap-4 px-3 sm:px-5">
            <span className="text-royal-plum text-xs">◆</span>
            <h2 className="font-serif lowercase tracking-[0.25em] text-xl sm:text-2xl md:text-3xl text-royal-plum font-normal">
              catalog
            </h2>
            <span className="text-royal-plum text-xs">◆</span>
          </div>

          <div className="h-px bg-dusty-lavender-light flex-1 max-w-40 sm:max-w-60" />
        </div>

        {/* Minimal Category Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mb-6 sm:mb-8">
          {filterTabs.map((tab) => {
            const isActive = activeFilter === tab.value;
            return (
              <button
                key={tab.value}
                onClick={() => onFilterChange(tab.value)}
                className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "bg-royal-plum text-white shadow-xs"
                    : "bg-ivory-warm text-royal-plum hover:bg-[#DDD3CC]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}

          {/* Quick Date Availability Filter Toggle */}
          <button
            type="button"
            onClick={() => setShowFilterDrawer(!showFilterDrawer)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border flex items-center gap-1.5 transition-colors cursor-pointer ${
              selectedDate
                ? "bg-royal-plum/10 border-royal-plum text-royal-plum"
                : "border-[#DDD3CC] bg-white/70 text-[#766F70] hover:text-royal-plum"
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>{selectedDate ? `Tgl: ${selectedDate}` : "Cek Tanggal"}</span>
          </button>
        </div>

        {/* Expandable Date Picker Bar */}
        {showFilterDrawer && (
          <div className="max-w-xl mx-auto mb-8 p-4 rounded-2xl bg-ivory-warm border border-[#DDD3CC] text-xs flex flex-col sm:flex-row items-center gap-3 animate-in fade-in">
            <div className="w-full sm:flex-1">
              <label className="block text-[11px] text-[#766F70] mb-1 font-medium">
                Tanggal Mulai Sewa:
              </label>
              <input
                type="date"
                min={minDate}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full bg-white border border-[#DDD3CC] rounded-xl px-3 py-1.5 text-xs text-royal-plum focus:outline-none"
              />
            </div>
            {selectedDate && (
              <button
                type="button"
                onClick={resetDateFilter}
                className="inline-flex items-center gap-1 text-[#766F70] hover:text-royal-plum pt-4 sm:pt-0"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        )}

        {/* Search Active Notification */}
        {searchFilter && (
          <div className="flex items-center justify-between max-w-xl mx-auto mb-6 p-3 rounded-xl bg-ivory-warm text-xs text-royal-plum">
            <span>
              Menampilkan hasil pencarian: &ldquo;<strong>{searchFilter}</strong>&rdquo;
            </span>
            <button
              onClick={onClearSearch}
              className="text-[#7A3E6F] hover:underline font-semibold"
            >
              Hapus Filter
            </button>
          </div>
        )}

        {/* 3-Column Editorial Grid matching Reference Mockup (Clean, Uniform, No Blank Space) */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-ivory-warm/50 rounded-3xl border border-dashed border-[#DDD3CC]">
            <p className="font-serif text-xl text-royal-plum">Tidak ada busana yang sesuai</p>
            <p className="text-xs text-[#766F70] mt-1">
              Coba pilih kategori lain atau reset kata kunci pencarian Anda.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4 lg:gap-5">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
                onOpenQuickView={onOpenQuickView}
                dateAvailability={availabilityMap[product.id]}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

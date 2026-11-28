"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Search,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Shirt,
  Filter,
  Check,
  Ban,
  Clock,
  ArrowRight,
} from "lucide-react";
import { getProducts, getCategories, checkProductAvailability } from "@/lib/data-layer/store";
import { Product, Category } from "@/types";
import { formatRupiah } from "@/lib/utils/formatters";

interface QuickAvailabilityCheckerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProductForWalkIn?: (product: Product, size: string, startDate: string) => void;
}

export default function QuickAvailabilityCheckerModal({
  isOpen,
  onClose,
  onSelectProductForWalkIn,
}: QuickAvailabilityCheckerModalProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search & Filter
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [durationDays, setDurationDays] = useState(3);

  // Calculate endDate
  const calculateEndDate = (sDate: string, days: number) => {
    const s = new Date(sDate);
    s.setDate(s.getDate() + days);
    return s.toISOString().slice(0, 10);
  };

  const endDate = calculateEndDate(startDate, durationDays);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      Promise.all([
        getProducts({ publicationStatus: "published", pageSize: 200 }),
        getCategories(),
      ]).then(([pRes, cats]) => {
        setProducts(pRes.products || []);
        setCategories(cats || []);
        setIsLoading(false);
      });
    }
  }, [isOpen]);

  const filtered = products.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.sku && p.sku.toLowerCase().includes(search.toLowerCase()));
    const matchCat = selectedCategory === "all" || p.categorySlug === selectedCategory;
    return matchSearch && matchCat;
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-text-main/70 backdrop-blur-xs transition-opacity" onClick={onClose} />

      <div className="min-h-full flex items-center justify-center p-3 sm:p-6">
        <div className="relative bg-[#FFFCF7] rounded-3xl max-w-4xl w-full shadow-2xl border border-[#DED8D2] overflow-hidden z-10 my-6 flex flex-col max-h-[88vh]">
          {/* Header */}
          <div className="bg-linear-to-r from-[#5A294F] to-[#3E1D36] text-white p-5 sm:p-6 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-gold">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-lg sm:text-xl font-bold tracking-wide">
                  Cek Jadwal & Ketersediaan Busana
                </h3>
                <p className="text-xs text-white/80">
                  Periksa tabrakan jadwal sewa & ketersediaan unit fisik real-time pada tanggal tertentu
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Date Selector & Search Filters */}
          <div className="p-4 sm:p-6 bg-white border-b border-[#DED8D2] shrink-0 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#292526] mb-1">
                  Tanggal Mulai Sewa / Acara
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#DED8D2] bg-[#F7F5F0] text-xs font-semibold text-[#292526] focus:outline-none focus:ring-2 focus:ring-[#5A294F]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#292526] mb-1">
                  Durasi Sewa
                </label>
                <select
                  value={durationDays}
                  onChange={(e) => setDurationDays(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-[#DED8D2] bg-[#F7F5F0] text-xs font-semibold text-[#292526] focus:outline-none focus:ring-2 focus:ring-[#5A294F]"
                >
                  <option value={3}>Paket 3 Hari (Standar)</option>
                  <option value={4}>4 Hari</option>
                  <option value={5}>5 Hari</option>
                  <option value={7}>7 Hari (1 Minggu)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#292526] mb-1">
                  Rentang Waktu Sewa (WITA)
                </label>
                <div className="px-3 py-2 rounded-xl bg-amber-50/70 border border-amber-200 text-xs font-bold text-amber-900 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-700" />
                  <span>{startDate} s/d {endDate} (+1 hr laundry)</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#766F70]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama busana adat, SKU, atau kategori..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl border border-[#DED8D2] bg-white text-xs text-[#292526] focus:outline-none focus:ring-2 focus:ring-[#5A294F]"
                />
              </div>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#DED8D2] bg-white text-xs text-[#292526] focus:outline-none focus:ring-2 focus:ring-[#5A294F]"
              >
                <option value="all">Semua Kategori</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Results List */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
            {isLoading ? (
              <div className="text-center p-12 text-xs text-[#766F70]">
                <div className="w-8 h-8 border-3 border-[#5A294F]/20 border-t-[#5A294F] rounded-full animate-spin mx-auto mb-2" />
                <span>Memeriksa ketersediaan unit di data layer...</span>
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center p-8 text-xs text-[#766F70]">
                Tidak ada koleksi busana yang sesuai dengan pencarian Anda.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filtered.map((product) => {
                  // Check availability for all sizes
                  const sizesCheck = (product.sizes || ["All Size"]).map((sz) => {
                    const chk = checkProductAvailability(product.id, sz, startDate, endDate);
                    return {
                      size: sz,
                      available: chk.available,
                      unitsCount: chk.availableUnits.length,
                      totalUnits: chk.totalUnitsForSize,
                    };
                  });

                  const hasAnyAvailable = sizesCheck.some((s) => s.available);

                  return (
                    <div
                      key={product.id}
                      className={`p-4 rounded-2xl border transition-all ${
                        hasAnyAvailable
                          ? "bg-white border-[#DED8D2] hover:border-[#5A294F] shadow-xs"
                          : "bg-stone-50/80 border-stone-200 opacity-75"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-gold">
                            {product.category} • SKU: {product.sku}
                          </span>
                          <h4 className="font-serif text-sm font-bold text-[#292526] line-clamp-1">
                            {product.name}
                          </h4>
                          <p className="text-xs font-semibold text-[#5A294F] mt-0.5">
                            {formatRupiah(product.price)} / 3 hari
                          </p>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 ${
                            hasAnyAvailable
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-rose-50 text-rose-700 border border-rose-200"
                          }`}
                        >
                          {hasAnyAvailable ? (
                            <>
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>Tersedia</span>
                            </>
                          ) : (
                            <>
                              <Ban className="w-3 h-3 text-rose-600" />
                              <span>Penuh / Terbooking</span>
                            </>
                          )}
                        </span>
                      </div>

                      {/* Sizes availability pills */}
                      <div className="mt-3 pt-2 border-t border-[#DED8D2]/60">
                        <p className="text-[10px] font-bold text-[#766F70] uppercase mb-1.5">
                          Ketersediaan Unit per Ukuran:
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {sizesCheck.map((sc, i) => (
                            <span
                              key={i}
                              className={`text-[11px] font-medium px-2 py-0.5 rounded-lg border flex items-center gap-1 ${
                                sc.available
                                  ? "bg-emerald-50/70 border-emerald-300 text-emerald-900"
                                  : "bg-stone-100 border-stone-300 text-stone-500 line-through"
                              }`}
                              title={`${sc.unitsCount} dari ${sc.totalUnits} unit siap sewa`}
                            >
                              <span>Ukuran {sc.size}:</span>
                              <span className="font-bold">
                                {sc.available ? `${sc.unitsCount} unit` : "Habis"}
                              </span>
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-4 bg-[#F7F5F0] border-t border-[#DED8D2] flex items-center justify-between text-xs text-[#766F70] shrink-0">
            <span>
              Kalkulasi bentrok otomatis memperhitungkan buffer pencucian higienis 1 hari pasca sewa.
            </span>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#5A294F] text-white text-xs font-semibold hover:bg-[#3E1D36] transition cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


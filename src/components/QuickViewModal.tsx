"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  X,
  Heart,
  ShoppingBag,
  Calendar,
  Check,
  Sparkles,
  ArrowRight,
  Maximize2,
  AlertCircle,
  Minus,
  Plus,
  MessageCircle,
} from "lucide-react";
import { Product } from "@/types";
import { useRealtimeSync } from "@/lib/data-layer/useRealtimeSync";
import { addDaysToDate, calculateDaysBetween, formatRupiah } from "@/lib/utils/formatters";
import { formatReadableDateIndo } from "@/lib/utils/cart-storage";

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
  isWishlisted: boolean;
  onToggleWishlist: (product: Product) => void;
  onAddToCart: (
    product: Product,
    size: string,
    startDate: string,
    endDate?: string,
    durationDays?: number,
    quantity?: number
  ) => void;
  onDirectCheckout?: (
    product: Product,
    size: string,
    startDate: string,
    endDate?: string,
    durationDays?: number,
    quantity?: number
  ) => void;
}

export default function QuickViewModal({
  product,
  onClose,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onDirectCheckout,
}: QuickViewModalProps) {
  const [selectedSize, setSelectedSize] = useState<string>("All Size");
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [rentalDate, setRentalDate] = useState<string>("");
  const [returnDate, setReturnDate] = useState<string>("");
  const [durationDays, setDurationDays] = useState<number>(3);
  const [quantity, setQuantity] = useState<number>(1);
  const [todayStr, setTodayStr] = useState<string>("");
  const [isCheckingAvail, setIsCheckingAvail] = useState(false);
  const [availStatus, setAvailStatus] = useState<{
    available: boolean;
    message: string;
    count: number;
  } | null>(null);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes?.[0] || "All Size");
      setActiveImageIndex(0);
      setQuantity(1);
      const today = new Date().toISOString().slice(0, 10);
      const defaultDuration = product.rentalDurationDays || 3;
      setTodayStr(today);
      setRentalDate(today);
      setReturnDate(addDaysToDate(today, defaultDuration));
      setDurationDays(defaultDuration);
    }
  }, [product]);

  const handleStartDateChange = (val: string) => {
    setRentalDate(val);
    if (val) {
      const newEnd = addDaysToDate(val, durationDays || 3);
      setReturnDate(newEnd);
    }
  };

  const handleEndDateChange = (val: string) => {
    setReturnDate(val);
    if (rentalDate && val) {
      const diff = calculateDaysBetween(rentalDate, val);
      setDurationDays(diff);
    }
  };

  const fetchAvailability = () => {
    if (!product || !rentalDate) return;
    setIsCheckingAvail(true);
    fetch(`/api/bookings/check-availability?_t=${Date.now()}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: product.id,
        size: selectedSize,
        startDate: rentalDate,
        durationDays: product.rentalDurationDays || 3,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setAvailStatus({
            available: data.available,
            message: data.message,
            count: data.availableCount,
          });
        }
      })
      .catch(() => {})
      .finally(() => setIsCheckingAvail(false));
  };

  useEffect(() => {
    fetchAvailability();
  }, [product?.id, selectedSize, rentalDate]);

  // Real-time synchronization when admin updates bookings
  useRealtimeSync(() => {
    fetchAvailability();
  });

  if (!product) return null;

  // Ensure exactly 3 thumbnails for the luxury editorial layout
  const rawGallery =
    product.galleryImages && product.galleryImages.length > 0
      ? product.galleryImages
      : [product.image];
  const gallery =
    rawGallery.length >= 3
      ? rawGallery.slice(0, 3)
      : [rawGallery[0], rawGallery[1] || rawGallery[0], rawGallery[2] || rawGallery[0]];
  const activeImage = gallery[activeImageIndex] || product.image;

  const formatDatePill = (dateStr: string) => formatReadableDateIndo(dateStr);

  const getEndDateStr = (startStr: string, days: number = 3) => {
    if (!startStr) return "--/--/----";
    try {
      const d = new Date(startStr);
      if (isNaN(d.getTime())) return "--/--/----";
      d.setDate(d.getDate() + days);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${day}/${m}/${y}`;
    } catch {
      return "--/--/----";
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#240C20]/70 backdrop-blur-xs transition-opacity duration-300"
        onClick={onClose}
      />

      <div className="min-h-full flex items-center justify-center p-3 sm:p-6">
        <div className="relative bg-ivory rounded-4xl max-w-4xl w-full shadow-2xl border border-border overflow-hidden z-10 my-6 transition-all">
          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 z-30 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-royal-plum flex items-center justify-center transition border border-border cursor-pointer shadow-xs"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Asymmetric 2-Column Haute Couture Reference Layout */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 p-6 sm:p-8">
            {/* LEFT COLUMN: Main Showcase & 3 Thumbnails (6 cols) */}
            <div className="md:col-span-6 flex flex-col items-center">
              <div className="w-full">
                {/* Main Card */}
                <div className="relative aspect-[3/3.8] w-full rounded-3xl sm:rounded-[28px] overflow-hidden bg-[#EDE6E2] shadow-[0_10px_30px_rgba(61,20,53,0.06)] border border-border group">
                  <Image
                    src={activeImage}
                    alt={product.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 420px"
                    className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                  />

                  {/* Top-Left: Status Badge */}
                  <div className="absolute top-3.5 left-3.5 z-10">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-md shadow-xs border border-white/60 text-[11px] font-semibold text-[#1F4B34]">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span>{availStatus?.available === false ? "Tersewa" : "Tersedia"}</span>
                    </div>
                  </div>

                  {/* Top-Right: Wishlist Heart */}
                  <button
                    type="button"
                    onClick={() => onToggleWishlist(product)}
                    className={`absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-white/95 backdrop-blur-md shadow-xs border border-white/60 flex items-center justify-center transition cursor-pointer hover:scale-105 ${
                      isWishlisted ? "text-[#501D44]" : "text-[#7A6B75] hover:text-[#501D44]"
                    }`}
                    aria-label="Wishlist"
                  >
                    <Heart className="w-4 h-4" fill={isWishlisted ? "currentColor" : "none"} />
                  </button>

                  {/* Bottom-Right: Expand icon */}
                  <div className="absolute bottom-3.5 right-3.5 z-10 w-8 h-8 rounded-full bg-black/35 backdrop-blur-md text-white flex items-center justify-center pointer-events-none">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </div>
                </div>

                {/* 3 Horizontal Thumbnails Underneath */}
                <div className="grid grid-cols-3 gap-2.5 sm:gap-3 mt-3.5">
                  {gallery.slice(0, 3).map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      className={`relative aspect-square w-full rounded-2xl sm:rounded-[18px] overflow-hidden border-2 transition cursor-pointer bg-[#EDE6E2] shadow-2xs ${
                        activeImageIndex === idx
                          ? "border-[#501D44] scale-[1.02] shadow-xs"
                          : "border-transparent opacity-70 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={img}
                        alt={`${product.name} angle ${idx + 1}`}
                        fill
                        sizes="100px"
                        className="object-cover object-center"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Product Details & Booking Gate (6 cols) */}
            <div className="md:col-span-6 flex flex-col justify-between pt-1">
              <div>
                {/* Category Pill */}
                <div>
                  <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#EADBE8] text-[#501D44] text-[11px] font-semibold tracking-wide">
                    {product.category || "Baju Bodo"}
                  </span>
                </div>

                {/* Product Title in Large Serif */}
                <h2 className="font-serif text-3xl sm:text-4xl text-royal-plum font-normal leading-tight tracking-tight mt-2.5">
                  {product.name}
                </h2>

                {/* Price in Large Serif */}
                <p className="font-serif text-2xl sm:text-3xl text-royal-plum font-normal mt-1">
                  {product.formattedPrice}
                </p>

                {/* Thin Divider Line */}
                <div className="w-20 h-px bg-dusty-lavender-light my-3.5" />

                {/* Size Selector */}
                <div>
                  <span className="text-[11px] font-bold text-[#292526] mb-2 block tracking-wide">
                    Ukuran
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((sz) => {
                      const isSel = selectedSize === sz;
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setSelectedSize(sz)}
                          className={`px-5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                            isSel
                              ? "bg-[#501D44] text-white shadow-xs"
                              : "bg-[#EDE5E2] text-[#501D44] hover:bg-dusty-lavender-light"
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Tanggal Sewa Card */}
                <div className="p-3.5 sm:p-4 rounded-[20px] bg-[#F5EDEB] border border-[#E8DCD9] shadow-2xs space-y-2.5 my-4">
                  <div className="flex items-center gap-2 text-[11px] font-bold text-[#501D44]">
                    <Calendar className="w-3.5 h-3.5 text-[#501D44]" />
                    <span>Jadwal Pakai</span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    {/* Mulai */}
                    <div className="flex-1">
                      <span className="text-[10px] text-[#766F70] mb-0.5 font-medium block">
                        Mulai
                      </span>
                      <label className="relative flex items-center justify-between bg-white rounded-full border border-[#DDD3CC] px-3.5 py-2 shadow-2xs cursor-pointer focus-within:border-[#501D44]">
                        <span className="text-xs font-semibold text-[#292526]">
                          {formatDatePill(rentalDate)}
                        </span>
                        <Calendar className="w-3.5 h-3.5 text-[#766F70] shrink-0" />
                        <input
                          type="date"
                          min={todayStr || undefined}
                          value={rentalDate}
                          onChange={(e) => handleStartDateChange(e.target.value)}
                          className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                        />
                      </label>
                    </div>

                    <div className="hidden sm:flex items-center justify-center text-dusty-lavender-light font-light text-lg pt-4">
                      |
                    </div>

                    {/* Selesai / Pengembalian (Editable, auto +3 days) */}
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-[10px] text-[#766F70] font-medium block">
                          Kembali
                        </span>
                        <span className="text-[9px] text-[#501D44] font-bold">
                          {durationDays} Hari
                        </span>
                      </div>
                      <label className="relative flex items-center justify-between bg-white rounded-full border border-[#DDD3CC] px-3.5 py-2 shadow-2xs cursor-pointer focus-within:border-[#501D44]">
                        <span className="text-xs font-semibold text-[#292526]">
                          {formatDatePill(returnDate)}
                        </span>
                        <Calendar className="w-3.5 h-3.5 text-[#766F70] shrink-0" />
                        <input
                          type="date"
                          min={rentalDate || todayStr || undefined}
                          value={returnDate}
                          onChange={(e) => handleEndDateChange(e.target.value)}
                          className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Availability feedback */}
                  {availStatus && (
                    <p
                      className={`text-[10px] font-medium flex items-center gap-1 ${
                        availStatus.available ? "text-emerald-800" : "text-amber-800"
                      }`}
                    >
                      {availStatus.available ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span>Busana siap sewa pada tanggal pilihan Anda.</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-3 h-3 text-amber-600" />
                          <span>{availStatus.message}</span>
                        </>
                      )}
                    </p>
                  )}
                </div>
              </div>

              {/* Jumlah Sewa & Ringkasan Harga */}
              <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white border border-[#E8DCD9] mb-4">
                <div>
                  <span className="text-[11px] font-bold text-[#292526] block">Jumlah Busana</span>
                  <span className="text-[10px] text-[#766F70]">
                    Subtotal:{" "}
                    <strong className="text-[#501D44]">
                      {formatRupiah(product.price * quantity)}
                    </strong>
                    {product.deposit ? ` + Dep. ${formatRupiah(product.deposit * quantity)}` : ""}
                  </span>
                </div>
                <div className="flex items-center gap-2 bg-[#F5EDEB] rounded-full p-1 border border-[#DDD3CC]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Kurangi jumlah"
                    className="w-7 h-7 rounded-full bg-white text-[#501D44] hover:bg-[#501D44] hover:text-white flex items-center justify-center transition cursor-pointer shadow-2xs"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-7 text-center text-xs font-bold text-[#292526]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    aria-label="Tambah jumlah"
                    className="w-7 h-7 rounded-full bg-white text-[#501D44] hover:bg-[#501D44] hover:text-white flex items-center justify-center transition cursor-pointer shadow-2xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Action Buttons Row */}
              <div className="pt-1 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  {/* Circular Wishlist Button */}
                  <button
                    type="button"
                    onClick={() => onToggleWishlist(product)}
                    className={`w-12 h-12 rounded-full border-2 border-[#DDD3CC] bg-white hover:bg-stone-50 flex items-center justify-center transition shadow-2xs cursor-pointer shrink-0 ${
                      isWishlisted ? "text-[#501D44] border-[#501D44]" : "text-[#501D44]"
                    }`}
                    aria-label="Wishlist"
                  >
                    <Heart className="w-4 h-4" fill={isWishlisted ? "currentColor" : "none"} />
                  </button>

                  {/* Sewa Langsung CTA Button */}
                  <button
                    type="button"
                    onClick={() => {
                      if (onDirectCheckout) {
                        onDirectCheckout(
                          product,
                          selectedSize,
                          rentalDate,
                          returnDate,
                          durationDays,
                          quantity
                        );
                      } else {
                        onAddToCart(
                          product,
                          selectedSize,
                          rentalDate,
                          returnDate,
                          durationDays,
                          quantity
                        );
                      }
                    }}
                    disabled={availStatus?.available === false || isCheckingAvail}
                    className="flex-1 py-3.5 px-5 rounded-full bg-[#501D44] hover:bg-royal-plum text-white text-xs sm:text-sm font-semibold shadow-md flex items-center justify-center gap-2 transition-all duration-300 hover:shadow-lg cursor-pointer disabled:opacity-40"
                  >
                    <ShoppingBag className="w-4 h-4 text-[#FFFCF7]" />
                    <span>Pesan Langsung</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Big Prominent Add to Cart Button */}
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(
                      product,
                      selectedSize,
                      rentalDate,
                      returnDate,
                      durationDays,
                      quantity
                    );
                    onClose();
                  }}
                  disabled={availStatus?.available === false || isCheckingAvail}
                  className="w-full py-3 px-5 rounded-full border-2 border-[#501D44] bg-white hover:bg-[#F5EDEB] text-[#501D44] text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah ke Keranjang ({quantity})</span>
                </button>

                {/* Link to Full Product Page & WhatsApp Help */}
                <div className="flex items-center justify-between pt-1.5 text-[11px]">
                  <a
                    href={`https://wa.me/6281141014877?text=${encodeURIComponent(
                      `Halo Admin Araya, saya mau tanya ukuran/ketersediaan busana ${product.name} (${selectedSize}).`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-emerald-700 font-semibold hover:underline"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Tanya Admin</span>
                  </a>

                  <Link
                    href={`/products/${product.slug || product.id}`}
                    onClick={onClose}
                    className="text-stone-600 hover:text-[#501D44] font-semibold hover:underline flex items-center gap-1"
                  >
                    <span>Lihat Detail</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

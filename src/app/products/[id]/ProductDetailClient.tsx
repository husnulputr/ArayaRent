"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Heart,
  ShoppingBag,
  Calendar,
  Check,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Maximize2,
  X,
  AlertCircle,
  Loader2,
  ChevronRight,
  MessageCircle,
  Minus,
  Plus,
} from "lucide-react";
import { Product } from "@/types";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import QuickViewModal from "@/components/QuickViewModal";
import CartDrawer, { CartItem } from "@/components/CartDrawer";
import WishlistDrawer from "@/components/WishlistDrawer";
import SearchModal from "@/components/SearchModal";
import CheckoutModal from "@/components/CheckoutModal";
import { formatRupiah, addDaysToDate, calculateDaysBetween } from "@/lib/utils/formatters";
import { useRealtimeSync } from "@/lib/data-layer/useRealtimeSync";
import {
  formatReadableDateIndo,
  loadStoredCart,
  mergeCartItem,
  saveStoredCart,
} from "@/lib/utils/cart-storage";

interface ProductDetailClientProps {
  product: Product;
  relatedProducts: Product[];
  allProducts: Product[];
}

export default function ProductDetailClient({
  product,
  relatedProducts,
  allProducts,
}: ProductDetailClientProps) {
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes?.[0] || "All Size");
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [rentalDate, setRentalDate] = useState<string>("");
  const [returnDate, setReturnDate] = useState<string>("");
  const [durationDays, setDurationDays] = useState<number>(3);
  const [quantity, setQuantity] = useState<number>(1);
  const [todayStr, setTodayStr] = useState<string>("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isCheckingAvail, setIsCheckingAvail] = useState(false);
  const [availStatus, setAvailStatus] = useState<{
    available: boolean;
    message: string;
    count: number;
  } | null>(null);

  // Modals & Drawers state
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedQuickViewProduct, setSelectedQuickViewProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    const defDuration = product.rentalDurationDays || 3;
    setTodayStr(today);
    setRentalDate(today);
    setReturnDate(addDaysToDate(today, defDuration));
    setDurationDays(defDuration);
    setCartItems(loadStoredCart());
  }, [product]);

  const handleStartDateChange = (val: string) => {
    setRentalDate(val);
    if (val) {
      setReturnDate(addDaysToDate(val, durationDays || 3));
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
    if (!rentalDate) return;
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
  }, [product.id, selectedSize, rentalDate]);

  // Universal Real-time availability sync when admin updates booking
  useRealtimeSync(() => {
    fetchAvailability();
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleToggleWishlist = (p: Product) => {
    const exists = wishlist.some((w) => w.id === p.id);
    if (exists) {
      setWishlist(wishlist.filter((w) => w.id !== p.id));
      showToast(`"${p.name}" dihapus dari Wishlist`);
    } else {
      setWishlist([...wishlist, p]);
      showToast(`"${p.name}" ditambahkan ke Wishlist!`);
    }
  };

  const updateCart = (updater: (prev: CartItem[]) => CartItem[]) => {
    setCartItems((prev) => {
      const next = updater(prev);
      saveStoredCart(next);
      return next;
    });
  };

  const handleAddToCart = (
    p: Product,
    size: string,
    startDate: string,
    endDate?: string,
    days?: number,
    qty: number = 1
  ) => {
    updateCart((prev) =>
      mergeCartItem(prev, p, size, startDate, endDate, days || durationDays, qty)
    );
    showToast(`${qty}x "${p.name}" (${size}) masuk ke Keranjang!`);
  };

  const handleDirectCheckout = (
    p: Product,
    size: string,
    startDate: string,
    endDate?: string,
    days?: number,
    qty: number = 1
  ) => {
    const directItems = mergeCartItem([], p, size, startDate, endDate, days || durationDays, qty);
    setCartItems(directItems);
    saveStoredCart(directItems);
    setIsCheckoutOpen(true);
  };

  const handleUpdateCartQuantity = (id: string, nextQty: number) => {
    updateCart((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity: Math.max(1, nextQty) } : item))
    );
  };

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

  const isWishlisted = wishlist.some((w) => w.id === product.id);

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-text-main selection:bg-royal-plum selection:text-white">
      {/* Toast Notification with Cart Shortcut */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-3 duration-300">
          <div className="bg-royal-plum text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3 text-xs sm:text-sm font-medium border border-[#7A3E6F]/30">
            <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
            <span>{toastMessage}</span>
            {cartItems.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setToastMessage(null);
                  setIsCartOpen(true);
                }}
                className="px-2.5 py-1 rounded-full bg-gold text-[#292526] text-[11px] font-bold hover:brightness-110 transition cursor-pointer shrink-0"
              >
                Lihat Keranjang
              </button>
            )}
          </div>
        </div>
      )}

      {/* Header */}
      <Navbar
        wishlistCount={wishlist.length}
        cartCount={cartItems.reduce((sum, i) => sum + (i.quantity || 1), 0)}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => setIsWishlistOpen(true)}
      />

      <main className="grow pt-24 sm:pt-28">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Subtle Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs text-[#7A6B75] mb-6 sm:mb-8 font-light">
            <Link href="/" className="hover:text-royal-plum transition-colors">
              Beranda
            </Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <Link href="/#katalog" className="hover:text-royal-plum transition-colors">
              Katalog
            </Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <span className="text-royal-plum font-medium truncate max-w-50">{product.name}</span>
          </nav>

          {/* ========================================================================= */}
          {/* EXACT REFERENCE PRODUCT SECTION: ASYMMETRIC 2-COLUMN LUXURY EDITORIAL */}
          {/* ========================================================================= */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* ----------------------------------------------------------------------- */}
            {/* LEFT COLUMN: Main Showcase Card & 3 Horizontal Thumbnails (6 cols) */}
            {/* ----------------------------------------------------------------------- */}
            <div className="lg:col-span-6 flex flex-col items-center">
              <div className="w-full max-w-md lg:max-w-none">
                {/* Main Product Image Card */}
                <div className="relative aspect-[3/3.8] w-full rounded-[28px] sm:rounded-[34px] overflow-hidden bg-[#EDE6E2] shadow-[0_12px_36px_rgba(61,20,53,0.06)] border border-border group">
                  <Image
                    src={activeImage}
                    alt={product.name}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 520px"
                    className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                  />

                  {/* Top-Left: "• Tersedia" Status Pill */}
                  <div className="absolute top-4 left-4 z-10">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md shadow-xs border border-white/60 text-xs font-semibold text-[#1F4B34]">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span>{availStatus?.available === false ? "Tersewa" : "Tersedia"}</span>
                    </div>
                  </div>

                  {/* Top-Right: Circular Floating Wishlist Heart */}
                  <button
                    type="button"
                    onClick={() => handleToggleWishlist(product)}
                    className={`absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/95 backdrop-blur-md shadow-xs border border-white/60 flex items-center justify-center transition cursor-pointer hover:scale-105 ${
                      isWishlisted ? "text-[#501D44]" : "text-[#7A6B75] hover:text-[#501D44]"
                    }`}
                    aria-label="Wishlist"
                  >
                    <Heart className="w-4 h-4" fill={isWishlisted ? "currentColor" : "none"} />
                  </button>

                  {/* Bottom-Right: Circular Translucent Fullscreen / Expand Button */}
                  <button
                    type="button"
                    onClick={() => setIsFullscreen(true)}
                    className="absolute bottom-4 right-4 z-10 w-10 h-10 rounded-full bg-black/35 backdrop-blur-md text-white flex items-center justify-center transition cursor-pointer hover:bg-black/50 hover:scale-105 shadow-xs"
                    aria-label="Perbesar Foto"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                </div>

                {/* 3 Horizontal Thumbnails Underneath */}
                <div className="grid grid-cols-3 gap-3 sm:gap-4 mt-4">
                  {gallery.slice(0, 3).map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      className={`relative aspect-square w-full rounded-[18px] sm:rounded-[22px] overflow-hidden border-2 transition cursor-pointer bg-[#EDE6E2] shadow-2xs ${
                        activeImageIndex === idx
                          ? "border-[#501D44] scale-[1.02] shadow-xs"
                          : "border-transparent opacity-75 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={img}
                        alt={`${product.name} angle ${idx + 1}`}
                        fill
                        sizes="140px"
                        className="object-cover object-center"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* ----------------------------------------------------------------------- */}
            {/* RIGHT COLUMN: Product Details & Interactive Booking Gate (6 cols) */}
            {/* ----------------------------------------------------------------------- */}
            <div className="lg:col-span-6 flex flex-col justify-start pt-1 sm:pt-2">
              {/* Category Pill */}
              <div>
                <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#EADBE8] text-[#501D44] text-xs font-semibold tracking-wide">
                  {product.category || "Baju Bodo"}
                </span>
              </div>

              {/* Product SKU / Title in Large Serif Cormorant Garamond */}
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[52px] text-royal-plum font-normal leading-tight tracking-tight mt-3">
                {product.name}
              </h1>

              {/* Price in Large Serif */}
              <p className="font-serif text-3xl sm:text-4xl text-royal-plum font-normal mt-1">
                {product.formattedPrice}
              </p>

              {/* Thin Divider Line */}
              <div className="w-24 h-px bg-dusty-lavender-light my-5" />

              {/* Size Selector */}
              <div>
                <span className="text-xs font-bold text-[#292526] mb-2.5 block tracking-wide">
                  Pilih Ukuran
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {product.sizes.map((sz) => {
                    const isSel = selectedSize === sz;
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`px-6 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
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

              {/* Rental Date Card ("Tanggal Sewa") */}
              <div className="p-4 sm:p-5 rounded-3xl bg-[#F5EDEB] border border-[#E8DCD9] shadow-2xs space-y-3 my-6">
                <div className="flex items-center gap-2 text-xs font-bold text-[#501D44]">
                  <Calendar className="w-4 h-4 text-[#501D44]" />
                  <span>Tanggal Sewa</span>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  {/* Mulai Input */}
                  <div className="flex-1">
                    <span className="text-[10px] sm:text-xs text-[#766F70] mb-1 font-medium block">
                      Mulai Sewa
                    </span>
                    <label className="relative flex items-center justify-between bg-white rounded-full border border-[#DDD3CC] px-4 py-2.5 shadow-2xs cursor-pointer focus-within:border-[#501D44]">
                      <span className="text-xs font-semibold text-[#292526]">
                        {formatDatePill(rentalDate)}
                      </span>
                      <Calendar className="w-4 h-4 text-[#766F70] shrink-0" />
                      <input
                        type="date"
                        min={todayStr || undefined}
                        value={rentalDate}
                        onChange={(e) => handleStartDateChange(e.target.value)}
                        className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                      />
                    </label>
                  </div>

                  {/* Divider '|' */}
                  <div className="hidden sm:flex items-center justify-center text-dusty-lavender-light font-light text-xl pt-5">
                    |
                  </div>

                  {/* Selesai / Pengembalian (Editable, auto +3 days) */}
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] sm:text-xs text-[#766F70] font-medium block">
                        Kembali
                      </span>
                      <span className="text-[10px] text-[#501D44] font-bold">
                        {durationDays} Hari Sewa
                      </span>
                    </div>
                    <label className="relative flex items-center justify-between bg-white rounded-full border border-[#DDD3CC] px-4 py-2.5 shadow-2xs cursor-pointer focus-within:border-[#501D44]">
                      <span className="text-xs font-semibold text-[#292526]">
                        {formatDatePill(returnDate)}
                      </span>
                      <Calendar className="w-4 h-4 text-[#766F70] shrink-0" />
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

                {/* Real-time Status Notification */}
                {availStatus && (
                  <div className="pt-1">
                    {availStatus.available ? (
                      <p className="text-[11px] text-emerald-800 font-medium flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>
                          {availStatus.message || "Busana siap sewa pada jadwal yang Anda pilih."}
                        </span>
                      </p>
                    ) : (
                      <p className="text-[11px] text-amber-800 bg-amber-50/80 border border-amber-200 px-3 py-1.5 rounded-xl font-medium flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>{availStatus.message}</span>
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Quantity Selector & Subtotal Card */}
              <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-[#E8DCD9] shadow-2xs mb-5">
                <div>
                  <span className="text-xs font-bold text-[#292526] block">Jumlah Busana</span>
                  <span className="text-xs text-[#766F70]">
                    Subtotal:{" "}
                    <strong className="text-[#501D44]">
                      {formatRupiah(product.price * quantity)}
                    </strong>
                    {product.deposit ? ` + Dep. ${formatRupiah(product.deposit * quantity)}` : ""}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 bg-[#F5EDEB] rounded-full p-1.5 border border-[#DDD3CC]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Kurangi jumlah"
                    className="w-8 h-8 rounded-full bg-white text-[#501D44] hover:bg-[#501D44] hover:text-white flex items-center justify-center transition cursor-pointer shadow-2xs"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center text-sm font-bold text-[#292526]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    aria-label="Tambah jumlah"
                    className="w-8 h-8 rounded-full bg-white text-[#501D44] hover:bg-[#501D44] hover:text-white flex items-center justify-center transition cursor-pointer shadow-2xs"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Action Buttons: Circular Wishlist + Large Pill Sewa Langsung */}
              <div className="flex items-center gap-3.5 pt-1">
                {/* Circular Wishlist Button */}
                <button
                  type="button"
                  onClick={() => handleToggleWishlist(product)}
                  className={`w-14 h-14 rounded-full border-2 border-[#DDD3CC] bg-white hover:bg-stone-50 flex items-center justify-center transition shadow-2xs cursor-pointer shrink-0 ${
                    isWishlisted ? "text-[#501D44] border-[#501D44]" : "text-[#501D44]"
                  }`}
                  aria-label="Wishlist"
                >
                  <Heart className="w-5 h-5" fill={isWishlisted ? "currentColor" : "none"} />
                </button>

                {/* Sewa Langsung CTA Button */}
                <button
                  type="button"
                  onClick={() =>
                    handleDirectCheckout(
                      product,
                      selectedSize,
                      rentalDate,
                      returnDate,
                      durationDays,
                      quantity
                    )
                  }
                  disabled={availStatus?.available === false || isCheckingAvail}
                  className="flex-1 py-4 px-8 rounded-full bg-[#501D44] hover:bg-royal-plum text-white text-sm sm:text-base font-semibold shadow-md flex items-center justify-center gap-2.5 transition-all duration-300 hover:shadow-lg cursor-pointer disabled:opacity-40"
                >
                  <ShoppingBag className="w-4 h-4 text-[#FFFCF7]" />
                  <span>Pesan Langsung</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Prominent Add to Cart CTA + Consult Link */}
              <div className="space-y-3 pt-3">
                <button
                  type="button"
                  onClick={() =>
                    handleAddToCart(
                      product,
                      selectedSize,
                      rentalDate,
                      returnDate,
                      durationDays,
                      quantity
                    )
                  }
                  disabled={availStatus?.available === false || isCheckingAvail}
                  className="w-full py-3.5 px-6 rounded-full border-2 border-[#501D44] bg-white hover:bg-[#F5EDEB] text-[#501D44] text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah ke Keranjang ({quantity})</span>
                </button>

                <div className="flex items-center justify-between gap-3 pt-1 text-xs">
                  <button
                    type="button"
                    onClick={() => setIsCartOpen(true)}
                    className="text-[#501D44] hover:text-royal-plum font-semibold underline underline-offset-4 cursor-pointer"
                  >
                    Buka Keranjang ({cartItems.reduce((s, i) => s + (i.quantity || 1), 0)} pcs)
                  </button>

                  <a
                    href={`https://wa.me/6281141014877?text=${encodeURIComponent(
                      `Halo Admin Araya, saya ingin konsultasi mengenai busana ${product.name} (${product.category}) ukuran ${selectedSize} untuk tanggal sewa ${rentalDate || "mendatang"}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-emerald-700 hover:text-emerald-800 transition font-semibold"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Tanya Admin di WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Royal Plum Satin Silk Wave Transition */}
        <div className="relative w-full mt-16 sm:mt-24 pointer-events-none select-none">
          <svg
            viewBox="0 0 1440 90"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-auto text-[#501D44]"
            preserveAspectRatio="none"
          >
            <path
              d="M0 60 C320 90, 720 10, 1120 50 C1280 65, 1380 40, 1440 20 L1440 90 L0 90 Z"
              fill="currentColor"
            />
            <path
              d="M0 75 C360 40, 840 85, 1200 45 C1320 30, 1400 55, 1440 60 L1440 90 L0 90 Z"
              fill="#3D1435"
              fillOpacity="0.4"
            />
          </svg>
        </div>

        {/* ========================================================================= */}
        {/* LOWER SECTION: SPECIFICATIONS & RELATED PRODUCTS */}
        {/* ========================================================================= */}
        <div className="bg-ivory py-12 sm:py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            {/* Product Specifications & Inclusions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 sm:p-8 rounded-[28px] bg-white border border-border shadow-xs">
              <div>
                <h3 className="font-serif text-xl font-bold text-royal-plum mb-3">
                  Deskripsi &amp; Detail Busana
                </h3>
                <p className="text-xs sm:text-sm text-[#52494E] leading-relaxed mb-4">
                  {product.description}
                </p>
                <div className="space-y-1.5 text-xs text-[#52494E]">
                  <p>
                    <strong>Material:</strong> {product.material || "Sutra Halus Makassar"}
                  </p>
                  <p>
                    <strong>Gaya:</strong> {product.style || "Bugis-Makassar Autentik"}
                  </p>
                  <p>
                    <strong>Deposit Jaminan:</strong> Rp{product.deposit.toLocaleString("id-ID")}{" "}
                    (Refundable)
                  </p>
                  <p>
                    <strong>Durasi Sewa Standar:</strong> {product.duration || "3 hari"}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="font-serif text-xl font-bold text-royal-plum mb-3">
                  Kelengkapan Paket Sewa
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#52494E]">
                  {product.includes.map((inc, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-gold shrink-0" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 p-3 rounded-xl bg-ivory-warm border border-[#DDD3CC] flex items-center gap-2 text-xs text-[#501D44]">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Dry cleaning profesional &amp; sanitasi higienis siap pakai.</span>
                </div>
              </div>
            </div>

            {/* Related Products Showcase */}
            {relatedProducts && relatedProducts.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="font-serif text-2xl sm:text-3xl font-bold text-royal-plum">
                      Koleksi Serupa
                    </h3>
                    <p className="text-xs text-[#7A6B75] mt-0.5">
                      Pilihan busana lain dalam kategori {product.category}
                    </p>
                  </div>
                  <Link
                    href="/#katalog"
                    className="text-xs font-semibold text-[#501D44] hover:underline"
                  >
                    Lihat Semua &rarr;
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {relatedProducts.slice(0, 3).map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      isWishlisted={wishlist.some((w) => w.id === p.id)}
                      onToggleWishlist={handleToggleWishlist}
                      onOpenQuickView={(prod) => setSelectedQuickViewProduct(prod)}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />

      {/* Fullscreen Lightbox Modal */}
      {isFullscreen && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setIsFullscreen(false)}
        >
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="absolute top-6 right-6 p-2 rounded-full bg-white/20 text-white hover:bg-white/30 transition cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="relative max-w-4xl max-h-[85vh] w-full h-full flex items-center justify-center">
            <Image
              src={activeImage}
              alt={product.name}
              fill
              className="object-contain"
              sizes="100vw"
            />
          </div>
        </div>
      )}

      {/* Quick View Modal */}
      {selectedQuickViewProduct && (
        <QuickViewModal
          product={selectedQuickViewProduct}
          onClose={() => setSelectedQuickViewProduct(null)}
          isWishlisted={wishlist.some((p) => p.id === selectedQuickViewProduct.id)}
          onToggleWishlist={handleToggleWishlist}
          onAddToCart={handleAddToCart}
          onDirectCheckout={handleDirectCheckout}
        />
      )}

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onRemoveItem={(id) => updateCart((prev) => prev.filter((i) => i.id !== id))}
        onUpdateQuantity={handleUpdateCartQuantity}
        onCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      {/* Wishlist Drawer */}
      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        wishlistProducts={wishlist}
        onRemoveFromWishlist={handleToggleWishlist}
        onOpenQuickView={(p) => setSelectedQuickViewProduct(p)}
      />

      {/* Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        products={allProducts}
        onSelectProduct={(p) => setSelectedQuickViewProduct(p)}
        onApplySearchFilter={() => {}}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cartItems}
        onOrderSuccess={() => {
          setCartItems([]);
          saveStoredCart([]);
        }}
      />
    </div>
  );
}

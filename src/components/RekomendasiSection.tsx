"use client";

import React, { useState, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Product } from "@/types";
import { recommendedProducts, RecommendationProduct } from "@/data/recommendations";

interface RekomendasiSectionProps {
  products?: Product[];
  wishlistIds?: string[];
  onToggleWishlist?: (product: Product) => void;
  onOpenQuickView?: (product: Product) => void;
  onRentNow?: (product: Product) => void;
}

export default function RekomendasiSection({ products = [] }: RekomendasiSectionProps) {
  // Merge dynamic data from database / props if available, matching on id or slug
  const items: RecommendationProduct[] = recommendedProducts.map((rec) => {
    const live = products.find((p) => p.id === rec.id || p.slug === rec.slug);
    if (live) {
      return {
        ...rec,
        id: live.id,
        slug: live.slug || rec.slug,
        sku: live.sku || rec.sku,
        status: (live.status || rec.status) as "Tersedia" | "Tersewa" | "Perawatan",
      };
    }
    return rec;
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [direction, setDirection] = useState<"left" | "right">("right");

  const total = items.length;
  const currentProduct = items[currentIndex];

  const handlePrev = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    setDirection("left");
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : total - 1));
    setTimeout(() => setIsAnimating(false), 450);
  }, [isAnimating, total]);

  const handleNext = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    setDirection("right");
    setCurrentIndex((prev) => (prev < total - 1 ? prev + 1 : 0));
    setTimeout(() => setIsAnimating(false), 450);
  }, [isAnimating, total]);

  // Touch & Swipe Support
  const touchStartX = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent | React.MouseEvent) => {
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    touchStartX.current = clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent | React.MouseEvent) => {
    if (touchStartX.current === null) return;
    const clientX =
      "changedTouches" in e ? e.changedTouches[0].clientX : (e as React.MouseEvent).clientX;
    const deltaX = clientX - touchStartX.current;
    touchStartX.current = null;

    if (Math.abs(deltaX) > 50) {
      if (deltaX > 0) {
        handlePrev();
      } else {
        handleNext();
      }
    }
  };

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") handlePrev();
    if (e.key === "ArrowRight") handleNext();
  };

  return (
    <section
      id="favorite-collection"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="py-12 sm:py-16 md:py-20 px-4 sm:px-6 lg:px-8 relative bg-[#FAF4EE] overflow-hidden select-none focus:outline-none"
    >
      {/* Soft Ambient Radial Glow in the center for studio luxury lighting */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-137.5 sm:w-187.5 h-137.5 sm:h-187.5 bg-white/60 rounded-full blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative max-w-5xl mx-auto z-10">
        {/* Horizontally Centered Heading with Thin Champagne-Gold Decorative Lines */}
        <div className="flex items-center justify-center gap-4 sm:gap-6 md:gap-8 mb-6 sm:mb-10">
          <span className="w-12 sm:w-20 md:w-28 h-px bg-[#C8A261]/70" />
          <h2 className="font-sans text-xs sm:text-sm md:text-base font-medium tracking-[0.25em] text-[#42172F] uppercase whitespace-nowrap">
            FAVORITE COLLECTION
          </h2>
          <span className="w-12 sm:w-20 md:w-28 h-px bg-[#C8A261]/70" />
        </div>

        {/* 3D PRODUCT SHOWCASE CAROUSEL (ONE LARGE FLOATING DRESS) */}
        <div
          className="relative flex items-center justify-center min-h-115 sm:min-h-135 md:min-h-150"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onMouseDown={handleTouchStart}
          onMouseUp={handleTouchEnd}
        >
          {/* Previous Button (Left Side, Vertically Centered) */}
          <button
            type="button"
            onClick={handlePrev}
            className="absolute left-0 sm:left-2 md:left-4 lg:left-2 top-[40%] -translate-y-1/2 z-30 w-11 h-11 sm:w-13 sm:h-13 md:w-14 md:h-14 rounded-full border border-[#42172F]/60 hover:border-[#42172F] bg-white/40 hover:bg-white text-[#42172F] flex items-center justify-center transition-all duration-300 shadow-xs hover:shadow-md hover:scale-105 active:scale-95 cursor-pointer backdrop-blur-xs"
            aria-label="Previous Product"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 stroke-[1.5]" />
          </button>

          {/* Next Button (Right Side, Vertically Centered) */}
          <button
            type="button"
            onClick={handleNext}
            className="absolute right-0 sm:right-2 md:right-4 lg:right-2 top-[40%] -translate-y-1/2 z-30 w-11 h-11 sm:w-13 sm:h-13 md:w-14 md:h-14 rounded-full border border-[#42172F]/60 hover:border-[#42172F] bg-white/40 hover:bg-white text-[#42172F] flex items-center justify-center transition-all duration-300 shadow-xs hover:shadow-md hover:scale-105 active:scale-95 cursor-pointer backdrop-blur-xs"
            aria-label="Next Product"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 stroke-[1.5]" />
          </button>

          {/* Centered Floating 3D Clothing & Details */}
          <div className="w-full max-w-md sm:max-w-lg md:max-w-xl mx-auto flex flex-col items-center justify-center px-4">
            {/* Floating 3D Garment Image Container */}
            <div className="relative w-full h-85 sm:h-105 md:h-120 lg:h-130 flex items-center justify-center">
              {/* Soft studio realistic shadow on floor */}
              <div
                className="absolute bottom-2 sm:bottom-4 w-44 sm:w-60 md:w-72 h-6 sm:h-8 bg-radial from-[#42172F]/16 via-[#42172F]/6 to-transparent rounded-full blur-md pointer-events-none transition-all duration-700"
                aria-hidden="true"
              />

              {/* 3D Clothing Image with Smooth Transition */}
              <div
                key={currentProduct.id}
                className={`relative w-full h-full flex items-center justify-center transition-all duration-500 ease-out ${
                  isAnimating
                    ? direction === "right"
                      ? "opacity-40 scale-95 -translate-x-3"
                      : "opacity-40 scale-95 translate-x-3"
                    : "opacity-100 scale-100 translate-x-0"
                }`}
              >
                <Image
                  src={currentProduct.image}
                  alt={currentProduct.cleanName}
                  fill
                  priority
                  className="object-contain drop-shadow-[0_20px_35px_rgba(44,14,32,0.16)] select-none pointer-events-none transition-transform duration-700 hover:scale-103"
                  sizes="(max-width: 640px) 90vw, (max-width: 1024px) 500px, 540px"
                />
              </div>
            </div>

            {/* Product Code */}
            <p className="mt-4 sm:mt-5 font-sans text-xs sm:text-[13px] uppercase tracking-[0.25em] font-semibold text-[#5A294F] text-center">
              {currentProduct.sku}
            </p>

            {/* Product Name in Elegant Serif Typography */}
            <h3 className="mt-1 sm:mt-1.5 font-serif text-2xl sm:text-3xl md:text-[34px] font-normal text-[#2C1324] tracking-tight text-center leading-tight">
              {currentProduct.cleanName}
            </h3>

            {/* Centered "Sewa Sekarang" Pill Button */}
            <div className="mt-5 sm:mt-6">
              <Link
                href={`/products/${currentProduct.slug || currentProduct.id}`}
                className="inline-flex items-center justify-center px-8 sm:px-10 py-2.5 sm:py-3 rounded-full bg-[#42172F] hover:bg-[#2C0E20] text-white font-sans text-xs sm:text-sm font-medium tracking-wide shadow-md hover:shadow-lg hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
              >
                Sewa Sekarang
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

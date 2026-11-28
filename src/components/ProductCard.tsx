"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, Sparkles, Eye, ShoppingBag } from "lucide-react";
import { Product } from "@/types";

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (product: Product) => void;
  onOpenQuickView: (product: Product) => void;
  dateAvailability?: {
    available: boolean;
    availableSizes: string[];
    availableUnitsCount: number;
  };
}

export default function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onOpenQuickView,
  dateAvailability,
}: ProductCardProps) {
  const isUnavailable = dateAvailability && !dateAvailability.available;

  return (
    <div
      onClick={() => onOpenQuickView(product)}
      className="group flex flex-col cursor-pointer transition-all duration-300"
    >
      {/* Editorial Aspect Ratio Card without Blank Space matching Reference */}
      <div className="relative aspect-3/4 w-full rounded-3xl overflow-hidden bg-[#EDE6E2] shadow-2xs border border-border group-hover:shadow-lg transition-all duration-300">
        <Image
          src={product.image}
          alt={product.name}
          fill
          className={`object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out ${
            isUnavailable ? "grayscale-20 opacity-80" : ""
          }`}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />

        {/* Subtle hover gradient */}
        <div className="absolute inset-0 bg-linear-to-t from-[#240C20]/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

        {/* Wishlist Button (Top Right) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product);
          }}
          aria-label={isWishlisted ? "Hapus dari wishlist" : "Tambah ke wishlist"}
          className={`absolute top-3.5 right-3.5 w-8 h-8 rounded-full flex items-center justify-center transition-all z-10 cursor-pointer ${
            isWishlisted
              ? "bg-royal-plum text-white shadow-md scale-105"
              : "bg-white/80 hover:bg-white text-royal-plum backdrop-blur-xs opacity-0 group-hover:opacity-100 shadow-xs"
          }`}
        >
          <Heart className="w-4 h-4" fill={isWishlisted ? "currentColor" : "none"} />
        </button>

        {/* Availability Badge (Top Left) */}
        {dateAvailability ? (
          <div className="absolute top-3.5 left-3.5 z-10">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold backdrop-blur-sm shadow-xs ${
                dateAvailability.available
                  ? "bg-emerald-50/90 text-emerald-800 border border-emerald-200"
                  : "bg-rose-50/90 text-rose-800 border border-rose-200"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${dateAvailability.available ? "bg-emerald-500" : "bg-rose-500"}`}
              />
              {dateAvailability.available ? "Tersedia" : "Tersewa"}
            </span>
          </div>
        ) : null}

        {/* Quick View Button on Hover */}
        <div className="absolute inset-x-3 bottom-3 z-10 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
          <div className="w-full py-2.5 px-4 rounded-xl bg-white/95 backdrop-blur-md text-royal-plum text-xs font-semibold shadow-md text-center flex items-center justify-center gap-2 hover:bg-royal-plum hover:text-white transition-colors">
            <Eye className="w-3.5 h-3.5" />
            <span>Lihat Detail Sewa</span>
          </div>
        </div>
      </div>

      {/* Typography: Centered Name & Clean Price underneath matching Reference */}
      <div className="mt-3.5 text-center px-1">
        <Link
          href={`/products/${product.slug || product.id}`}
          onClick={(e) => e.stopPropagation()}
          className="hover:underline"
        >
          <h3 className="font-sans text-sm sm:text-base font-medium text-[#292526] group-hover:text-royal-plum transition-colors truncate">
            {product.name}
          </h3>
        </Link>
        <p className="mt-0.5 text-xs sm:text-sm font-semibold text-royal-plum-light">
          {product.formattedPrice}
        </p>
      </div>
    </div>
  );
}

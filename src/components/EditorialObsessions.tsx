"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Sparkles, ArrowRight, Heart } from "lucide-react";
import { Product } from "@/types";

interface EditorialObsessionsProps {
  products: Product[];
  onOpenQuickView: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  wishlistIds: string[];
}

export default function EditorialObsessions({
  products,
  onOpenQuickView,
  onToggleWishlist,
  wishlistIds,
}: EditorialObsessionsProps) {
  // Pick featured items or fallbacks
  const featuredItems = [
    {
      id: "feat-1",
      name: "Baju Bodo Sutra Plum Klasik",
      subtitle: "Tenun Sutra Sengkang & Payet Emas Bugis",
      price: "Rp 250.000",
      duration: "3 Hari",
      image: "/images/prod-baju-bodo-011.jpg",
      tag: "Warisan Adat",
      matchedProduct: products.find((p) => p.categorySlug === "baju-bodo") || products[0],
    },
    {
      id: "feat-2",
      name: "Jas Tutup Bugis Sutra Emas",
      subtitle: "Jas Pengantin Pria Lengkap Songkok Recca",
      price: "Rp 300.000",
      duration: "3 Hari",
      image: "/images/cat-jas-tutup.jpg",
      tag: "Koleksi Bangsawan",
      matchedProduct: products.find((p) => p.categorySlug === "jas-modern" || p.name.includes("Jas")) || products[1],
    },
    {
      id: "feat-3",
      name: "Gaun Pesta Sutera Glamour Emerald",
      subtitle: "Siluet A-Line Anggun dengan Sentuhan Manik Mutiara",
      price: "Rp 350.000",
      duration: "3 Hari",
      image: "/images/cat-gaun-pesta.jpg",
      tag: "Gaun Pesta Resepsi",
      matchedProduct: products.find((p) => p.categorySlug === "gaun-pesta") || products[2],
    },
  ];

  // Duo portrait showcase items
  const duoItems = [
    {
      name: "Baju Bodo Tokko Fuschia Adat",
      price: "Rp 275.000",
      regularPrice: "Rp 350.000",
      image: "/images/prod-baju-bodo-012.jpg",
      matchedProduct: products[0],
    },
    {
      name: "Kebaya Modern Pengantin Champagne",
      price: "Rp 380.000",
      regularPrice: "Rp 450.000",
      image: "/images/cat-kebaya.jpg",
      matchedProduct: products[1],
    },
  ];

  return (
    <section className="relative bg-[#FAF4F0] pt-14 pb-20 sm:pt-20 sm:pb-28 overflow-hidden">
      {/* Subtle royal Bugis pattern on section */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.035] mix-blend-multiply z-0"
        style={{
          backgroundImage: "url('/images/araya-pattern-sm.webp')",
          backgroundRepeat: "repeat",
          backgroundSize: "300px auto",
        }}
      />

      {/* Top subtle undulating wave accent */}
      <div className="absolute top-0 inset-x-0 h-10 bg-[#FFFCF7] pointer-events-none">
        <svg
          viewBox="0 0 1440 48"
          fill="none"
          preserveAspectRatio="none"
          className="w-full h-full text-[#FAF4F0]"
        >
          <path
            d="M0,0 C360,40 720,10 1080,35 C1260,45 1380,20 1440,10 L1440,48 L0,48 Z"
            fill="currentColor"
          />
        </svg>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Editorial Section Header: Clean high-contrast typography like inspo */}
        <div className="text-center max-w-xl mx-auto mb-14 sm:mb-20">
          <div className="flex items-center justify-center gap-4 mb-2">
            <span className="w-12 h-px bg-gold/60" />
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.35em] text-[#766F70] font-sans font-medium">
              KOLEKSI PILIHAN
            </p>
            <span className="w-12 h-px bg-gold/60" />
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl tracking-wide text-[#292526] font-normal leading-tight">
            WARISAN & <span className="text-[#5A294F] italic font-serif">OBSESI</span>
          </h2>
          <p className="mt-3 text-xs sm:text-sm text-[#766F70] font-light max-w-md mx-auto leading-relaxed">
            Eksplorasi busana adat Bugis-Makassar dan gaun pesta kontemporer dengan potongan organik yang memikat.
          </p>
        </div>

        {/* Alternating Pill-Capsule Cards (Inspired directly by the user's uploaded inspo) */}
        <div className="space-y-8 sm:space-y-12">
          
          {/* Card 1: Photo Left + Soft Blush Pill Right */}
          <div className="flex flex-col md:flex-row items-center gap-5 sm:gap-8 bg-transparent">
            {/* Photo on Left */}
            <div className="w-full md:w-1/2 relative h-72 sm:h-84 md:h-96 rounded-[2.5rem] overflow-hidden shadow-sm group">
              <Image
                src={featuredItems[0].image}
                alt={featuredItems[0].name}
                fill
                className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
              <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3.5 py-1 rounded-full text-[10px] tracking-widest uppercase font-semibold text-[#5A294F] shadow-xs">
                {featuredItems[0].tag}
              </div>
            </div>

            {/* Pill Capsule Container on Right */}
            <div className="w-full md:w-1/2 bg-[#F2EAE4] hover:bg-[#EFE5DE] transition-colors p-8 sm:p-12 rounded-[2.5rem] border border-[#E5DACF] flex flex-col justify-center items-start shadow-xs relative overflow-hidden">
              {/* Delicate Bugis damask watermark */}
              <div
                className="absolute inset-0 pointer-events-none opacity-[0.045] mix-blend-multiply z-0"
                style={{
                  backgroundImage: "url('/images/araya-pattern-sm.webp')",
                  backgroundRepeat: "repeat",
                  backgroundSize: "200px auto",
                }}
              />
              <div className="relative z-10">
                <span className="text-[10px] uppercase tracking-[0.25em] text-gold font-semibold mb-2 block">
                  Araya Signature Collection
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl text-[#292526] font-normal leading-snug">
                  {featuredItems[0].name}
                </h3>
                <p className="text-xs sm:text-sm text-[#766F70] font-light mt-2 max-w-sm">
                  {featuredItems[0].subtitle}
                </p>
                
                <div className="mt-6 flex items-baseline gap-2">
                  <span className="text-sm font-light text-[#766F70]">Harga Sewa :</span>
                  <span className="text-lg sm:text-xl font-sans font-bold text-[#5A294F]">
                    {featuredItems[0].price}
                  </span>
                  <span className="text-xs text-[#766F70]">/ {featuredItems[0].duration}</span>
                </div>

                <button
                  onClick={() => {
                    if (featuredItems[0].matchedProduct) {
                      onOpenQuickView(featuredItems[0].matchedProduct);
                    }
                  }}
                  className="mt-6 px-8 py-3 rounded-full bg-[#5A294F] hover:bg-[#3E1D36] text-[#FFFCF7] text-xs font-semibold uppercase tracking-[0.2em] transition-all shadow-sm hover:shadow-md flex items-center gap-2 cursor-pointer"
                >
                  <span>SEWA SEKARANG</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Card 2: Soft Blush Pill Left + Photo Right (Alternating Layout!) */}
          <div className="flex flex-col-reverse md:flex-row items-center gap-5 sm:gap-8 bg-transparent">
            {/* Pill Capsule Container on Left */}
            <div className="w-full md:w-1/2 bg-[#F2EAE4] hover:bg-[#EFE5DE] transition-colors p-8 sm:p-12 rounded-[2.5rem] border border-[#E5DACF] flex flex-col justify-center items-start shadow-xs relative overflow-hidden">
              {/* Delicate Bugis damask watermark */}
              <div
                className="absolute inset-0 pointer-events-none opacity-[0.045] mix-blend-multiply z-0"
                style={{
                  backgroundImage: "url('/images/araya-pattern-sm.webp')",
                  backgroundRepeat: "repeat",
                  backgroundSize: "200px auto",
                }}
              />
              <div className="relative z-10">
                <span className="text-[10px] uppercase tracking-[0.25em] text-gold font-semibold mb-2 block">
                  Tradisi Bangsawan Bugis
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl text-[#292526] font-normal leading-snug">
                  {featuredItems[1].name}
                </h3>
                <p className="text-xs sm:text-sm text-[#766F70] font-light mt-2 max-w-sm">
                  {featuredItems[1].subtitle}
                </p>
                
                <div className="mt-6 flex items-baseline gap-2">
                  <span className="text-sm font-light text-[#766F70]">Harga Sewa :</span>
                  <span className="text-lg sm:text-xl font-sans font-bold text-[#5A294F]">
                    {featuredItems[1].price}
                  </span>
                  <span className="text-xs text-[#766F70]">/ {featuredItems[1].duration}</span>
                </div>

                <button
                  onClick={() => {
                    if (featuredItems[1].matchedProduct) {
                      onOpenQuickView(featuredItems[1].matchedProduct);
                    }
                  }}
                  className="mt-6 px-8 py-3 rounded-full bg-[#5A294F] hover:bg-[#3E1D36] text-[#FFFCF7] text-xs font-semibold uppercase tracking-[0.2em] transition-all shadow-sm hover:shadow-md flex items-center gap-2 cursor-pointer"
                >
                  <span>SEWA SEKARANG</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Photo on Right */}
            <div className="w-full md:w-1/2 relative h-72 sm:h-84 md:h-96 rounded-[2.5rem] overflow-hidden shadow-sm group">
              <Image
                src={featuredItems[1].image}
                alt={featuredItems[1].name}
                fill
                className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
              <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3.5 py-1 rounded-full text-[10px] tracking-widest uppercase font-semibold text-[#5A294F] shadow-xs">
                {featuredItems[1].tag}
              </div>
            </div>
          </div>

          {/* Card 3: Photo Left + Soft Blush Pill Right */}
          <div className="flex flex-col md:flex-row items-center gap-5 sm:gap-8 bg-transparent">
            {/* Photo on Left */}
            <div className="w-full md:w-1/2 relative h-72 sm:h-84 md:h-96 rounded-[2.5rem] overflow-hidden shadow-sm group">
              <Image
                src={featuredItems[2].image}
                alt={featuredItems[2].name}
                fill
                className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
              <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3.5 py-1 rounded-full text-[10px] tracking-widest uppercase font-semibold text-[#5A294F] shadow-xs">
                {featuredItems[2].tag}
              </div>
            </div>

            {/* Pill Capsule Container on Right */}
            <div className="w-full md:w-1/2 bg-[#F2EAE4] hover:bg-[#EFE5DE] transition-colors p-8 sm:p-12 rounded-[2.5rem] border border-[#E5DACF] flex flex-col justify-center items-start shadow-xs relative overflow-hidden">
              {/* Delicate Bugis damask watermark */}
              <div
                className="absolute inset-0 pointer-events-none opacity-[0.045] mix-blend-multiply z-0"
                style={{
                  backgroundImage: "url('/images/araya-pattern-sm.webp')",
                  backgroundRepeat: "repeat",
                  backgroundSize: "200px auto",
                }}
              />
              <div className="relative z-10">
                <span className="text-[10px] uppercase tracking-[0.25em] text-gold font-semibold mb-2 block">
                  Modern Glamour Gala
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl text-[#292526] font-normal leading-snug">
                  {featuredItems[2].name}
                </h3>
                <p className="text-xs sm:text-sm text-[#766F70] font-light mt-2 max-w-sm">
                  {featuredItems[2].subtitle}
                </p>
                
                <div className="mt-6 flex items-baseline gap-2">
                  <span className="text-sm font-light text-[#766F70]">Harga Sewa :</span>
                  <span className="text-lg sm:text-xl font-sans font-bold text-[#5A294F]">
                    {featuredItems[2].price}
                  </span>
                  <span className="text-xs text-[#766F70]">/ {featuredItems[2].duration}</span>
                </div>

                <button
                  onClick={() => {
                    if (featuredItems[2].matchedProduct) {
                      onOpenQuickView(featuredItems[2].matchedProduct);
                    }
                  }}
                  className="mt-6 px-8 py-3 rounded-full bg-[#5A294F] hover:bg-[#3E1D36] text-[#FFFCF7] text-xs font-semibold uppercase tracking-[0.2em] transition-all shadow-sm hover:shadow-md flex items-center gap-2 cursor-pointer"
                >
                  <span>SEWA SEKARANG</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* Editorial Statement Banner with Soft Wave Edge (Inspo Panel 2 Banner) */}
        <div className="mt-16 sm:mt-24 relative rounded-[3rem] bg-[#3E1D36] text-[#FFFCF7] p-8 sm:p-14 text-center overflow-hidden border border-gold/30 shadow-lg">
          {/* Royal Bugis Damask Pattern overlay */}
          <div
            className="absolute inset-0 pointer-events-none opacity-15 mix-blend-screen z-0"
            style={{
              backgroundImage: "url('/images/araya-pattern-sm.webp')",
              backgroundRepeat: "repeat",
              backgroundSize: "240px auto",
            }}
          />
          <div className="max-w-2xl mx-auto relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#5A294F]/80 border border-gold/40 text-[10px] uppercase tracking-[0.2em] font-semibold text-gold mb-4">
              <Sparkles className="w-3.5 h-3.5 text-gold" />
              MAKASSAR TRADITIONAL COUTURE
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-[#FFFCF7] font-normal leading-tight">
              Tampil Memukau dalam Sentuhan Budaya yang Abadi
            </h3>
            <p className="mt-3 text-xs sm:text-sm text-[#FFFCF7]/85 font-light max-w-lg mx-auto leading-relaxed">
              Setiap helai busana disiapkan dengan perawatan higienis, setrika uap profesional, dan kelengkapan aksesoris adat autentik Makassar.
            </p>
            <div className="mt-6 flex justify-center">
              <Link
                href="#katalog"
                className="px-8 py-3 rounded-full bg-gold hover:bg-[#D4AF37] text-[#3E1D36] text-xs font-semibold uppercase tracking-[0.2em] transition-all shadow-md hover:shadow-lg inline-flex items-center gap-2 cursor-pointer"
              >
                <span>JELAJAHI SEMUA BUSANA</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Dual Portrait Showcase (Inspo Panel 3: "READY FOR THE MOMENT") */}
        <div className="mt-16 sm:mt-24">
          <div className="text-center mb-10">
            <h3 className="font-serif text-2xl sm:text-3xl uppercase tracking-[0.15em] text-[#292526] font-normal">
              SIAP UNTUK HARI ISTIMEWA
            </h3>
            <div className="w-12 h-0.5 bg-gold mx-auto mt-2.5" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 max-w-4xl mx-auto">
            {duoItems.map((item, idx) => (
              <div
                key={idx}
                className="group flex flex-col bg-[#F2EAE4] rounded-[2.5rem] overflow-hidden border border-[#E5DACF] p-4 hover:shadow-md transition-all"
              >
                <div className="relative aspect-3/4 rounded-[2rem] overflow-hidden bg-white">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover object-top group-hover:scale-105 transition-transform duration-700 ease-out"
                    sizes="(max-width: 640px) 100vw, 50vw"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-[#3E1D36]/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                
                <div className="pt-4 pb-2 px-2 text-center flex flex-col items-center">
                  <h4 className="font-sans text-base sm:text-lg font-semibold text-[#292526] line-clamp-1">
                    {item.name}
                  </h4>
                  <div className="mt-1.5 flex items-center justify-center gap-2 text-xs">
                    <span className="font-sans font-bold text-[#5A294F] text-sm">{item.price}</span>
                    <span className="font-sans text-[#766F70] line-through text-[11px]">{item.regularPrice}</span>
                  </div>
                  <button
                    onClick={() => {
                      if (item.matchedProduct) {
                        onOpenQuickView(item.matchedProduct);
                      }
                    }}
                    className="mt-4 w-full max-w-xs py-2.5 rounded-full bg-[#5A294F] hover:bg-[#3E1D36] text-[#FFFCF7] text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    SEWA SEKARANG
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Bottom organic undulating wave divider into the next section */}
      <div className="absolute bottom-0 inset-x-0 h-10 bg-[#FFFCF7] pointer-events-none">
        <svg
          viewBox="0 0 1440 48"
          fill="none"
          preserveAspectRatio="none"
          className="w-full h-full text-[#FAF4F0] rotate-180"
        >
          <path
            d="M0,0 C360,40 720,10 1080,35 C1260,45 1380,20 1440,10 L1440,48 L0,48 Z"
            fill="currentColor"
          />
        </svg>
      </div>
    </section>
  );
}

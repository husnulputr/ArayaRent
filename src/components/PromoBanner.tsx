"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

interface PromoBannerProps {
  bannerText?: string;
  isActive?: boolean;
}

export default function PromoBanner({ bannerText, isActive = true }: PromoBannerProps) {
  if (isActive === false) return null;

  return (
    <section className="py-12 sm:py-20 bg-[#FAF4F0] relative overflow-hidden">
      {/* Top undulating wave divider */}
      <div className="absolute top-0 inset-x-0 h-8 pointer-events-none text-[#FFFCF7]">
        <svg viewBox="0 0 1440 32" fill="none" preserveAspectRatio="none" className="w-full h-full">
          <path d="M0,16 C480,32 960,0 1440,16 L1440,0 L0,0 Z" fill="currentColor" />
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="relative rounded-[3rem] bg-[#FFFCF7] border border-[#E5DACF] overflow-hidden shadow-sm">
          {/* Subtle Royal Bugis Damask Pattern watermark */}
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.05] mix-blend-multiply z-0"
            style={{
              backgroundImage: "url('/images/araya-pattern-sm.webp')",
              backgroundRepeat: "repeat",
              backgroundSize: "240px auto",
            }}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 items-center relative z-10">
            
            {/* Left: Editorial Banner Content */}
            <div className="p-8 sm:p-12 lg:p-16 lg:col-span-7 flex flex-col justify-center">
              <div className="inline-flex items-center gap-2 mb-4">
                <Sparkles className="w-4 h-4 text-gold" />
                <span className="text-[11px] uppercase tracking-[0.28em] text-[#5A294F] font-semibold">
                  MOMEN SPESIAL & PERNIKAHAN
                </span>
              </div>

              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#292526] font-normal leading-tight">
                Rayakan Setiap Momen <br />
                <span className="text-[#5A294F] italic font-serif">Dengan Busana Terbaik</span>
              </h2>

              <p className="mt-5 text-sm sm:text-base text-[#766F70] font-light max-w-lg leading-relaxed">
                {bannerText ||
                  "Dari prosesi lamaran Mappetuada, resepsi pernikahan adat Bugis-Makassar, hingga wisuda dan gala dinner. Koleksi Araya Official dirancang khusus menghadirkan kemewahan tradisi yang tak lekang oleh waktu."}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="#katalog"
                  className="px-8 py-3.5 rounded-full bg-[#5A294F] hover:bg-[#3E1D36] text-[#FFFCF7] text-xs font-semibold uppercase tracking-[0.2em] transition-all shadow-md hover:shadow-lg inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>LIHAT KOLEKSI</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <div className="text-xs text-[#766F70] pl-3 border-l border-[#DED8D2]">
                  <p className="font-semibold text-[#292526]">Diskon Booking Awal</p>
                  <p className="text-[11px]">Hemat hingga 15% untuk sewa paket couple</p>
                </div>
              </div>
            </div>

            {/* Right: Traditional Attire Showcase Image */}
            <div className="lg:col-span-5 relative h-72 sm:h-96 lg:h-[440px] w-full">
              <Image
                src="/images/promo-wedding-couple.jpg"
                alt="Pengantin mengenakan busana adat Bugis Makassar mewah - Araya Official"
                fill
                className="object-cover object-center"
                sizes="(max-width: 1024px) 100vw, 45vw"
              />
              <div className="absolute inset-0 bg-linear-to-t lg:bg-linear-to-r from-[#FFFCF7] via-transparent to-transparent lg:w-32" />
            </div>

          </div>
        </div>
      </div>

      {/* Bottom undulating wave divider */}
      <div className="absolute bottom-0 inset-x-0 h-8 pointer-events-none text-[#FFFCF7]">
        <svg viewBox="0 0 1440 32" fill="none" preserveAspectRatio="none" className="w-full h-full rotate-180">
          <path d="M0,16 C480,32 960,0 1440,16 L1440,0 L0,0 Z" fill="currentColor" />
        </svg>
      </div>
    </section>
  );
}

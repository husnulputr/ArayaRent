"use client";

import React from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

interface HeroProps {
  onSearchSubmit?: (query: string) => void;
  heading?: string;
  description?: string;
}

export default function Hero({ onSearchSubmit: _onSearchSubmit }: HeroProps) {
  const handleScrollToCatalog = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const el = document.getElementById("katalog");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="hero"
      className="relative w-full overflow-hidden bg-linear-to-b from-[#FAF4EE] via-[#F5E8E1] to-[#EFE2D8] min-h-auto lg:min-h-[75vh] flex items-center pt-20 sm:pt-24 lg:pt-24 pb-8 sm:pb-10 lg:pb-12"
    >
      {/* 1. BACKGROUND DECORATIVE ARCHITECTURAL MOTIFS */}
      <div
        className="absolute inset-0 w-full h-full pointer-events-none select-none z-0 overflow-hidden"
        aria-hidden="true"
      >
        {/* Ambient Radial Color Washes (Warm Ivory & Dusty Rose) */}
        <div className="absolute -top-32 -left-32 w-110 h-110 rounded-full bg-[#D9A6AE]/25 blur-3xl" />
        <div className="absolute top-1/3 right-0 w-120 h-120 rounded-full bg-gold/15 blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 w-100 h-100 rounded-full bg-[#42172F]/10 blur-3xl" />

        {/* Architectural Double Arches (Watermark Outline) */}
        <svg
          className="absolute right-0 top-0 h-full w-auto max-w-180 opacity-30 text-gold"
          viewBox="0 0 800 800"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Grand Curved Arch Silhouette */}
          <path
            d="M800 800 V 280 C 800 120, 680 0, 520 0 C 360 0, 240 120, 240 280 V 800"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeDasharray="6 4"
          />
          <path
            d="M780 800 V 290 C 780 140, 670 20, 520 20 C 370 20, 260 140, 260 290 V 800"
            stroke="#42172F"
            strokeWidth="0.8"
            strokeOpacity="0.4"
          />

          {/* Traditional Nusantara Diamond & Weave Pattern (Tenun Sabbe) */}
          <g stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.6">
            <line x1="520" y1="20" x2="520" y2="400" />
            <polygon points="520,70 540,90 520,110 500,90" fill="#FAF4EE" fillOpacity="0.4" />
            <polygon points="520,130 540,150 520,170 500,150" fill="#FAF4EE" fillOpacity="0.4" />
            <polygon points="520,190 540,210 520,230 500,210" fill="#FAF4EE" fillOpacity="0.4" />
          </g>

          {/* Stylized Floral Crest Accents */}
          <circle cx="520" cy="90" r="3" fill="#42172F" />
          <circle cx="520" cy="150" r="3" fill="#42172F" />
          <circle cx="520" cy="210" r="3" fill="#42172F" />
        </svg>
      </div>

      {/* 2. MAIN EDITORIAL TWO-COLUMN CONTENT */}
      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 xl:px-14 w-full z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* LEFT COLUMN: Luxury Typography & Actions (6 cols) */}
          <div className="lg:col-span-6 xl:col-span-6 flex flex-col justify-center text-left">
            {/* Subtle Minimalist Line Accent */}
            <div className="flex items-center gap-2 mb-2 sm:mb-3">
              <span className="h-px bg-linear-to-r from-gold to-transparent w-12 sm:w-16" />
            </div>

            {/* Grand Luxury Editorial Serif Heading - Fit to Screen Proportion */}
            <h1 className="font-serif font-normal text-2xl sm:text-3xl md:text-[36px] lg:text-[40px] xl:text-[46px] text-[#42172F] leading-[1.12] tracking-[-0.015em] mb-3 sm:mb-4">
              Celebrating
              <br />
              the Beauty of
              <br />
              <span className="font-serif italic font-light text-[#42172F] relative inline-block">
                Nusantara Heritage
                {/* Subtle underline curve in antique champagne gold */}
                <svg
                  className="absolute left-0 -bottom-1 w-full h-1.5 text-gold/60"
                  viewBox="0 0 300 12"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M2 9 C 80 3, 220 3, 298 9"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            {/* Clean Elevated Fashion Narrative */}
            <p className="font-sans text-xs sm:text-sm text-[#54464C] leading-relaxed max-w-sm sm:max-w-md mb-6 font-light">
              Menghadirkan keanggunan busana warisan Nusantara dengan sentuhan modern kontemporer
              yang memesona untuk menyempurnakan setiap momen berharga Anda.
            </p>

            {/* Clean English CTA Button */}
            <div>
              <a
                href="#katalog"
                onClick={handleScrollToCatalog}
                className="group inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3 rounded-full bg-[#42172F] hover:bg-[#2C0E20] text-white text-xs sm:text-sm font-medium tracking-wide shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 cursor-pointer w-fit"
              >
                <span>Explore Collection</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#F7F2EC] group-hover:translate-x-1.5 transition-transform duration-300" />
              </a>
            </div>
          </div>

          {/* RIGHT COLUMN: Luxury Editorial Arched Portrait Frame (Compact Fit) */}
          <div className="lg:col-span-6 xl:col-span-6 flex justify-center lg:justify-end items-center mt-2 lg:mt-0">
            <div className="relative w-full max-w-56 sm:max-w-68 md:max-w-76 lg:max-w-84 xl:max-w-92">
              {/* Decorative Background Outline Rings */}
              <div
                className="absolute -inset-2.5 sm:-inset-3 border border-gold/40 rounded-t-[160px] rounded-b-2.5xl -z-10 pointer-events-none"
                aria-hidden="true"
              />
              <div
                className="absolute -inset-5 sm:-inset-6 border border-[#42172F]/15 rounded-t-[180px] rounded-b-2.5xl -z-10 pointer-events-none hidden sm:block"
                aria-hidden="true"
              />

              {/* Main Luxury Arched Portal Container */}
              <div className="relative rounded-t-[150px] sm:rounded-t-[175px] rounded-b-2xl overflow-hidden shadow-xl border-2 border-white/80 bg-[#FAF4EE] group">
                <div className="relative aspect-[3/3.9] w-full">
                  <Image
                    src="/images/hero-model-new.jpg"
                    alt="Araya Exclusive Nusantara Heritage Collection"
                    fill
                    priority
                    sizes="(max-width: 640px) 80vw, (max-width: 1024px) 40vw, 380px"
                    className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-103"
                  />
                  {/* Subtle Luxury Gradient Vignette along bottom */}
                  <div className="absolute inset-0 bg-linear-to-t from-[#2C0E20]/40 via-transparent to-transparent pointer-events-none" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

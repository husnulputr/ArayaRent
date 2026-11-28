"use client";

import React from "react";
import Image from "next/image";

export default function OurPhilosophySection() {
  return (
    <section
      id="our-philosophy"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 relative bg-ivory overflow-hidden"
    >
      {/* Background Decorative Ambient Radial Glow */}
      <div
        className="absolute top-1/2 left-0 -translate-y-1/2 w-96 h-96 bg-dusty-lavender-light/20 rounded-full blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-10 right-0 w-80 h-80 bg-royal-plum/5 rounded-full blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Editorial 2-Column Haute Couture Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          {/* COLUMN 1: Editorial Fashion Portrait (5 cols) */}
          <div className="lg:col-span-5 flex justify-center order-2 lg:order-1">
            <div className="relative w-full max-w-md lg:max-w-none">
              {/* Outer Decorative Offset Frame */}
              <div
                className="absolute -inset-3 sm:-inset-4 rounded-[36px] bg-linear-to-br from-dusty-lavender-light/40 via-transparent to-royal-plum/10 -rotate-1 pointer-events-none"
                aria-hidden="true"
              />

              {/* Main Image Container */}
              <div className="relative aspect-3/4 min-h-105 sm:min-h-120 w-full rounded-[28px] sm:rounded-4xl overflow-hidden bg-ivory-warm shadow-[0_20px_50px_rgba(61,20,53,0.12)] border border-border group">
                <Image
                  src="/images/editorial/philosophy-hero.jpg"
                  alt="Araya — Koleksi Baju Bodo"
                  fill
                  priority
                  className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                />

                {/* Subtle Luxury Gradient Overlay at the bottom */}
                <div className="absolute inset-0 bg-linear-to-t from-text-main/60 via-transparent to-transparent opacity-80 pointer-events-none" />

                {/* Clean Editorial Caption: Koleksi Baju Bodo */}
                <div className="absolute bottom-6 left-6 right-6 text-white pointer-events-none">
                  <p className="font-serif italic text-xl sm:text-2xl text-ivory drop-shadow-md">
                    Koleksi Baju Bodo
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* COLUMN 2: Philosophy Editorial Content (7 cols) */}
          <div className="lg:col-span-7 flex flex-col justify-center order-1 lg:order-2">
            {/* Single Clean Title in Grand Serif Italic (No duplicate eyebrow) */}
            <h2 className="font-serif italic font-normal text-4xl sm:text-5xl lg:text-6xl text-royal-plum leading-[1.15] mb-3">
              Our Philosophy
            </h2>

            {/* Sub-headline */}
            <p className="font-serif text-xl sm:text-2xl font-medium text-[#5C2B52] tracking-tight mb-6">
              Celebrating Heritage, Embracing Elegance.
            </p>

            {/* Philosophy Narrative Paragraphs */}
            <div className="space-y-4 text-sm sm:text-base text-[#3A2D36] leading-relaxed font-light">
              <p>
                At <strong className="font-semibold text-royal-plum">Araya</strong>, we believe that
                every traditional garment carries a story, a cultural identity, and a timeless
                beauty worth celebrating.
              </p>
              <p>
                Inspired by the richness of Indonesian heritage, especially the cultural elegance of
                South Sulawesi, Araya brings traditional and modern fashion together through
                carefully curated collections and a thoughtful rental experience.
              </p>
              <p>
                We believe that preserving culture can go hand in hand with innovation. Through{" "}
                <strong className="font-semibold text-royal-plum">Arayarent</strong>, we make
                discovering and renting beautiful garments easier, more accessible, and more
                convenient.
              </p>
            </div>

            {/* Elegant Pull Quote Box */}
            <div className="mt-8 p-5 sm:p-6 rounded-2xl bg-[#F4EBF2]/70 border-y border-r border-[#E8DCE5] border-l-4 border-l-royal-plum relative shadow-2xs">
              <p className="font-serif italic text-base sm:text-lg text-royal-plum font-medium leading-snug">
                &ldquo;More than fashion, Araya is a celebration of culture, identity, and timeless
                elegance.&rdquo;
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Clean Silk Ribbon Wave Accent (Pure, Smooth & Elegant SVG) */}
      <div className="relative w-full mt-16 sm:mt-20 pointer-events-none select-none">
        <svg
          viewBox="0 0 1440 90"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-auto text-dusty-lavender-light/40"
          preserveAspectRatio="none"
        >
          <path
            d="M0 60 C320 90, 720 10, 1120 50 C1280 65, 1380 40, 1440 20 L1440 90 L0 90 Z"
            fill="currentColor"
          />
          <path
            d="M0 75 C360 40, 840 85, 1200 45 C1320 30, 1400 55, 1440 60 L1440 90 L0 90 Z"
            fill="#B8A1B5"
            fillOpacity="0.25"
          />
        </svg>
      </div>
    </section>
  );
}

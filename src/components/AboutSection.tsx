"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Award } from "lucide-react";

export default function AboutSection() {
  const pillars = [
    {
      title: "Koleksi Adat Autentik",
      desc: "Dirancang dengan pakem adat Bugis-Makassar yang kaya nilai filosofis.",
    },
    {
      title: "Higienitas & Kualitas Premium",
      desc: "Setiap busana melewati dry clean khusus dan pengecekan ketat sebelum diserahkan.",
    },
    {
      title: "Fitting & Konsultasi Adat",
      desc: "Tim berpengalaman kami siap memandu padu padan warna dan aksesoris yang tepat.",
    },
  ];

  return (
    <section id="tentang-kami" className="py-20 sm:py-28 bg-[#FFFCF7] border-b border-[#DED8D2]/60 relative overflow-hidden">
      {/* Subtle royal Bugis pattern on section */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03] mix-blend-multiply z-0"
        style={{
          backgroundImage: "url('/images/araya-pattern-sm.webp')",
          backgroundRepeat: "repeat",
          backgroundSize: "320px auto",
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* LEFT: Large Boutique Showroom Showcase with Organic Couture Silhouette */}
          <div className="lg:col-span-6 relative">
            {/* Patterned frame backdrop behind image */}
            <div
              className="absolute -inset-3 rounded-tl-[4rem] rounded-br-[4rem] rounded-tr-3xl rounded-bl-3xl opacity-[0.08] -rotate-1 pointer-events-none mix-blend-multiply"
              style={{
                backgroundImage: "url('/images/araya-pattern-sm.webp')",
                backgroundRepeat: "repeat",
                backgroundSize: "180px auto",
              }}
            />

            <div className="relative rounded-tl-[3.5rem] rounded-br-[3.5rem] rounded-tr-2xl rounded-bl-2xl overflow-hidden shadow-xl aspect-[4/3] bg-[#F7F5F0] border-2 border-[#E5DACF]">
              <Image
                src="/images/about-showcase.jpg"
                alt="Showroom Butik Araya Official Makassar"
                fill
                className="object-cover object-center hover:scale-105 transition-transform duration-700 ease-out"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>

            {/* Small accent floating box */}
            <div className="absolute -bottom-6 -right-4 sm:-bottom-8 sm:right-6 bg-[#FFFFFF] p-5 rounded-[2rem] shadow-xl border border-[#DED8D2] max-w-[260px]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#5A294F]/10 flex items-center justify-center text-[#5A294F] shrink-0">
                  <Award className="w-5 h-5 text-gold" />
                </div>
                <div>
                  <p className="font-serif text-lg font-bold text-[#292526]">Makassar</p>
                  <p className="text-[11px] text-[#766F70]">Pusat Busana Tradisional</p>
                </div>
              </div>
              <p className="mt-2 text-xs text-[#766F70] leading-snug">
                Melayani ribuan momen sakral di Sulawesi Selatan & sekitarnya.
              </p>
            </div>
          </div>

          {/* RIGHT: Editorial Content */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            {/* Eyebrow */}
            <div className="inline-flex items-center gap-2 mb-3">
              <span className="w-2 h-0.5 bg-gold" />
              <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold">
                TENTANG ARAYA
              </p>
            </div>

            {/* Main Heading */}
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#292526] font-normal leading-tight">
              Our Philosophy: <br />
              <span className="text-royal-plum italic font-serif">Celebrating Heritage, Embracing Elegance.</span>
            </h2>

            <div className="w-16 h-0.5 bg-royal-plum my-4" />

            {/* Description */}
            <div className="space-y-3 text-sm sm:text-base text-[#766F70] font-light leading-relaxed">
              <p>
                At <strong>Araya</strong>, we believe that every traditional garment carries a story, a cultural identity, and a timeless beauty worth celebrating.
              </p>
              <p>
                Inspired by the richness of Indonesian heritage, especially the cultural elegance of South Sulawesi, Araya brings traditional and modern fashion together through carefully curated collections and a thoughtful rental experience.
              </p>
              <p>
                Through <strong>Arayarent</strong>, we make discovering and renting beautiful garments easier, more accessible, and more convenient. More than fashion, Araya is a celebration of culture, identity, and timeless elegance.
              </p>
            </div>

            <p className="mt-3 text-sm text-[#766F70] leading-relaxed">
              Berakar dari kecintaan terhadap keluhuran budaya Sulawesi Selatan, Araya Official Makassar mengombinasikan keanggunan warisan leluhur seperti Baju Bodo dan Jas Tutup dengan kemudahan platform digital modern.
            </p>

            {/* Value Pillars */}
            <div className="mt-8 space-y-4">
              {pillars.map((item, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#5A294F]/10 flex items-center justify-center shrink-0 mt-0.5 text-[#5A294F]">
                    <CheckCircle2 className="w-4 h-4 text-gold" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-[#292526]">{item.title}</h4>
                    <p className="text-xs text-[#766F70] font-light mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* CTA button */}
            <div className="mt-9">
              <Link
                href="#cara-sewa"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#5A294F] hover:bg-[#3E1D36] text-[#FFFCF7] text-sm font-semibold tracking-wider transition-all shadow-md hover:shadow-lg cursor-pointer"
              >
                <span>Kenal Lebih Dekat</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}

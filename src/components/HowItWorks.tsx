"use client";

import React from "react";
import { Search, Calendar, ClipboardCheck, CreditCard, ArrowRight } from "lucide-react";
import Link from "next/link";
import { ARAYA_GOOGLE_MAPS_URL } from "@/lib/utils/formatters";

export default function HowItWorks() {
  const steps = [
    {
      number: "01",
      icon: Search,
      title: "Pilih Koleksi",
      description: "Temukan busana yang sesuai dengan kebutuhan Anda.",
      detail: "Jelajahi katalog Baju Bodo, Jas Tutup, atau Gaun Pesta dengan ukuran dan warna yang Anda inginkan.",
    },
    {
      number: "02",
      icon: Calendar,
      title: "Pilih Tanggal",
      description: "Tentukan tanggal penggunaan dan cek ketersediaan.",
      detail: "Cek jadwal secara instan untuk memastikan busana siap pada hari istimewa Anda.",
    },
    {
      number: "03",
      icon: ClipboardCheck,
      title: "Lengkapi Data",
      description: "Isi informasi penyewa dan detail pengambilan/pengiriman.",
      detail: "Pilih opsi ambil langsung di Galeri Butik Araya Makassar (Jl. Swadaya, Panakkukang) atau dikirim via kurir.",
      mapsLink: true,
    },
    {
      number: "04",
      icon: CreditCard,
      title: "Bayar & Selesai",
      description: "Lakukan pembayaran dan dapatkan konfirmasi pesanan.",
      detail: "Transaksi aman dengan konfirmasi otomatis. Busana tiba dalam kondisi higienis dan siap pakai.",
    },
  ];

  return (
    <section id="cara-sewa" className="py-10 sm:py-14 bg-cream relative overflow-hidden border-t border-border/60">
      {/* Subtle royal Bugis pattern on section */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03] mix-blend-multiply z-0"
        style={{
          backgroundImage: "url('/images/araya-pattern-sm.webp')",
          backgroundRepeat: "repeat",
          backgroundSize: "280px auto",
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <p className="text-xs uppercase tracking-[0.28em] text-gold font-semibold mb-2">
            PANDUAN PRAKTIS
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#292526] font-normal">
            Cara Sewa
          </h2>
          <div className="w-16 h-0.5 bg-[#5A294F] mx-auto my-3" />
          <p className="text-sm sm:text-base text-[#766F70] font-light">
            Sewa busana favorit Anda dengan mudah dan terpercaya.
          </p>
        </div>

        {/* Steps Grid: Horizontal on Desktop, Vertical on Mobile */}
        <div className="relative">
          
          {/* Connector Line (Desktop) */}
          <div className="hidden lg:block absolute top-1/4 left-16 right-16 h-0.5 bg-linear-to-r from-gold/30 via-[#5A294F]/30 to-gold/30 z-0" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 relative z-10">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div
                  key={index}
                  className="group relative bg-[#FFFCF7] rounded-[2.2rem] p-7 border border-[#E5DACF] hover:border-gold transition-all duration-300 hover:shadow-lg flex flex-col justify-between overflow-hidden"
                >
                  {/* Subtle pattern corner watermark on card */}
                  <div
                    className="absolute -right-8 -bottom-8 w-36 h-36 pointer-events-none opacity-[0.045] group-hover:opacity-[0.08] transition-opacity mix-blend-multiply"
                    style={{
                      backgroundImage: "url('/images/araya-pattern-sm.webp')",
                      backgroundRepeat: "no-repeat",
                      backgroundSize: "cover",
                    }}
                  />
                  <div className="relative z-10">
                    {/* Step Number & Icon */}
                    <div className="flex items-center justify-between mb-6">
                      <span className="font-serif text-3xl font-bold text-[#5A294F]/30 group-hover:text-[#5A294F] transition-colors">
                        {step.number}
                      </span>
                      <div className="w-12 h-12 rounded-2xl bg-[#F7F5F0] border border-[#DED8D2] group-hover:bg-[#5A294F] flex items-center justify-center text-[#5A294F] group-hover:text-gold transition-all">
                        <Icon className="w-6 h-6" strokeWidth={1.75} />
                      </div>
                    </div>

                    {/* Step Title */}
                    <h3 className="font-serif text-xl font-semibold text-[#292526] group-hover:text-[#5A294F] transition-colors mb-2">
                      {step.title}
                    </h3>

                    {/* Primary Step Description */}
                    <p className="text-sm font-medium text-[#5A294F] mb-3">
                      &ldquo;{step.description}&rdquo;
                    </p>

                    {/* Detail explanation */}
                    <p className="text-xs text-[#766F70] font-light leading-relaxed">
                      {step.detail}
                    </p>

                    {"mapsLink" in step && step.mapsLink && (
                      <div className="pt-2">
                        <a
                          href={ARAYA_GOOGLE_MAPS_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5A294F] hover:text-royal-plum hover:underline"
                        >
                          <span>📍 Petunjuk Google Maps Butik &rarr;</span>
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Bottom Accent */}
                  <div className="mt-6 pt-4 border-t border-[#F7F5F0] flex items-center justify-between text-[11px] text-gold font-medium">
                    <span>Langkah {index + 1} dari 4</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-gold" />
                  </div>
                </div>
              );
            })}
          </div>

        </div>

        {/* Bottom CTA */}
        <div className="mt-14 text-center">
          <Link
            href="#katalog"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#5A294F] hover:bg-[#3E1D36] text-[#FFFCF7] text-sm font-semibold tracking-wide transition-all shadow-md hover:shadow-lg cursor-pointer"
          >
            <span>Mulai Pilih Busana Sekarang</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </section>
  );
}

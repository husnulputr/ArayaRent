"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { MessageCircle, MapPin, Mail, Sparkles, ArrowUp, Clock, Compass, ShieldCheck } from "lucide-react";
import { InstagramIcon, TikTokIcon } from "./Icons";
import { getSiteSettings } from "@/lib/data-layer/store";
import { initialSettings } from "@/lib/data-layer/seedData";
import { SiteSettings } from "@/types";
import { ARAYA_GOOGLE_MAPS_URL } from "@/lib/utils/formatters";

export default function Footer() {
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);

  useEffect(() => {
    getSiteSettings().then((s) => {
      if (s) setSettings(s);
    });
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const address = settings?.businessProfile?.address || "Jl. Swadaya, Masale, Kec. Panakkukang, Kota Makassar, Sulawesi Selatan";
  const whatsapp = settings?.businessProfile?.whatsapp || "+62 811-4101-4877";
  const email = settings?.businessProfile?.email || "arayaofficialmks@gmail.com";
  const cleanPhone = whatsapp.replace(/[^0-9]/g, "");

  return (
    <footer className="bg-[#3E1D36] text-[#F7F5F0] pt-12 pb-7 border-t border-[#5A294F]/40 relative overflow-hidden">
      {/* Subtle royal Bugis pattern overlay across footer */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.05] mix-blend-screen z-0"
        style={{
          backgroundImage: "url('/images/araya-pattern-sm.webp')",
          backgroundRepeat: "repeat",
          backgroundSize: "260px auto",
        }}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Main Footer Grid - Balanced 4 Columns across all screens (No blank voids) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-8 pb-8 border-b border-[#5A294F]/45">
          
          {/* Kolom 1: Identitas Brand & Nilai Budaya */}
          <div className="space-y-3">
            <div>
              <span className="font-serif tracking-tight text-2xl text-white font-bold">
                Araya Official
              </span>
              <p className="font-serif italic text-xs text-gold tracking-wider mt-0.5">
                fashion rental & heritage gallery • makassar
              </p>
            </div>

            <p className="text-xs text-[#F7F5F0]/80 font-light leading-relaxed">
              Galeri penyewaan busana adat dan gaun pesta eksklusif Araya Official di Kota Makassar. Menghadirkan keanggunan Baju Bodo, Jas Tutup, Gaun Pesta, dan busana istimewa.
            </p>

            {/* Social Icons Row */}
            <div className="flex items-center gap-2 pt-1">
              <a
                href="https://instagram.com/arayaofficial.id"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-8 h-8 rounded-full bg-[#5A294F] hover:bg-gold hover:text-[#3E1D36] flex items-center justify-center transition-all text-[#FFFCF7]"
              >
                <InstagramIcon className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://tiktok.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                className="w-8 h-8 rounded-full bg-[#5A294F] hover:bg-gold hover:text-[#3E1D36] flex items-center justify-center transition-all text-[#FFFCF7]"
              >
                <TikTokIcon className="w-3.5 h-3.5" />
              </a>
              <a
                href={`https://wa.me/${cleanPhone}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="w-8 h-8 rounded-full bg-[#5A294F] hover:bg-gold hover:text-[#3E1D36] flex items-center justify-center transition-all text-[#FFFCF7]"
              >
                <MessageCircle className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Kolom 2: Koleksi Busana Terfavorit */}
          <div>
            <h4 className="font-serif text-sm font-semibold text-[#FFFCF7] uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <span>Koleksi Busana</span>
            </h4>
            <ul className="space-y-2 text-xs font-light text-[#F7F5F0]/80">
              <li>
                <Link href="#katalog" className="hover:text-gold transition-colors">
                  Baju Bodo Sutra Klasik
                </Link>
              </li>
              <li>
                <Link href="#katalog" className="hover:text-gold transition-colors">
                  Baju Bodo Modern Kontemporer
                </Link>
              </li>
              <li>
                <Link href="#katalog" className="hover:text-gold transition-colors">
                  Jas Tutup Tradisional Pria
                </Link>
              </li>
              <li>
                <Link href="#katalog" className="hover:text-gold transition-colors">
                  Gaun Pesta Eksklusif
                </Link>
              </li>
              <li>
                <Link href="#katalog" className="hover:text-gold transition-colors">
                  Aksesoris & Sarung Sabbe
                </Link>
              </li>
            </ul>
          </div>

          {/* Kolom 3: Layanan & Informasi Sewa */}
          <div>
            <h4 className="font-serif text-sm font-semibold text-[#FFFCF7] uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <span>Informasi Sewa</span>
            </h4>
            <ul className="space-y-2 text-xs font-light text-[#F7F5F0]/80">
              <li>
                <Link href="#cara-sewa" className="hover:text-gold transition-colors">
                  Tata Cara & Prosedur Sewa
                </Link>
              </li>
              <li>
                <Link href="#tentang-kami" className="hover:text-gold transition-colors">
                  Tentang Galeri Araya
                </Link>
              </li>
              <li>
                <Link href="#faq" className="hover:text-gold transition-colors">
                  Pertanyaan Umum (FAQ)
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    window.dispatchEvent(new CustomEvent("open-tracking-modal"));
                  }}
                  className="hover:text-gold transition-colors text-left flex items-center gap-1.5 cursor-pointer text-[#FFFCF7]"
                >
                  <span>🔎 Lacak / Cek Status Booking</span>
                </button>
              </li>
              <li className="pt-1">
                <a
                  href="/admin/login"
                  className="relative z-20 inline-flex items-center gap-1.5 text-[11px] text-gold hover:text-[#FFFCF7] font-medium px-2.5 py-1 rounded-md bg-[#5A294F]/40 border border-gold/30 hover:border-gold transition-all cursor-pointer"
                >
                  <Sparkles className="w-3 h-3 text-gold" />
                  <span>Portal Kasir &amp; Admin</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Kolom 4: Galeri Butik & Kontak */}
          <div className="space-y-2.5">
            <h4 className="font-serif text-sm font-semibold text-[#FFFCF7] uppercase tracking-wider mb-3">
              Galeri & Kontak Butik
            </h4>
            
            <div className="flex items-start gap-2.5 text-xs font-light text-[#F7F5F0]/85">
              <MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <div>
                <p className="leading-snug">{address}</p>
                <a
                  href={ARAYA_GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] text-gold hover:text-white font-medium underline underline-offset-2 mt-0.5 transition-colors"
                >
                  <span>📍 Buka Petunjuk di Google Maps &rarr;</span>
                </a>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-xs font-light text-[#F7F5F0]/85">
              <MessageCircle className="w-4 h-4 text-gold shrink-0" />
              <span>WhatsApp: {whatsapp}</span>
            </div>

            <div className="flex items-center gap-2.5 text-xs font-light text-[#F7F5F0]/85">
              <InstagramIcon className="w-3.5 h-3.5 text-gold shrink-0" />
              <span>Instagram: {settings?.businessProfile?.instagram || "@arayaofficial.id"}</span>
            </div>

            <div className="flex items-center gap-2.5 text-xs font-light text-[#F7F5F0]/85">
              <Mail className="w-4 h-4 text-gold shrink-0" />
              <span>{email}</span>
            </div>

            <div className="p-2.5 rounded-xl bg-[#5A294F]/35 border border-[#5A294F]/60 text-[11px] text-[#F7F5F0]/80 flex items-center gap-2 mt-2">
              <Clock className="w-3.5 h-3.5 text-gold shrink-0" />
              <span>Fitting & Galeri: 09.00 - 20.00 WITA</span>
            </div>
          </div>

        </div>

        {/* Bottom Bar: Copyright on left, scroll to top on right (redundant title removed) */}
        <div className="pt-4 flex items-center justify-between text-xs text-[#F7F5F0]/60 font-light">
          <p>© 2026 Araya Official. All rights reserved.</p>
          <button
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#5A294F] text-gold hover:text-[#FFFCF7] hover:bg-gold transition-colors cursor-pointer text-xs font-medium"
            aria-label="Kembali ke atas"
            title="Kembali ke atas"
          >
            <span>Ke atas</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </footer>
  );
}

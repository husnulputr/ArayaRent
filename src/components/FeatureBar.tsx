"use client";

import React from "react";
import { Sparkles, CalendarCheck, ShieldCheck, Truck } from "lucide-react";

export default function FeatureBar() {
  const features = [
    {
      icon: Sparkles,
      title: "Koleksi Lengkap",
      subtitle: "Baju Adat & Gaun Pesta",
    },
    {
      icon: CalendarCheck,
      title: "Proses Praktis",
      subtitle: "Booking & Fitting Fleksibel",
    },
    {
      icon: ShieldCheck,
      title: "Kualitas Premium",
      subtitle: "Sutra Higienis Siap Pakai",
    },
    {
      icon: Truck,
      title: "Layanan Antar Jemput",
      subtitle: "Area Makassar & Sekitarnya",
    },
  ];

  return (
    <section className="bg-[#FFFCF7] py-6 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="flex items-center gap-3.5 group px-5 py-3.5 rounded-full bg-[#FAF4F0] border border-[#E9DFD5] hover:border-gold hover:shadow-xs transition-all duration-300"
              >
                <div className="w-10 h-10 rounded-full bg-[#FFFFFF] border border-[#E5DACF] group-hover:border-gold flex items-center justify-center text-[#5A294F] group-hover:bg-[#5A294F] group-hover:text-gold transition-all shrink-0 shadow-2xs">
                  <Icon className="w-4.5 h-4.5 transition-transform duration-300 group-hover:scale-110" strokeWidth={1.75} />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-semibold text-[#292526] group-hover:text-[#5A294F] transition-colors leading-tight">
                    {item.title}
                  </h4>
                  <p className="text-[11px] text-[#766F70] font-light mt-0.5">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

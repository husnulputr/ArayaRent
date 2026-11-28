"use client";

import React from "react";
import { Star, Quote } from "lucide-react";
import { testimonials } from "@/data/testimonials";

export default function TestimonialSection() {
  return (
    <section className="py-20 sm:py-28 bg-[#FFFCF7] border-b border-[#DED8D2]/60 relative overflow-hidden">
      {/* Background soft glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-72 bg-[#5A294F]/3 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold mb-2">
            ULASAN ASLI
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#292526] font-normal">
            Pengalaman Pelanggan
          </h2>
          <div className="w-16 h-0.5 bg-[#5A294F] mx-auto my-3" />
          <p className="text-sm sm:text-base text-[#766F70] font-light">
            Kisah nyata dari mereka yang telah mempercayakan busana istimewa bersama Araya.
          </p>
        </div>

        {/* Testimonials 3 Columns Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((item) => (
            <div
              key={item.id}
              className="bg-[#FFFFFF] rounded-3xl p-8 border border-[#DED8D2] hover:border-gold shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                {/* 5-Star Rating & Quote Icon */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-1 text-gold">
                    {[...Array(item.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <Quote className="w-7 h-7 text-[#5A294F]/20 group-hover:text-[#5A294F]/40 transition-colors" />
                </div>

                {/* Testimonial Quote */}
                <p className="font-serif italic text-lg text-[#292526] leading-relaxed mb-6">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>

              {/* Reviewer Details */}
              <div className="pt-6 border-t border-[#F7F5F0] flex items-center gap-4">
                <div className="w-11 h-11 rounded-full bg-[#5A294F] text-[#FFFCF7] flex items-center justify-center font-serif font-bold text-sm shadow-xs">
                  {item.avatar}
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-[#292526] group-hover:text-[#5A294F] transition-colors">
                    — {item.name}
                  </h4>
                  <p className="text-[11px] text-[#766F70] mt-0.5">{item.event}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Trust summary banner */}
        <div className="mt-14 p-6 rounded-2xl bg-[#F7F5F0] border border-[#DED8D2] max-w-2xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <p className="text-sm font-semibold text-[#292526]">
              Lebih dari 500+ pelanggan puas di Makassar
            </p>
            <p className="text-xs text-[#766F70]">
              Rating rata-rata 4.9/5.0 dari ulasan Google & Instagram
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5A294F]">
            <span className="w-2 h-2 rounded-full bg-[#71806B]" />
            Terverifikasi & Terpercaya
          </div>
        </div>

      </div>
    </section>
  );
}

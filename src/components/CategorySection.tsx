"use client";

import React from "react";
import Image from "next/image";
import { Sparkles } from "lucide-react";
import { categories as defaultCategories } from "@/data/categories";
import { Category } from "@/types";

interface CategorySectionProps {
  selectedCategory: string;
  onSelectCategory: (slug: string) => void;
  categoriesList?: Category[];
}

export default function CategorySection({
  selectedCategory,
  onSelectCategory,
  categoriesList,
}: CategorySectionProps) {
  const displayCategories =
    categoriesList && categoriesList.length > 0
      ? categoriesList.filter((c) => c.isPublished !== false && c.count > 0)
      : defaultCategories.filter((c) => c.count > 0);

  return (
    <section className="py-14 sm:py-20 bg-[#FFFCF7] border-b border-[#DED8D2]/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold mb-2">
            KATEGORI BUSANA
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#292526] font-normal">
            Temukan Koleksi Favorit
          </h2>
          <div className="w-16 h-0.5 bg-[#5A294F] mx-auto my-3" />
          <p className="text-sm sm:text-base text-[#766F70] font-light">
            Pilihan busana untuk berbagai momen spesial.
          </p>
        </div>

        {/* Categories: Desktop Grid & Mobile Horizontal Scroll */}
        <div className="flex md:grid md:grid-cols-4 lg:grid-cols-8 gap-5 sm:gap-6 overflow-x-auto pb-4 md:pb-0 scrollbar-none snap-x snap-mandatory">
          {/* "Semua" Option */}
          <button
            onClick={() => onSelectCategory("all")}
            className="group flex flex-col items-center shrink-0 w-24 sm:w-28 md:w-auto snap-center text-center focus:outline-none cursor-pointer"
          >
            <div
              className={`relative p-1 rounded-full transition-all duration-300 ${
                selectedCategory === "all"
                  ? "ring-2 ring-[#5A294F] ring-offset-2 ring-offset-[#FFFCF7] scale-105"
                  : "group-hover:ring-2 group-hover:ring-gold group-hover:ring-offset-2 group-hover:ring-offset-[#FFFCF7] group-hover:scale-105"
              }`}
            >
              <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-full overflow-hidden bg-linear-to-br from-[#5A294F] to-[#3E1D36] border border-gold/40 relative shadow-sm flex flex-col items-center justify-center text-[#FFFCF7]">
                <Sparkles className="w-6 h-6 text-gold mb-1" />
                <span className="text-[10px] uppercase tracking-wider font-semibold">Semua</span>
              </div>
            </div>
            <span
              className={`mt-3 text-xs sm:text-sm font-medium transition-colors line-clamp-1 ${
                selectedCategory === "all" ? "text-[#5A294F] font-bold" : "text-[#292526] group-hover:text-[#5A294F]"
              }`}
            >
              Semua Busana
            </span>
            <span className="text-[10px] text-[#766F70] group-hover:text-gold transition-colors">
              Lihat Semua
            </span>
          </button>

          {displayCategories.map((cat) => {
            const isSelected = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(isSelected ? "all" : cat.slug)}
                className="group flex flex-col items-center shrink-0 w-24 sm:w-28 md:w-auto snap-center text-center focus:outline-none cursor-pointer"
              >
                {/* Organic / Instagram Highlight Container with Gold border ring */}
                <div
                  className={`relative p-1 rounded-full transition-all duration-300 ${
                    isSelected
                      ? "ring-2 ring-[#5A294F] ring-offset-2 ring-offset-[#FFFCF7] scale-105"
                      : "group-hover:ring-2 group-hover:ring-gold group-hover:ring-offset-2 group-hover:ring-offset-[#FFFCF7] group-hover:scale-105"
                  }`}
                >
                  <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-full overflow-hidden bg-[#F7F5F0] border border-[#DED8D2] relative shadow-sm">
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      fill
                      className="object-cover object-center group-hover:scale-115 transition-transform duration-500 ease-out"
                      sizes="100px"
                    />
                    <div className="absolute inset-0 bg-[#3E1D36]/10 group-hover:bg-transparent transition-colors" />
                  </div>
                </div>

                {/* Category Name */}
                <span
                  className={`mt-3 text-xs sm:text-sm font-medium transition-colors line-clamp-1 ${
                    isSelected
                      ? "text-[#5A294F] font-bold"
                      : "text-[#292526] group-hover:text-[#5A294F]"
                  }`}
                >
                  {cat.name}
                </span>

                {/* Subtitle / Item Count */}
                <span className="text-[10px] text-[#766F70] group-hover:text-gold transition-colors">
                  {cat.count} koleksi
                </span>
              </button>
            );
          })}
        </div>

        {/* Mobile hint */}
        <p className="text-[11px] text-[#766F70]/70 text-center mt-3 md:hidden">
          ← Geser untuk melihat semua kategori →
        </p>

      </div>
    </section>
  );
}

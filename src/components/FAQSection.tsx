"use client";

import React, { useState } from "react";
import { ChevronDown, MessageCircle } from "lucide-react";
import { faqItems } from "@/data/faq";

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="py-10 sm:py-14 bg-ivory border-t border-border">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <p className="text-xs uppercase tracking-[0.25em] text-dusty-lavender-dark font-bold mb-2">
            PUSAT BANTUAN
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-text-main font-normal">
            Pertanyaan yang Sering Ditanyakan
          </h2>
          <div className="w-16 h-0.5 bg-royal-plum mx-auto my-3" />
          <p className="text-xs sm:text-sm text-stone-500 font-light">
            Informasi penting seputar proses penyewaan, durasi, dan layanan Arayarent.
          </p>
        </div>

        {/* FAQ Accordion List */}
        <div className="space-y-3.5">
          {faqItems.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-border overflow-hidden transition-all duration-200 shadow-2xs hover:border-royal-plum/30"
              >
                <button
                  type="button"
                  onClick={() => toggleAccordion(index)}
                  className="w-full py-4.5 px-6 sm:px-8 flex items-center justify-between text-left gap-4 hover:bg-ivory transition-colors cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span className="font-serif text-base sm:text-lg font-medium text-text-main">
                    {item.question}
                  </span>
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 ${
                      isOpen ? "rotate-180 bg-royal-plum text-white" : "bg-ivory-warm text-royal-plum"
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-6 sm:px-8 pb-5 pt-1 text-xs sm:text-sm text-[#52494E] font-light leading-relaxed border-t border-ivory-warm">
                    <p>{item.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* WhatsApp Direct Consultation CTA */}
        <div className="mt-12 text-center flex flex-col items-center">
          <p className="text-xs sm:text-sm text-stone-500 font-light mb-4">
            Masih memiliki pertanyaan seputar koleksi, fitting, atau reservasi tanggal?
          </p>
          <a
            href="https://wa.me/6281141014877?text=Halo%20ArayaRent,%20saya%20ingin%20bertanya%20seputar%20sewa%20busana."
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center justify-center gap-2.5 px-8 sm:px-10 py-3.5 sm:py-4 rounded-full bg-[#42172F] hover:bg-[#2C0E20] text-white hover:text-white text-xs sm:text-sm font-medium tracking-wide shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
          >
            <MessageCircle className="w-4.5 h-4.5 text-[#F7F2EC] group-hover:scale-110 transition-transform" />
            <span>Tanya via WhatsApp</span>
          </a>
        </div>

      </div>
    </section>
  );
}

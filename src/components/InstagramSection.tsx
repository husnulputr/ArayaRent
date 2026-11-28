"use client";

import React from "react";
import Image from "next/image";
import { Heart, MessageCircle, ExternalLink } from "lucide-react";
import { InstagramIcon } from "./Icons";
import { instagramPosts } from "@/data/instagram";

export default function InstagramSection() {
  return (
    <section className="py-20 sm:py-28 bg-[#FFFCF7] border-b border-[#DED8D2]/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 mb-3 px-3.5 py-1 rounded-full bg-[#5A294F]/10 text-[#5A294F] text-xs font-semibold">
            <InstagramIcon className="w-3.5 h-3.5 text-gold" />
            <span>@ARAYAOFFICIAL.ID</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#292526] font-normal">
            Ikuti Araya di Instagram
          </h2>
          <div className="w-16 h-0.5 bg-[#5A294F] mx-auto my-3" />
          <p className="text-sm sm:text-base text-[#766F70] font-light">
            Inspirasi padu padan busana adat Makassar, potret momen pelanggan, dan rilisan koleksi terbaru.
          </p>
        </div>

        {/* 6 Fashion Images Clean Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {instagramPosts.map((post) => (
            <a
              key={post.id}
              href={post.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative aspect-square rounded-2xl overflow-hidden bg-[#F7F5F0] border border-[#DED8D2] block"
            >
              <Image
                src={post.image}
                alt={post.caption}
                fill
                className="object-cover object-center group-hover:scale-110 transition-transform duration-500 ease-out"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
              />

              {/* Instagram Hover Overlay */}
              <div className="absolute inset-0 bg-[#3E1D36]/75 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-center items-center gap-3 p-4 text-[#FFFCF7]">
                <InstagramIcon className="w-6 h-6 text-gold" />
                <div className="flex items-center gap-4 text-xs font-semibold">
                  <span className="flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 fill-current text-gold" />
                    {post.likes}
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageCircle className="w-3.5 h-3.5 fill-current" />
                    {post.comments}
                  </span>
                </div>
                <span className="text-[10px] text-[#F7F5F0]/80 tracking-wider uppercase mt-1">
                  Buka Postingan
                </span>
              </div>
            </a>
          ))}
        </div>

        {/* CTA Button */}
        <div className="mt-12 text-center">
          <a
            href="https://instagram.com/arayaofficial.id"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#5A294F] hover:bg-[#3E1D36] text-[#FFFCF7] text-sm font-semibold tracking-wide transition-all shadow-md hover:shadow-lg cursor-pointer"
          >
            <InstagramIcon className="w-4 h-4 text-gold" />
            <span>Follow Instagram @arayaofficial.id</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-70" />
          </a>
        </div>

      </div>
    </section>
  );
}

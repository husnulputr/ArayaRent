"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Heart, ShoppingBag, Menu, X, FileText } from "lucide-react";

interface NavbarProps {
  wishlistCount: number;
  cartCount: number;
  onOpenSearch: () => void;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenTracking?: () => void;
}

export default function Navbar({
  wishlistCount,
  cartCount,
  onOpenSearch,
  onOpenCart,
  onOpenWishlist,
  onOpenTracking,
}: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("home");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { id: "home", label: "Home", href: "#hero" },
    { id: "rekomendasi", label: "Featured", href: "#rekomendasi" },
    { id: "catalog", label: "Catalog", href: "#katalog" },
    { id: "about", label: "About", href: "#our-philosophy" },
    { id: "how-it-works", label: "How It Works", href: "#cara-sewa" },
    { id: "faq", label: "FAQ", href: "#faq" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-[#F7F3EC]/90 backdrop-blur-md border-b border-[#E8DEC9]/50 shadow-xs py-3"
          : "bg-transparent py-4 sm:py-6"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-12 lg:px-16">
        <div className="flex items-center justify-between relative h-10">
          
          {/* Mobile Menu Trigger & Mobile Logo */}
          <div className="flex items-center md:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 text-[#3D1432] hover:text-[#5A294F] transition cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link
              href="/"
              className="font-sans font-bold text-base text-[#3D1432] tracking-tight ml-2"
            >
              arayarent
            </Link>
          </div>

          {/* Desktop Left Spacer: Empty to match reference layout */}
          <div className="hidden md:block w-20 lg:w-28" />

          {/* CENTER: Exact Reference Navigation Links with Active Underline */}
          <nav className="hidden md:flex items-center justify-center gap-7 lg:gap-10">
            {navLinks.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setActiveNav(item.id)}
                  className={`relative font-sans text-sm tracking-normal transition-colors py-1 ${
                    isActive
                      ? "text-[#2C1324] font-medium"
                      : "text-[#54464C] hover:text-[#2C1324] font-normal"
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="absolute -bottom-1 left-0 right-0 h-[1.5px] bg-[#2C1324] rounded-full" />
                  )}
                </a>
              );
            })}
          </nav>

          {/* RIGHT: Minimalist Action Icons (Search | Bag) & Order Tracking */}
          <div className="flex items-center gap-3 sm:gap-3.5 ml-auto md:ml-0 md:min-w-fit justify-end">
            {/* Cek Pesanan / Lacak Booking Button */}
            {onOpenTracking && (
              <button
                key="nav-tracking-btn"
                type="button"
                onClick={onOpenTracking}
                className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold text-[#3D1432] bg-[#FAF8F5]/90 hover:bg-white border border-[#BFB2A8]/60 hover:border-[#3D1432] transition shadow-2xs cursor-pointer mr-1"
              >
                <FileText className="w-3.5 h-3.5 text-gold" />
                <span>Cek Pesanan</span>
              </button>
            )}

            {/* Search Icon */}
            <button
              key="nav-search-btn"
              type="button"
              onClick={onOpenSearch}
              aria-label="Search"
              className="p-1 text-[#2C1324] hover:text-[#5E274D] transition cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.75} />
            </button>

            {/* Vertical Divider Line */}
            <span key="nav-divider" className="h-3.5 w-px bg-[#BFB2A8]" />

            {/* Wishlist Heart Icon */}
            <button
              key="nav-wishlist-btn"
              type="button"
              onClick={onOpenWishlist}
              aria-label="Wishlist"
              className="p-1 text-[#2C1324] hover:text-[#5E274D] transition cursor-pointer relative"
            >
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.75} />
              {mounted && wishlistCount > 0 ? (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-gold text-[#2C1324] text-[9px] font-bold flex items-center justify-center shadow-xs">
                  {wishlistCount}
                </span>
              ) : null}
            </button>

            {/* Shopping Bag Icon */}
            <button
              key="nav-cart-btn"
              type="button"
              onClick={onOpenCart}
              aria-label="Shopping Bag"
              className="p-1 text-[#2C1324] hover:text-[#5E274D] transition cursor-pointer relative"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.75} />
              {mounted && cartCount > 0 ? (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-gold text-[#2C1324] text-[9px] font-bold flex items-center justify-center shadow-xs">
                  {cartCount}
                </span>
              ) : null}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-2 mx-4 bg-[#F7F3EC] rounded-2xl p-4 border border-[#E3D7CC] shadow-xl text-xs space-y-2 animate-in fade-in">
          {navLinks.map((item) => (
            <a
              key={item.id}
              href={item.href}
              onClick={() => {
                setActiveNav(item.id);
                setMobileMenuOpen(false);
              }}
              className="block p-2.5 rounded-xl font-medium text-[#2C1324] hover:bg-white/60 transition"
            >
              {item.label}
            </a>
          ))}

          {onOpenTracking && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenTracking();
              }}
              className="w-full text-left p-2.5 rounded-xl font-semibold text-[#5A294F] bg-white border border-[#E3D7CC] flex items-center justify-between transition shadow-2xs mt-2"
            >
              <span className="flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-gold" />
                <span>Lacak / Cek Status Booking</span>
              </span>
              <span className="text-[10px] text-gold font-bold">Cek &rarr;</span>
            </button>
          )}

          <div className="pt-2 border-t border-[#E3D7CC] flex justify-between items-center text-[11px]">
            <a
              href="https://wa.me/6281141014877"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#2C1324] font-semibold underline"
            >
              WhatsApp Butik
            </a>
            <Link href="/admin/dashboard" className="text-[#5E274D] hover:underline">
              Admin
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import RekomendasiSection from "@/components/RekomendasiSection";
import ProductGrid from "@/components/ProductGrid";
import OurPhilosophySection from "@/components/OurPhilosophySection";
import HowItWorks from "@/components/HowItWorks";
import FAQSection from "@/components/FAQSection";
import Footer from "@/components/Footer";
import QuickViewModal from "@/components/QuickViewModal";
import CartDrawer, { CartItem } from "@/components/CartDrawer";
import SearchModal from "@/components/SearchModal";
import WishlistDrawer from "@/components/WishlistDrawer";
import CheckoutModal from "@/components/CheckoutModal";
import TrackingModal from "@/components/TrackingModal";
import { products } from "@/data/products";
import { Product, SiteSettings } from "@/types";
import { getProducts, getSiteSettings } from "@/lib/data-layer/store";
import { useRealtimeSync } from "@/lib/data-layer/useRealtimeSync";
import { addDaysToDate } from "@/lib/utils/formatters";

export default function HomePage() {
  // Application State - Deduplicate to guarantee unique keys across renders
  const [catalogProducts, setCatalogProducts] = useState<Product[]>(() => {
    const seen = new Set<string>();
    return products.filter((p) => {
      if (!p || !p.id || seen.has(p.id)) return false;
      seen.add(p.id);
      return true;
    });
  });
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [selectedQuickViewProduct, setSelectedQuickViewProduct] = useState<Product | null>(null);

  // Load published products from data layer with real-time reactive sync
  const refreshCatalog = async () => {
    try {
      const res = await fetch(`/api/products?publicationStatus=published&_t=${Date.now()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.products) && data.products.length > 0) {
          const seen = new Set<string>();
          const unique = data.products.filter((p: Product) => {
            if (!p || !p.id || seen.has(p.id)) return false;
            seen.add(p.id);
            return true;
          });
          setCatalogProducts(unique);
          try {
            localStorage.setItem("arayarent_cms_products", JSON.stringify(data.products));
          } catch {}
          return;
        }
      }
    } catch {
      // Fallback
    }

    getProducts({ publicationStatus: "published", pageSize: 200 }).then((res) => {
      if (res.products && res.products.length > 0) {
        const seen = new Set<string>();
        const unique = res.products.filter((p) => {
          if (!p || !p.id || seen.has(p.id)) return false;
          seen.add(p.id);
          return true;
        });
        setCatalogProducts(unique);
      }
    });
  };

  const refreshAll = () => {
    refreshCatalog();
    getSiteSettings().then((s) => {
      if (s) setSiteSettings(s);
    });
  };

  useEffect(() => {
    refreshAll();
  }, []);

  useRealtimeSync(() => {
    refreshAll();
  });

  // Modals & Drawers visibility
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [trackingBookingNumber, setTrackingBookingNumber] = useState("");

  // Universal listener for opening tracking modal from anywhere (Checkout success, Footer, etc.)
  useEffect(() => {
    const handleOpenTracking = (e: any) => {
      if (e.detail?.bookingNumber) {
        setTrackingBookingNumber(e.detail.bookingNumber);
      }
      setIsTrackingOpen(true);
    };
    window.addEventListener("open-tracking-modal", handleOpenTracking as EventListener);
    return () => {
      window.removeEventListener("open-tracking-modal", handleOpenTracking as EventListener);
    };
  }, []);

  // Filter & Search states
  const [activeCategoryFilter, setActiveCategoryFilter] = useState("all");
  const [searchFilter, setSearchFilter] = useState("");

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  // Wishlist handler
  const handleToggleWishlist = (product: Product) => {
    const exists = wishlist.some((p) => p.id === product.id);
    if (exists) {
      setWishlist(wishlist.filter((p) => p.id !== product.id));
      showToast(`"${product.name}" dihapus dari Wishlist`);
    } else {
      setWishlist([...wishlist, product]);
      showToast(`"${product.name}" ditambahkan ke Wishlist!`);
    }
  };

  // Cart handler
  const handleAddToCart = (
    product: Product,
    size: string,
    startDate: string,
    endDate?: string,
    durationDays?: number
  ) => {
    const finalEnd = endDate || addDaysToDate(startDate, durationDays || 3);
    const newItem: CartItem = {
      id: `${product.id}-${size}-${Date.now()}`,
      product,
      size,
      startDate,
      endDate: finalEnd,
      durationDays: durationDays || 3,
    };
    setCartItems((prev) => [...prev, newItem]);
    showToast(`"${product.name}" (Ukuran ${size}) dimasukkan ke Tas Sewa!`);
  };

  const handleDirectCheckout = (
    product: Product,
    size: string,
    startDate: string,
    endDate?: string,
    durationDays?: number
  ) => {
    const finalEnd = endDate || addDaysToDate(startDate, durationDays || 3);
    const newItem: CartItem = {
      id: `${product.id}-${size}-${Date.now()}`,
      product,
      size,
      startDate,
      endDate: finalEnd,
      durationDays: durationDays || 3,
    };
    setCartItems([newItem]);
    setSelectedQuickViewProduct(null);
    setIsCheckoutOpen(true);
  };

  const handleRemoveCartItem = (id: string) => {
    setCartItems(cartItems.filter((item) => item.id !== id));
  };

  // Search submission from Hero or Search Modal
  const handleSearchSubmit = (query: string) => {
    setSearchFilter(query);
    setActiveCategoryFilter("all");
    const catalogElement = document.getElementById("katalog");
    if (catalogElement) {
      catalogElement.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-[#292526] selection:bg-royal-plum selection:text-white">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-royal-plum text-ivory px-5 py-3 rounded-2xl shadow-2xl border border-gold/40 text-xs sm:text-sm font-medium animate-bounce flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-gold" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Header with exact reference logo arayarent & rounded pill bar */}
      <Navbar
        wishlistCount={wishlist.length}
        cartCount={cartItems.length}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onOpenTracking={() => setIsTrackingOpen(true)}
      />

      {/* Main Luxury Editorial Flow */}
      <main className="grow">
        {/* 2. Hero Fashion Banner with Tongkonan & tenun drapery */}
        <Hero onSearchSubmit={handleSearchSubmit} />

        {/* 2.5. Rekomendasi Pilihan Araya — 3D Luxury 2-Product Horizontal Carousel */}
        <RekomendasiSection
          products={catalogProducts}
          wishlistIds={wishlist.map((p) => p.id)}
          onToggleWishlist={handleToggleWishlist}
          onOpenQuickView={(p) => setSelectedQuickViewProduct(p)}
          onRentNow={(p) => setSelectedQuickViewProduct(p)}
        />

        {/* 3. Catalog Section with Decorative Divider & 3-Column Uniform Grid */}
        <ProductGrid
          products={catalogProducts}
          wishlistIds={wishlist.map((p) => p.id)}
          activeFilter={activeCategoryFilter}
          searchFilter={searchFilter}
          onFilterChange={(cat) => setActiveCategoryFilter(cat)}
          onToggleWishlist={handleToggleWishlist}
          onOpenQuickView={(p) => setSelectedQuickViewProduct(p)}
          onClearSearch={() => setSearchFilter("")}
        />

        {/* 4. Exact Reference Section: Our Philosophy with 3-column asymmetric editorial layout */}
        <OurPhilosophySection />

        {/* 5. Clean Information Section (Cara Sewa & Panduan) */}
        <HowItWorks />

        {/* 6. FAQ Section */}
        <FAQSection />
      </main>

      {/* 7. Footer */}
      <Footer />

      {/* Quick View / Booking Modal */}
      {selectedQuickViewProduct && (
        <QuickViewModal
          product={selectedQuickViewProduct}
          onClose={() => setSelectedQuickViewProduct(null)}
          isWishlisted={wishlist.some((p) => p.id === selectedQuickViewProduct.id)}
          onToggleWishlist={handleToggleWishlist}
          onAddToCart={handleAddToCart}
          onDirectCheckout={handleDirectCheckout}
        />
      )}

      {/* Shopping Bag Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onRemoveItem={handleRemoveCartItem}
        onCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      {/* Wishlist Drawer */}
      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        wishlistProducts={wishlist}
        onRemoveFromWishlist={handleToggleWishlist}
        onOpenQuickView={(p) => setSelectedQuickViewProduct(p)}
      />

      {/* Search Overlay Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        products={catalogProducts}
        onSelectProduct={(p) => setSelectedQuickViewProduct(p)}
        onApplySearchFilter={handleSearchSubmit}
      />

      {/* Checkout / Booking Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cartItems}
        onOrderSuccess={() => {
          setCartItems([]);
        }}
      />

      {/* Order Tracking Modal */}
      <TrackingModal
        isOpen={isTrackingOpen}
        onClose={() => {
          setIsTrackingOpen(false);
          setTrackingBookingNumber("");
        }}
        initialBookingNumber={trackingBookingNumber}
      />
    </div>
  );
}

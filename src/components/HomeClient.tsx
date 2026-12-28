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
import { Product, SiteSettings } from "@/types";
import { getProducts, getSiteSettings } from "@/lib/data-layer/store";
import { useRealtimeSync } from "@/lib/data-layer/useRealtimeSync";
import { loadStoredCart, mergeCartItem, saveStoredCart } from "@/lib/utils/cart-storage";

interface HomeClientProps {
  initialProducts: Product[];
}

function deduplicateProducts(list: Product[]): Product[] {
  const seenIds = new Set<string>();
  const seenSkus = new Set<string>();
  return list.filter((p) => {
    if (!p || !p.id || seenIds.has(p.id)) return false;
    const skuKey = p.sku?.trim().toUpperCase();
    if (skuKey && seenSkus.has(skuKey)) return false;
    seenIds.add(p.id);
    if (skuKey) seenSkus.add(skuKey);
    return true;
  });
}

export default function HomeClient({ initialProducts }: HomeClientProps) {
  // Always hydrate from server-serialized initialProducts so SSR HTML and initial client render match 100%
  const [catalogProducts, setCatalogProducts] = useState<Product[]>(() =>
    deduplicateProducts(initialProducts)
  );
  const [, setSiteSettings] = useState<SiteSettings | null>(null);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [selectedQuickViewProduct, setSelectedQuickViewProduct] = useState<Product | null>(null);

  // Sync live catalog updates strictly inside effects (after hydration)
  const refreshCatalog = async () => {
    let localPublished: Product[] = [];
    try {
      const rawLocal = localStorage.getItem("arayarent_cms_products");
      if (rawLocal) {
        const parsed = JSON.parse(rawLocal);
        if (Array.isArray(parsed)) {
          localPublished = parsed.filter(
            (p: any) => p && (p.publicationStatus || "published") === "published"
          );
        }
      }
    } catch {}

    try {
      const res = await fetch(`/api/products?publicationStatus=published&_t=${Date.now()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.products)) {
          const combined = [...data.products, ...localPublished.filter((lp: any) => lp._localOnly)];
          setCatalogProducts(deduplicateProducts(combined));
          return;
        }
      }
    } catch {
      // Fallback
    }

    getProducts({ publicationStatus: "published", pageSize: 500 }).then((res) => {
      if (res.products && res.products.length > 0) {
        setCatalogProducts(deduplicateProducts(res.products));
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
    setCartItems(loadStoredCart());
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
  const updateCart = (updater: (prev: CartItem[]) => CartItem[]) => {
    setCartItems((prev) => {
      const next = updater(prev);
      saveStoredCart(next);
      return next;
    });
  };

  const handleAddToCart = (
    product: Product,
    size: string,
    startDate: string,
    endDate?: string,
    durationDays?: number,
    quantity: number = 1
  ) => {
    updateCart((prev) =>
      mergeCartItem(prev, product, size, startDate, endDate, durationDays, quantity)
    );
    showToast(`${quantity}x "${product.name}" (Size ${size}) masuk ke Keranjang!`);
  };

  const handleDirectCheckout = (
    product: Product,
    size: string,
    startDate: string,
    endDate?: string,
    durationDays?: number,
    quantity: number = 1
  ) => {
    const directItems = mergeCartItem([], product, size, startDate, endDate, durationDays, quantity);
    setCartItems(directItems);
    saveStoredCart(directItems);
    setSelectedQuickViewProduct(null);
    setIsCheckoutOpen(true);
  };

  const handleUpdateCartQuantity = (id: string, nextQty: number) => {
    updateCart((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity: Math.max(1, nextQty) } : item))
    );
  };

  const handleRemoveCartItem = (id: string) => {
    updateCart((prev) => prev.filter((item) => item.id !== id));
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
      {/* Toast Notification with quick Cart button */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-royal-plum text-ivory px-4 py-3 rounded-2xl shadow-2xl border border-gold/40 text-xs sm:text-sm font-medium flex items-center gap-3 animate-in fade-in slide-in-from-bottom-3">
          <span className="w-2 h-2 rounded-full bg-gold shrink-0" />
          <span>{toastMessage}</span>
          {cartItems.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setToastMessage(null);
                setIsCartOpen(true);
              }}
              className="px-2.5 py-1 rounded-full bg-gold text-[#292526] text-[11px] font-bold hover:brightness-110 transition cursor-pointer shrink-0"
            >
              Lihat Keranjang
            </button>
          )}
        </div>
      )}

      {/* 1. Header */}
      <Navbar
        wishlistCount={wishlist.length}
        cartCount={cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0)}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onOpenTracking={() => setIsTrackingOpen(true)}
      />

      {/* Main Luxury Editorial Flow */}
      <main className="grow">
        <Hero onSearchSubmit={handleSearchSubmit} />

        <RekomendasiSection
          products={catalogProducts}
          wishlistIds={wishlist.map((p) => p.id)}
          onToggleWishlist={handleToggleWishlist}
          onOpenQuickView={(p) => setSelectedQuickViewProduct(p)}
          onRentNow={(p) => setSelectedQuickViewProduct(p)}
        />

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

        <OurPhilosophySection />
        <HowItWorks />
        <FAQSection />
      </main>

      <Footer />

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

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onRemoveItem={handleRemoveCartItem}
        onUpdateQuantity={handleUpdateCartQuantity}
        onCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        wishlistProducts={wishlist}
        onRemoveFromWishlist={handleToggleWishlist}
        onOpenQuickView={(p) => setSelectedQuickViewProduct(p)}
      />

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        products={catalogProducts}
        onSelectProduct={(p) => setSelectedQuickViewProduct(p)}
        onApplySearchFilter={handleSearchSubmit}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cartItems}
        onOrderSuccess={() => {
          setCartItems([]);
          saveStoredCart([]);
        }}
      />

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

import type { CartItem } from "@/components/CartDrawer";
import type { Product } from "@/types";
import { addDaysToDate } from "@/lib/utils/formatters";

const CART_STORAGE_KEY = "arayarent_cart_items";

export function loadStoredCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredCart(items: CartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {}
}

/**
 * Merges a newly added product into the cart: increments quantity if same product, size, and startDate exist.
 */
export function mergeCartItem(
  prev: CartItem[],
  product: Product,
  size: string,
  startDate: string,
  endDate?: string,
  durationDays?: number,
  quantity: number = 1
): CartItem[] {
  const safeQty = Math.max(1, quantity || 1);
  const safeDuration = durationDays || product.rentalDurationDays || 3;
  const finalEnd = endDate || addDaysToDate(startDate, safeDuration);

  const existingIdx = prev.findIndex(
    (item) =>
      item.product.id === product.id &&
      item.size === size &&
      item.startDate === startDate &&
      (item.endDate || "") === finalEnd
  );

  if (existingIdx !== -1) {
    const updated = [...prev];
    updated[existingIdx] = {
      ...updated[existingIdx],
      quantity: (updated[existingIdx].quantity || 1) + safeQty,
    };
    return updated;
  }

  return [
    ...prev,
    {
      id: `${product.id}-${size}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      product,
      size,
      startDate,
      endDate: finalEnd,
      durationDays: safeDuration,
      quantity: safeQty,
    },
  ];
}

/**
 * Formats ISO YYYY-MM-DD into a clear Indonesian readable date like "8 Des 2026".
 */
export function formatReadableDateIndo(dateStr: string): string {
  if (!dateStr) return "Pilih tanggal";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  const [y, m, d] = parts;
  const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const mIdx = parseInt(m, 10) - 1;
  const dayNum = parseInt(d, 10);
  if (isNaN(mIdx) || isNaN(dayNum) || !months[mIdx]) return dateStr;
  return `${dayNum} ${months[mIdx]} ${y}`;
}

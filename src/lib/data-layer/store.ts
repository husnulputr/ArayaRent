import { Product, Category, InventoryUnit, Booking, BookingItem, Payment, ReturnRecord, SiteSettings } from "@/types";
import { initialCategories, initialProducts, initialInventoryUnits, initialBookings, initialPayments, initialReturns, initialSettings } from "./seedData";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { formatRupiah, addDaysToDate, calculateDaysBetween } from "@/lib/utils/formatters";

// LocalStorage Keys for persistent client-side mock store
const STORAGE_PREFIX = "arayarent_cms_";
const KEY_PRODUCTS = `${STORAGE_PREFIX}products`;
const KEY_CATEGORIES = `${STORAGE_PREFIX}categories`;
const KEY_INVENTORY = `${STORAGE_PREFIX}inventory`;
const KEY_BOOKINGS = `${STORAGE_PREFIX}bookings`;
const KEY_PAYMENTS = `${STORAGE_PREFIX}payments`;
const KEY_RETURNS = `${STORAGE_PREFIX}returns`;
const KEY_SETTINGS = `${STORAGE_PREFIX}settings`;

// In-Memory cache for SSR / fallback
let memProducts: Product[] = [...initialProducts];
let memCategories: Category[] = [...initialCategories];
let memInventory: InventoryUnit[] = [...initialInventoryUnits];
let memBookings: Booking[] = [...initialBookings];
let memPayments: Payment[] = [...initialPayments];
let memReturns: ReturnRecord[] = [...initialReturns];
let memSettings: SiteSettings = { ...initialSettings };

function isClient(): boolean {
  return typeof window !== "undefined";
}

function initLocalStorage() {
  if (!isClient()) return;

  const existingProductsRaw = localStorage.getItem(KEY_PRODUCTS);
  if (!existingProductsRaw) {
    localStorage.setItem(KEY_PRODUCTS, JSON.stringify(initialProducts));
  } else {
    try {
      const parsed = JSON.parse(existingProductsRaw);
      const hasDuplicates = Array.isArray(parsed) && new Set(parsed.map((p: any) => p?.id)).size !== parsed.length;
      if (hasDuplicates || !Array.isArray(parsed) || parsed.length === 0) {
        localStorage.setItem(KEY_PRODUCTS, JSON.stringify(initialProducts));
        localStorage.setItem(KEY_CATEGORIES, JSON.stringify(initialCategories));
        localStorage.setItem(KEY_INVENTORY, JSON.stringify(initialInventoryUnits));
      }
    } catch {
      localStorage.setItem(KEY_PRODUCTS, JSON.stringify(initialProducts));
    }
  }
  if (!localStorage.getItem(KEY_CATEGORIES)) {
    localStorage.setItem(KEY_CATEGORIES, JSON.stringify(initialCategories));
  }
  if (!localStorage.getItem(KEY_INVENTORY)) {
    localStorage.setItem(KEY_INVENTORY, JSON.stringify(initialInventoryUnits));
  }
  
  // Clean initialization for fresh cashier store use (ensure no stale mock transactions)
  const existingBookingsRaw = localStorage.getItem(KEY_BOOKINGS);
  if (!existingBookingsRaw) {
    localStorage.setItem(KEY_BOOKINGS, JSON.stringify([]));
  } else {
    try {
      const parsed = JSON.parse(existingBookingsRaw);
      if (Array.isArray(parsed) && parsed.some((b: any) => b?.id === "b-1" || b?.bookingNumber === "AR-2026-001")) {
        localStorage.setItem(KEY_BOOKINGS, JSON.stringify([]));
        localStorage.setItem(KEY_PAYMENTS, JSON.stringify([]));
        localStorage.setItem(KEY_RETURNS, JSON.stringify([]));
        memBookings = [];
        memPayments = [];
        memReturns = [];
      }
    } catch {
      localStorage.setItem(KEY_BOOKINGS, JSON.stringify([]));
    }
  }

  if (!localStorage.getItem(KEY_PAYMENTS)) {
    localStorage.setItem(KEY_PAYMENTS, JSON.stringify([]));
  }
  if (!localStorage.getItem(KEY_RETURNS)) {
    localStorage.setItem(KEY_RETURNS, JSON.stringify([]));
  }
  if (!localStorage.getItem(KEY_SETTINGS)) {
    localStorage.setItem(KEY_SETTINGS, JSON.stringify(initialSettings));
  }
}

function getStored<T>(key: string, fallback: T): T {
  if (!isClient()) return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (key === KEY_PRODUCTS && Array.isArray(parsed)) {
      const seen = new Set<string>();
      return parsed.filter((p: any) => {
        if (!p || !p.id || seen.has(p.id)) return false;
        seen.add(p.id);
        return true;
      }) as T;
    }
    return parsed;
  } catch {
    return fallback;
  }
}

function setStored<T>(key: string, value: T) {
  if (!isClient()) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn("LocalStorage save error:", err);
  }
}

export function getDataSourceStatus() {
  const configured = isSupabaseConfigured();
  return {
    isLiveSupabase: configured,
    statusBadge: configured ? "Supabase Cloud Live" : "Mode Mandiri (Simulasi Lokal)",
    badgeColor: configured ? "success" : "warning",
    message: configured
      ? "Terhubung ke database PostgreSQL dan Supabase Storage secara langsung."
      : "Supabase belum terkonfigurasi di file .env.local. Sistem saat ini berjalan dalam mode mandiri dengan data lokal persisten sehingga seluruh formulir, filter, dan alur kerja dapat dicoba secara utuh.",
  };
}

// ==============================================================================
// 1. PRODUCTS & REALTIME BROADCAST
// ==============================================================================

export type StoreEventType =
  | "ALL"
  | "CATALOG_UPDATED"
  | "BOOKING_UPDATED"
  | "INVENTORY_UPDATED"
  | "PAYMENT_UPDATED"
  | "RETURN_UPDATED"
  | "CATEGORY_UPDATED"
  | "SETTINGS_UPDATED";

/**
 * Broadcast store changes across all browser tabs, local windows, and custom listeners
 */
export function broadcastStoreUpdate(type: StoreEventType = "ALL", detail?: any) {
  if (isClient()) {
    const timestamp = Date.now();
    const payload = { type, timestamp, ...detail };

    // 1. Unified Sync BroadcastChannel
    try {
      const syncChannel = new BroadcastChannel("arayarent_sync_channel");
      syncChannel.postMessage(payload);
      syncChannel.close();
    } catch {}

    // Backwards-compatible Catalog BroadcastChannel
    try {
      const catalogChannel = new BroadcastChannel("arayarent_catalog_channel");
      catalogChannel.postMessage(payload);
      catalogChannel.close();
    } catch {}

    // 2. Intra-window custom events
    try {
      window.dispatchEvent(new CustomEvent("arayarent_store_updated", { detail: payload }));
      window.dispatchEvent(new CustomEvent("arayarent_catalog_updated", { detail: payload }));
    } catch {}

    // 3. Storage event triggers
    try {
      localStorage.setItem("arayarent_store_last_update", timestamp.toString());
      localStorage.setItem("arayarent_catalog_last_update", timestamp.toString());
    } catch {}
  }
}

/**
 * Backwards-compatible broadcast helper for catalog changes
 */
export function broadcastCatalogUpdate(detail?: any) {
  broadcastStoreUpdate("CATALOG_UPDATED", detail);
}

/**
 * Client-side helper to immediately persist and broadcast a newly created booking & payment
 */
export function syncCreatedBooking(booking: Booking, payment?: Payment | null) {
  if (!isClient() || !booking) return;
  initLocalStorage();
  const bookings: Booking[] = getStored(KEY_BOOKINGS, memBookings);
  const exists = bookings.some((b) => b.id === booking.id || b.bookingNumber === booking.bookingNumber);
  if (!exists) {
    const updatedBookings = [booking, ...bookings];
    setStored(KEY_BOOKINGS, updatedBookings);
    memBookings = updatedBookings;
  }
  if (payment) {
    const payments: Payment[] = getStored(KEY_PAYMENTS, memPayments);
    const pExists = payments.some(
      (p) => p.id === payment.id || (p.bookingId === booking.id && p.amount === payment.amount)
    );
    if (!pExists) {
      const updatedPayments = [payment, ...payments];
      setStored(KEY_PAYMENTS, updatedPayments);
      memPayments = updatedPayments;
    }
  }
  broadcastStoreUpdate("BOOKING_UPDATED", {
    bookingId: booking.id,
    bookingNumber: booking.bookingNumber,
    customerName: booking.customerName,
  });
}

export async function getProducts(options?: {
  search?: string;
  categorySlug?: string;
  publicationStatus?: "draft" | "published" | "archived" | "all";
  sort?: "name_asc" | "name_desc" | "price_asc" | "price_desc" | "date_desc" | "stock_desc";
  page?: number;
  pageSize?: number;
}): Promise<{ products: Product[]; totalCount: number; page: number; totalPages: number }> {
  initLocalStorage();

  // Real-time synchronization: pull authoritative catalog from /api/products (all statuses)
  if (isClient()) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(`/api/products?publicationStatus=all&_t=${Date.now()}`, {
        cache: "no-store",
        signal: controller.signal,
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.products) && data.products.length > 0) {
          const existingLocal: Product[] = getStored(KEY_PRODUCTS, memProducts);
          const serverSkus = new Set(
            data.products.map((p: Product) => p.sku?.toUpperCase()).filter(Boolean)
          );
          const serverIds = new Set(data.products.map((p: Product) => p.id));
          // Keep any local-only products created in-browser if serverless disk wasn't persisted
          const localOnly = existingLocal.filter(
            (p: any) =>
              p?._localOnly &&
              !serverIds.has(p.id) &&
              !(p.sku && serverSkus.has(p.sku.toUpperCase()))
          );
          const merged = [...localOnly, ...data.products];
          setStored(KEY_PRODUCTS, merged);
          memProducts = merged;
        }
      }
    } catch {
      // Offline / slow-network fallback to local storage
    } finally {
      clearTimeout(timer);
    }
  }

  let list: Product[] = isClient() ? getStored(KEY_PRODUCTS, memProducts) : memProducts;

  // Deduplicate products by id to ensure absolute uniqueness
  const seenIds = new Set<string>();
  list = list.filter((p) => {
    if (!p || !p.id || seenIds.has(p.id)) return false;
    seenIds.add(p.id);
    return true;
  });

  // Search filter
  if (options?.search) {
    const query = options.search.toLowerCase().trim();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        (p.sku && p.sku.toLowerCase().includes(query)) ||
        p.description.toLowerCase().includes(query) ||
        (p.category && p.category.toLowerCase().includes(query))
    );
  }

  // Category filter
  if (options?.categorySlug && options.categorySlug !== "all") {
    list = list.filter((p) => p.categorySlug === options.categorySlug);
  }

  // Publication status filter
  if (options?.publicationStatus && options.publicationStatus !== "all") {
    list = list.filter((p) => p.publicationStatus === options.publicationStatus);
  }

  // Sort
  if (options?.sort) {
    switch (options.sort) {
      case "name_asc":
        list = [...list].sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "name_desc":
        list = [...list].sort((a, b) => b.name.localeCompare(a.name));
        break;
      case "price_asc":
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case "stock_desc":
        list = [...list].sort((a, b) => (b.inventoryQuantity || 0) - (a.inventoryQuantity || 0));
        break;
      case "date_desc":
      default:
        list = [...list].sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
        break;
    }
  }

  const totalCount = list.length;
  const page = options?.page || 1;
  const pageSize = options?.pageSize || 10;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const startIndex = (page - 1) * pageSize;
  const pagedProducts = list.slice(startIndex, startIndex + pageSize);

  return {
    products: pagedProducts,
    totalCount,
    page,
    totalPages,
  };
}

export async function getProductById(idOrSlug: string): Promise<Product | null> {
  initLocalStorage();
  const list: Product[] = isClient() ? getStored(KEY_PRODUCTS, memProducts) : memProducts;
  return list.find((p) => p.id === idOrSlug || p.slug === idOrSlug) || null;
}

export async function createProduct(data: {
  sku: string;
  name: string;
  slug: string;
  categoryId: string;
  shortDescription?: string;
  description: string;
  rentalPrice: number;
  rentalDurationDays?: number;
  additionalDayPrice?: number;
  deposit?: number;
  lateFeePerDay?: number;
  damagePolicy?: string;
  clothingType?: string;
  color?: string;
  material?: string;
  style?: string;
  includedAccessories?: string[];
  sizes: string[];
  bustMeasurement?: string;
  waistMeasurement?: string;
  garmentLength?: string;
  recommendedHeight?: string;
  condition?: string;
  adminNotes?: string;
  tags?: string[];
  mainImageUrl: string;
  galleryImages?: string[];
  publicationStatus?: "draft" | "published" | "archived";
  isFeatured?: boolean;
  isPopular?: boolean;
  initialInventoryUnits?: number;
}): Promise<{ success: boolean; product?: Product; error?: string }> {
  initLocalStorage();
  const list: Product[] = isClient() ? getStored(KEY_PRODUCTS, memProducts) : memProducts;

  // Validation: unique SKU and slug
  if (list.some((p) => p.sku?.toUpperCase() === data.sku.toUpperCase())) {
    return { success: false, error: `Kode SKU "${data.sku}" sudah digunakan oleh produk lain!` };
  }
  if (list.some((p) => p.slug.toLowerCase() === data.slug.toLowerCase())) {
    return { success: false, error: `URL Slug "${data.slug}" sudah digunakan! Gunakan slug yang unik.` };
  }

  const categories = await getCategories();
  const cat = categories.find((c) => c.id === data.categoryId) || categories[0];

  const now = new Date().toISOString();
  const uidSuffix = Math.random().toString(36).slice(2, 7);
  const newId = `prod-${Date.now()}-${uidSuffix}`;
  const initialStock = data.initialInventoryUnits || 1;

  const newProduct: Product = {
    id: newId,
    sku: data.sku.toUpperCase(),
    slug: data.slug.toLowerCase(),
    name: data.name,
    category: cat ? cat.name : "Umum",
    categorySlug: cat ? cat.slug : "umum",
    categoryId: cat ? cat.id : undefined,
    price: data.rentalPrice,
    formattedPrice: formatRupiah(data.rentalPrice),
    duration: `${data.rentalDurationDays || 3} hari`,
    status: "Tersedia",
    image: data.mainImageUrl,
    galleryImages: data.galleryImages || [data.mainImageUrl],
    shortDescription: data.shortDescription,
    description: data.description,
    sizes: data.sizes,
    colors: data.color ? [data.color] : [],
    rating: 5.0,
    reviewCount: 0,
    deposit: data.deposit || 50000,
    includes: data.includedAccessories || [],
    isPopular: !!data.isPopular,
    isFeatured: !!data.isFeatured,
    publicationStatus: data.publicationStatus || "published",
    inventoryQuantity: initialStock,
    rentalDurationDays: data.rentalDurationDays || 3,
    additionalDayPrice: data.additionalDayPrice || 0,
    lateFeePerDay: data.lateFeePerDay || 25000,
    damagePolicy: data.damagePolicy,
    clothingType: data.clothingType,
    material: data.material,
    style: data.style,
    bustMeasurement: data.bustMeasurement,
    waistMeasurement: data.waistMeasurement,
    garmentLength: data.garmentLength,
    recommendedHeight: data.recommendedHeight,
    condition: data.condition || "Baru",
    adminNotes: data.adminNotes,
    tags: data.tags || [],
    createdAt: now,
    updatedAt: now,
  };

  const updatedList = [newProduct, ...list];
  setStored(KEY_PRODUCTS, updatedList);
  memProducts = updatedList;

  // Automatically create physical inventory units
  const invList: InventoryUnit[] = isClient() ? getStored(KEY_INVENTORY, memInventory) : memInventory;
  const newUnits: InventoryUnit[] = [];
  for (let i = 1; i <= initialStock; i++) {
    const sizeToUse = data.sizes[(i - 1) % data.sizes.length] || "M";
    const pad = i.toString().padStart(2, "0");
    newUnits.push({
      id: `inv-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      productId: newId,
      productName: newProduct.name,
      inventoryCode: `${newProduct.sku}-${sizeToUse}-${pad}`,
      size: sizeToUse,
      condition: "Baru",
      currentStatus: "Available",
      accessoriesComplete: true,
      notes: "Unit baru dimasukkan melalui CMS",
      createdAt: now,
      updatedAt: now,
    });
  }

  const updatedInv = [...newUnits, ...invList];
  setStored(KEY_INVENTORY, updatedInv);
  memInventory = updatedInv;

  // Real-time synchronization to server (Supabase / disk) & broadcast to active homepage tabs
  let savedProduct = newProduct;
  if (isClient()) {
    let syncedDurably = false;
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProduct),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.product) {
          savedProduct = json.product;
          syncedDurably = Boolean(json.durable);
          const storedProduct = syncedDurably
            ? savedProduct
            : ({ ...savedProduct, _localOnly: true } as any);
          const syncedList = [
            storedProduct,
            ...list.filter((p) => p.id !== savedProduct.id && p.sku !== savedProduct.sku),
          ];
          setStored(KEY_PRODUCTS, syncedList);
          memProducts = syncedList;
        }
      }
    } catch (e) {
      console.warn("Failed to sync new product to server:", e);
    }

    if (!syncedDurably && savedProduct === newProduct) {
      const localTagged = [{ ...newProduct, _localOnly: true } as any, ...list];
      setStored(KEY_PRODUCTS, localTagged);
      memProducts = localTagged;
    }

    broadcastCatalogUpdate({ id: savedProduct.id, name: savedProduct.name, action: "create" });
  }

  return { success: true, product: savedProduct };
}

/**
 * Batch-creates or updates multiple products (e.g. from CSV import) in one atomic sync call
 * instead of triggering N sequential disk rewrites and broadcasts.
 */
export async function importProductsBatch(
  operations: Array<
    | { mode: "create"; data: Parameters<typeof createProduct>[0] }
    | { mode: "update"; id: string; updates: Partial<Product> }
  >
): Promise<{
  created: number;
  updated: number;
  failed: number;
  errors: string[];
}> {
  initLocalStorage();
  const list: Product[] = isClient() ? getStored(KEY_PRODUCTS, memProducts) : memProducts;
  const invList: InventoryUnit[] = isClient() ? getStored(KEY_INVENTORY, memInventory) : memInventory;
  const categories = await getCategories();

  let workingProducts = [...list];
  const newUnits: InventoryUnit[] = [];
  const serverSyncItems: Product[] = [];
  let created = 0;
  let updated = 0;
  let failed = 0;
  const errors: string[] = [];

  for (const op of operations) {
    const now = new Date().toISOString();
    if (op.mode === "update") {
      const idx = workingProducts.findIndex((p) => p.id === op.id);
      if (idx === -1) {
        failed++;
        errors.push(`Produk ID ${op.id} tidak ditemukan.`);
        continue;
      }
      const existing = workingProducts[idx];
      const merged: Product = {
        ...existing,
        ...op.updates,
        formattedPrice: op.updates.price ? formatRupiah(op.updates.price) : existing.formattedPrice,
        updatedAt: now,
      };
      workingProducts[idx] = merged;
      serverSyncItems.push(merged);
      updated++;
    } else {
      const data = op.data;
      const skuUpper = data.sku.toUpperCase();
      if (workingProducts.some((p) => p.sku?.toUpperCase() === skuUpper)) {
        failed++;
        errors.push(`Kode SKU "${data.sku}" sudah digunakan.`);
        continue;
      }

      const cat = categories.find((c) => c.id === data.categoryId) || categories[0];
      const uidSuffix = Math.random().toString(36).slice(2, 7);
      const newId = `prod-${Date.now()}-${uidSuffix}`;
      const initialStock = data.initialInventoryUnits || 1;
      const sizes = data.sizes && data.sizes.length > 0 ? data.sizes : ["M"];

      const newProduct: Product = {
        id: newId,
        sku: skuUpper,
        slug: data.slug.toLowerCase(),
        name: data.name,
        category: cat ? cat.name : "Umum",
        categorySlug: cat ? cat.slug : "umum",
        categoryId: cat ? cat.id : undefined,
        price: data.rentalPrice,
        formattedPrice: formatRupiah(data.rentalPrice),
        duration: `${data.rentalDurationDays || 3} hari`,
        status: "Tersedia",
        image: data.mainImageUrl,
        galleryImages: data.galleryImages || [data.mainImageUrl],
        shortDescription: data.shortDescription,
        description: data.description,
        sizes,
        colors: data.color ? [data.color] : [],
        rating: 5.0,
        reviewCount: 0,
        deposit: data.deposit || 50000,
        includes: data.includedAccessories || [],
        isPopular: !!data.isPopular,
        isFeatured: !!data.isFeatured,
        publicationStatus: data.publicationStatus || "published",
        inventoryQuantity: initialStock,
        rentalDurationDays: data.rentalDurationDays || 3,
        additionalDayPrice: data.additionalDayPrice || 0,
        lateFeePerDay: data.lateFeePerDay || 25000,
        damagePolicy: data.damagePolicy,
        clothingType: data.clothingType,
        material: data.material,
        style: data.style,
        bustMeasurement: data.bustMeasurement,
        waistMeasurement: data.waistMeasurement,
        garmentLength: data.garmentLength,
        recommendedHeight: data.recommendedHeight,
        condition: data.condition || "Baru",
        adminNotes: data.adminNotes,
        tags: data.tags || [],
        createdAt: now,
        updatedAt: now,
      };

      workingProducts = [newProduct, ...workingProducts];
      serverSyncItems.push(newProduct);

      for (let i = 1; i <= initialStock; i++) {
        const sizeToUse = sizes[(i - 1) % sizes.length] || "M";
        const pad = i.toString().padStart(2, "0");
        newUnits.push({
          id: `inv-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
          productId: newId,
          productName: newProduct.name,
          inventoryCode: `${newProduct.sku}-${sizeToUse}-${pad}`,
          size: sizeToUse,
          condition: "Baru",
          currentStatus: "Available",
          accessoriesComplete: true,
          notes: "Unit baru dimasukkan melalui Import CSV",
          createdAt: now,
          updatedAt: now,
        });
      }
      created++;
    }
  }

  if (newUnits.length > 0) {
    const updatedInv = [...newUnits, ...invList];
    setStored(KEY_INVENTORY, updatedInv);
    memInventory = updatedInv;
  }

  let syncedDurably = false;
  if (isClient() && serverSyncItems.length > 0) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ products: serverSyncItems }),
        signal: controller.signal,
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.products)) {
          syncedDurably = Boolean(json.durable);
          const serverBySku = new Map(
            json.products.map((p: Product) => [p.sku?.toUpperCase(), p])
          );
          workingProducts = workingProducts.map((p) => {
            const srv = p.sku ? serverBySku.get(p.sku.toUpperCase()) : undefined;
            if (!srv) return p;
            return syncedDurably ? srv : ({ ...srv, _localOnly: true } as any);
          });
        }
      }
    } catch (err) {
      console.warn("[importProductsBatch] Server batch sync warning:", err);
    } finally {
      clearTimeout(timeoutId);
    }

    if (!syncedDurably) {
      const batchSkus = new Set(serverSyncItems.map((p) => p.sku?.toUpperCase()));
      workingProducts = workingProducts.map((p) =>
        p.sku && batchSkus.has(p.sku.toUpperCase()) ? ({ ...p, _localOnly: true } as any) : p
      );
    }
  }

  setStored(KEY_PRODUCTS, workingProducts);
  memProducts = workingProducts;

  if (isClient() && (created > 0 || updated > 0)) {
    broadcastCatalogUpdate({ action: "import", created, updated });
  }

  return { created, updated, failed, errors };
}

export async function updateProduct(
  id: string,
  data: Partial<Product>
): Promise<{ success: boolean; product?: Product; error?: string }> {
  initLocalStorage();
  const list: Product[] = isClient() ? getStored(KEY_PRODUCTS, memProducts) : memProducts;
  const index = list.findIndex((p) => p.id === id);

  if (index === -1) {
    return { success: false, error: "Produk tidak ditemukan." };
  }

  const existing = list[index];

  // Check unique SKU
  if (data.sku && data.sku.toUpperCase() !== existing.sku?.toUpperCase()) {
    if (list.some((p) => p.id !== id && p.sku?.toUpperCase() === data.sku?.toUpperCase())) {
      return { success: false, error: `SKU "${data.sku}" sudah digunakan oleh produk lain!` };
    }
  }

  // Check unique slug
  if (data.slug && data.slug.toLowerCase() !== existing.slug.toLowerCase()) {
    if (list.some((p) => p.id !== id && p.slug.toLowerCase() === data.slug?.toLowerCase())) {
      return { success: false, error: `Slug "${data.slug}" sudah digunakan oleh produk lain!` };
    }
  }

  const updatedProduct: Product = {
    ...existing,
    ...data,
    formattedPrice: data.price ? formatRupiah(data.price) : existing.formattedPrice,
    updatedAt: new Date().toISOString(),
  };

  list[index] = updatedProduct;
  setStored(KEY_PRODUCTS, list);
  memProducts = list;

  // Real-time synchronization to server disk & broadcast to active homepage tabs
  if (isClient()) {
    try {
      await fetch("/api/products", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...data }),
      });
    } catch (e) {
      console.warn("Failed to sync product update to server disk:", e);
    }
    broadcastCatalogUpdate({ id, name: updatedProduct.name, action: "update" });
  }

  return { success: true, product: updatedProduct };
}

export async function archiveProduct(id: string): Promise<{ success: boolean; error?: string }> {
  return updateProduct(id, { publicationStatus: "archived" });
}

export async function deleteProduct(id: string): Promise<{ success: boolean; error?: string }> {
  initLocalStorage();
  const bookings: Booking[] = isClient() ? getStored(KEY_BOOKINGS, memBookings) : memBookings;

  // Guard: Protect historical rental records
  const hasBookings = bookings.some((b) => b.items.some((item) => item.productId === id));
  if (hasBookings) {
    return {
      success: false,
      error:
        "Produk ini tidak dapat dihapus permanen karena tercatat dalam riwayat booking/transaksi rental. Gunakan fitur 'Arsipkan' (Archive) untuk menyembunyikannya dari katalog publik tanpa merusak data riwayat keuangan.",
    };
  }

  let list: Product[] = isClient() ? getStored(KEY_PRODUCTS, memProducts) : memProducts;
  list = list.filter((p) => p.id !== id);
  setStored(KEY_PRODUCTS, list);
  memProducts = list;

  // Real-time synchronization to server disk & broadcast to active homepage tabs
  if (isClient()) {
    try {
      await fetch(`/api/products?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
    } catch {}
    broadcastCatalogUpdate({ id, action: "delete" });
  }

  return { success: true };
}

export async function deleteProductsBulk(ids: string[]): Promise<{
  success: boolean;
  deletedIds: string[];
  blockedNames: string[];
  error?: string;
}> {
  initLocalStorage();
  const uniqueIds = Array.from(new Set(ids.map((id) => id.trim()).filter(Boolean)));
  if (uniqueIds.length === 0) {
    return { success: false, deletedIds: [], blockedNames: [], error: "Tidak ada produk yang dipilih." };
  }

  const bookings: Booking[] = isClient() ? getStored(KEY_BOOKINGS, memBookings) : memBookings;
  const list: Product[] = isClient() ? getStored(KEY_PRODUCTS, memProducts) : memProducts;

  const bookedProductIds = new Set<string>();
  for (const b of bookings) {
    for (const item of b.items || []) {
      if (item.productId) bookedProductIds.add(item.productId);
    }
  }

  const eligibleIds: string[] = [];
  const blockedNames: string[] = [];

  for (const id of uniqueIds) {
    if (bookedProductIds.has(id)) {
      const found = list.find((p) => p.id === id);
      blockedNames.push(found?.name || id);
    } else {
      eligibleIds.push(id);
    }
  }

  if (eligibleIds.length === 0) {
    return {
      success: false,
      deletedIds: [],
      blockedNames,
      error:
        "Semua produk yang dipilih memiliki riwayat booking/transaksi rental sehingga tidak dapat dihapus permanen. Gunakan fitur Arsipkan agar riwayat tetap aman.",
    };
  }

  const eligibleSet = new Set(eligibleIds);
  const nextList = list.filter((p) => !eligibleSet.has(p.id));
  setStored(KEY_PRODUCTS, nextList);
  memProducts = nextList;

  if (isClient()) {
    try {
      await fetch("/api/products", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: eligibleIds }),
      });
    } catch {}
    broadcastCatalogUpdate({ id: eligibleIds[0], action: "delete" });
  }

  return {
    success: true,
    deletedIds: eligibleIds,
    blockedNames,
  };
}

export async function archiveProductsBulk(ids: string[]): Promise<{
  success: boolean;
  archivedCount: number;
  error?: string;
}> {
  initLocalStorage();
  const targetSet = new Set(ids.map((id) => id.trim()).filter(Boolean));
  if (targetSet.size === 0) {
    return { success: false, archivedCount: 0, error: "Tidak ada produk yang dipilih." };
  }

  const list: Product[] = isClient() ? getStored(KEY_PRODUCTS, memProducts) : memProducts;
  const now = new Date().toISOString();
  const updatedItems: Product[] = [];

  const nextList = list.map((p) => {
    if (!targetSet.has(p.id)) return p;
    const updated: Product = { ...p, publicationStatus: "archived", updatedAt: now };
    updatedItems.push(updated);
    return updated;
  });

  if (updatedItems.length === 0) {
    return { success: false, archivedCount: 0, error: "Produk terpilih tidak ditemukan." };
  }

  setStored(KEY_PRODUCTS, nextList);
  memProducts = nextList;

  if (isClient()) {
    try {
      await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ products: updatedItems }),
      });
    } catch (e) {
      console.warn("Failed to sync bulk archive to server:", e);
    }
    broadcastCatalogUpdate({ id: updatedItems[0].id, action: "update" });
  }

  return { success: true, archivedCount: updatedItems.length };
}

export async function duplicateProduct(id: string): Promise<{ success: boolean; product?: Product; error?: string }> {
  const original = await getProductById(id);
  if (!original) {
    return { success: false, error: "Produk sumber tidak ditemukan." };
  }

  const randomSuffix = Math.floor(100 + Math.random() * 900);
  const newSku = `${original.sku || "PROD"}-DUP-${randomSuffix}`;
  const newSlug = `${original.slug}-salinan-${randomSuffix}`;

  return createProduct({
    sku: newSku,
    name: `${original.name} (Salinan)`,
    slug: newSlug,
    categoryId: original.categoryId || "cat-1",
    shortDescription: original.shortDescription,
    description: original.description,
    rentalPrice: original.price,
    rentalDurationDays: original.rentalDurationDays || 3,
    additionalDayPrice: original.additionalDayPrice || 0,
    deposit: original.deposit || 50000,
    lateFeePerDay: original.lateFeePerDay || 25000,
    damagePolicy: original.damagePolicy,
    clothingType: original.clothingType,
    color: original.colors?.[0],
    material: original.material,
    style: original.style,
    includedAccessories: original.includes || [],
    sizes: original.sizes || ["M"],
    bustMeasurement: original.bustMeasurement,
    waistMeasurement: original.waistMeasurement,
    garmentLength: original.garmentLength,
    recommendedHeight: original.recommendedHeight,
    condition: original.condition,
    mainImageUrl: original.image,
    galleryImages: original.galleryImages,
    publicationStatus: "draft",
    isFeatured: false,
    isPopular: false,
    initialInventoryUnits: 1,
  });
}

// ==============================================================================
// 2. CATEGORIES
// ==============================================================================

export async function getCategories(): Promise<Category[]> {
  initLocalStorage();
  const cats: Category[] = isClient() ? getStored(KEY_CATEGORIES, memCategories) : memCategories;
  const products: Product[] = isClient() ? getStored(KEY_PRODUCTS, memProducts) : memProducts;

  // Dynamically compute product counts per category
  return cats
    .map((c) => ({
      ...c,
      count: products.filter((p) => p.categorySlug === c.slug && p.publicationStatus !== "archived").length,
    }))
    .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
}

export async function createCategory(data: {
  name: string;
  slug: string;
  description?: string;
  image: string;
  displayOrder?: number;
  isPublished?: boolean;
}): Promise<{ success: boolean; category?: Category; error?: string }> {
  initLocalStorage();
  const list: Category[] = isClient() ? getStored(KEY_CATEGORIES, memCategories) : memCategories;

  if (list.some((c) => c.slug === data.slug)) {
    return { success: false, error: `Slug kategori "${data.slug}" sudah digunakan.` };
  }

  const newCat: Category = {
    id: `cat-${Date.now()}`,
    name: data.name,
    slug: data.slug,
    description: data.description || "",
    image: data.image,
    count: 0,
    displayOrder: data.displayOrder || list.length + 1,
    isPublished: data.isPublished !== undefined ? data.isPublished : true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const updatedList = [...list, newCat];
  setStored(KEY_CATEGORIES, updatedList);
  memCategories = updatedList;

  broadcastStoreUpdate("CATEGORY_UPDATED", { category: newCat });

  return { success: true, category: newCat };
}

export async function updateCategory(
  id: string,
  data: Partial<Category>
): Promise<{ success: boolean; category?: Category; error?: string }> {
  initLocalStorage();
  const list: Category[] = isClient() ? getStored(KEY_CATEGORIES, memCategories) : memCategories;
  const index = list.findIndex((c) => c.id === id);

  if (index === -1) {
    return { success: false, error: "Kategori tidak ditemukan." };
  }

  const updatedCat: Category = {
    ...list[index],
    ...data,
    updatedAt: new Date().toISOString(),
  };

  list[index] = updatedCat;
  setStored(KEY_CATEGORIES, list);
  memCategories = list;

  broadcastStoreUpdate("CATEGORY_UPDATED", { category: updatedCat });

  return { success: true, category: updatedCat };
}

export async function deleteCategory(id: string): Promise<{ success: boolean; error?: string }> {
  initLocalStorage();
  const cats: Category[] = isClient() ? getStored(KEY_CATEGORIES, memCategories) : memCategories;
  const target = cats.find((c) => c.id === id);
  if (!target) return { success: false, error: "Kategori tidak ditemukan." };

  const products: Product[] = isClient() ? getStored(KEY_PRODUCTS, memProducts) : memProducts;
  const inUseCount = products.filter((p) => p.categorySlug === target.slug).length;

  if (inUseCount > 0) {
    return {
      success: false,
      error: `Kategori "${target.name}" tidak dapat dihapus karena masih digunakan oleh ${inUseCount} produk katalog. Ubah kategori produk terkait terlebih dahulu sebelum menghapus kategori ini.`,
    };
  }

  const updatedList = cats.filter((c) => c.id !== id);
  setStored(KEY_CATEGORIES, updatedList);
  memCategories = updatedList;

  broadcastStoreUpdate("CATEGORY_UPDATED", { id, action: "delete" });

  return { success: true };
}

// ==============================================================================
// 3. INVENTORY MANAGEMENT
// ==============================================================================

export async function getInventoryUnits(options?: {
  search?: string;
  status?: string;
  productId?: string;
}): Promise<InventoryUnit[]> {
  initLocalStorage();
  let list: InventoryUnit[] = isClient() ? getStored(KEY_INVENTORY, memInventory) : memInventory;

  if (options?.search) {
    const q = options.search.toLowerCase();
    list = list.filter(
      (u) =>
        u.inventoryCode.toLowerCase().includes(q) ||
        (u.productName && u.productName.toLowerCase().includes(q)) ||
        (u.notes && u.notes.toLowerCase().includes(q))
    );
  }

  if (options?.status && options.status !== "all") {
    list = list.filter((u) => u.currentStatus === options.status);
  }

  if (options?.productId && options.productId !== "all") {
    list = list.filter((u) => u.productId === options.productId);
  }

  return list;
}

export async function updateInventoryUnit(
  id: string,
  data: Partial<InventoryUnit>
): Promise<{ success: boolean; error?: string }> {
  initLocalStorage();
  const list: InventoryUnit[] = isClient() ? getStored(KEY_INVENTORY, memInventory) : memInventory;
  const index = list.findIndex((u) => u.id === id);

  if (index === -1) {
    return { success: false, error: "Unit inventaris tidak ditemukan." };
  }

  list[index] = {
    ...list[index],
    ...data,
    updatedAt: new Date().toISOString(),
  };

  setStored(KEY_INVENTORY, list);
  memInventory = list;

  broadcastStoreUpdate("INVENTORY_UPDATED", { id, action: "update" });

  return { success: true };
}

export async function createInventoryUnit(data: {
  productId: string;
  size: string;
  condition?: InventoryUnit["condition"];
  inventoryCode?: string;
  notes?: string;
  accessoriesComplete?: boolean;
}): Promise<{ success: boolean; unit?: InventoryUnit; error?: string }> {
  initLocalStorage();
  const invList: InventoryUnit[] = isClient() ? getStored(KEY_INVENTORY, memInventory) : memInventory;
  const prodList: Product[] = isClient() ? getStored(KEY_PRODUCTS, memProducts) : memProducts;

  const product = prodList.find((p) => p.id === data.productId);
  if (!product) {
    return { success: false, error: "Model busana yang dipilih tidak ditemukan." };
  }

  // Generate code if not supplied
  const baseSku = product.sku || "BUSANA";
  const sizeUpper = data.size.toUpperCase().replace(/\s+/g, "");
  let code = data.inventoryCode?.trim().toUpperCase();

  if (!code) {
    const existingCount = invList.filter((u) => u.productId === product.id).length;
    code = `${baseSku}-${sizeUpper}-${(existingCount + 1).toString().padStart(2, "0")}`;
  }

  // Check unique code
  if (invList.some((u) => u.inventoryCode.toUpperCase() === code)) {
    return { success: false, error: `Kode unit fisik "${code}" sudah terdaftar dalam sistem.` };
  }

  const now = new Date().toISOString();
  const newUnit: InventoryUnit = {
    id: `inv-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    productId: product.id,
    productName: product.name,
    inventoryCode: code,
    size: data.size,
    condition: data.condition || "Sangat Baik",
    currentStatus: "Available",
    accessoriesComplete: data.accessoriesComplete !== undefined ? data.accessoriesComplete : true,
    notes: data.notes || "Ditambahkan manual via CMS",
    createdAt: now,
    updatedAt: now,
  };

  const updatedInv = [newUnit, ...invList];
  setStored(KEY_INVENTORY, updatedInv);
  memInventory = updatedInv;

  // Increment product inventory quantity
  const prodIndex = prodList.findIndex((p) => p.id === product.id);
  if (prodIndex !== -1) {
    prodList[prodIndex] = {
      ...prodList[prodIndex],
      inventoryQuantity: (prodList[prodIndex].inventoryQuantity || 0) + 1,
      updatedAt: now,
    };
    setStored(KEY_PRODUCTS, prodList);
    memProducts = prodList;
  }

  broadcastStoreUpdate("INVENTORY_UPDATED", { unit: newUnit, action: "create" });

  return { success: true, unit: newUnit };
}

export async function deleteInventoryUnit(id: string): Promise<{ success: boolean; error?: string }> {
  initLocalStorage();
  const invList: InventoryUnit[] = isClient() ? getStored(KEY_INVENTORY, memInventory) : memInventory;
  const target = invList.find((u) => u.id === id);

  if (!target) {
    return { success: false, error: "Unit inventaris tidak ditemukan." };
  }

  if (target.currentStatus === "Rented" || target.currentStatus === "Reserved") {
    return {
      success: false,
      error: `Unit ${target.inventoryCode} tidak dapat dihapus karena sedang berstatus ${target.currentStatus}. Ubah status atau selesaikan pengembalian terlebih dahulu.`,
    };
  }

  const updatedInv = invList.filter((u) => u.id !== id);
  setStored(KEY_INVENTORY, updatedInv);
  memInventory = updatedInv;

  // Decrement product inventory quantity if product exists
  const prodList: Product[] = isClient() ? getStored(KEY_PRODUCTS, memProducts) : memProducts;
  const prodIndex = prodList.findIndex((p) => p.id === target.productId);
  if (prodIndex !== -1) {
    prodList[prodIndex] = {
      ...prodList[prodIndex],
      inventoryQuantity: Math.max(0, (prodList[prodIndex].inventoryQuantity || 1) - 1),
      updatedAt: new Date().toISOString(),
    };
    setStored(KEY_PRODUCTS, prodList);
    memProducts = prodList;
  }

  broadcastStoreUpdate("INVENTORY_UPDATED", { id, action: "delete" });

  return { success: true };
}

// ==============================================================================
// 4. BOOKINGS
// ==============================================================================

export async function getBookings(options?: {
  search?: string;
  bookingStatus?: string;
  paymentStatus?: string;
}): Promise<Booking[]> {
  initLocalStorage();

  // Real-time synchronization: sync with /api/bookings if on client
  if (isClient()) {
    try {
      const res = await fetch(`/api/bookings?_t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.bookings) && data.bookings.length > 0) {
          const localList: Booking[] = getStored(KEY_BOOKINGS, memBookings);
          const map = new Map<string, Booking>();
          localList.forEach((b) => map.set(b.id, b));
          data.bookings.forEach((b: Booking) => map.set(b.id, b));
          const merged = Array.from(map.values());
          setStored(KEY_BOOKINGS, merged);
          memBookings = merged;
        }
      }
    } catch {}
  }

  let list: Booking[] = isClient() ? getStored(KEY_BOOKINGS, memBookings) : memBookings;

  if (options?.search) {
    const q = options.search.toLowerCase();
    list = list.filter(
      (b) =>
        b.bookingNumber.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.customerPhone.includes(q) ||
        (b.customerEmail && b.customerEmail.toLowerCase().includes(q))
    );
  }

  if (options?.bookingStatus && options.bookingStatus !== "all") {
    list = list.filter((b) => b.bookingStatus === options.bookingStatus);
  }

  if (options?.paymentStatus && options.paymentStatus !== "all") {
    list = list.filter((b) => b.paymentStatus === options.paymentStatus);
  }

  return [...list].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getBookingById(idOrNumber: string): Promise<Booking | null> {
  initLocalStorage();
  const list: Booking[] = isClient() ? getStored(KEY_BOOKINGS, memBookings) : memBookings;
  return list.find((b) => b.id === idOrNumber || b.bookingNumber === idOrNumber) || null;
}

/**
 * Check if a physical inventory unit has a booking collision over [startDate, endDate].
 * Timezone: Asia/Makassar (WITA / UTC+8).
 * Collision rule: b.startDate <= endDate AND b.bufferedEnd >= startDate.
 * Includes a 1-day laundry/dry cleaning buffer after return date so units are clean & ready.
 */
export function isUnitColliding(
  unitId: string,
  startDate: string,
  endDate: string,
  excludeBookingId?: string,
  bufferDays: number = 1
): boolean {
  initLocalStorage();
  const inventory: InventoryUnit[] = isClient() ? getStored(KEY_INVENTORY, memInventory) : memInventory;
  const unit = inventory.find((u) => u.id === unitId);
  if (!unit) return true;

  if (unit.currentStatus === "Maintenance" || unit.currentStatus === "Inactive") {
    return true;
  }

  const bookings: Booking[] = isClient() ? getStored(KEY_BOOKINGS, memBookings) : memBookings;
  const now = new Date();

  for (const b of bookings) {
    if (excludeBookingId && b.id === excludeBookingId) continue;
    if (b.bookingStatus === "cancelled") continue;

    // If booking is pending, ignore if reservation hold has expired (15 mins)
    if (b.paymentStatus === "pending" && b.reservationExpiresAt) {
      const expDate = new Date(b.reservationExpiresAt);
      if (now > expDate) {
        continue;
      }
    }

    const hasUnit = b.items?.some((item) => item.inventoryUnitId === unitId);
    if (!hasUnit) continue;

    const bStart = b.startDate;
    // Calculate buffered return date (adds laundry/steaming turnaround time)
    let bEndBuffered = b.endDate;
    if (bufferDays > 0) {
      try {
        const d = new Date(b.endDate);
        d.setDate(d.getDate() + bufferDays);
        bEndBuffered = d.toISOString().slice(0, 10);
      } catch {}
    }

    if (bStart <= endDate && bEndBuffered >= startDate) {
      return true; // Overlap collision!
    }
  }

  return false;
}

/**
 * Check availability of a product for a specific size and date range
 */
export function checkProductAvailability(
  productId: string,
  size: string,
  startDate: string,
  endDate: string,
  excludeBookingId?: string,
  fallbackProduct?: Product
): {
  available: boolean;
  availableUnits: InventoryUnit[];
  totalUnitsForSize: number;
} {
  initLocalStorage();
  const inventory: InventoryUnit[] = isClient() ? getStored(KEY_INVENTORY, memInventory) : memInventory;

  let matchingUnits = inventory.filter(
    (u) => u.productId === productId && u.size.toLowerCase() === size.toLowerCase()
  );

  // Auto-provision physical unit if catalog product exists with this size but no unit pre-seeded
  if (matchingUnits.length === 0) {
    const products: Product[] = isClient() ? getStored(KEY_PRODUCTS, memProducts) : memProducts;
    const prod = products.find((p) => p.id === productId) || fallbackProduct;
    if (prod) {
      const code = `${prod.sku || "BUSANA"}-${size.toUpperCase().replace(/\s+/g, "")}-01`;
      const autoUnit: InventoryUnit = {
        id: `inv-${prod.id}-${size.toLowerCase()}-01`,
        productId: prod.id,
        productName: prod.name,
        inventoryCode: code,
        size,
        condition: "Sangat Baik",
        currentStatus: "Available",
        accessoriesComplete: true,
        notes: "Unit fisik resmi butik Araya Official",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      inventory.push(autoUnit);
      setStored(KEY_INVENTORY, inventory);
      memInventory = inventory;
      matchingUnits = [autoUnit];
    }
  }

  const availableUnits = matchingUnits.filter(
    (u) => !isUnitColliding(u.id, startDate, endDate, excludeBookingId)
  );

  return {
    available: availableUnits.length > 0,
    availableUnits,
    totalUnitsForSize: matchingUnits.length,
  };
}

export async function createBooking(data: {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  idCardNumber?: string;
  deliveryMethod?: string;
  address?: string;
  paymentMethod?: string;
  initialPaymentStatus?: "paid" | "pending";
  notes?: string;
  startDate?: string;
  endDate?: string;
  durationDays?: number;
  paymentType?: "full" | "dp";
  items: Array<{
    productId: string;
    productName: string;
    size: string;
    quantity?: number;
    rentalPrice?: number;
    deposit?: number;
    startDate?: string;
    endDate?: string;
  }>;
  catalogOverride?: Product[];
}): Promise<{ success: boolean; booking?: Booking; payment?: Payment; error?: string }> {
  initLocalStorage();

  if (!data.customerName?.trim() || !data.customerPhone?.trim()) {
    return { success: false, error: "Nama dan nomor WhatsApp penyewa wajib diisi." };
  }

  if (!data.items || data.items.length === 0) {
    return { success: false, error: "Tas sewa kosong. Pilih minimal satu busana." };
  }

  const isDelivery = data.deliveryMethod === "delivery";
  if (isDelivery && !data.address?.trim()) {
    return { success: false, error: "Alamat pengiriman wajib diisi jika memilih layanan Kirim Kurir." };
  }

  const now = new Date();
  const nowIso = now.toISOString();

  // Reservation hold: 15 minutes to complete payment
  const reservationExpiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

  // Generate Booking Number: AR-YYYYMMDD-XXXX
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, "");
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const bookingNumber = `AR-${dateStr}-${randomSuffix}`;
  const bookingId = `b-${Date.now()}`;

  const startDay = data.startDate || data.items[0]?.startDate || now.toISOString().slice(0, 10);
  const endDay = data.endDate || data.items[0]?.endDate || addDaysToDate(startDay, data.durationDays || 3);
  const duration = data.durationDays || calculateDaysBetween(startDay, endDay) || 3;

  // Load official catalog products to enforce server-side price integrity
  const baseCatalogList: Product[] = isClient() ? getStored(KEY_PRODUCTS, memProducts) : memProducts;
  const catalogList: Product[] =
    data.catalogOverride && data.catalogOverride.length > 0
      ? [...data.catalogOverride, ...baseCatalogList]
      : baseCatalogList;
  const invList: InventoryUnit[] = isClient() ? getStored(KEY_INVENTORY, memInventory) : memInventory;

  const bookingItems: BookingItem[] = [];
  let totalRentAmount = 0;
  let totalDepositAmount = 0;

  // Expand quantities cleanly so each unit/item is tracked
  const expandedItems: Array<{
    productId: string;
    productName: string;
    size: string;
    rentalPrice?: number;
    deposit?: number;
    startDate?: string;
    endDate?: string;
  }> = [];
  for (const item of data.items) {
    const qty = Math.max(1, Number(item.quantity) || 1);
    for (let q = 0; q < qty; q++) {
      expandedItems.push(item);
    }
  }

  // Collision prevention & unit allocation per item
  for (let idx = 0; idx < expandedItems.length; idx++) {
    const requested = expandedItems[idx];
    const officialProduct = catalogList.find(
      (p) => p.id === requested.productId || p.slug === requested.productId
    );

    if (!officialProduct) {
      return { success: false, error: `Busana dengan ID "${requested.productId}" tidak ditemukan di katalog.` };
    }

    // Check availability against physical units
    const availCheck = checkProductAvailability(
      officialProduct.id,
      requested.size,
      startDay,
      endDay,
      undefined,
      officialProduct
    );

    if (!availCheck.available || availCheck.availableUnits.length === 0) {
      return {
        success: false,
        error: `Unit busana "${officialProduct.name}" ukuran ${requested.size} sudah terpesan pada tanggal ${startDay} s/d ${endDay}. Silakan pilih ukuran atau tanggal lain.`,
      };
    }

    // Assign first available physical unit
    const chosenUnit = availCheck.availableUnits[0];

    // Mark unit in store
    const unitIndex = invList.findIndex((u) => u.id === chosenUnit.id);
    if (unitIndex !== -1) {
      invList[unitIndex] = {
        ...invList[unitIndex],
        currentStatus: "Reserved",
        notes: `Direservasi untuk booking #${bookingNumber} (${data.customerName})`,
        updatedAt: nowIso,
      };
    }

    // Official prices
    const itemRentPrice = officialProduct.price;
    const itemDeposit = officialProduct.deposit || 0;

    totalRentAmount += itemRentPrice;
    totalDepositAmount += itemDeposit;

    bookingItems.push({
      id: `bi-${Date.now()}-${idx + 1}`,
      bookingId,
      productId: officialProduct.id,
      productName: officialProduct.name,
      inventoryUnitId: chosenUnit.id,
      inventoryCode: chosenUnit.inventoryCode,
      size: requested.size,
      rentalPrice: itemRentPrice,
      deposit: itemDeposit,
      startDate: startDay,
      endDate: endDay,
    });
  }

  // Delivery fee: Rp25.000 for Makassar courier, 0 for boutique pickup
  const deliveryFee = isDelivery ? 25000 : 0;
  const grandTotal = totalRentAmount + totalDepositAmount + deliveryFee;

  // Down Payment (DP) vs Full Payment
  const isDownPayment = data.paymentType === "dp";
  const downPaymentAmount = isDownPayment
    ? Math.round(totalRentAmount * 0.5) + totalDepositAmount + deliveryFee
    : grandTotal;
  const remainingBalance = grandTotal - downPaymentAmount;

  // Save updated inventory with assigned units
  setStored(KEY_INVENTORY, invList);
  memInventory = invList;

  const isPaidSimulated = data.initialPaymentStatus === "paid";
  const paymentStatus: Booking["paymentStatus"] = isPaidSimulated ? "paid" : "pending";
  const bookingStatus: Booking["bookingStatus"] = isPaidSimulated ? "confirmed" : "pending";

  const newBooking: Booking = {
    id: bookingId,
    bookingNumber,
    customerName: data.customerName,
    customerPhone: data.customerPhone,
    customerEmail: data.customerEmail,
    idCardNumber: data.idCardNumber,
    startDate: startDay,
    endDate: endDay,
    durationDays: duration,
    totalAmount: grandTotal,
    depositAmount: totalDepositAmount,
    downPaymentAmount,
    remainingBalance,
    deliveryMethod: isDelivery ? "Pengiriman Kurir Makassar" : "Pickup di Galeri (Makassar)",
    deliveryAddress: isDelivery ? data.address : undefined,
    deliveryFee,
    fittingNotes: data.notes,
    reservationExpiresAt,
    depositRefundStatus: "held",
    depositRefundAmount: 0,
    paymentStatus,
    bookingStatus,
    items: bookingItems,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const bookingList: Booking[] = isClient() ? getStored(KEY_BOOKINGS, memBookings) : memBookings;
  const updatedBookings = [newBooking, ...bookingList];
  setStored(KEY_BOOKINGS, updatedBookings);
  memBookings = updatedBookings;

  // Create corresponding Payment transaction
  const paymentProvider =
    data.paymentMethod === "midtrans"
      ? "Midtrans Snap Gateway"
      : data.paymentMethod === "qris"
      ? "QRIS Instant (Makassar)"
      : data.paymentMethod === "cash"
      ? "Kasir Galeri Butik Araya (Tunai/EDC)"
      : "Virtual Account Bank";

  const newPayment: Payment = {
    id: `pay-${Date.now()}`,
    bookingId,
    bookingNumber,
    customerName: data.customerName,
    amount: downPaymentAmount,
    provider: paymentProvider,
    paymentMethod: data.paymentMethod || "Transfer",
    transactionId: `TX-${Date.now()}-${randomSuffix}`,
    paymentStatus,
    paidAt: isPaidSimulated ? nowIso : undefined,
    createdAt: nowIso,
  };

  const paymentList: Payment[] = isClient() ? getStored(KEY_PAYMENTS, memPayments) : memPayments;
  const updatedPayments = [newPayment, ...paymentList];
  setStored(KEY_PAYMENTS, updatedPayments);
  memPayments = updatedPayments;

  broadcastStoreUpdate("BOOKING_UPDATED", {
    bookingId: newBooking.id,
    bookingNumber: newBooking.bookingNumber,
    customerName: newBooking.customerName,
  });

  return {
    success: true,
    booking: newBooking,
    payment: newPayment,
  };
}

/**
 * Reschedule booking dates with atomic collision detection
 */
export async function rescheduleBookingAtomic(
  bookingId: string,
  newStartDate: string,
  newEndDate: string,
  staffName: string
): Promise<{ success: boolean; booking?: Booking; error?: string }> {
  initLocalStorage();
  const bookings: Booking[] = isClient() ? getStored(KEY_BOOKINGS, memBookings) : memBookings;
  const bIdx = bookings.findIndex((b) => b.id === bookingId);
  if (bIdx === -1) {
    return { success: false, error: "Booking tidak ditemukan." };
  }

  const existing = bookings[bIdx];
  if (existing.bookingStatus === "completed" || existing.bookingStatus === "cancelled") {
    return { success: false, error: `Booking dengan status "${existing.bookingStatus}" tidak dapat dijadwalkan ulang.` };
  }

  // Validate collisions for all items
  for (const item of existing.items) {
    if (item.inventoryUnitId) {
      const colliding = isUnitColliding(item.inventoryUnitId, newStartDate, newEndDate, bookingId);
      if (colliding) {
        return {
          success: false,
          error: `Unit ${item.inventoryCode} (${item.productName}) sudah terbooking pada rentang tanggal baru ${newStartDate} s/d ${newEndDate}.`,
        };
      }
    }
  }

  const nowIso = new Date().toISOString();
  const updatedItems = existing.items.map((it) => ({
    ...it,
    startDate: newStartDate,
    endDate: newEndDate,
  }));

  const startD = new Date(newStartDate);
  const endD = new Date(newEndDate);
  const durationDays = Math.max(1, Math.round((endD.getTime() - startD.getTime()) / (1000 * 60 * 60 * 24)));

  const updatedBooking: Booking = {
    ...existing,
    startDate: newStartDate,
    endDate: newEndDate,
    durationDays,
    items: updatedItems,
    adminNotes: `${existing.adminNotes ? existing.adminNotes + "\n" : ""}Jadwal sewa diubah ke ${newStartDate} s/d ${newEndDate} oleh petugas: ${staffName} (${nowIso}).`,
    updatedAt: nowIso,
  };

  bookings[bIdx] = updatedBooking;
  setStored(KEY_BOOKINGS, bookings);
  memBookings = bookings;

  broadcastStoreUpdate("BOOKING_UPDATED", { bookingId: updatedBooking.id, action: "reschedule" });

  return { success: true, booking: updatedBooking };
}

/**
 * Cancel booking and release physical inventory units
 */
export async function cancelBookingAtomic(
  bookingId: string,
  reason: string,
  staffName: string = "Admin"
): Promise<{ success: boolean; booking?: Booking; error?: string }> {
  initLocalStorage();
  const bookings: Booking[] = isClient() ? getStored(KEY_BOOKINGS, memBookings) : memBookings;
  const inventory: InventoryUnit[] = isClient() ? getStored(KEY_INVENTORY, memInventory) : memInventory;

  const bIdx = bookings.findIndex((b) => b.id === bookingId);
  if (bIdx === -1) {
    return { success: false, error: "Booking tidak ditemukan." };
  }

  const existing = bookings[bIdx];
  const nowIso = new Date().toISOString();

  // Release inventory units
  if (existing.items) {
    existing.items.forEach((item) => {
      if (item.inventoryUnitId) {
        const uIdx = inventory.findIndex((u) => u.id === item.inventoryUnitId);
        if (uIdx !== -1) {
          inventory[uIdx] = {
            ...inventory[uIdx],
            currentStatus: "Available",
            notes: `Reservasi dibatalkan dari booking #${existing.bookingNumber}. Alasan: ${reason}`,
            updatedAt: nowIso,
          };
        }
      }
    });
    setStored(KEY_INVENTORY, inventory);
    memInventory = inventory;
  }

  const updatedBooking: Booking = {
    ...existing,
    bookingStatus: "cancelled",
    paymentStatus: existing.paymentStatus === "paid" ? "refunded" : "failed",
    cancellationReason: reason,
    adminNotes: `${existing.adminNotes ? existing.adminNotes + "\n" : ""}Dibatalkan oleh: ${staffName}. Alasan: ${reason} (${nowIso}).`,
    updatedAt: nowIso,
  };

  bookings[bIdx] = updatedBooking;
  setStored(KEY_BOOKINGS, bookings);
  memBookings = bookings;

  broadcastStoreUpdate("BOOKING_UPDATED", { bookingId: updatedBooking.id, action: "cancel" });
  broadcastStoreUpdate("INVENTORY_UPDATED", { action: "release_units" });

  return { success: true, booking: updatedBooking };
}

/**
 * Verify manual transfer proof and confirm booking
 */
export async function verifyPaymentProof(
  bookingIdOrNumber: string,
  staffName: string,
  notes?: string
): Promise<{ success: boolean; booking?: Booking; payment?: Payment; error?: string }> {
  initLocalStorage();
  const bookings: Booking[] = isClient() ? getStored(KEY_BOOKINGS, memBookings) : memBookings;
  const payments: Payment[] = isClient() ? getStored(KEY_PAYMENTS, memPayments) : memPayments;

  const bIdx = bookings.findIndex((b) => b.id === bookingIdOrNumber || b.bookingNumber === bookingIdOrNumber);
  if (bIdx === -1) {
    return { success: false, error: "Booking tidak ditemukan." };
  }

  const nowIso = new Date().toISOString();
  const existing = bookings[bIdx];

  const updatedBooking: Booking = {
    ...existing,
    paymentStatus: "paid",
    bookingStatus: "confirmed",
    paymentVerifiedBy: staffName,
    paymentVerifiedAt: nowIso,
    remainingBalance: 0,
    adminNotes: `${existing.adminNotes ? existing.adminNotes + "\n" : ""}Bukti pembayaran diverifikasi oleh petugas: ${staffName} pada ${new Date().toLocaleString("id-ID")}.${notes ? ` Catatan: ${notes}` : ""}`,
    updatedAt: nowIso,
  };

  bookings[bIdx] = updatedBooking;
  setStored(KEY_BOOKINGS, bookings);
  memBookings = bookings;

  // Update payment record
  const pIdx = payments.findIndex((p) => p.bookingId === existing.id || p.bookingNumber === existing.bookingNumber);
  let updatedPayment: Payment;
  if (pIdx !== -1) {
    updatedPayment = {
      ...payments[pIdx],
      paymentStatus: "paid",
      paidAt: nowIso,
      provider: "Transfer Manual Terverifikasi",
    };
    payments[pIdx] = updatedPayment;
  } else {
    updatedPayment = {
      id: `pay-${Date.now()}`,
      bookingId: existing.id,
      bookingNumber: existing.bookingNumber,
      customerName: existing.customerName,
      amount: existing.totalAmount,
      provider: "Transfer Manual Terverifikasi",
      paymentMethod: "bank_transfer",
      paymentStatus: "paid",
      paidAt: nowIso,
      createdAt: nowIso,
    };
    payments.unshift(updatedPayment);
  }

  setStored(KEY_PAYMENTS, payments);
  memPayments = payments;

  broadcastStoreUpdate("BOOKING_UPDATED", { bookingId: updatedBooking.id, action: "verify_payment" });
  broadcastStoreUpdate("PAYMENT_UPDATED", { paymentId: updatedPayment.id, action: "verify" });

  return { success: true, booking: updatedBooking, payment: updatedPayment };
}

/**
 * Update Booking status and fields
 */
export async function updateBookingStatus(
  bookingId: string,
  updates: Partial<Booking>
): Promise<{ success: boolean; booking?: Booking; error?: string }> {
  initLocalStorage();
  const bookings: Booking[] = isClient() ? getStored(KEY_BOOKINGS, memBookings) : memBookings;
  const bIdx = bookings.findIndex((b) => b.id === bookingId || b.bookingNumber === bookingId);
  if (bIdx === -1) {
    return { success: false, error: "Booking tidak ditemukan." };
  }
  const updatedBooking: Booking = {
    ...bookings[bIdx],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  bookings[bIdx] = updatedBooking;
  setStored(KEY_BOOKINGS, bookings);
  memBookings = bookings;

  // Auto-sync payment records if payment status changed to paid
  if (updates.paymentStatus === "paid") {
    const payments: Payment[] = isClient() ? getStored(KEY_PAYMENTS, memPayments) : memPayments;
    const pIdx = payments.findIndex((p) => p.bookingId === updatedBooking.id || p.bookingNumber === updatedBooking.bookingNumber);
    if (pIdx !== -1) {
      payments[pIdx] = {
        ...payments[pIdx],
        paymentStatus: "paid",
        paidAt: new Date().toISOString(),
      };
      setStored(KEY_PAYMENTS, payments);
      memPayments = payments;
      broadcastStoreUpdate("PAYMENT_UPDATED", { paymentId: payments[pIdx].id, bookingId: updatedBooking.id });
    }
  }

  // Cross-sync to server endpoint if running on client browser
  if (isClient()) {
    try {
      fetch("/api/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId: updatedBooking.id, updates }),
      }).catch(() => {});
    } catch {}
  }

  broadcastStoreUpdate("BOOKING_UPDATED", {
    bookingId: updatedBooking.id,
    bookingNumber: updatedBooking.bookingNumber,
    action: "status_update",
    updates,
  });
  broadcastStoreUpdate("INVENTORY_UPDATED", { action: "booking_status_change" });

  return { success: true, booking: updatedBooking };
}

/**
 * Confirm booking payment (Midtrans callback or staff cash confirmation)
 */
export async function confirmBookingPayment(
  bookingId: string,
  details?: { paymentMethod?: string; provider?: string; transactionId?: string } | number
): Promise<{ success: boolean; booking?: Booking; payment?: Payment; error?: string }> {
  const provider = typeof details === "object" && details?.provider ? details.provider : "Sistem / Kasir Butik";
  return verifyPaymentProof(bookingId, provider);
}

// ==============================================================================
// 5. PAYMENTS
// ==============================================================================

export async function getPayments(): Promise<Payment[]> {
  initLocalStorage();
  const list: Payment[] = isClient() ? getStored(KEY_PAYMENTS, memPayments) : memPayments;
  return [...list].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

// ==============================================================================
// 6. RETURNS
// ==============================================================================

export async function getReturns(): Promise<ReturnRecord[]> {
  initLocalStorage();
  const list: ReturnRecord[] = isClient() ? getStored(KEY_RETURNS, memReturns) : memReturns;
  return [...list].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function submitReturnInspection(data: {
  bookingId: string;
  bookingNumber: string;
  customerName: string;
  productName: string;
  inventoryCode: string;
  actualReturnDate: string;
  conditionAfter: string;
  missingAccessories: string[];
  damageNotes?: string;
  lateDays: number;
  lateFeeAssessed: number;
  inspectionResult: ReturnRecord["inspectionResult"];
  adminNotes?: string;
  statusAfter: "Available" | "Maintenance" | "Inactive";
}): Promise<{ success: boolean; error?: string }> {
  initLocalStorage();
  const returnsList: ReturnRecord[] = isClient() ? getStored(KEY_RETURNS, memReturns) : memReturns;
  const bookings: Booking[] = isClient() ? getStored(KEY_BOOKINGS, memBookings) : memBookings;

  const targetBooking = bookings.find((b) => b.id === data.bookingId || b.bookingNumber === data.bookingNumber);
  const depositHeld = targetBooking?.depositAmount || 0;
  
  // Calculate deposit refund resolution
  const damageFee =
    data.inspectionResult === "Kerusakan Ringan" ? 50000 :
    data.inspectionResult === "Kerusakan Berat" ? 150000 : 0;
  const totalDeductions = (data.lateFeeAssessed || 0) + damageFee;
  const refundAmount = Math.max(0, depositHeld - totalDeductions);
  const refundStatus: "refunded_full" | "deducted" | "forfeited" =
    totalDeductions === 0 ? "refunded_full" :
    refundAmount === 0 ? "forfeited" : "deducted";

  const newReturn: ReturnRecord = {
    id: `ret-${Date.now()}`,
    bookingId: data.bookingId,
    bookingNumber: data.bookingNumber,
    customerName: data.customerName,
    productName: data.productName,
    inventoryCode: data.inventoryCode,
    expectedReturnDate: targetBooking?.endDate || new Date().toISOString(),
    actualReturnDate: data.actualReturnDate,
    conditionAfter: data.conditionAfter,
    missingAccessories: data.missingAccessories,
    damageNotes: data.damageNotes,
    lateDays: data.lateDays,
    lateFeeAssessed: data.lateFeeAssessed,
    inspectionResult: data.inspectionResult,
    adminNotes: data.adminNotes,
    createdAt: new Date().toISOString(),
  };

  const updatedReturns = [newReturn, ...returnsList];
  setStored(KEY_RETURNS, updatedReturns);
  memReturns = updatedReturns;

  // Update Inventory Unit status
  const invList: InventoryUnit[] = isClient() ? getStored(KEY_INVENTORY, memInventory) : memInventory;
  const invIndex = invList.findIndex((u) => u.inventoryCode === data.inventoryCode);
  if (invIndex !== -1) {
    invList[invIndex] = {
      ...invList[invIndex],
      currentStatus: data.statusAfter,
      condition: data.conditionAfter === "Sempurna" ? "Sangat Baik" : "Baik",
      notes: `Inspeksi pengembalian booking #${data.bookingNumber}: ${data.inspectionResult}. ${data.damageNotes || ""}`,
      updatedAt: new Date().toISOString(),
    };
    setStored(KEY_INVENTORY, invList);
    memInventory = invList;
  }

  // Update Booking status to completed and record deposit refund resolution
  await updateBookingStatus(data.bookingId, {
    bookingStatus: "completed",
    depositRefundStatus: refundStatus,
    depositRefundAmount: refundAmount,
    adminNotes: `${targetBooking?.adminNotes ? targetBooking.adminNotes + "\n" : ""}Pengembalian diinspeksi (${new Date().toLocaleDateString("id-ID")}): ${data.inspectionResult}. Denda: Rp${(data.lateFeeAssessed || 0).toLocaleString("id-ID")}, Sisa refund deposit: Rp${refundAmount.toLocaleString("id-ID")} (${refundStatus}).`,
  });

  broadcastStoreUpdate("RETURN_UPDATED", { bookingId: data.bookingId });
  broadcastStoreUpdate("INVENTORY_UPDATED", { action: "return_inspection" });

  return { success: true };
}

// ==============================================================================
// 7. DASHBOARD STATS & REPORTS
// ==============================================================================

export async function getDashboardStats() {
  initLocalStorage();
  const prodData = await getProducts({ publicationStatus: "all", pageSize: 2000 });
  const products: Product[] = prodData.products;
  const inventory: InventoryUnit[] = isClient() ? getStored(KEY_INVENTORY, memInventory) : memInventory;
  const bookings: Booking[] = isClient() ? getStored(KEY_BOOKINGS, memBookings) : memBookings;
  const payments: Payment[] = isClient() ? getStored(KEY_PAYMENTS, memPayments) : memPayments;

  const totalProducts = products.length;
  const publishedProducts = products.filter((p) => p.publicationStatus === "published").length;
  const draftProducts = products.filter((p) => p.publicationStatus === "draft").length;

  const totalUnits = inventory.length;
  const availableUnits = inventory.filter((u) => u.currentStatus === "Available").length;
  const reservedUnits = inventory.filter((u) => u.currentStatus === "Reserved").length;
  const rentedUnits = inventory.filter((u) => u.currentStatus === "Rented").length;
  const maintenanceUnits = inventory.filter((u) => u.currentStatus === "Maintenance").length;

  const activeBookings = bookings.filter((b) => b.bookingStatus === "confirmed" || b.bookingStatus === "ongoing").length;
  const pendingPayments = bookings.filter((b) => b.paymentStatus === "pending").length;
  const completedRentals = bookings.filter((b) => b.bookingStatus === "completed").length;

  // Pure rental revenue (Hanya biaya sewa murni dari transaksi valid, deposit jaminan dipisahkan)
  let pureRentalRevenue = 0;
  let securityDepositHeld = 0;

  bookings.forEach((b) => {
    if (b.paymentStatus === "paid" && b.bookingStatus !== "cancelled") {
      const rentSum = b.items?.reduce((s, it) => s + (it.rentalPrice || 0), 0) || (b.totalAmount - b.depositAmount);
      pureRentalRevenue += rentSum;
      if (!b.depositRefundStatus || b.depositRefundStatus === "held") {
        securityDepositHeld += (b.depositAmount || 0);
      }
    }
  });

  const verifiedRevenue = pureRentalRevenue;

  // Top rented products count
  const productRentCount: Record<string, { count: number; name: string; category: string; revenue: number }> = {};
  bookings.forEach((b) => {
    b.items.forEach((item) => {
      if (!productRentCount[item.productId]) {
        productRentCount[item.productId] = {
          count: 0,
          name: item.productName,
          category: "",
          revenue: 0,
        };
      }
      productRentCount[item.productId].count += 1;
      if (b.paymentStatus === "paid") {
        productRentCount[item.productId].revenue += item.rentalPrice;
      }
    });
  });

  const topProducts = Object.entries(productRentCount)
    .map(([id, stats]) => ({
      id,
      name: stats.name,
      count: stats.count,
      revenue: stats.revenue,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const recentBookings = [...bookings]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 8);

  // Operational Agenda for Makassar Boutique (Pickups, Returns, and Overdues Today in WITA / Asia/Makassar)
  const todayStr = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Makassar",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const pickupsToday = bookings.filter(
    (b) => b.startDate === todayStr && b.bookingStatus !== "cancelled" && b.bookingStatus !== "completed"
  );
  const returnsToday = bookings.filter(
    (b) => b.endDate === todayStr && b.bookingStatus !== "cancelled" && b.bookingStatus !== "completed"
  );
  const returnsOverdue = bookings.filter(
    (b) => b.endDate < todayStr && (b.bookingStatus === "ongoing" || b.bookingStatus === "confirmed")
  );
  const pendingVerifications = bookings.filter(
    (b) => b.paymentStatus === "pending" && b.bookingStatus !== "cancelled"
  );

  // Unpaid balance summary
  const unpaidBalanceTotal = bookings
    .filter((b) => b.bookingStatus !== "cancelled" && b.bookingStatus !== "completed")
    .reduce((sum, b) => sum + (b.remainingBalance || 0), 0);

  // Last 6 months trend calculation
  const monthsNames = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const now = new Date();
  const monthlyTrend = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const mIdx = d.getMonth();
    const y = d.getFullYear();
    const label = `${monthsNames[mIdx]} ${y !== now.getFullYear() ? y : ""}`.trim();

    // Match bookings in this month
    const monthBookings = bookings.filter((b) => {
      const bDate = new Date(b.createdAt);
      return bDate.getMonth() === mIdx && bDate.getFullYear() === y && b.bookingStatus !== "cancelled";
    });

    const txCount = monthBookings.length;
    const rev = monthBookings
      .filter((b) => b.paymentStatus === "paid")
      .reduce((sum, b) => {
        const rentSum = b.items?.reduce((s, it) => s + (it.rentalPrice || 0), 0) || (b.totalAmount - b.depositAmount);
        return sum + rentSum;
      }, 0);

    monthlyTrend.push({
      month: label,
      tx: txCount,
      rev: rev,
    });
  }

  // Ensure current month reflects exact live verified revenue
  if (monthlyTrend.length > 0) {
    monthlyTrend[monthlyTrend.length - 1].rev = verifiedRevenue;
    monthlyTrend[monthlyTrend.length - 1].tx = bookings.filter((b) => b.bookingStatus !== "cancelled").length;
  }

  return {
    totalProducts,
    publishedProducts,
    draftProducts,
    totalUnits,
    availableUnits,
    reservedUnits,
    rentedUnits,
    maintenanceUnits,
    activeBookings,
    pendingPayments,
    completedRentals,
    verifiedRevenue,
    pureRentalRevenue,
    securityDepositHeld,
    unpaidBalanceTotal,
    totalCashIn: pureRentalRevenue + securityDepositHeld,
    topProducts,
    recentBookings,
    pickupsToday,
    returnsToday,
    returnsOverdue,
    pendingVerifications,
    monthlyTrend,
    todayStr,
  };
}

export async function getReports(options?: { period?: "today" | "7d" | "30d" | "month" | "all" }) {
  const stats = await getDashboardStats();
  const bookings = await getBookings();
  const categories = await getCategories();
  const payments = await getPayments();
  const returns = await getReturns();

  const lateFeesCollected = returns.reduce((sum, r) => sum + (r.lateFeeAssessed || 0), 0);

  // Category distribution
  const categoryPerformance = categories.map((c) => {
    const catBookings = bookings.filter((b) =>
      b.items.some((i) => i.productName.toLowerCase().includes(c.name.toLowerCase()))
    );
    const pureRentRevenue = catBookings
      .filter((b) => b.paymentStatus === "paid" && b.bookingStatus !== "cancelled")
      .reduce((sum, b) => {
        const itemSum = b.items
          .filter((i) => i.productName.toLowerCase().includes(c.name.toLowerCase()))
          .reduce((s, it) => s + (it.rentalPrice || 0), 0);
        return sum + (itemSum || b.totalAmount - (b.depositAmount || 0));
      }, 0);

    return {
      name: c.name,
      bookingCount: catBookings.length,
      revenue: pureRentRevenue,
      productCount: c.count,
    };
  });

  return {
    ...stats,
    lateFeesCollected,
    totalGrossCash: stats.totalCashIn + lateFeesCollected,
    period: options?.period || "month",
    categoryPerformance,
    totalTransactions: payments.length,
  };
}

// ==============================================================================
// 8. SITE SETTINGS
// ==============================================================================

export async function getSiteSettings(): Promise<SiteSettings> {
  initLocalStorage();
  return isClient() ? getStored(KEY_SETTINGS, memSettings) : memSettings;
}

export async function updateSiteSettings(
  data: Partial<SiteSettings>
): Promise<{ success: boolean; settings: SiteSettings }> {
  initLocalStorage();
  const current = isClient() ? getStored(KEY_SETTINGS, memSettings) : memSettings;
  const merged: SiteSettings = {
    ...current,
    ...data,
  };
  setStored(KEY_SETTINGS, merged);
  memSettings = merged;

  broadcastStoreUpdate("SETTINGS_UPDATED", { settings: merged });

  return { success: true, settings: merged };
}

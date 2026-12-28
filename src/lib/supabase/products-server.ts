import { createClient } from "@supabase/supabase-js";
import { getProductsFromDisk, saveProductsToDisk } from "@/lib/catalog-photos";
import { getSupabaseAnonKey, getSupabaseUrl, isSupabaseConfigured } from "@/lib/supabase/config";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { formatRupiah } from "@/lib/utils/formatters";
import type { Product } from "@/types";

// In-memory server cache for read-only environments (e.g., serverless functions)
let runtimeProductsCache: Product[] | null = null;
const deletedProductIds = new Set<string>();

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeImageUrl(raw?: string): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "/images/hero-baju-bodo.jpg";
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("/")) {
    return trimmed;
  }
  return `/images/products/${trimmed}`;
}

export function normalizeProductRecord(body: Partial<Product> & Record<string, any>): Product {
  const price = Number(body.price ?? body.rentalPrice ?? body.rental_price) || 150000;
  const durationDays = Number(body.rentalDurationDays ?? body.rental_duration_days) || 3;
  const deposit = Number(body.deposit) || 50000;
  const image = normalizeImageUrl(body.image ?? body.mainImageUrl ?? body.main_image_url);
  const sku = (body.sku || `AR-${Date.now().toString().slice(-4)}`).toString().trim().toUpperCase();
  const name = (body.name || "Busana Adat Baru").toString().trim();
  const slug = (body.slug || `${slugify(name)}-${slugify(sku)}`).toString().trim().toLowerCase();
  const categoryName = (body.category || "Baju Bodo").toString().trim();
  const categorySlug = (body.categorySlug || slugify(categoryName) || "baju-bodo").toString().trim();

  const sizes =
    Array.isArray(body.sizes) && body.sizes.length > 0
      ? body.sizes.map((s: any) => String(s).trim()).filter(Boolean)
      : ["All Size"];

  const includes = Array.isArray(body.includes)
    ? body.includes
    : Array.isArray(body.includedAccessories)
      ? body.includedAccessories
      : ["Atasan", "Sarung Lipa Sabbe", "Aksesoris"];

  const galleryImages =
    Array.isArray(body.galleryImages) && body.galleryImages.length > 0
      ? body.galleryImages.map((img: any) => normalizeImageUrl(String(img)))
      : [image];

  const pubRaw = (body.publicationStatus || body.publication_status || "published").toString().trim().toLowerCase();
  const publicationStatus: "draft" | "published" | "archived" =
    pubRaw === "draft" || pubRaw === "konsep"
      ? "draft"
      : pubRaw === "archived" || pubRaw === "arsip"
        ? "archived"
        : "published";

  return {
    id: body.id || `prod-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    sku,
    name,
    slug,
    category: categoryName,
    categorySlug,
    categoryId: body.categoryId,
    price,
    formattedPrice: formatRupiah(price),
    duration: body.duration || `${durationDays} Hari`,
    rentalDurationDays: durationDays,
    additionalDayPrice: Number(body.additionalDayPrice ?? body.additional_day_price) || 35000,
    deposit,
    lateFeePerDay: Number(body.lateFeePerDay ?? body.late_fee_per_day) || 25000,
    damagePolicy: body.damagePolicy,
    image,
    galleryImages,
    sizes,
    status: body.status || "Tersedia",
    shortDescription: body.shortDescription,
    description: (body.description || name).toString(),
    includes,
    colors: Array.isArray(body.colors) && body.colors.length > 0 ? body.colors : ["Gold"],
    isPopular: !!body.isPopular,
    isFeatured: !!body.isFeatured,
    rating: typeof body.rating === "number" ? body.rating : 5.0,
    reviewCount: typeof body.reviewCount === "number" ? body.reviewCount : 0,
    inventoryQuantity: Number(body.inventoryQuantity ?? body.inventory_quantity) || 2,
    publicationStatus,
    clothingType: body.clothingType,
    material: body.material,
    style: body.style,
    bustMeasurement: body.bustMeasurement ?? body.bust_measurement,
    waistMeasurement: body.waistMeasurement ?? body.waist_measurement,
    garmentLength: body.garmentLength ?? body.garment_length,
    recommendedHeight: body.recommendedHeight ?? body.recommended_height,
    condition: body.condition || "Sangat Baik",
    adminNotes: body.adminNotes,
    tags: Array.isArray(body.tags) ? body.tags : [],
    createdAt: body.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

function mapSupabaseRowToProduct(row: any): Product {
  const catName = row.categories?.name || "Baju Bodo";
  const catSlug = row.categories?.slug || slugify(catName);
  const price = Number(row.rental_price) || 150000;
  const durationDays = Number(row.rental_duration_days) || 3;
  const image = normalizeImageUrl(row.main_image_url);

  const gallery =
    Array.isArray(row.product_images) && row.product_images.length > 0
      ? row.product_images
          .sort((a: any, b: any) => (a.display_order || 0) - (b.display_order || 0))
          .map((img: any) => normalizeImageUrl(img.image_url))
      : [image];

  return {
    id: row.id,
    sku: row.sku,
    slug: row.slug,
    name: row.name,
    category: catName,
    categorySlug: catSlug,
    categoryId: row.category_id,
    price,
    formattedPrice: formatRupiah(price),
    duration: `${durationDays} Hari`,
    rentalDurationDays: durationDays,
    additionalDayPrice: Number(row.additional_day_price) || 0,
    deposit: Number(row.deposit) || 50000,
    lateFeePerDay: Number(row.late_fee_per_day) || 25000,
    damagePolicy: row.damage_policy || undefined,
    shortDescription: row.short_description || undefined,
    description: row.description || row.name,
    clothingType: row.clothing_type || undefined,
    colors: row.color ? [row.color] : [],
    material: row.material || undefined,
    style: row.style || undefined,
    includes: Array.isArray(row.included_accessories) ? row.included_accessories : [],
    sizes: Array.isArray(row.sizes) && row.sizes.length > 0 ? row.sizes : ["M"],
    bustMeasurement: row.bust_measurement || undefined,
    waistMeasurement: row.waist_measurement || undefined,
    garmentLength: row.garment_length || undefined,
    recommendedHeight: row.recommended_height || undefined,
    condition: row.condition || "Sangat Baik",
    adminNotes: row.admin_notes || undefined,
    tags: Array.isArray(row.tags) ? row.tags : [],
    image,
    galleryImages: gallery,
    inventoryQuantity: Number(row.inventory_quantity) || 1,
    isFeatured: !!row.is_featured,
    isPopular: !!row.is_popular,
    publicationStatus: row.publication_status || "published",
    status: (Number(row.inventory_quantity) || 1) > 0 ? "Tersedia" : "Disewa",
    rating: 5.0,
    reviewCount: 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function getAnonServerClient() {
  if (!isSupabaseConfigured()) return null;
  const url = getSupabaseUrl();
  const anonKey = getSupabaseAnonKey();
  if (!url || !anonKey) return null;
  return createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

async function getWriteSupabaseClient() {
  const serviceClient = getSupabaseServiceClient();
  if (serviceClient) return serviceClient;
  return await getSupabaseServerClient();
}

function mergeProductLists(primary: Product[], secondary: Product[]): Product[] {
  const bySku = new Set<string>();
  const byId = new Set<string>();
  const result: Product[] = [];

  for (const item of [...primary, ...secondary]) {
    if (!item || !item.id || deletedProductIds.has(item.id)) continue;
    const skuKey = item.sku?.trim().toUpperCase();
    if (byId.has(item.id) || (skuKey && bySku.has(skuKey))) continue;
    byId.add(item.id);
    if (skuKey) bySku.add(skuKey);
    result.push(item);
  }

  return result;
}

/**
 * Retrieves products from Supabase (when configured), merged with runtime/disk catalog.
 */
export async function getServerProducts(options?: {
  allowCookies?: boolean;
}): Promise<Product[]> {
  const diskProducts = getProductsFromDisk();
  const baseProducts = runtimeProductsCache
    ? mergeProductLists(runtimeProductsCache, diskProducts)
    : diskProducts;

  if (!isSupabaseConfigured()) {
    runtimeProductsCache = baseProducts;
    return baseProducts;
  }

  try {
    const supabase =
      getSupabaseServiceClient() ||
      (options?.allowCookies !== false ? await getSupabaseServerClient() : null) ||
      getAnonServerClient();

    if (!supabase) {
      runtimeProductsCache = baseProducts;
      return baseProducts;
    }

    const supabaseQuery = supabase
      .from("products")
      .select("*, categories(id, name, slug), product_images(image_url, display_order)")
      .order("created_at", { ascending: false });

    const result: any = await Promise.race([
      supabaseQuery,
      new Promise((resolve) =>
        setTimeout(() => resolve({ data: null, error: { message: "timeout" } }), 3500)
      ),
    ]);

    if (!result?.error && Array.isArray(result?.data) && result.data.length > 0) {
      const dbProducts = result.data.map(mapSupabaseRowToProduct);
      const merged = mergeProductLists(dbProducts, baseProducts);
      runtimeProductsCache = merged;
      return merged;
    }
  } catch (err) {
    console.warn("[getServerProducts] Supabase read skipped, using local catalog:", err);
  }

  runtimeProductsCache = baseProducts;
  return baseProducts;
}

function buildSupabaseProductPayload(product: Product, categoryId: string): Record<string, any> {
  const payload: Record<string, any> = {
    sku: product.sku,
    name: product.name,
    slug: product.slug,
    category_id: categoryId,
    short_description: product.shortDescription || null,
    description: product.description || product.name,
    rental_price: product.price,
    rental_duration_days: product.rentalDurationDays || 3,
    additional_day_price: product.additionalDayPrice || 0,
    deposit: product.deposit || 50000,
    late_fee_per_day: product.lateFeePerDay || 25000,
    damage_policy: product.damagePolicy || null,
    clothing_type: product.clothingType || null,
    color: product.colors?.[0] || null,
    material: product.material || null,
    style: product.style || null,
    included_accessories: product.includes || [],
    sizes: product.sizes && product.sizes.length > 0 ? product.sizes : ["M"],
    bust_measurement: product.bustMeasurement || null,
    waist_measurement: product.waistMeasurement || null,
    garment_length: product.garmentLength || null,
    recommended_height: product.recommendedHeight || null,
    condition: product.condition || "Sangat Baik",
    admin_notes: product.adminNotes || null,
    tags: product.tags || [],
    main_image_url: product.image,
    inventory_quantity: product.inventoryQuantity || 1,
    is_featured: !!product.isFeatured,
    is_popular: !!product.isPopular,
    publication_status: product.publicationStatus || "published",
    updated_at: new Date().toISOString(),
  };

  if (UUID_REGEX.test(product.id)) {
    payload.id = product.id;
  }

  return payload;
}

async function syncProductsBatchToSupabase(products: Product[]): Promise<{
  synced: boolean;
  dbProductsBySku: Map<string, Product>;
  error?: string;
}> {
  const dbProductsBySku = new Map<string, Product>();
  if (!isSupabaseConfigured() || products.length === 0) {
    return { synced: false, dbProductsBySku };
  }

  try {
    const supabase = await getWriteSupabaseClient();
    if (!supabase) {
      return { synced: false, dbProductsBySku, error: "Supabase client tidak tersedia." };
    }

    // 1. Fetch all existing categories in ONE query
    const { data: existingCats, error: catErr } = await supabase
      .from("categories")
      .select("id, name, slug");

    if (catErr) {
      return { synced: false, dbProductsBySku, error: catErr.message };
    }

    const catList: Array<{ id: string; name: string; slug: string }> = [...(existingCats || [])];

    // 2. Create any missing categories in ONE batch insert
    const missingCatsMap = new Map<string, { name: string; slug: string; image: string; is_published: boolean }>();
    for (const product of products) {
      const targetSlug = product.categorySlug || slugify(product.category || "baju-bodo") || "baju-bodo";
      const targetName = product.category || "Baju Bodo";
      const found = catList.find(
        (c) => c.slug === targetSlug || c.name.toLowerCase() === targetName.toLowerCase()
      );
      if (!found && !missingCatsMap.has(targetSlug)) {
        missingCatsMap.set(targetSlug, {
          name: targetName,
          slug: targetSlug,
          image: product.image,
          is_published: true,
        });
      }
    }

    if (missingCatsMap.size > 0) {
      const { data: insertedCats } = await supabase
        .from("categories")
        .upsert(Array.from(missingCatsMap.values()), { onConflict: "slug" })
        .select("id, name, slug");
      if (Array.isArray(insertedCats)) {
        catList.push(...insertedCats);
      }
    }

    const fallbackCatId = catList[0]?.id;
    if (!fallbackCatId) {
      return { synced: false, dbProductsBySku, error: "Tabel categories kosong." };
    }

    // 3. Deduplicate by SKU and build batch payload to upsert ALL products in ONE query
    const uniqueBySku = new Map<string, Product>();
    for (const product of products) {
      if (product.sku) {
        uniqueBySku.set(product.sku.toUpperCase(), product);
      }
    }

    const payloads = Array.from(uniqueBySku.values()).map((product) => {
      const targetSlug = product.categorySlug || slugify(product.category || "baju-bodo") || "baju-bodo";
      const targetName = product.category || "Baju Bodo";
      const matchedCat = catList.find(
        (c) => c.slug === targetSlug || c.name.toLowerCase() === targetName.toLowerCase()
      );
      return buildSupabaseProductPayload(product, matchedCat?.id || fallbackCatId);
    });

    const { data: upsertedRows, error: upsertErr } = await supabase
      .from("products")
      .upsert(payloads, { onConflict: "sku" })
      .select("*, categories(id, name, slug)");

    if (upsertErr || !Array.isArray(upsertedRows)) {
      return {
        synced: false,
        dbProductsBySku,
        error: upsertErr?.message || "Gagal menyimpan batch produk ke Supabase.",
      };
    }

    for (const row of upsertedRows) {
      const mapped = mapSupabaseRowToProduct(row);
      if (mapped.sku) {
        dbProductsBySku.set(mapped.sku.toUpperCase(), mapped);
      }
    }

    return { synced: true, dbProductsBySku };
  } catch (err: any) {
    return { synced: false, dbProductsBySku, error: err?.message || "Gagal sinkronisasi batch Supabase." };
  }
}

async function syncProductToSupabase(product: Product): Promise<{ synced: boolean; dbProduct?: Product; error?: string }> {
  const res = await syncProductsBatchToSupabase([product]);
  const dbProduct = product.sku ? res.dbProductsBySku.get(product.sku.toUpperCase()) : undefined;
  return { synced: res.synced && Boolean(dbProduct), dbProduct, error: res.error };
}

/**
 * Persists one or multiple products into runtime cache, disk file (if writable), and Supabase in one batch.
 */
export async function upsertServerProducts(rawItems: Array<Partial<Product> & Record<string, any>>): Promise<{
  products: Product[];
  syncedToSupabase: boolean;
  savedToDisk: boolean;
  durable: boolean;
}> {
  const existing = await getServerProducts();
  let updatedList = [...existing];

  const normalizedItems = rawItems.map((raw) => {
    const normalized = normalizeProductRecord(raw);
    deletedProductIds.delete(normalized.id);
    return normalized;
  });

  const batchSupa = await syncProductsBatchToSupabase(normalizedItems);
  const savedItems: Product[] = [];

  for (let normalized of normalizedItems) {
    const dbProduct = normalized.sku
      ? batchSupa.dbProductsBySku.get(normalized.sku.toUpperCase())
      : undefined;
    if (batchSupa.synced && dbProduct) {
      normalized = dbProduct;
    }

    const idx = updatedList.findIndex(
      (p) =>
        p.id === normalized.id ||
        (p.sku && normalized.sku && p.sku.toUpperCase() === normalized.sku.toUpperCase())
    );

    if (idx !== -1) {
      updatedList[idx] = { ...updatedList[idx], ...normalized };
    } else {
      updatedList = [normalized, ...updatedList];
    }
    savedItems.push(normalized);
  }

  runtimeProductsCache = updatedList;
  const savedToDisk = saveProductsToDisk(updatedList);

  return {
    products: savedItems,
    syncedToSupabase: batchSupa.synced,
    savedToDisk,
    durable: batchSupa.synced || savedToDisk,
  };
}

export async function updateServerProduct(
  id: string,
  updates: Partial<Product> & Record<string, any>
): Promise<{ success: boolean; product?: Product; error?: string }> {
  const existingList = await getServerProducts();
  const idx = existingList.findIndex((p) => p.id === id || p.sku === id);

  if (idx === -1) {
    return { success: false, error: "Produk tidak ditemukan di server." };
  }

  const merged = normalizeProductRecord({
    ...existingList[idx],
    ...updates,
    id: existingList[idx].id,
  });

  const supaResult = await syncProductToSupabase(merged);
  const finalProduct = supaResult.synced && supaResult.dbProduct ? supaResult.dbProduct : merged;

  existingList[idx] = finalProduct;
  runtimeProductsCache = existingList;
  saveProductsToDisk(existingList);

  return { success: true, product: finalProduct };
}

export async function deleteServerProduct(id: string): Promise<{ success: boolean; error?: string }> {
  const existingList = await getServerProducts();
  const target = existingList.find((p) => p.id === id || p.sku === id);
  if (!target) {
    return { success: false, error: "Produk tidak ditemukan." };
  }

  deletedProductIds.add(target.id);
  const filtered = existingList.filter((p) => p.id !== target.id);
  runtimeProductsCache = filtered;
  saveProductsToDisk(filtered);

  if (isSupabaseConfigured()) {
    try {
      const supabase = await getWriteSupabaseClient();
      if (supabase) {
        if (UUID_REGEX.test(target.id)) {
          await supabase.from("products").delete().eq("id", target.id);
        } else if (target.sku) {
          await supabase.from("products").delete().eq("sku", target.sku);
        }
      }
    } catch (err) {
      console.warn("[deleteServerProduct] Supabase delete warning:", err);
    }
  }

  return { success: true };
}

export async function deleteServerProductsBulk(
  ids: string[]
): Promise<{ success: boolean; deletedIds: string[]; error?: string }> {
  const requested = new Set(ids.map((id) => id.trim()).filter(Boolean));
  if (requested.size === 0) {
    return { success: false, deletedIds: [], error: "Daftar ID produk kosong." };
  }

  const existingList = await getServerProducts();
  const targets = existingList.filter((p) => requested.has(p.id) || (p.sku && requested.has(p.sku)));
  if (targets.length === 0) {
    return { success: false, deletedIds: [], error: "Produk terpilih tidak ditemukan." };
  }

  const targetIdSet = new Set(targets.map((t) => t.id));
  for (const id of targetIdSet) {
    deletedProductIds.add(id);
  }

  const filtered = existingList.filter((p) => !targetIdSet.has(p.id));
  runtimeProductsCache = filtered;
  saveProductsToDisk(filtered);

  if (isSupabaseConfigured()) {
    try {
      const supabase = await getWriteSupabaseClient();
      if (supabase) {
        const uuidIds = targets.map((t) => t.id).filter((id) => UUID_REGEX.test(id));
        const nonUuidSkus = targets
          .filter((t) => !UUID_REGEX.test(t.id) && t.sku)
          .map((t) => t.sku as string);

        if (uuidIds.length > 0) {
          await supabase.from("products").delete().in("id", uuidIds);
        }
        if (nonUuidSkus.length > 0) {
          await supabase.from("products").delete().in("sku", nonUuidSkus);
        }
      }
    } catch (err) {
      console.warn("[deleteServerProductsBulk] Supabase batch delete warning:", err);
    }
  }

  return { success: true, deletedIds: Array.from(targetIdSet) };
}

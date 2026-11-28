import { NextRequest, NextResponse } from "next/server";
import { getProductsFromDisk, saveProductsToDisk } from "@/lib/catalog-photos";
import { formatRupiah } from "@/lib/utils/formatters";
import type { Product } from "@/types";

/**
 * GET /api/products
 * Returns the authoritative list of products directly from server disk with real-time freshness
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const categorySlug = searchParams.get("categorySlug") || searchParams.get("category");
    const search = searchParams.get("search");
    const publicationStatus = searchParams.get("publicationStatus") || "published";

    let products = getProductsFromDisk();

    // Deduplicate to guarantee absolute uniqueness
    const seen = new Set<string>();
    products = products.filter((p) => {
      if (!p || !p.id || seen.has(p.id)) return false;
      seen.add(p.id);
      return true;
    });

    // Publication status filter
    if (publicationStatus && publicationStatus !== "all") {
      products = products.filter((p) => (p.publicationStatus || "published") === publicationStatus);
    }

    // Category filter
    if (categorySlug && categorySlug !== "all") {
      products = products.filter(
        (p) =>
          p.categorySlug === categorySlug ||
          p.category.toLowerCase().includes(categorySlug.toLowerCase())
      );
    }

    // Search filter
    if (search && search.trim()) {
      const q = search.toLowerCase().trim();
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.sku && p.sku.toLowerCase().includes(q))
      );
    }

    const response = NextResponse.json({
      success: true,
      products,
      totalCount: products.length,
      timestamp: Date.now(),
    });

    // Strictly disable caching so client always gets real-time updates
    response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    response.headers.set("Pragma", "no-cache");
    response.headers.set("Expires", "0");

    return response;
  } catch (error: any) {
    console.error("[GET /api/products error]:", error);
    return NextResponse.json(
      { success: false, error: "Gagal mengambil data katalog produk." },
      { status: 500 }
    );
  }
}

/**
 * POST /api/products
 * Creates a new product and persists directly to disk
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const products = getProductsFromDisk();

    const newId = body.id || `prod-${Date.now()}`;
    const newProduct: Product = {
      id: newId,
      sku: body.sku || `AR-${Date.now().toString().slice(-4)}`,
      name: body.name || "Busana Adat Baru",
      slug: body.slug || `busana-${Date.now()}`,
      category: body.category || "Baju Bodo",
      categorySlug: body.categorySlug || "baju-bodo",
      price: Number(body.price) || 150000,
      formattedPrice: formatRupiah(Number(body.price) || 150000),
      duration: body.duration || "3 Hari",
      rentalDurationDays: Number(body.rentalDurationDays) || 3,
      additionalDayPrice: Number(body.additionalDayPrice) || 35000,
      deposit: Number(body.deposit) || 50000,
      image: body.image || "/images/hero-baju-bodo.jpg",
      sizes: Array.isArray(body.sizes) && body.sizes.length > 0 ? body.sizes : ["All Size"],
      status: body.status || "Tersedia",
      description: body.description || "",
      includes: Array.isArray(body.includes) ? body.includes : ["Atasan", "Sarung Lipa Sabbe", "Aksesoris"],
      colors: Array.isArray(body.colors) ? body.colors : ["Gold"],
      isPopular: !!body.isPopular,
      isFeatured: !!body.isFeatured,
      rating: 5.0,
      reviewCount: 0,
      inventoryQuantity: Number(body.inventoryQuantity) || 2,
      publicationStatus: body.publicationStatus || "published",
      galleryImages: Array.isArray(body.galleryImages) ? body.galleryImages : [body.image || "/images/hero-baju-bodo.jpg"],
      updatedAt: new Date().toISOString(),
    };

    const updated = [newProduct, ...products];
    saveProductsToDisk(updated);

    return NextResponse.json({
      success: true,
      product: newProduct,
      timestamp: Date.now(),
    });
  } catch (error: any) {
    console.error("[POST /api/products error]:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Gagal membuat produk." },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/products
 * Updates an existing product and persists directly to disk
 */
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: "ID produk wajib diisi." }, { status: 400 });
    }

    const products = getProductsFromDisk();
    const idx = products.findIndex((p) => p.id === id || p.sku === id);

    if (idx === -1) {
      return NextResponse.json({ success: false, error: "Produk tidak ditemukan di server." }, { status: 404 });
    }

    const current = products[idx];
    const updatedProduct: Product = {
      ...current,
      ...updates,
      price: updates.price ? Number(updates.price) : current.price,
      formattedPrice: updates.price ? formatRupiah(Number(updates.price)) : current.formattedPrice,
      deposit: updates.deposit ? Number(updates.deposit) : current.deposit,
      updatedAt: new Date().toISOString(),
    };

    products[idx] = updatedProduct;
    saveProductsToDisk(products);

    return NextResponse.json({
      success: true,
      product: updatedProduct,
      timestamp: Date.now(),
    });
  } catch (error: any) {
    console.error("[PUT /api/products error]:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Gagal memperbarui produk." },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/products
 * Deletes or archives a product from disk
 */
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, error: "ID produk wajib diisi." }, { status: 400 });
    }

    let products = getProductsFromDisk();
    const beforeCount = products.length;
    products = products.filter((p) => p.id !== id && p.sku !== id);

    if (products.length === beforeCount) {
      return NextResponse.json({ success: false, error: "Produk tidak ditemukan." }, { status: 404 });
    }

    saveProductsToDisk(products);

    return NextResponse.json({
      success: true,
      deletedId: id,
      timestamp: Date.now(),
    });
  } catch (error: any) {
    console.error("[DELETE /api/products error]:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Gagal menghapus produk." },
      { status: 500 }
    );
  }
}

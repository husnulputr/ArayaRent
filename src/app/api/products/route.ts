import { NextRequest, NextResponse } from "next/server";
import {
  deleteServerProduct,
  getServerProducts,
  updateServerProduct,
  upsertServerProducts,
} from "@/lib/supabase/products-server";

/**
 * GET /api/products
 * Returns the authoritative list of products from Supabase + server disk with real-time freshness
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const categorySlug = searchParams.get("categorySlug") || searchParams.get("category");
    const search = searchParams.get("search");
    const publicationStatus = searchParams.get("publicationStatus") || "published";

    let products = await getServerProducts();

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
 * Creates one or a batch of products and persists to Supabase + server disk/cache
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (Array.isArray(body.products)) {
      const result = await upsertServerProducts(body.products);
      return NextResponse.json({
        success: true,
        products: result.products,
        syncedToSupabase: result.syncedToSupabase,
        durable: result.durable,
        timestamp: Date.now(),
      });
    }

    const result = await upsertServerProducts([body]);
    return NextResponse.json({
      success: true,
      product: result.products[0],
      syncedToSupabase: result.syncedToSupabase,
      durable: result.durable,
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
 * Updates an existing product and persists to Supabase + server disk/cache
 */
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: "ID produk wajib diisi." }, { status: 400 });
    }

    const result = await updateServerProduct(id, updates);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      product: result.product,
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
 * Deletes a product from Supabase + server disk/cache
 */
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, error: "ID produk wajib diisi." }, { status: 400 });
    }

    const result = await deleteServerProduct(id);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 404 });
    }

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

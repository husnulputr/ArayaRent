import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getProductsFromDisk, saveProductsToDisk } from "@/lib/catalog-photos";
import { Product } from "@/types";

const PUBLIC_PRODUCTS_IMG_DIR = path.join(process.cwd(), "public/images/products");

export async function GET() {
  try {
    const products = getProductsFromDisk();

    // Check available files in public/images/products
    let localFiles: string[] = [];
    if (fs.existsSync(PUBLIC_PRODUCTS_IMG_DIR)) {
      localFiles = fs.readdirSync(PUBLIC_PRODUCTS_IMG_DIR).filter((f) => {
        const ext = path.extname(f).toLowerCase();
        return [".jpg", ".jpeg", ".png", ".webp", ".avif", ".svg"].includes(ext);
      });
    }

    // Default placeholder images
    const defaultImages = [
      "/images/hero-baju-bodo.jpg",
      "/images/prod-baju-bodo-011.jpg",
      "/images/prod-baju-bodo-012.jpg",
      "/images/cat-baju-bodo.jpg",
      "/images/promo-wedding-couple.jpg",
      "/images/cat-gaun-pesta.jpg",
      "/images/cat-jas-tutup.jpg",
      "/images/cat-jas-modern.jpg",
      "/images/cat-kebaya.jpg",
      "/images/cat-kaftan.jpg",
      "/images/cat-aksesoris.jpg",
    ];

    const catalog = products.map((p) => {
      const isCustomPhoto =
        p.image.startsWith("/images/products/") ||
        (!defaultImages.includes(p.image) && !p.image.startsWith("/images/cat-") && !p.image.startsWith("/images/hero-"));

      return {
        id: p.id,
        sku: p.sku || "",
        name: p.name,
        category: p.category,
        categorySlug: p.categorySlug,
        image: p.image,
        galleryImages: p.galleryImages || [p.image],
        isCustomPhoto,
        price: p.price,
      };
    });

    const stats = {
      total: catalog.length,
      customPhotos: catalog.filter((c) => c.isCustomPhoto).length,
      defaultPhotos: catalog.filter((c) => !c.isCustomPhoto).length,
      localFilesCount: localFiles.length,
    };

    return NextResponse.json({
      success: true,
      stats,
      products: catalog,
      localFiles: localFiles.map((f) => `/images/products/${f}`),
    });
  } catch (error: any) {
    console.error("[GET /api/admin/photos error]:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Gagal memuat katalog foto" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { updates, productId, imageUrl } = body;

    const products = getProductsFromDisk();
    let updatedCount = 0;

    // Single update
    if (productId && imageUrl) {
      const p = products.find((item) => item.id === productId || item.sku === productId);
      if (!p) {
        return NextResponse.json(
          { success: false, error: `Produk dengan ID/SKU "${productId}" tidak ditemukan` },
          { status: 404 }
        );
      }
      p.image = imageUrl;
      if (!p.galleryImages || p.galleryImages.length === 0) {
        p.galleryImages = [imageUrl];
      } else if (!p.galleryImages.includes(imageUrl)) {
        p.galleryImages = [imageUrl, ...p.galleryImages.filter((img) => img !== imageUrl)];
      }
      p.updatedAt = new Date().toISOString();
      updatedCount = 1;
    }
    // Batch update
    else if (Array.isArray(updates) && updates.length > 0) {
      for (const item of updates) {
        const { id, sku, image } = item;
        const p = products.find(
          (prod) => (id && prod.id === id) || (sku && prod.sku?.toLowerCase() === sku.toLowerCase())
        );
        if (p && image) {
          p.image = image;
          if (!p.galleryImages || p.galleryImages.length === 0) {
            p.galleryImages = [image];
          } else if (!p.galleryImages.includes(image)) {
            p.galleryImages = [image, ...p.galleryImages.filter((img) => img !== image)];
          }
          p.updatedAt = new Date().toISOString();
          updatedCount++;
        }
      }
    } else {
      return NextResponse.json(
        { success: false, error: "Parameter updates atau productId & imageUrl wajib diisi" },
        { status: 400 }
      );
    }

    const saved = saveProductsToDisk(products);
    if (!saved) {
      return NextResponse.json(
        { success: false, error: "Gagal menyimpan perubahan ke file sistem disk" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      updatedCount,
      message: `Berhasil memperbarui ${updatedCount} foto produk katalog`,
    });
  } catch (error: any) {
    console.error("[POST /api/admin/photos error]:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Gagal menyimpan foto produk" },
      { status: 500 }
    );
  }
}


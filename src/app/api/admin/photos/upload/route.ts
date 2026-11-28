import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getProductsFromDisk, saveProductsToDisk, findMatchingProduct } from "@/lib/catalog-photos";

const PUBLIC_PRODUCTS_IMG_DIR = path.join(process.cwd(), "public/images/products");

export async function POST(req: NextRequest) {
  try {
    if (!fs.existsSync(PUBLIC_PRODUCTS_IMG_DIR)) {
      fs.mkdirSync(PUBLIC_PRODUCTS_IMG_DIR, { recursive: true });
    }

    const formData = await req.formData();
    const explicitSku = formData.get("sku")?.toString().trim();
    const explicitProductId = formData.get("productId")?.toString().trim();

    // Collect all uploaded files
    const fileEntries: File[] = [];
    formData.forEach((value, key) => {
      if (value instanceof File && value.size > 0) {
        fileEntries.push(value);
      }
    });

    if (fileEntries.length === 0) {
      return NextResponse.json(
        { success: false, error: "Tidak ada file gambar yang dipilih untuk diunggah" },
        { status: 400 }
      );
    }

    const products = getProductsFromDisk();
    const uploadResults: Array<{
      originalName: string;
      savedPath: string;
      publicUrl: string;
      matchedSku?: string;
      matchedProductName?: string;
      matchedProductId?: string;
      status: "matched" | "unmatched" | "error";
      message?: string;
    }> = [];

    let matchedCount = 0;

    for (const file of fileEntries) {
      const originalName = file.name;
      const ext = path.extname(originalName).toLowerCase();

      // Validate image extension
      if (![".jpg", ".jpeg", ".png", ".webp", ".avif", ".svg"].includes(ext)) {
        uploadResults.push({
          originalName,
          savedPath: "",
          publicUrl: "",
          status: "error",
          message: "Format tidak didukung. Gunakan JPG, PNG, WebP, atau AVIF",
        });
        continue;
      }

      // Check max size (15MB)
      if (file.size > 15 * 1024 * 1024) {
        uploadResults.push({
          originalName,
          savedPath: "",
          publicUrl: "",
          status: "error",
          message: "Ukuran file melebihi 15MB",
        });
        continue;
      }

      // Find matching product
      let matchedProduct = null;
      if (explicitProductId) {
        matchedProduct = products.find((p) => p.id === explicitProductId);
      } else if (explicitSku) {
        matchedProduct = products.find((p) => p.sku?.toLowerCase() === explicitSku.toLowerCase());
      }

      if (!matchedProduct) {
        matchedProduct = findMatchingProduct(originalName, products);
      }

      // Determine target filename
      let targetFileName = "";
      if (matchedProduct && matchedProduct.sku) {
        const cleanSku = matchedProduct.sku.replace(/[^a-zA-Z0-9_-]/g, "");
        targetFileName = `${cleanSku}${ext}`;
      } else {
        const cleanBase = path
          .basename(originalName, ext)
          .replace(/[^a-zA-Z0-9_-]/g, "-")
          .substring(0, 50);
        targetFileName = `${cleanBase}${ext}`;
      }

      const filePath = path.join(PUBLIC_PRODUCTS_IMG_DIR, targetFileName);
      const buffer = Buffer.from(await file.arrayBuffer());
      fs.writeFileSync(filePath, buffer);

      const publicUrl = `/images/products/${targetFileName}`;

      if (matchedProduct) {
        matchedProduct.image = publicUrl;
        if (!matchedProduct.galleryImages || matchedProduct.galleryImages.length === 0) {
          matchedProduct.galleryImages = [publicUrl];
        } else if (!matchedProduct.galleryImages.includes(publicUrl)) {
          matchedProduct.galleryImages = [
            publicUrl,
            ...matchedProduct.galleryImages.filter((img) => img !== publicUrl),
          ];
        }
        matchedProduct.updatedAt = new Date().toISOString();
        matchedCount++;

        uploadResults.push({
          originalName,
          savedPath: filePath,
          publicUrl,
          matchedSku: matchedProduct.sku,
          matchedProductName: matchedProduct.name,
          matchedProductId: matchedProduct.id,
          status: "matched",
          message: `Berhasil dicocokkan ke ${matchedProduct.sku} (${matchedProduct.name})`,
        });
      } else {
        uploadResults.push({
          originalName,
          savedPath: filePath,
          publicUrl,
          status: "unmatched",
          message: "Tersimpan di server namun belum dicocokkan dengan produk",
        });
      }
    }

    // Persist changes to disk if any matched
    if (matchedCount > 0) {
      saveProductsToDisk(products);
    }

    return NextResponse.json({
      success: true,
      totalUploaded: fileEntries.length,
      matchedCount,
      unmatchedCount: fileEntries.length - matchedCount,
      results: uploadResults,
      message: `Berhasil mengunggah ${fileEntries.length} foto (${matchedCount} otomatis cocok dengan katalog)`,
    });
  } catch (error: any) {
    console.error("[POST /api/admin/photos/upload error]:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Gagal mengunggah foto" },
      { status: 500 }
    );
  }
}


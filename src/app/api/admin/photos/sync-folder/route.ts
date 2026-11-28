import { NextResponse } from "next/server";
import { scanAndSyncProductsDirectory } from "@/lib/catalog-photos";

export async function POST() {
  try {
    const result = scanAndSyncProductsDirectory();

    return NextResponse.json({
      success: true,
      scanned: result.scanned,
      matched: result.matched,
      unmatchedCount: result.unmatchedFiles.length,
      unmatchedFiles: result.unmatchedFiles,
      message: `Berhasil memindai folder: ${result.matched} foto dari ${result.scanned} file berhasil dicocokkan dan disimpan ke katalog web.`,
    });
  } catch (error: any) {
    console.error("[POST /api/admin/photos/sync-folder error]:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Gagal memindai folder foto" },
      { status: 500 }
    );
  }
}


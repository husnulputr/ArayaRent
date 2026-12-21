import { NextRequest, NextResponse } from "next/server";

// Helper to validate and protect against SSRF when fetching external image URLs
function isSafeImageUrl(rawUrl: string): { safe: boolean; reason?: string } {
  try {
    const parsed = new URL(rawUrl);

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { safe: false, reason: "Protokol harus HTTP atau HTTPS" };
    }

    const hostname = parsed.hostname.toLowerCase();

    // Block localhost and loopback
    if (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "::1" ||
      hostname.endsWith(".localhost") ||
      hostname.endsWith(".local")
    ) {
      return { safe: false, reason: "Akses ke localhost tidak diizinkan demi keamanan (SSRF Protection)" };
    }

    // Block private and link-local IPv4 ranges
    const ipv4Regex = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
    const ipMatch = hostname.match(ipv4Regex);
    if (ipMatch) {
      const b1 = parseInt(ipMatch[1], 10);
      const b2 = parseInt(ipMatch[2], 10);

      // 10.0.0.0/8
      if (b1 === 10) return { safe: false, reason: "Private IP range (10.x.x.x) diblokir" };
      // 172.16.0.0/12
      if (b1 === 172 && b2 >= 16 && b2 <= 31) return { safe: false, reason: "Private IP range (172.16-31.x.x) diblokir" };
      // 192.168.0.0/16
      if (b1 === 192 && b2 === 168) return { safe: false, reason: "Private IP range (192.168.x.x) diblokir" };
      // 169.254.0.0/16 (Link Local / Cloud Metadata)
      if (b1 === 169 && b2 === 254) return { safe: false, reason: "Link-local cloud metadata IP diblokir" };
      // 127.0.0.0/8
      if (b1 === 127) return { safe: false, reason: "Loopback IP diblokir" };
      // 0.0.0.0
      if (b1 === 0) return { safe: false, reason: "Invalid IP address" };
    }

    return { safe: true };
  } catch {
    return { safe: false, reason: "Format URL gambar tidak valid" };
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { rows, mode } = body; // mode: 'create' | 'update'

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ message: "Data baris CSV kosong atau tidak valid" }, { status: 400 });
    }

    const validationErrors: Array<{ rowNumber: number; sku: string; error: string }> = [];
    const validRows: any[] = [];

    // Row-by-row validation
    rows.forEach((row, idx) => {
      const rowNum = idx + 1;
      const sku = (row.sku || "").trim().toUpperCase();
      const name = (row.name || "").trim();
      const category = (row.category || "").trim();
      const rawPrice = String(row.rental_price ?? "").replace(/[^0-9]/g, "");
      const price = Number(rawPrice);
      const duration = Number(row.rental_duration_days) || 3;
      const imageUrl = (row.main_image_url || "").trim();

      if (!sku) {
        validationErrors.push({ rowNumber: rowNum, sku: "-", error: "Kolom 'sku' wajib diisi" });
        return;
      }
      if (!name) {
        validationErrors.push({ rowNumber: rowNum, sku, error: "Kolom 'name' wajib diisi" });
        return;
      }
      if (isNaN(price) || price <= 0) {
        validationErrors.push({ rowNumber: rowNum, sku, error: "Harga sewa (rental_price) harus berupa angka positif" });
        return;
      }
      if (isNaN(duration) || duration < 1) {
        validationErrors.push({ rowNumber: rowNum, sku, error: "Durasi sewa minimal 1 hari" });
        return;
      }

      // SSRF check on image if external URL
      if (imageUrl && (imageUrl.startsWith("http://") || imageUrl.startsWith("https://"))) {
        const ssrfCheck = isSafeImageUrl(imageUrl);
        if (!ssrfCheck.safe) {
          validationErrors.push({
            rowNumber: rowNum,
            sku,
            error: `URL Gambar tidak aman: ${ssrfCheck.reason}`,
          });
          return;
        }
      }

      validRows.push({
        ...row,
        sku,
        name,
        category: category || "Baju Adat",
        rental_price: price,
        rental_duration_days: duration,
        main_image_url: imageUrl || "/images/hero-baju-bodo.jpg",
      });
    });

    return NextResponse.json({
      status: "validated",
      totalProcessed: rows.length,
      validCount: validRows.length,
      errorCount: validationErrors.length,
      errors: validationErrors,
      data: validRows,
    });
  } catch (error) {
    console.error("[CSV Import Server Error]:", error);
    return NextResponse.json({ message: "Gagal memproses validasi file CSV" }, { status: 500 });
  }
}

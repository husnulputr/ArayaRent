import { NextRequest, NextResponse } from "next/server";
import { checkProductAvailability } from "@/lib/data-layer/store";
import { getProductsFromDisk } from "@/lib/catalog-photos";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { productId, size, startDate, durationDays = 3, endDate } = body;

    if (!startDate) {
      return NextResponse.json(
        { success: false, error: "Parameter 'startDate' wajib diisi." },
        { status: 400 }
      );
    }

    const duration = Number(durationDays) || 3;
    let endDay = endDate;
    if (!endDay) {
      const sObj = new Date(startDate);
      const eObj = new Date(sObj);
      eObj.setDate(eObj.getDate() + duration);
      endDay = eObj.toISOString().slice(0, 10);
    }

    // Get official product info
    const products = getProductsFromDisk();

    // If no single productId is specified, return batch availability map for catalog browsing
    if (!productId) {
      const availabilityMap: Record<
        string,
        { available: boolean; availableSizes: string[]; availableUnitsCount: number }
      > = {};

      products.forEach((prod) => {
        let anyAvail = false;
        const availSizes: string[] = [];
        let totalCount = 0;

        prod.sizes.forEach((sz) => {
          const check = checkProductAvailability(prod.id, sz, startDate, endDay);
          if (check.available) {
            anyAvail = true;
            availSizes.push(sz);
            totalCount += check.availableUnits.length;
          }
        });

        const isMatch = size && size !== "all" ? availSizes.includes(size) : anyAvail;
        availabilityMap[prod.id] = {
          available: isMatch,
          availableSizes: availSizes,
          availableUnitsCount: totalCount,
        };
      });

      return NextResponse.json({
        success: true,
        startDate,
        endDate: endDay,
        durationDays: duration,
        availabilityMap,
      });
    }
    const product = products.find((p) => p.id === productId || p.slug === productId);

    if (!product) {
      return NextResponse.json(
        { success: false, error: "Busana tidak ditemukan di katalog." },
        { status: 404 }
      );
    }

    // Check size availability
    const requestedSize = size || product.sizes[0] || "All Size";
    const result = checkProductAvailability(product.id, requestedSize, startDate, endDay);

    // Also check all other available sizes for this date
    const sizesAvailability = product.sizes.map((sz) => {
      const check = checkProductAvailability(product.id, sz, startDate, endDay);
      return {
        size: sz,
        available: check.available,
        availableUnitsCount: check.availableUnits.length,
      };
    });

    return NextResponse.json({
      success: true,
      productId: product.id,
      productName: product.name,
      requestedSize,
      startDate,
      endDate: endDay,
      durationDays: duration,
      available: result.available,
      availableCount: result.availableUnits.length,
      rentalPrice: product.price,
      deposit: product.deposit,
      sizesAvailability,
      message: result.available
        ? `Tersedia! Terdapat ${result.availableUnits.length} unit siap sewa pada rentang tanggal ${startDate} s/d ${endDay}.`
        : `Maaf, busana ${product.name} ukuran ${requestedSize} tidak tersedia pada tanggal ${startDate} s/d ${endDay} karena sedang disewa.`,
    });
  } catch (error: any) {
    console.error("[check-availability error]:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Gagal memeriksa ketersediaan unit." },
      { status: 500 }
    );
  }
}


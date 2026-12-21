import { NextRequest, NextResponse } from "next/server";
import { createBooking, getBookingById, getBookings, updateBookingStatus } from "@/lib/data-layer/store";
import { getServerProducts } from "@/lib/supabase/products-server";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const bookingNumber = searchParams.get("bookingNumber") || searchParams.get("id");

    if (bookingNumber) {
      const booking = await getBookingById(bookingNumber);
      if (!booking) {
        return NextResponse.json(
          { success: false, error: "Booking tidak ditemukan." },
          { status: 404 }
        );
      }
      return NextResponse.json({ success: true, booking });
    }

    const bookings = await getBookings();
    return NextResponse.json({ success: true, count: bookings.length, bookings });
  } catch (error: any) {
    console.error("[GET /api/bookings error]:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Gagal memuat data booking." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      customerName,
      customerPhone,
      customerEmail,
      idCardNumber,
      deliveryMethod,
      address,
      paymentMethod,
      notes,
      startDate,
      endDate,
      durationDays,
      paymentType,
      items,
    } = body;

    if (!customerName || !customerPhone) {
      return NextResponse.json(
        { success: false, error: "Nama dan nomor WhatsApp penyewa wajib diisi." },
        { status: 400 }
      );
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, error: "Pilih minimal satu busana untuk disewa." },
        { status: 400 }
      );
    }

    if (deliveryMethod === "delivery" && (!address || !address.trim())) {
      return NextResponse.json(
        { success: false, error: "Alamat pengiriman wajib diisi jika memilih Kirim Kurir." },
        { status: 400 }
      );
    }

    const serverCatalog = await getServerProducts();

    // Call atomic creation
    const result = await createBooking({
      customerName,
      customerPhone,
      customerEmail,
      idCardNumber,
      deliveryMethod,
      address,
      paymentMethod,
      initialPaymentStatus: "pending",
      notes,
      startDate,
      endDate,
      durationDays: Number(durationDays) || 3,
      paymentType: paymentType === "dp" ? "dp" : "full",
      items,
      catalogOverride: serverCatalog,
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || "Gagal membuat pesanan sewa." },
        { status: 409 } // 409 Conflict if collision or unit unavailable
      );
    }

    return NextResponse.json({
      success: true,
      booking: result.booking,
      payment: result.payment,
      message: `Pemesanan ${result.booking?.bookingNumber} berhasil dibuat. Unit diamankan selama 15 menit.`,
    });
  } catch (error: any) {
    console.error("[POST /api/bookings error]:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Terjadi kesalahan pada server saat memproses booking." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { bookingId, updates } = body;

    if (!bookingId || !updates) {
      return NextResponse.json(
        { success: false, error: "Parameter 'bookingId' dan 'updates' wajib disertakan." },
        { status: 400 }
      );
    }

    const result = await updateBookingStatus(bookingId, updates);
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || "Gagal memperbarui status booking." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      booking: result.booking,
      message: "Status booking berhasil diperbarui di server & database.",
    });
  } catch (error: any) {
    console.error("[PATCH /api/bookings error]:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Terjadi kesalahan pada server saat memperbarui booking." },
      { status: 500 }
    );
  }
}


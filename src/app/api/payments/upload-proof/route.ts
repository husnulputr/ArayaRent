import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getBookingById, updateBookingStatus } from "@/lib/data-layer/store";

const PROOFS_DIR = path.join(process.cwd(), "public/images/proofs");

export async function POST(req: NextRequest) {
  try {
    if (!fs.existsSync(PROOFS_DIR)) {
      fs.mkdirSync(PROOFS_DIR, { recursive: true });
    }

    const formData = await req.formData();
    const bookingNumber = formData.get("bookingNumber")?.toString().trim();
    const file = formData.get("file") as File;

    if (!bookingNumber) {
      return NextResponse.json(
        { success: false, error: "Nomor booking wajib disertakan." },
        { status: 400 }
      );
    }

    if (!file || file.size === 0) {
      return NextResponse.json(
        { success: false, error: "Pilih file struk/bukti transfer terlebih dahulu." },
        { status: 400 }
      );
    }

    const ext = path.extname(file.name).toLowerCase();
    if (![".jpg", ".jpeg", ".png", ".webp", ".pdf"].includes(ext)) {
      return NextResponse.json(
        { success: false, error: "Format file harus berupa gambar (JPG, PNG) atau PDF." },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { success: false, error: "Ukuran file bukti transfer maksimal 5MB." },
        { status: 400 }
      );
    }

    const booking = await getBookingById(bookingNumber);
    if (!booking) {
      return NextResponse.json(
        { success: false, error: "Booking tidak ditemukan." },
        { status: 404 }
      );
    }

    const fileName = `proof-${booking.bookingNumber}${ext}`;
    const filePath = path.join(PROOFS_DIR, fileName);
    const buffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(filePath, buffer);

    const publicUrl = `/images/proofs/${fileName}`;

    // Update booking in data layer
    await updateBookingStatus(booking.id, {
      bookingStatus: "pending",
      paymentStatus: "pending",
      adminNotes: `${booking.adminNotes ? booking.adminNotes + "\n" : ""}Bukti transfer diunggah pelanggan (${new Date().toLocaleString("id-ID")}). Menunggu verifikasi petugas admin.`,
    });

    return NextResponse.json({
      success: true,
      publicUrl,
      message: "Bukti transfer berhasil diunggah. Petugas admin Araya Official akan segera memverifikasi pembayaran Anda.",
    });
  } catch (error: any) {
    console.error("[upload-proof error]:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Gagal mengunggah bukti pembayaran." },
      { status: 500 }
    );
  }
}


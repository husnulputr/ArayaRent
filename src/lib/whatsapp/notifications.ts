import { Booking, ReturnRecord } from "@/types";
import { formatRupiah, formatDateIndo } from "@/lib/utils/formatters";

/**
 * Standardize Indonesian phone number to international 62xxxx format for WhatsApp URLs
 */
export function formatPhoneForWhatsApp(phone: string): string {
  if (!phone) return "";
  let cleaned = phone.replace(/[^0-9]/g, "");
  if (cleaned.startsWith("0")) {
    cleaned = "62" + cleaned.slice(1);
  } else if (!cleaned.startsWith("62")) {
    cleaned = "62" + cleaned;
  }
  return cleaned;
}

/**
 * Build a ready-to-click wa.me URL
 */
export function buildWhatsAppUrl(phone: string, text: string): string {
  const cleanPhone = formatPhoneForWhatsApp(phone);
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
}

/**
 * Notification 1: Booking Confirmation & Payment Receipt
 */
export function generateBookingConfirmedMessage(
  booking: Booking,
  boutiqueName: string = "Araya Official Makassar",
  boutiqueAddress: string = "Jl. Swadaya, Masale, Kec. Panakkukang, Kota Makassar, Sulawesi Selatan"
): string {
  const isPaid = booking.paymentStatus === "paid";
  const itemNames = booking.items?.map((it) => `• ${it.productName} (Ukuran: ${it.size})`).join("\n") || "• Paket Busana";
  const isDelivery = booking.deliveryMethod?.toLowerCase().includes("kurir");

  return `✨ *KONFIRMASI SEWA BUSANA — ${boutiqueName.toUpperCase()}* ✨
Halo Kak *${booking.customerName}*, terima kasih telah mempercayakan busana momen spesial Anda kepada Araya Official.

Berikut detail reservasi Anda:
━━━━━━━━━━━━━━━━━━━━
📌 *No. Booking:* ${booking.bookingNumber}
👗 *Busana Disewa:*
${itemNames}

🗓️ *Jadwal Sewa:*
• Mulai Pakai: ${formatDateIndo(booking.startDate)}
• Pengembalian: ${formatDateIndo(booking.endDate)} (${booking.durationDays} Hari)

💰 *Rincian Pembayaran:*
• Total Sewa: ${formatRupiah(booking.totalAmount)}
• Deposit Jaminan (Refundable): ${formatRupiah(booking.depositAmount)}
${booking.deliveryFee ? `• Ongkir Kurir: ${formatRupiah(booking.deliveryFee)}\n` : ""}${booking.downPaymentAmount ? `• Tagihan Sekarang: ${formatRupiah(booking.downPaymentAmount)}\n` : ""}${booking.remainingBalance ? `• Sisa Pelunasan saat Ambil: ${formatRupiah(booking.remainingBalance)}\n` : ""}• Status Pembayaran: *${isPaid ? "LUNAS (TERVERIFIKASI)" : "MENUNGGU TRANSFER"}*

💳 *Rekening Resmi Pembayaran:*
• Bank: *Bank Jago*
• No. Rekening: *501921981642*
• Atas Nama: *Andi Rabiatul*

📍 *Metode Pengambilan:*
${isDelivery ? `Kirim Kurir ke Alamat:\n${booking.deliveryAddress || "-"}` : `Ambil di Butik:\n${boutiqueAddress}\n🗺️ Petunjuk Google Maps: https://maps.app.goo.gl/JAeDS73bvKqyHDeP8`}
${booking.fittingNotes ? `\n📝 *Catatan Fitting:* ${booking.fittingNotes}` : ""}
━━━━━━━━━━━━━━━━━━━━
*Syarat Pengambilan:*
1. Menunjukkan bukti pesan ini & identitas (KTP/SIM asli).
2. Jam operasional butik: Setiap hari 09.00 - 20.00 WITA.

Butuh bantuan? Silakan balas pesan ini. Terima kasih! 🙏`;
}

/**
 * Notification 2: Order Ready for Pickup / Delivery
 */
export function generatePickupReadyMessage(
  booking: Booking,
  boutiqueAddress: string = "Jl. Swadaya, Masale, Kec. Panakkukang, Kota Makassar, Sulawesi Selatan"
): string {
  const itemNames = booking.items?.map((it) => `• ${it.productName} (Ukuran: ${it.size})`).join("\n") || "• Busana";

  return `🔔 *BUSANA SIAP DIAMBIL — ARAYA OFFICIAL MAKASSAR* 🔔
Halo Kak *${booking.customerName}*,

Busana sewa Anda (*No. Booking: ${booking.bookingNumber}*) telah selesai diinspeksi, disetrika uap higienis, dan dikemas rapi beserta kelengkapan aksesoris adatnya.

${itemNames}

📍 Silakan ambil di Galeri Butik Araya:
${boutiqueAddress}
🗺️ Petunjuk Google Maps: https://maps.app.goo.gl/JAeDS73bvKqyHDeP8
(Buka setiap hari hingga pukul 20.00 WITA)

Harap membawa identitas KTP/SIM asli saat pengambilan. Ditunggu kedatangannya Kak! 😊`;
}

/**
 * Notification 3: Return Reminder (H-1 / Day of Return)
 */
export function generateReturnReminderMessage(booking: Booking): string {
  return `⏰ *PENGINGAT PENGEMBALIAN BUSANA — ARAYA OFFICIAL* ⏰
Halo Kak *${booking.customerName}*,

Mengingatkan bahwa jadwal pengembalian sewa busana untuk pesanan *#${booking.bookingNumber}* adalah:

🗓️ *Batas Pengembalian:* Hari ini, ${formatDateIndo(booking.endDate)} (Maksimal pukul 20.00 WITA).

Mohon pastikan kelengkapan aksesoris adat (bando, kalung rumbai, pending emas, sapu tangan) dibawa lengkap agar dana deposit jaminan *${formatRupiah(booking.depositAmount)}* dapat langsung dikembalikan utuh 100%.

Terima kasih atas kerjasamanya! 🙏`;
}

/**
 * Notification 4: Return Inspection Complete & Deposit Refund Receipt
 */
export function generateReturnCompletedMessage(
  booking: Booking,
  returnRecord: ReturnRecord
): string {
  const isPerfect = returnRecord.inspectionResult === "Sempurna";
  const deposit = booking.depositAmount || 0;
  const lateFee = returnRecord.lateFeeAssessed || 0;
  const refundAmount = Math.max(0, deposit - lateFee);

  return `✅ *BUKTI PENGEMBALIAN & REFUND DEPOSIT — ARAYA OFFICIAL* ✅
Halo Kak *${booking.customerName}*,

Busana sewa *No. Booking: ${booking.bookingNumber}* telah kami terima kembali dan diinspeksi dengan rincian:

━━━━━━━━━━━━━━━━━━━━
🔎 *Hasil Pemeriksaan:* ${returnRecord.inspectionResult}
👗 *Kondisi Kain:* ${returnRecord.conditionAfter}
${returnRecord.lateDays > 0 ? `⏳ *Keterlambatan:* ${returnRecord.lateDays} Hari (${formatRupiah(lateFee)})\n` : ""}
💵 *Rincian Deposit Jaminan:*
• Deposit Awal: ${formatRupiah(deposit)}
${lateFee > 0 ? `• Potongan Denda: -${formatRupiah(lateFee)}\n` : ""}• *Dana Dikembalikan (Refund):* *${formatRupiah(refundAmount)}*
━━━━━━━━━━━━━━━━━━━━

${isPerfect ? "Seluruh busana dan aksesoris adat kembali dalam kondisi lengkap dan sangat baik. Dana deposit telah kami kembalikan utuh." : "Dana deposit telah disesuaikan dengan denda keterlambatan / perbaikan."}

Terima kasih banyak telah mempercayai Araya Official Makassar. Semoga momen bahagia Anda berkesan! ✨`;
}

